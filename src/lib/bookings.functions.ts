import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { BOOKING_TIMEZONE, bookingDaySchema, bookingRequestSchema, bookingResultSchema } from "./booking-schema";

// These operations project only scheduling data, never visitor records.
export const getBookingCalendar = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: settings, error } = await supabaseAdmin.from("booking_settings").select("bookings_open, booking_window_days, timezone").eq("id", 1).single();
  if (error || !settings) throw new Error("Availability could not be loaded. Please try again.");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const lastDate = new Date(`${today}T12:00:00Z`);
  lastDate.setUTCDate(lastDate.getUTCDate() + settings.booking_window_days - 1);
  const lastDay = lastDate.toISOString().slice(0, 10);
  const { data: availableDays, error: datesError } = await supabaseAdmin.rpc("available_booking_dates", {
    p_start_day: today,
    p_end_day: lastDay,
  });
  if (datesError || !availableDays) throw new Error("Availability could not be loaded. Please try again.");
  return { ...settings, today, lastDay, available_days: availableDays.map((item) => item.day) };
});

export const bookingCalendarOptions = () => queryOptions({
  queryKey: ["booking-calendar"],
  queryFn: () => getBookingCalendar(),
  staleTime: 0,
  refetchInterval: 15000,
});

export const getBookingSlots = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => bookingDaySchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: slots, error } = await supabaseAdmin.rpc("available_booking_slots", { p_day: data.day });
    if (error) throw new Error("Available times could not be loaded. Please try again.");
    return slots;
  });

export const confirmBooking = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingRequestSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("reserve_booking", { p_enquiry_id: data.enquiryId, p_token: data.token, p_starts_at: data.startsAt });
    if (error) throw new Error("Your session could not be booked. Please try again.");
    return bookingResultSchema.parse(result);
  });