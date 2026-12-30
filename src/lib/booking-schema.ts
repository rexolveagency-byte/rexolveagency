import { z } from "zod";

export const BOOKING_TIMEZONE = "Africa/Lagos";
export const bookingDaySchema = z.object({ day: z.iso.date() });
export const bookingRequestSchema = z.object({
  enquiryId: z.uuid(),
  token: z.uuid(),
  startsAt: z.iso.datetime({ offset: true }),
});
export const bookingResultSchema = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), id: z.uuid(), startsAt: z.string(), endsAt: z.string().nullable() }),
  z.object({ ok: z.literal(false), reason: z.string() }),
]);
export type BookingConfirmation = Extract<z.infer<typeof bookingResultSchema>, { ok: true }>;

export function formatBookingTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: BOOKING_TIMEZONE, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(value));
}

export function formatBookingDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: BOOKING_TIMEZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}