import { describe, expect, it } from "vitest";
import { projectEnquirySchema } from "./enquiry-schema";
import { bookingRequestSchema, bookingResultSchema, formatBookingTime } from "./booking-schema";

describe("Short project enquiry", () => {
  const enquiry = { fullName: "Booking Test", email: "booking-test@example.com", projectType: "Custom Software" };
  it("accepts an enquiry without a challenge", () => {
    expect(projectEnquirySchema.safeParse(enquiry).success).toBe(true);
  });
  it("accepts an enquiry without a desired solution", () => {
    expect(projectEnquirySchema.parse(enquiry)).not.toHaveProperty("desiredSolution");
  });
  it("does not store additional information", () => {
    expect(projectEnquirySchema.parse({ ...enquiry, additionalInfo: "Removed field" })).not.toHaveProperty("additionalInfo");
  });
  it("requires a valid email", () => {
    expect(projectEnquirySchema.safeParse({ ...enquiry, email: "invalid" }).success).toBe(false);
  });
});

describe("Booking safety", () => {
  it("requires the enquiry booking capability", () => {
    expect(bookingRequestSchema.safeParse({ enquiryId: "00000000-0000-4000-8000-000000000001", startsAt: "2026-12-14T09:00:00Z" }).success).toBe(false);
  });
  it("shows UTC times in WAT", () => {
    expect(formatBookingTime("2026-12-14T09:00:00Z")).toBe("10:00 am");
  });
  it("accepts a confirmed individual appointment without an end time", () => {
    expect(bookingResultSchema.parse({
      ok: true,
      id: "00000000-0000-4000-8000-000000000001",
      startsAt: "2026-12-14T09:00:00Z",
      endsAt: null,
    })).toMatchObject({ ok: true, endsAt: null });
  });
});