import { CalendarCheck, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBookingDate, formatBookingTime, type BookingConfirmation as Confirmation } from "@/lib/booking-schema";
import { createGoogleCalendarUrl, createSessionCalendar } from "@/lib/calendar-session";

export function BookingConfirmation({ booking, onReset }: { booking: Confirmation; onReset: () => void }) {
  function downloadCalendar() {
    const content = createSessionCalendar({
      id: booking.id,
      startsAt: booking.startsAt,
      endsAt: booking.endsAt,
    });
    const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "rexolve-session.ics";
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div role="status" className="space-y-6 py-8 text-center">
      <CalendarCheck className="mx-auto size-12 text-success" aria-hidden />
      <h2 className="text-3xl font-semibold">Your session is booked.</h2>
      <p className="font-medium">{formatBookingDate(booking.startsAt)}<br />{formatBookingTime(booking.startsAt)}{booking.endsAt ? ` – ${formatBookingTime(booking.endsAt)}` : ""} WAT</p>
      <p className="text-muted-foreground">The Rexolve team will send your meeting link separately.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={downloadCalendar}><Download aria-hidden /> Add to Calendar (.ics)</Button>
        <Button asChild variant="outline">
          <a
            href={createGoogleCalendarUrl({ startsAt: booking.startsAt, endsAt: booking.endsAt })}
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Calendar
          </a>
        </Button>
        <Button variant="outline" onClick={onReset}>Start another enquiry</Button>
      </div>
    </div>
  );
}