CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TABLE public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  organisation text,
  email text NOT NULL,
  project_type text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.booking_settings (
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
INSERT INTO public.booking_settings (id) VALUES (1);
CREATE TRIGGER booking_settings_touch BEFORE UPDATE ON public.booking_settings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.date_overrides (
  day date PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('blocked', 'open')),
  open_time time,
  close_time time,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.blocked_slots (
  starts_at timestamptz PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.bookings (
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
CREATE UNIQUE INDEX bookings_one_active_per_enquiry ON public.bookings (enquiry_id) WHERE status = 'confirmed';
CREATE INDEX bookings_starts_at_idx ON public.bookings (starts_at);
CREATE INDEX bookings_status_idx ON public.bookings (status, starts_at);
CREATE TRIGGER bookings_touch BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

GRANT SELECT ON public.enquiries TO authenticated;
GRANT SELECT, UPDATE ON public.booking_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.date_overrides, public.blocked_slots TO authenticated;
GRANT SELECT, UPDATE ON public.bookings TO authenticated;
GRANT SELECT ON public.project_enquiries, public.contact_messages TO authenticated;
GRANT ALL ON public.enquiries, public.booking_settings, public.date_overrides, public.blocked_slots, public.bookings TO service_role;

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.date_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read enquiries" ON public.enquiries FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read settings" ON public.booking_settings FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update settings" ON public.booking_settings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins manage overrides" ON public.date_overrides FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins manage blocked slots" ON public.blocked_slots FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read bookings" ON public.bookings FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update bookings" ON public.bookings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read old enquiries" ON public.project_enquiries FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read contact messages" ON public.contact_messages FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
COMMENT ON TABLE public.project_enquiries IS 'DEPRECATED: replaced by enquiries + bookings (short enquiry form)';