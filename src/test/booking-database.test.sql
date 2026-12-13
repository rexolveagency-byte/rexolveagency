-- Run with a privileged database connection. All test changes roll back;
-- the public bookings-open setting never changes outside this transaction.
BEGIN;
DO $$
DECLARE
  test_day date := (now() AT TIME ZONE 'Africa/Lagos')::date + 1;
  enquiry uuid;
  capability uuid;
  other_enquiry uuid;
  other_capability uuid;
  slot timestamptz;
  result jsonb;
BEGIN
  IF (SELECT bookings_open FROM public.booking_settings WHERE id=1) THEN
    RAISE EXCEPTION 'Expected bookings to remain closed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.available_booking_slots(test_day)) THEN
    RAISE EXCEPTION 'Closed bookings must return no times';
  END IF;
  WHILE EXTRACT(dow FROM test_day) <> 1 LOOP test_day := test_day + 1; END LOOP;
  UPDATE public.booking_settings SET bookings_open=true, working_days='{1,2,3,4,5}', open_time='10:00', close_time='18:00', slot_minutes=60, timezone='Africa/Lagos', booking_window_days=60 WHERE id=1;
  INSERT INTO public.date_overrides(day,kind,open_time,close_time) VALUES(test_day,'open','10:00','18:00')
    ON CONFLICT ON CONSTRAINT date_overrides_pkey DO UPDATE SET kind='open',open_time='10:00',close_time='18:00';
  IF (SELECT count(*) FROM public.available_booking_slots(test_day)) <> 8 THEN
    RAISE EXCEPTION '10am to 6pm must produce eight 60-minute slots';
  END IF;
  SELECT starts_at INTO slot FROM public.available_booking_slots(test_day) ORDER BY starts_at LIMIT 1;
  IF (slot AT TIME ZONE 'Africa/Lagos')::time <> '10:00' THEN
    RAISE EXCEPTION 'First session must start at 10am WAT';
  END IF;
  IF EXISTS(SELECT 1 FROM public.available_booking_slots(test_day) WHERE ends_at-starts_at <> interval '60 minutes') THEN
    RAISE EXCEPTION 'Sessions must last 60 minutes';
  END IF;
  IF EXISTS(SELECT 1 FROM public.available_booking_slots(test_day+5)) THEN
    RAISE EXCEPTION 'Saturday must not be a working day';
  END IF;
  IF EXISTS(SELECT 1 FROM public.available_booking_slots(test_day+70)) THEN
    RAISE EXCEPTION 'Slots outside the booking window must not be offered';
  END IF;
  INSERT INTO public.enquiries(full_name,email,project_type) VALUES('Reservation regression test','reservation-regression@example.com','Custom Software') RETURNING id,booking_token INTO enquiry,capability;
  INSERT INTO public.enquiries(full_name,email,project_type) VALUES('Second reservation regression test','reservation-regression-2@example.com','Custom Software') RETURNING id,booking_token INTO other_enquiry,other_capability;
  result := public.reserve_booking(enquiry,other_capability,slot);
  IF result->>'reason' <> 'invalid_enquiry' THEN RAISE EXCEPTION 'Wrong capability must be rejected'; END IF;
  INSERT INTO public.blocked_slots(starts_at) VALUES(slot);
  result := public.reserve_booking(enquiry,capability,slot);
  IF result->>'reason' <> 'unavailable' THEN RAISE EXCEPTION 'Blocked time must be rejected'; END IF;
  DELETE FROM public.blocked_slots WHERE starts_at=slot;
  result := public.reserve_booking(enquiry,capability,slot);
  IF result->>'ok' <> 'true' THEN RAISE EXCEPTION 'Available session must be confirmed'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.bookings WHERE id=(result->>'id')::uuid AND full_name='Reservation regression test' AND status='confirmed') THEN
    RAISE EXCEPTION 'Confirmed session must read back correctly';
  END IF;
  IF (public.reserve_booking(enquiry,capability,slot)->>'id') <> (result->>'id') THEN
    RAISE EXCEPTION 'Repeated confirmation must return the same reservation';
  END IF;
  result := public.reserve_booking(other_enquiry,other_capability,slot);
  IF result->>'reason' <> 'unavailable' THEN RAISE EXCEPTION 'Double booking must be rejected'; END IF;
  UPDATE public.date_overrides SET kind='blocked' WHERE date_overrides.day=test_day;
  IF EXISTS(SELECT 1 FROM public.available_booking_slots(test_day)) THEN RAISE EXCEPTION 'Blocked date must have no times'; END IF;
  RAISE NOTICE 'All booking database regressions passed';
END $$;
ROLLBACK;