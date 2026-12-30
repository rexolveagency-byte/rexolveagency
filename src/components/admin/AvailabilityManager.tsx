import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  deleteAdminAvailabilityTime,
  getAdminAvailability,
  saveAdminAvailabilityTimes,
  setAdminAvailabilityDate,
  setAdminBookingsOpen,
} from "@/lib/admin-availability.functions";

function dayString(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function timeLabel(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, hours, minutes)));
}

export function AvailabilityManager() {
  const [today] = useState(() => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date()));
  const currentMonth = startOfMonth(new Date(`${today}T12:00:00`));
  const [month, setMonth] = useState(currentMonth);
  const [selectedDay, setSelectedDay] = useState(today);
  const [time, setTime] = useState("");
  const [draftsByDay, setDraftsByDay] = useState<Record<string, string[]>>({});
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  const fetchAvailability = useServerFn(getAdminAvailability);
  const updateBookingsOpen = useServerFn(setAdminBookingsOpen);
  const updateDate = useServerFn(setAdminAvailabilityDate);
  const saveTimes = useServerFn(saveAdminAvailabilityTimes);
  const removeTime = useServerFn(deleteAdminAvailabilityTime);
  const startDay = dayString(month);
  const endDay = dayString(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const availability = useQuery({
    queryKey: ["admin-availability", startDay, endDay],
    queryFn: () => fetchAvailability({ data: { startDay, endDay } }),
    staleTime: 0,
  });
  const dates = availability.data?.dates ?? [];
  const slots = availability.data?.slots ?? [];
  const dateOverride = dates.find((item) => item.day === selectedDay);
  const selectedSlots = slots.filter((slot) => slot.day === selectedDay);
  const pendingTimes = draftsByDay[selectedDay] ?? [];
  const isOpen = dateOverride?.kind === "open";
  const isPast = selectedDay < today;

  const invalidateAvailability = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-availability"] });
  };

  const bookingsOpenMutation = useMutation({
    mutationFn: updateBookingsOpen,
    onSuccess: invalidateAvailability,
    onError: (reason) => setError(reason instanceof Error ? reason.message : "Booking availability could not be updated."),
  });
  const dateMutation = useMutation({
    mutationFn: updateDate,
    onSuccess: invalidateAvailability,
    onError: (reason) => setError(reason instanceof Error ? reason.message : "Date availability could not be updated."),
  });
  const timesMutation = useMutation({
    mutationFn: saveTimes,
    onSuccess: async () => {
      setDraftsByDay((current) => ({ ...current, [selectedDay]: [] }));
      setError("");
      await invalidateAvailability();
    },
    onError: (reason) => setError(reason instanceof Error ? reason.message : "Availability times could not be saved."),
  });
  const deleteMutation = useMutation({
    mutationFn: removeTime,
    onSuccess: async () => {
      setError("");
      await invalidateAvailability();
    },
    onError: (reason) => setError(reason instanceof Error ? reason.message : "Availability time could not be removed."),
  });

  function changeMonth(offset: number) {
    const next = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    if (next < currentMonth) return;
    setMonth(next);
    setSelectedDay(next.getTime() === currentMonth.getTime() ? today : dayString(next));
    setTime("");
    setError("");
  }

  function addPendingTime(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!time) {
      setError("Choose a time to add.");
      return;
    }
    if (selectedSlots.some((slot) => slot.starts_at.slice(0, 5) === time) || pendingTimes.includes(time)) {
      setError("That time is already configured for this date.");
      return;
    }
    setDraftsByDay((current) => ({ ...current, [selectedDay]: [...pendingTimes, time].toSorted() }));
    setTime("");
    setError("");
  }

  return (
    <section className="mt-10 rounded-3xl border border-border bg-card p-5 sm:p-8" aria-labelledby="availability-heading">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">Calendar controls</p>
          <h2 id="availability-heading" className="mt-2 font-display text-2xl font-semibold">Booking availability</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Only dates and times you add here are offered to visitors. Times are WAT (UTC+1).</p>
        </div>
        {availability.data ? (
          <div className="flex items-center gap-3">
            <Switch
              id="bookings-open"
              checked={availability.data.bookingsOpen}
              disabled={bookingsOpenMutation.isPending}
              onCheckedChange={(open) => {
                setError("");
                bookingsOpenMutation.mutate({ data: { open } });
              }}
            />
            <Label htmlFor="bookings-open">{availability.data.bookingsOpen ? "Bookings open" : "Bookings closed"}</Label>
          </div>
        ) : null}
      </div>

      {error ? <p role="alert" className="mt-5 text-sm text-destructive">{error}</p> : null}
      {availability.isPending ? <p role="status" className="mt-6 text-sm text-muted-foreground">Loading availability…</p> : null}
      {availability.isError ? (
        <div className="mt-6">
          <p role="alert" className="text-sm text-destructive">Availability could not be loaded.</p>
          <Button className="mt-3" variant="outline" onClick={() => { void availability.refetch(); }}>Try again</Button>
        </div>
      ) : null}

      {availability.data ? (
        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <Button variant="outline" size="sm" disabled={month <= currentMonth || timesMutation.isPending} onClick={() => changeMonth(-1)} aria-label="Previous month">
                <ChevronLeft aria-hidden /> Previous
              </Button>
              <p className="font-medium" aria-live="polite">
                {month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
              </p>
              <Button variant="outline" size="sm" disabled={timesMutation.isPending} onClick={() => changeMonth(1)} aria-label="Next month">
                Next <ChevronRight aria-hidden />
              </Button>
            </div>
            <Calendar
              mode="single"
              hideNavigation
              month={month}
              onMonthChange={setMonth}
              selected={new Date(`${selectedDay}T12:00:00`)}
              onSelect={(date) => {
                if (!date) return;
                setSelectedDay(dayString(date));
                setTime("");
                setError("");
              }}
              disabled={(date) => dayString(date) < today || timesMutation.isPending}
              modifiers={{
                openDate: (date) => dates.some((item) => item.day === dayString(date) && item.kind === "open"),
                closedDate: (date) => dates.some((item) => item.day === dayString(date) && item.kind !== "open"),
              }}
              modifiersClassNames={{
                openDate: "font-semibold text-primary",
                closedDate: "text-muted-foreground",
              }}
              className="mx-auto rounded-md border border-border"
            />
            <p className="mt-3 text-xs text-muted-foreground">Highlighted dates are open. Closed dates and dates without saved slots are not offered to visitors.</p>
          </div>

          <div className="space-y-5">
            <div className="rounded-2xl border border-border p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{new Date(`${selectedDay}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{isOpen ? "This date is open for visitors." : "This date is closed to visitors."}</p>
                </div>
                <Button
                  type="button"
                  variant={isOpen ? "outline" : "default"}
                  disabled={isPast || dateMutation.isPending}
                  onClick={() => {
                    setError("");
                    dateMutation.mutate({ data: { day: selectedDay, isOpen: !isOpen } });
                  }}
                >
                  {isOpen ? "Close date" : "Open date"}
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">Time slots</h3>
                <span className="text-xs text-muted-foreground">{selectedSlots.length} configured</span>
              </div>
              {selectedSlots.length ? (
                <ul className="mt-4 divide-y divide-border">
                  {selectedSlots.map((slot) => (
                    <li key={slot.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <span className="text-sm">{timeLabel(slot.starts_at)} WAT</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={isPast || deleteMutation.isPending}
                        onClick={() => {
                          setError("");
                          deleteMutation.mutate({ data: { id: slot.id } });
                        }}
                      >
                        Remove
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-4 text-sm text-muted-foreground">No times configured for this date.</p>}

              <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={addPendingTime}>
                <label className="space-y-1.5 text-sm">
                  <span>Add appointment time</span>
                  <Input type="time" step={60} value={time} disabled={isPast || timesMutation.isPending} onChange={(event) => setTime(event.target.value)} required />
                </label>
                <Button type="submit" variant="outline" disabled={isPast || timesMutation.isPending}>Add time</Button>
              </form>

              {pendingTimes.length ? (
                <div className="mt-5 rounded-xl bg-muted/40 p-4">
                  <h4 className="text-sm font-medium">Unsaved times</h4>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {pendingTimes.map((pendingTime) => (
                      <li key={pendingTime}>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={timesMutation.isPending}
                          onClick={() => setDraftsByDay((current) => ({
                            ...current,
                            [selectedDay]: pendingTimes.filter((value) => value !== pendingTime),
                          }))}
                          aria-label={`Remove unsaved time ${timeLabel(pendingTime)}`}
                        >
                          {timeLabel(pendingTime)} ×
                        </Button>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="mt-4"
                    type="button"
                    disabled={isPast || timesMutation.isPending}
                    onClick={() => {
                      setError("");
                      timesMutation.mutate({ data: { day: selectedDay, times: pendingTimes } });
                    }}
                  >
                    {timesMutation.isPending ? "Saving…" : `Save ${pendingTimes.length} ${pendingTimes.length === 1 ? "time" : "times"}`}
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
