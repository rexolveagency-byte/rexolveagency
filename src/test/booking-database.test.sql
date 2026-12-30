-- Run with a privileged database connection. All test data and settings roll back.
BEGIN;
DO $$
DECLARE
  today date := (now() AT TIME ZONE 'Africa/Lagos')::date;
  test_day date := today + 1;
  enquiry uuid;
  capability uuid;
  other_enquiry uuid;
  other_capability uuid;
  legacy_enquiry uuid;
  booking_id uuid;
  slot timestamptz;
  result jsonb;
BEGIN
  IF has_table_privilege('anon', 'public.availability_times', 'SELECT')
     OR has_table_privilege('anon', 'public.availability_times', 'INSERT')
     OR has_table_privilege('anon', 'public.availability_times', 'UPDATE')
     OR has_table_privilege('anon', 'public.availability_times', 'DELETE') THEN
    RAISE EXCEPTION 'Visitors must not have availability table privileges';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'availability_times'
      AND policyname = 'Admins manage availability times'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual LIKE '%has_role%'
      AND with_check LIKE '%has_role%'
  ) THEN
    RAISE EXCEPTION 'Availability times must be protected by the admin role policy';
  END IF;
  IF to_regclass('public.bookings_unique_active_individual_slot') IS NULL THEN
    RAISE EXCEPTION 'Active individual appointment times must have a unique booking index';
  END IF;

  WHILE test_day < today + 59 AND EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.status <> 'cancelled'
      AND (b.starts_at AT TIME ZONE 'Africa/Lagos')::date IN (test_day, test_day + 1)
  ) LOOP
    test_day := test_day + 1;
  END LOOP;
  IF test_day >= today + 59 THEN
    RAISE EXCEPTION 'No unused consecutive days available for booking regression test';
  END IF;

  UPDATE public.booking_settings SET bookings_open = false WHERE id = 1;
  IF EXISTS (SELECT 1 FROM public.available_booking_times(test_day)) THEN
    RAISE EXCEPTION 'Globally closed bookings must return no times';
  END IF;

  DELETE FROM public.availability_times WHERE day IN (test_day, test_day + 1);
  UPDATE public.booking_settings SET bookings_open = true, booking_window_days = 60, timezone = 'Africa/Lagos' WHERE id = 1;
  INSERT INTO public.date_overrides(day, kind) VALUES (test_day, 'open')
    ON CONFLICT (day) DO UPDATE SET kind = 'open';
  INSERT INTO public.date_overrides(day, kind) VALUES (test_day + 1, 'open')
    ON CONFLICT (day) DO UPDATE SET kind = 'open';
  INSERT INTO public.availability_times(day, starts_at) VALUES
    (test_day, '10:00'),
    (test_day, '13:00'),
    (test_day + 1, '16:00');

  IF (SELECT count(*) FROM public.available_booking_times(test_day)) <> 2 THEN
    RAISE EXCEPTION 'Only the two explicitly configured appointment times should be available';
  END IF;
  IF (SELECT count(*) FROM public.available_booking_times(test_day + 1)) <> 1 THEN
    RAISE EXCEPTION 'A second date must use its independently configured appointment time';
  END IF;
  IF (SELECT count(*) FROM public.available_booking_days(test_day, test_day + 1)) <> 2 THEN
    RAISE EXCEPTION 'Only published dates with available times should be listed';
  END IF;

  DELETE FROM public.availability_times WHERE day = test_day AND starts_at = '13:00';
  IF (SELECT count(*) FROM public.available_booking_times(test_day)) <> 1 THEN
    RAISE EXCEPTION 'Removing a configured time must remove it from visitor availability';
  END IF;

  INSERT INTO public.enquiries(full_name, email, project_type)
    VALUES ('Individual time regression test', 'individual-time-regression@example.com', 'Custom Software')
    RETURNING id, booking_token INTO enquiry, capability;
  INSERT INTO public.enquiries(full_name, email, project_type)
    VALUES ('Second individual time regression test', 'individual-time-regression-2@example.com', 'Custom Software')
    RETURNING id, booking_token INTO other_enquiry, other_capability;
  INSERT INTO public.enquiries(full_name, email, project_type)
    VALUES ('Legacy interval regression test', 'individual-time-regression-3@example.com', 'Custom Software')
    RETURNING id INTO legacy_enquiry;

  INSERT INTO public.bookings(enquiry_id, full_name, email, project_type, starts_at, ends_at, timezone)
    VALUES (
      legacy_enquiry,
      'Legacy interval regression test',
      'individual-time-regression-3@example.com',
      'Custom Software',
      ((test_day + 1 + time '15:45') AT TIME ZONE 'Africa/Lagos'),
      ((test_day + 1 + time '16:15') AT TIME ZONE 'Africa/Lagos'),
      'Africa/Lagos'
    );
  IF EXISTS (SELECT 1 FROM public.available_booking_times(test_day + 1)) THEN
    RAISE EXCEPTION 'An existing interval booking must block an individual time it overlaps';
  END IF;

  SELECT starts_at INTO slot FROM public.available_booking_times(test_day) ORDER BY starts_at LIMIT 1;
  result := public.reserve_booking(enquiry, other_capability, slot);
  IF result->>'reason' <> 'invalid_enquiry' THEN
    RAISE EXCEPTION 'A mismatched enquiry capability must be rejected';
  END IF;
  INSERT INTO public.blocked_slots(starts_at) VALUES (slot) ON CONFLICT DO NOTHING;
  result := public.reserve_booking(enquiry, capability, slot);
  IF result->>'reason' <> 'unavailable' THEN
    RAISE EXCEPTION 'A blocked individual time must be rejected';
  END IF;
  DELETE FROM public.blocked_slots WHERE starts_at = slot;

  result := public.reserve_booking(enquiry, capability, slot);
  IF result->>'ok' <> 'true' OR result->>'endsAt' IS NOT NULL THEN
    RAISE EXCEPTION 'An explicitly configured appointment time must book without an end time';
  END IF;
  booking_id := (result->>'id')::uuid;
  IF NOT EXISTS (
    SELECT 1 FROM public.bookings WHERE id = booking_id AND ends_at IS NULL
  ) THEN
    RAISE EXCEPTION 'Individual booking records must not store a calculated end time';
  END IF;
  IF (public.reserve_booking(enquiry, capability, slot)->>'id') <> (result->>'id') THEN
    RAISE EXCEPTION 'A repeated booking request must return the same booking';
  END IF;
  result := public.reserve_booking(other_enquiry, other_capability, slot);
  IF result->>'reason' <> 'unavailable' THEN
    RAISE EXCEPTION 'An already-booked individual time must be rejected';
  END IF;

  UPDATE public.date_overrides SET kind = 'blocked' WHERE day = test_day;
  IF EXISTS (SELECT 1 FROM public.available_booking_times(test_day)) THEN
    RAISE EXCEPTION 'Closing a date must remove its times from visitor availability';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.bookings WHERE id = booking_id) THEN
    RAISE EXCEPTION 'Closing a date must not delete booking records';
  END IF;
END $$;
ROLLBACK;
