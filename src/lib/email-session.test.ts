import { describe, expect, it } from "vitest";
import { createGmailComposeUrl } from "./email-session";

describe("Gmail session compose", () => {
  it("encodes the recipient, subject and actual session details", () => {
    const url = createGmailComposeUrl({
      email: "visitor+test@example.com",
      sessionName: "SaaS Development",
      startsAt: "2026-12-14T09:00:00Z",
    });
    const parsed = new URL(url);

    expect(parsed.origin + parsed.pathname).toBe("https://mail.google.com/mail/");
    expect(parsed.searchParams.get("view")).toBe("cm");
    expect(parsed.searchParams.get("to")).toBe("visitor+test@example.com");
    expect(parsed.searchParams.get("su")).toBe("Your Live Session Has Been Booked");
    expect(parsed.searchParams.get("body")).toContain("Session: SaaS Development");
    expect(parsed.searchParams.get("body")).toContain("Date: Monday, 14 December 2026");
    expect(parsed.searchParams.get("body")).toContain("Time: 10:00 am");
    expect(parsed.searchParams.get("body")).toContain("[Insert meeting link here]");
  });
});
