import { formatBookingDate, formatBookingTime } from "./booking-schema";

export function createGmailComposeUrl({
  email,
  sessionName,
  startsAt,
}: {
  email: string;
  sessionName: string;
  startsAt: string;
  endsAt?: string | null;
}) {
  const body = [
    "Hello,",
    "",
    "Your live session has been booked successfully.",
    "",
    "Here are your session details:",
    "",
    `Session: ${sessionName}`,
    `Date: ${formatBookingDate(startsAt)}`,
    `Time: ${formatBookingTime(startsAt)}`,
    "",
    "Meeting Link:",
    "[Insert meeting link here]",
    "",
    "We look forward to seeing you!",
    "",
    "Best regards,",
    "Rexolve Agency",
  ].join("\n");

  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: email,
    su: "Your Live Session Has Been Booked",
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
