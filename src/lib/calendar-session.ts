function isoStamp(value: string) {
  return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function getEndTime(startsAt: string, endsAt?: string | null) {
  const start = new Date(startsAt);
  const end = endsAt ? new Date(endsAt) : null;
  if (end && Number.isFinite(end.getTime()) && end > start) return end.toISOString();
  return new Date(start.getTime() + 60 * 60 * 1000).toISOString();
}

export function createSessionCalendar({
  id,
  startsAt,
  endsAt,
  meetingLink,
}: {
  id: string;
  startsAt: string;
  endsAt?: string | null;
  meetingLink?: string | null;
}) {
  const end = getEndTime(startsAt, endsAt);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rexolve Agency//Live Session//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(id)}@rexolveagency`,
    `DTSTAMP:${isoStamp(new Date().toISOString())}`,
    `DTSTART:${isoStamp(startsAt)}`,
    `DTEND:${isoStamp(end)}`,
    "SUMMARY:Live Session with Rexolve Agency",
    "DESCRIPTION:Your live session with Rexolve Agency is confirmed.",
  ];
  if (meetingLink?.trim()) lines.push(`LOCATION:${escapeIcs(meetingLink.trim())}`);
  lines.push("STATUS:CONFIRMED", "END:VEVENT", "END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}

export function createGoogleCalendarUrl({
  startsAt,
  endsAt,
  meetingLink,
}: {
  startsAt: string;
  endsAt?: string | null;
  meetingLink?: string | null;
}) {
  const end = getEndTime(startsAt, endsAt);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Live Session with Rexolve Agency",
    dates: `${isoStamp(startsAt)}/${isoStamp(end)}`,
    details: "Your live session with Rexolve Agency is confirmed.",
  });
  if (meetingLink?.trim()) params.set("location", meetingLink.trim());
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
