ALTER TABLE public.enquiries ADD COLUMN booking_token uuid NOT NULL DEFAULT gen_random_uuid();
CREATE OR REPLACE FUNCTION public.available_booking_slots(p_day date)
RETURNS TABLE(starts_at timestamptz, ends_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
WITH config AS (
 SELECT s.*, COALESCE(o.open_time,s.open_time) AS opens, COALESCE(o.close_time,s.close_time) AS closes
 FROM public.booking_settings s LEFT JOIN public.date_overrides o ON o.day=p_day
 WHERE s.id=1 AND s.bookings_open AND s.timezone='Africa/Lagos'
 AND p_day >= (now() AT TIME ZONE 'Africa/Lagos')::date
 AND p_day < (now() AT TIME ZONE 'Africa/Lagos')::date+s.booking_window_days
 AND (o.kind='open' OR (o.kind IS NULL AND EXTRACT(dow FROM p_day)::smallint=ANY(s.working_days)))
), slots AS (
 SELECT t AS starts, t + make_interval(mins=>c.slot_minutes) AS ends
 FROM config c CROSS JOIN LATERAL generate_series((p_day+c.opens) AT TIME ZONE c.timezone, (p_day+c.closes) AT TIME ZONE c.timezone-make_interval(mins=>c.slot_minutes), make_interval(mins=>c.slot_minutes)) t
)
SELECT starts, ends FROM slots WHERE starts>now()
AND NOT EXISTS(SELECT 1 FROM public.blocked_slots b WHERE b.starts_at=starts)
AND NOT EXISTS(SELECT 1 FROM public.bookings b WHERE b.status<>'cancelled' AND tstzrange(b.starts_at,b.ends_at,'[)') && tstzrange(starts,ends,'[)')) ORDER BY starts
$$;
REVOKE ALL ON FUNCTION public.available_booking_slots(date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.available_booking_slots(date) TO service_role;
CREATE OR REPLACE FUNCTION public.reserve_booking(p_enquiry_id uuid,p_token uuid,p_starts_at timestamptz)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE e public.enquiries%ROWTYPE; b public.bookings%ROWTYPE; finish timestamptz;
BEGIN
 PERFORM 1 FROM public.booking_settings WHERE id=1 FOR UPDATE;
 SELECT * INTO e FROM public.enquiries WHERE id=p_enquiry_id AND booking_token=p_token FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'reason','invalid_enquiry'); END IF;
 SELECT * INTO b FROM public.bookings WHERE enquiry_id=e.id AND status='confirmed';
 IF FOUND THEN RETURN jsonb_build_object('ok',true,'id',b.id,'startsAt',b.starts_at,'endsAt',b.ends_at); END IF;
 SELECT ends_at INTO finish FROM public.available_booking_slots((p_starts_at AT TIME ZONE 'Africa/Lagos')::date) WHERE starts_at=p_starts_at;
 IF finish IS NULL THEN RETURN jsonb_build_object('ok',false,'reason','unavailable'); END IF;
 INSERT INTO public.bookings(enquiry_id,full_name,organisation,email,project_type,starts_at,ends_at,timezone)
 VALUES(e.id,e.full_name,e.organisation,e.email,e.project_type,p_starts_at,finish,'Africa/Lagos') RETURNING * INTO b;
 RETURN jsonb_build_object('ok',true,'id',b.id,'startsAt',b.starts_at,'endsAt',b.ends_at);
EXCEPTION WHEN exclusion_violation OR unique_violation THEN
 RETURN jsonb_build_object('ok',false,'reason','unavailable');
END $$;
REVOKE ALL ON FUNCTION public.reserve_booking(uuid,uuid,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_booking(uuid,uuid,timestamptz) TO service_role;