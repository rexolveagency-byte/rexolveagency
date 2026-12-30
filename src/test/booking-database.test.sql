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
  booking_id uuid;
  slot timestamptz;
  second_slot timestamptz;
  result jsonb;
BEGIN
  IF has_table_privilege('anon', 'public.availability_slots', 'SELECT')
     OR has_table_privilege('anon', 'public.availability_slots', 'INSERT')
     OR has_table_privilege('anon', 'public.availability_slots', 'UPDATE')
     OR has_table_privilege('anon', 'public.availability_slots', 'DELETE') THEN
    RAISE EXCEPTION 'Visitors must not have availability table privileges';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'availability_slots'
      AND policyname = 'Admins manage availability slots'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual LIKE '%has_role%'
      AND with_check LIKE '%has_role%'
  ) THEN
    RAISE EXCEPTION 'Availability table must be protected by the admin role policy';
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
  IF EXISTS (SELECT 1 FROM public.available_booking_slots(test_day)) THEN
    RAISE EXCEPTION 'Globally closed bookings must return no times';
  END IF;

  DELETE FROM public.availability_slots WHERE day IN (test_day, test_day + 1);
  UPDATE public.booking_settings SET bookings_open = true, booking_window_days = 60, timezone = 'Africa/Lagos' WHERE id = 1;
  INSERT INTO public.date_overrides(day, kind) VALUES (test_day, 'open')
    ON CONFLICT (day) DO UPDATE SET kind = 'open';
  INSERT INTO public.date_overrides(day, kind) VALUES (test_day + 1, 'open')
    ON CONFLICT (day) DO UPDATE SET kind = 'open';
  INSERT INTO public.availability_slots(day, starts_at, ends_at) VALUES
    (test_day, '10:00', '11:30'),
    (test_day, '13:00', '14:00');

  IF (SELECT count(*) FROM public.available_booking_slots(test_day)) <> 2 THEN
    RAISE EXCEPTION 'Only the two explicitly configured slots should be available';
  END IF;
  IF EXISTS (SELECT 1 FROM public.available_booking_slots(test_day + 1)) THEN
    RAISE EXCEPTION 'An open date without explicit slots must not generate times';
  END IF;
  INSERT INTO public.availability_slots(day, starts_at, ends_at)
    VALUES (test_day + 1, '16:00', '17:00');
  SELECT starts_at INTO second_slot
    FROM public.available_booking_slots(test_day + 1)
    ORDER BY starts_at LIMIT 1;
  IF second_slot IS NULL OR (second_slot AT TIME ZONE 'Africa/Lagos')::time <> '16:00' THEN
    RAISE EXCEPTION 'A second date must use its independently configured time';
  END IF;
  IF (SELECT count(*) FROM public.available_booking_dates(test_day, test_day + 1)) <> 2 THEN
    RAISE EXCEPTION 'Only dates with explicitly configured available slots should be listed';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.available_booking_slots(test_day)
    WHERE ends_at - starts_at NOT IN (interval '90 minutes', interval '60 minutes')
  ) THEN
    RAISE EXCEPTION 'Independently configured slot durations must be preserved';
  END IF;

  BEGIN
    INSERT INTO public.availability_slots(day, starts_at, ends_at)
    VALUES (test_day, '10:30', '11:00');
    RAISE EXCEPTION 'Overlapping availability slots must be rejected';
  EXCEPTION WHEN exclusion_violation THEN
    NULL;
  END;
  DELETE FROM public.availability_slots WHERE day = test_day AND starts_at = '13:00';
  IF (SELECT count(*) FROM public.available_booking_slots(test_day)) <> 1 THEN
    RAISE EXCEPTION 'Removing a configured slot must remove it from visitor availability';
  END IF;

  SELECT starts_at INTO slot FROM public.available_booking_slots(test_day) ORDER BY starts_at LIMIT 1;
  INSERT INTO public.enquiries(full_name, email, project_type)
    VALUES ('Availability regression test', 'availability-regression@example.com', 'Custom Software')
    RETURNING id, booking_token INTO enquiry, capability;
  INSERT INTO public.enquiries(full_name, email, project_type)
    VALUES ('Second availability regression test', 'availability-regression-2@example.com', 'Custom Software')
    RETURNING id, booking_token INTO other_enquiry, other_capability;

  result := public.reserve_booking(enquiry, other_capability, slot);
  IF result->>'reason' <> 'invalid_enquiry' THEN
    RAISE EXCEPTION 'A mismatched enquiry capability must be rejected';
  END IF;
  INSERT INTO public.blocked_slots(starts_at) VALUES (slot) ON CONFLICT DO NOTHING;
  result := public.reserve_booking(enquiry, capability, slot);
  IF result->>'reason' <> 'unavailable' THEN
    RAISE EXCEPTION 'A blocked slot must be rejected';
  END IF;
  DELETE FROM public.blocked_slots WHERE starts_at = slot;

  result := public.reserve_booking(enquiry, capability, slot);
  IF result->>'ok' <> 'true' THEN
    RAISE EXCEPTION 'An explicitly configured available slot must book successfully';
  END IF;
  booking_id := (result->>'id')::uuid;
  IF (public.reserve_booking(enquiry, capability, slot)->>'id') <> (result->>'id') THEN
    RAISE EXCEPTION 'A repeated booking request must return the same booking';
  END IF;
  result := public.reserve_booking(other_enquiry, other_capability, slot);
  IF result->>'reason' <> 'unavailable' THEN
    RAISE EXCEPTION 'A slot already booked by another enquiry must be rejected';
  END IF;

  UPDATE public.date_overrides SET kind = 'blocked' WHERE day = test_day;
  IF EXISTS (SELECT 1 FROM public.available_booking_slots(test_day)) THEN
    RAISE EXCEPTION 'Closing a date must remove its times from visitor availability';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.bookings WHERE id = booking_id) THEN
    RAISE EXCEPTION 'Closing a date must not delete booking records';
  END IF;
END $$;
ROLLBACK;
