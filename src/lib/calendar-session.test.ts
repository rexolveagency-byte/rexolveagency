import { describe, expect, it } from "vitest";
import { createGoogleCalendarUrl, createSessionCalendar } from "./calendar-session";

describe("Session calendar events", () => {
  it("downloads an .ics event with confirmed booking details", () => {
    const ics = createSessionCalendar({
      id: "00000000-0000-4000-8000-000000000001",
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: "2026-12-14T10:00:00Z",
      meetingLink: "https://meet.google.com/example",
    });

    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Live Session with Rexolve Agency");
    expect(ics).toContain("DTSTART:20261214T090000Z");
    expect(ics).toContain("DTEND:20261214T100000Z");
    expect(ics).toContain("LOCATION:https://meet.google.com/example");
  });

  it("uses a 60-minute fallback for individual appointments without an end time", () => {
    const ics = createSessionCalendar({
      id: "00000000-0000-4000-8000-000000000001",
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: null,
    });
    expect(ics).toContain("DTSTART:20261214T090000Z");
    expect(ics).toContain("DTEND:20261214T100000Z");
  });

  it("uses a 60-minute fallback when the existing end time is invalid", () => {
    const ics = createSessionCalendar({
      id: "00000000-0000-4000-8000-000000000001",
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: "2026-12-14T08:30:00Z",
    });
    expect(ics).toContain("DTEND:20261214T100000Z");
  });

  it("creates an encoded Google Calendar URL", () => {
    const url = new URL(createGoogleCalendarUrl({
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: "2026-12-14T10:00:00Z",
    }));
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("text")).toBe("Live Session with Rexolve Agency");
    expect(url.searchParams.get("dates")).toBe("20261214T090000Z/20261214T100000Z");
  });

  it("uses the same 60-minute fallback in Google Calendar", () => {
    const url = new URL(createGoogleCalendarUrl({
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: null,
    }));
    expect(url.searchParams.get("dates")).toBe("20261214T090000Z/20261214T100000Z");
  });
});
