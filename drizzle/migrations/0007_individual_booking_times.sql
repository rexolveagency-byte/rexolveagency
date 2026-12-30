CREATE TABLE IF NOT EXISTS public.availability_times (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL,
  starts_at time NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT availability_times_day_start_unique UNIQUE (day, starts_at)
);

ALTER TABLE public.availability_times ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.availability_times FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.availability_times TO authenticated;
GRANT ALL ON public.availability_times TO service_role;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'availability_times'
      AND policyname = 'Admins manage availability times'
  ) THEN
    CREATE POLICY "Admins manage availability times"
      ON public.availability_times
      FOR ALL TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
      WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
END $$;

INSERT INTO public.date_overrides(day, kind)
SELECT DISTINCT a.day, 'open'
FROM public.availability_slots a
LEFT JOIN public.date_overrides d ON d.day = a.day
WHERE d.day IS NULL
ON CONFLICT (day) DO NOTHING;

INSERT INTO public.availability_times(day, starts_at)
SELECT day, starts_at
FROM public.availability_slots
ON CONFLICT (day, starts_at) DO NOTHING;

ALTER TABLE public.bookings ALTER COLUMN ends_at DROP NOT NULL;
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_no_overlap;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_no_overlap
  EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&)
  WHERE (status <> 'cancelled' AND ends_at IS NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS bookings_unique_active_individual_slot
  ON public.bookings (starts_at)
  WHERE status <> 'cancelled' AND ends_at IS NULL;

CREATE OR REPLACE FUNCTION public.available_booking_times(p_day date)
RETURNS TABLE(starts_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT (a.day + a.starts_at) AT TIME ZONE s.timezone
  FROM public.availability_times a
  JOIN public.date_overrides d ON d.day = a.day AND d.kind = 'open'
  JOIN public.booking_settings s ON s.id = 1 AND s.bookings_open
  WHERE a.day = p_day
    AND s.timezone = 'Africa/Lagos'
    AND a.day >= (now() AT TIME ZONE s.timezone)::date
    AND a.day < (now() AT TIME ZONE s.timezone)::date + s.booking_window_days
    AND (a.day + a.starts_at) AT TIME ZONE s.timezone > now()
    AND NOT EXISTS (
      SELECT 1 FROM public.blocked_slots b
      WHERE b.starts_at = (a.day + a.starts_at) AT TIME ZONE s.timezone
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.status <> 'cancelled'
        AND (
          (b.ends_at IS NULL AND b.starts_at = (a.day + a.starts_at) AT TIME ZONE s.timezone)
          OR (
            b.ends_at IS NOT NULL
            AND b.starts_at <= (a.day + a.starts_at) AT TIME ZONE s.timezone
            AND b.ends_at > (a.day + a.starts_at) AT TIME ZONE s.timezone
          )
        )
    )
  ORDER BY a.starts_at
$$;
REVOKE ALL ON FUNCTION public.available_booking_times(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_times(date) TO service_role;

CREATE OR REPLACE FUNCTION public.available_booking_days(p_start_day date, p_end_day date)
RETURNS TABLE(day date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT DISTINCT a.day
  FROM public.availability_times a
  JOIN public.date_overrides d ON d.day = a.day AND d.kind = 'open'
  JOIN public.booking_settings s ON s.id = 1 AND s.bookings_open
  WHERE a.day BETWEEN p_start_day AND p_end_day
    AND s.timezone = 'Africa/Lagos'
    AND a.day >= (now() AT TIME ZONE s.timezone)::date
    AND a.day < (now() AT TIME ZONE s.timezone)::date + s.booking_window_days
    AND EXISTS (SELECT 1 FROM public.available_booking_times(a.day))
  ORDER BY a.day
$$;
REVOKE ALL ON FUNCTION public.available_booking_days(date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_days(date, date) TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_booking(p_enquiry_id uuid, p_token uuid, p_starts_at timestamptz)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  e public.enquiries%ROWTYPE;
  b public.bookings%ROWTYPE;
  chosen timestamptz;
  local_day date := (p_starts_at AT TIME ZONE 'Africa/Lagos')::date;
BEGIN
  PERFORM 1 FROM public.booking_settings WHERE id = 1 FOR UPDATE;
  SELECT * INTO e FROM public.enquiries
    WHERE id = p_enquiry_id AND booking_token = p_token FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_enquiry');
  END IF;
  SELECT * INTO b FROM public.bookings WHERE enquiry_id = e.id AND status = 'confirmed';
  IF FOUND THEN
    RETURN jsonb_build_object('ok', true, 'id', b.id, 'startsAt', b.starts_at, 'endsAt', b.ends_at);
  END IF;

  PERFORM 1
  FROM public.availability_times a
  JOIN public.date_overrides d ON d.day = a.day
  WHERE a.day = local_day
    AND (a.day + a.starts_at) AT TIME ZONE 'Africa/Lagos' = p_starts_at
    AND d.kind = 'open'
  FOR UPDATE OF a, d;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
  END IF;

  SELECT t.starts_at INTO chosen
  FROM public.available_booking_times(local_day) t
  WHERE t.starts_at = p_starts_at;
  IF chosen IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
  END IF;

  INSERT INTO public.bookings(enquiry_id, full_name, organisation, email, project_type, starts_at, ends_at, timezone)
    VALUES (e.id, e.full_name, e.organisation, e.email, e.project_type, chosen, NULL, 'Africa/Lagos')
    RETURNING * INTO b;
  RETURN jsonb_build_object('ok', true, 'id', b.id, 'startsAt', b.starts_at, 'endsAt', b.ends_at);
EXCEPTION WHEN exclusion_violation OR unique_violation THEN
  RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
END $$;
REVOKE ALL ON FUNCTION public.reserve_booking(uuid, uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_booking(uuid, uuid, timestamptz) TO service_role;

NOTIFY pgrst, 'reload schema';
