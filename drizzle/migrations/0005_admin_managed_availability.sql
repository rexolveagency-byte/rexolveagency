CREATE TABLE public.availability_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day date NOT NULL,
  starts_at time NOT NULL,
  ends_at time NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT availability_slots_valid_time CHECK (ends_at > starts_at),
  CONSTRAINT availability_slots_unique_start UNIQUE (day, starts_at),
  CONSTRAINT availability_slots_no_overlap EXCLUDE USING gist (
    tstzrange(
      (day + starts_at) AT TIME ZONE 'Africa/Lagos',
      (day + ends_at) AT TIME ZONE 'Africa/Lagos',
      '[)'
    ) WITH &&
  )
);

ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.availability_slots FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.availability_slots TO authenticated;
GRANT ALL ON public.availability_slots TO service_role;

CREATE POLICY "Admins manage availability slots"
  ON public.availability_slots
  FOR ALL TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.available_booking_slots(p_day date)
RETURNS TABLE(starts_at timestamptz, ends_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (a.day + a.starts_at) AT TIME ZONE s.timezone,
    (a.day + a.ends_at) AT TIME ZONE s.timezone
  FROM public.availability_slots a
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
        AND tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(
          (a.day + a.starts_at) AT TIME ZONE s.timezone,
          (a.day + a.ends_at) AT TIME ZONE s.timezone,
          '[)'
        )
    )
  ORDER BY a.starts_at
$$;
REVOKE ALL ON FUNCTION public.available_booking_slots(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_slots(date) TO service_role;

CREATE OR REPLACE FUNCTION public.available_booking_dates(p_start_day date, p_end_day date)
RETURNS TABLE(day date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT DISTINCT a.day
  FROM public.availability_slots a
  JOIN public.date_overrides d ON d.day = a.day AND d.kind = 'open'
  JOIN public.booking_settings s ON s.id = 1 AND s.bookings_open
  WHERE a.day BETWEEN p_start_day AND p_end_day
    AND s.timezone = 'Africa/Lagos'
    AND a.day >= (now() AT TIME ZONE s.timezone)::date
    AND a.day < (now() AT TIME ZONE s.timezone)::date + s.booking_window_days
    AND EXISTS (SELECT 1 FROM public.available_booking_slots(a.day))
  ORDER BY a.day
$$;
REVOKE ALL ON FUNCTION public.available_booking_dates(date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_dates(date, date) TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_booking(p_enquiry_id uuid, p_token uuid, p_starts_at timestamptz)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  e public.enquiries%ROWTYPE;
  b public.bookings%ROWTYPE;
  finish timestamptz;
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
  FROM public.availability_slots a
  JOIN public.date_overrides d ON d.day = a.day
  WHERE a.day = local_day
    AND (a.day + a.starts_at) AT TIME ZONE 'Africa/Lagos' = p_starts_at
    AND d.kind = 'open'
  FOR UPDATE OF a, d;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
  END IF;

  SELECT ends_at INTO finish
  FROM public.available_booking_slots(local_day)
  WHERE starts_at = p_starts_at;
  IF finish IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
  END IF;

  INSERT INTO public.bookings(enquiry_id, full_name, organisation, email, project_type, starts_at, ends_at, timezone)
    VALUES (e.id, e.full_name, e.organisation, e.email, e.project_type, p_starts_at, finish, 'Africa/Lagos')
    RETURNING * INTO b;
  RETURN jsonb_build_object('ok', true, 'id', b.id, 'startsAt', b.starts_at, 'endsAt', b.ends_at);
EXCEPTION WHEN exclusion_violation OR unique_violation THEN
  RETURN jsonb_build_object('ok', false, 'reason', 'unavailable');
END $$;
REVOKE ALL ON FUNCTION public.reserve_booking(uuid, uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_booking(uuid, uuid, timestamptz) TO service_role;

NOTIFY pgrst, 'reload schema';
