DO $$
BEGIN
  IF to_regtype('public.app_role') IS NULL
     OR to_regclass('public.user_roles') IS NULL
     OR to_regprocedure('public.has_role(uuid, public.app_role)') IS NULL THEN
    RAISE EXCEPTION 'Existing admin authorization infrastructure is required before booking schema reconciliation';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  organisation text,
  email text NOT NULL,
  project_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS booking_token uuid NOT NULL DEFAULT gen_random_uuid();

CREATE TABLE IF NOT EXISTS public.booking_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  working_days smallint[] NOT NULL DEFAULT '{1,2,3,4,5}',
  open_time time NOT NULL DEFAULT '10:00',
  close_time time NOT NULL DEFAULT '18:00',
  slot_minutes integer NOT NULL DEFAULT 60 CHECK (slot_minutes BETWEEN 10 AND 480),
  timezone text NOT NULL DEFAULT 'Africa/Lagos',
  booking_window_days integer NOT NULL DEFAULT 60 CHECK (booking_window_days BETWEEN 1 AND 365),
  bookings_open boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.booking_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.date_overrides (
  day date PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('blocked', 'open')),
  open_time time,
  close_time time,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.blocked_slots (
  starts_at timestamptz PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.enquiries(id) ON DELETE RESTRICT,
  full_name text NOT NULL,
  organisation text,
  email text NOT NULL,
  project_type text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'Africa/Lagos',
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled')),
  meeting_link text,
  meeting_link_sent_at timestamptz,
  visitor_email_status text NOT NULL DEFAULT 'not_configured',
  team_email_status text NOT NULL DEFAULT 'not_configured',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at),
  CONSTRAINT bookings_no_overlap EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&) WHERE (status <> 'cancelled')
);
CREATE UNIQUE INDEX IF NOT EXISTS bookings_one_active_per_enquiry
  ON public.bookings (enquiry_id) WHERE status = 'confirmed';
CREATE INDEX IF NOT EXISTS bookings_starts_at_idx ON public.bookings (starts_at);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON public.bookings (status, starts_at);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.booking_settings'::regclass
      AND tgname = 'booking_settings_touch'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER booking_settings_touch BEFORE UPDATE ON public.booking_settings
      FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid = 'public.bookings'::regclass
      AND tgname = 'bookings_touch'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER bookings_touch BEFORE UPDATE ON public.bookings
      FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
  END IF;
END $$;

GRANT SELECT ON public.enquiries TO authenticated;
GRANT SELECT, UPDATE ON public.booking_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.date_overrides, public.blocked_slots TO authenticated;
GRANT SELECT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.enquiries, public.booking_settings, public.date_overrides, public.blocked_slots, public.bookings TO service_role;

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.date_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'enquiries' AND policyname = 'Admins read enquiries') THEN
    CREATE POLICY "Admins read enquiries" ON public.enquiries FOR SELECT TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'booking_settings' AND policyname = 'Admins read settings') THEN
    CREATE POLICY "Admins read settings" ON public.booking_settings FOR SELECT TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'booking_settings' AND policyname = 'Admins update settings') THEN
    CREATE POLICY "Admins update settings" ON public.booking_settings FOR UPDATE TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
      WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'date_overrides' AND policyname = 'Admins manage overrides') THEN
    CREATE POLICY "Admins manage overrides" ON public.date_overrides FOR ALL TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
      WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'blocked_slots' AND policyname = 'Admins manage blocked slots') THEN
    CREATE POLICY "Admins manage blocked slots" ON public.blocked_slots FOR ALL TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
      WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'bookings' AND policyname = 'Admins read bookings') THEN
    CREATE POLICY "Admins read bookings" ON public.bookings FOR SELECT TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'bookings' AND policyname = 'Admins update bookings') THEN
    CREATE POLICY "Admins update bookings" ON public.bookings FOR UPDATE TO authenticated
      USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
      WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.available_booking_slots(p_day date)
RETURNS TABLE(starts_at timestamptz, ends_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH config AS (
    SELECT s.*,
      COALESCE(o.open_time, s.open_time) AS opens,
      COALESCE(o.close_time, s.close_time) AS closes
    FROM public.booking_settings s
    LEFT JOIN public.date_overrides o ON o.day = p_day
    WHERE s.id = 1
      AND s.bookings_open
      AND s.timezone = 'Africa/Lagos'
      AND p_day >= (now() AT TIME ZONE 'Africa/Lagos')::date
      AND p_day < (now() AT TIME ZONE 'Africa/Lagos')::date + s.booking_window_days
      AND (o.kind = 'open' OR (o.kind IS NULL AND EXTRACT(dow FROM p_day)::smallint = ANY(s.working_days)))
  ), slots AS (
    SELECT t AS starts, t + make_interval(mins => c.slot_minutes) AS ends
    FROM config c
    CROSS JOIN LATERAL generate_series(
      (p_day + c.opens) AT TIME ZONE c.timezone,
      (p_day + c.closes) AT TIME ZONE c.timezone - make_interval(mins => c.slot_minutes),
      make_interval(mins => c.slot_minutes)
    ) t
  )
  SELECT starts, ends
  FROM slots
  WHERE starts > now()
    AND NOT EXISTS (SELECT 1 FROM public.blocked_slots b WHERE b.starts_at = starts)
    AND NOT EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.status <> 'cancelled'
        AND tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(starts, ends, '[)')
    )
  ORDER BY starts
$$;
REVOKE ALL ON FUNCTION public.available_booking_slots(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_slots(date) TO service_role;

CREATE OR REPLACE FUNCTION public.reserve_booking(p_enquiry_id uuid, p_token uuid, p_starts_at timestamptz)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  e public.enquiries%ROWTYPE;
  b public.bookings%ROWTYPE;
  finish timestamptz;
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
  SELECT ends_at INTO finish
    FROM public.available_booking_slots((p_starts_at AT TIME ZONE 'Africa/Lagos')::date)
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
