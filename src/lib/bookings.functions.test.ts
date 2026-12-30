import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (validate: (input: unknown) => unknown) => ({
      handler: (handler: (input: unknown) => unknown) => (input: { data: unknown }) =>
        handler({ ...input, data: validate(input.data) }),
    }),
    handler: (handler: (input: unknown) => unknown) => handler,
  }),
}));
vi.mock("@tanstack/react-query", () => ({ queryOptions: (options: unknown) => options }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: mocks.from, rpc: mocks.rpc },
}));

import { confirmBooking, getBookingCalendar, getBookingSlots } from "./bookings.functions";

function runInputHandler(handlerRef: unknown, data: unknown) {
  if (typeof handlerRef !== "function") throw new Error("Missing server handler");
  return handlerRef({ data });
}

describe("Public booking availability", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ eq: mocks.eq });
    mocks.eq.mockReturnValue({ single: mocks.single });
  });

  it("returns only days provided by the explicit availability RPC", async () => {
    const days = [{ day: "2026-12-15" }, { day: "2026-12-17" }];
    mocks.single.mockResolvedValue({
      data: { bookings_open: true, booking_window_days: 60, timezone: "Africa/Lagos" },
      error: null,
    });
    mocks.rpc.mockResolvedValue({ data: days, error: null });

    await expect(getBookingCalendar()).resolves.toMatchObject({
      bookings_open: true,
      available_days: ["2026-12-15", "2026-12-17"],
    });
    expect(mocks.rpc).toHaveBeenCalledWith("available_booking_days", {
      p_start_day: expect.any(String),
      p_end_day: expect.any(String),
    });
  });

  it("returns individual saved times for the selected date", async () => {
    const times = [{ starts_at: "2026-12-15T09:30:00+00:00" }];
    mocks.rpc.mockResolvedValue({ data: times, error: null });

    await expect(runInputHandler(getBookingSlots, { day: "2026-12-15" })).resolves.toEqual(times);
    expect(mocks.rpc).toHaveBeenCalledWith("available_booking_times", { p_day: "2026-12-15" });
  });

  it("reserves the exact selected date and time without an end time", async () => {
    const request = {
      enquiryId: "00000000-0000-4000-8000-000000000001",
      token: "00000000-0000-4000-8000-000000000002",
      startsAt: "2026-12-15T12:00:00+00:00",
    };
    mocks.rpc.mockResolvedValue({
      data: {
        ok: true,
        id: "00000000-0000-4000-8000-000000000003",
        startsAt: request.startsAt,
        endsAt: null,
      },
      error: null,
    });

    await expect(runInputHandler(confirmBooking, request)).resolves.toMatchObject({
      ok: true,
      startsAt: request.startsAt,
      endsAt: null,
    });
    expect(mocks.rpc).toHaveBeenCalledWith("reserve_booking", {
      p_enquiry_id: request.enquiryId,
      p_token: request.token,
      p_starts_at: request.startsAt,
    });
  });
});
