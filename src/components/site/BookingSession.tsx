import { useMutation, useQuery, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { bookingCalendarOptions, getBookingSlots, confirmBooking } from "@/lib/bookings.functions";
import { formatBookingTime } from "@/lib/booking-schema";
import { BookingConfirmation } from "./BookingConfirmation";

export function BookingSession({ enquiryId, token, onReset }: { enquiryId: string; token: string; onReset: () => void }) {
  const { data: calendar } = useSuspenseQuery(bookingCalendarOptions());
  const [step, setStep] = useState<"discuss" | "calendar" | "finished">("discuss");
  const [day, setDay] = useState("");
  const [selected, setSelected] = useState("");
  const queryClient = useQueryClient();
  const fetchSlots = useServerFn(getBookingSlots);
  const reserve = useServerFn(confirmBooking);
  const slots = useQuery({ queryKey: ["booking-slots", day], queryFn: () => fetchSlots({ data: { day } }), enabled: !!day && calendar.bookings_open, refetchInterval: 15000 });
  const mutation = useMutation({
    mutationFn: reserve,
    onSuccess: async (result) => {
      if (!result.ok) {
        setSelected("");
        await queryClient.invalidateQueries({ queryKey: ["booking-slots"] });
        await queryClient.invalidateQueries({ queryKey: ["booking-calendar"] });
      }
    },
  });
  if (mutation.data?.ok) return <BookingConfirmation booking={mutation.data} onReset={onReset} />;

  if (step === "finished") return (
    <div role="status" className="space-y-5 py-8 text-center">
      <h2 className="text-3xl font-semibold">Your enquiry is saved.</h2>
      <p className="text-muted-foreground">The Rexolve team will review it and get back to you by email.</p>
      <Button variant="outline" onClick={onReset}>Start another enquiry</Button>
    </div>
  );

  if (step === "discuss") return (
    <div className="space-y-6 py-8 text-center">
      <CalendarDays className="mx-auto size-10 text-primary-glow" aria-hidden />
      <p role="status" className="text-sm text-success">Your enquiry has been received.</p>
      <h2 className="text-3xl font-semibold">Let’s discuss your idea.</h2>
      <p className="mx-auto max-w-md text-muted-foreground">Meet with Rexolve to talk through your project and the next steps.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => setStep("calendar")}>Book a session <ArrowRight aria-hidden /></Button>
        <Button variant="ghost" onClick={() => setStep("finished")}>Not now</Button>
      </div>
    </div>
  );

  if (!calendar.bookings_open) return (
    <div className="space-y-6 py-8 text-center">
      <Clock3 className="mx-auto size-10 text-primary-glow" aria-hidden />
      <h2 className="text-3xl font-semibold">Session bookings are currently closed.</h2>
      <p role="status" className="text-muted-foreground">Your enquiry is saved. The Rexolve team will contact you by email to arrange the next steps.</p>
      <Button variant="outline" onClick={() => setStep("discuss")}><ArrowLeft aria-hidden /> Back</Button>
    </div>
  );

  function disabledDate(date: Date) {
    const value = localDay(date);
    if (value < calendar.today || value > calendar.lastDay) return true;
    const override = calendar.overrides.find((item) => item.day === value);
    return override ? override.kind !== "open" : !calendar.working_days.includes(date.getDay());
  }
  const selectedDate = day ? new Date(`${day}T12:00:00`) : undefined;
  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => setStep("discuss")}><ArrowLeft aria-hidden /> Back</Button>
      <div>
        <h2 className="text-3xl font-semibold">Choose your session.</h2>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><Clock3 className="size-4" aria-hidden />{calendar.slot_minutes} minutes · All times WAT (UTC+1)</p>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Calendar mode="single" selected={selectedDate} defaultMonth={new Date(`${calendar.today}T12:00:00`)} startMonth={new Date(`${calendar.today}T12:00:00`)} endMonth={new Date(`${calendar.lastDay}T12:00:00`)} disabled={disabledDate} onSelect={(date) => { setDay(date ? localDay(date) : ""); setSelected(""); mutation.reset(); }} className="mx-auto rounded-md border border-border" />
        <div className="space-y-4">
          <h3 className="font-semibold">{selectedDate ? selectedDate.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "Select a date"}</h3>
          {slots.isFetching && !slots.data ? <p role="status" className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden /> Loading times…</p> : null}
          {slots.isError ? <div role="alert"><p className="text-destructive">Available times couldn’t be loaded.</p><Button variant="ghost" onClick={() => { slots.refetch().catch(() => {}); }}><RefreshCw aria-hidden /> Try again</Button></div> : null}
          {day && slots.data?.length === 0 ? <p role="status" className="text-muted-foreground">No times available on this date. Please choose another day.</p> : null}
          <div className="grid grid-cols-2 gap-2">
            {slots.data?.map((slot) => <Button key={slot.starts_at} variant={selected === slot.starts_at ? "default" : "outline"} aria-pressed={selected === slot.starts_at} onClick={() => { setSelected(slot.starts_at); mutation.reset(); }}>{formatBookingTime(slot.starts_at)}</Button>)}
          </div>
        </div>
      </div>
      {mutation.isError || mutation.data?.ok === false ? <p role="alert" className="text-sm text-destructive">{mutation.data?.ok === false && mutation.data.reason === "unavailable" ? "That time is no longer available. Please choose another session." : "Your session couldn’t be booked. Please try again."}</p> : null}
      <Button className="w-full sm:w-auto" disabled={!selected || mutation.isPending || !slots.data?.some((slot) => slot.starts_at === selected)} onClick={() => mutation.mutate({ data: { enquiryId, token, startsAt: selected } })}>
        {mutation.isPending ? <Loader2 className="animate-spin" aria-hidden /> : <CalendarDays aria-hidden />}{mutation.isPending ? "Confirming…" : "Confirm session"}
      </Button>
    </div>
  );
}

function localDay(date: Date) {
  return `${String(date.getFullYear())}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}