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

import { getBookingCalendar, getBookingSlots } from "./bookings.functions";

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
    expect(mocks.rpc).toHaveBeenCalledWith("available_booking_dates", {
      p_start_day: expect.any(String),
      p_end_day: expect.any(String),
    });
  });

  it("returns only saved, available times for the selected date", async () => {
    const slots = [{ starts_at: "2026-12-15T09:30:00+00:00", ends_at: "2026-12-15T10:15:00+00:00" }];
    mocks.rpc.mockResolvedValue({ data: slots, error: null });

    await expect(runInputHandler(getBookingSlots, { day: "2026-12-15" })).resolves.toEqual(slots);
    expect(mocks.rpc).toHaveBeenCalledWith("available_booking_slots", { p_day: "2026-12-15" });
  });
});
