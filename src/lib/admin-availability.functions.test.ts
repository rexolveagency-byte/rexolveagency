import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  upsert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  header: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    middleware: () => ({
      inputValidator: (validate: (input: unknown) => unknown) => ({
        handler: (handler: (input: unknown) => unknown) => (input: { data: unknown }) =>
          handler({ ...input, data: validate(input.data) }),
      }),
    }),
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: mocks.header }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));

import {
  deleteAdminAvailabilityTime,
  getAdminAvailability,
  saveAdminAvailabilityTimes,
  setAdminAvailabilityDate,
  setAdminBookingsOpen,
} from "./admin-availability.functions";

function runHandler(handlerRef: unknown, data: unknown) {
  if (typeof handlerRef !== "function") throw new Error("Missing server handler");
  return handlerRef({
    data,
    context: { userId: "visitor-user", supabase: { rpc: mocks.rpc, from: mocks.from } },
  });
}

describe("Admin availability authorization", () => {
  beforeEach(() => vi.clearAllMocks());

  it("denies a non-admin before reading availability", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });

    await expect(
      runHandler(getAdminAvailability, { startDay: "2026-12-01", endDay: "2026-12-31" }),
    ).rejects.toThrow("Admin access is required");

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies a non-admin before changing the global booking switch", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });

    await expect(runHandler(setAdminBookingsOpen, { open: true })).rejects.toThrow("Admin access is required");

    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects invalid or repeated times before accessing the database", async () => {
    expect(() =>
      runHandler(saveAdminAvailabilityTimes, {
        day: "2026-12-15",
        times: ["24:00"],
      }),
    ).toThrow();
    expect(() =>
      runHandler(saveAdminAvailabilityTimes, {
        day: "2026-12-15",
        times: ["09:00", "09:00"],
      }),
    ).toThrow();

    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("lets an admin save multiple independent times for a date", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockReturnValue({ upsert: mocks.upsert });
    mocks.upsert.mockResolvedValue({ error: null });

    await expect(
      runHandler(saveAdminAvailabilityTimes, {
        day: "2026-12-15",
        times: ["09:00", "11:00", "13:00"],
      }),
    ).resolves.toEqual({ ok: true });

    expect(mocks.rpc).toHaveBeenCalledWith("has_role", { _user_id: "visitor-user", _role: "admin" });
    expect(mocks.from).toHaveBeenNthCalledWith(1, "date_overrides");
    expect(mocks.upsert).toHaveBeenCalledWith(
      { day: "2026-12-15", kind: "open" },
      { onConflict: "day", ignoreDuplicates: true },
    );
    expect(mocks.from).toHaveBeenNthCalledWith(2, "availability_times");
    expect(mocks.upsert).toHaveBeenNthCalledWith(2, [
      { day: "2026-12-15", starts_at: "09:00" },
      { day: "2026-12-15", starts_at: "11:00" },
      { day: "2026-12-15", starts_at: "13:00" },
    ], { onConflict: "day,starts_at", ignoreDuplicates: true });
  });

  it("does not save a slot when publishing its date fails", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockReturnValue({ upsert: mocks.upsert });
    mocks.upsert.mockResolvedValue({ error: new Error("write denied") });

    await expect(
      runHandler(saveAdminAvailabilityTimes, {
        day: "2026-12-15",
        times: ["10:30"],
      }),
    ).rejects.toThrow("Availability date could not be published");

    expect(mocks.from).toHaveBeenCalledTimes(1);
  });

  it("lets an admin open a date using the existing date override", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
      insert: mocks.insert,
    });
    mocks.insert.mockResolvedValue({ error: null });

    await expect(
      runHandler(setAdminAvailabilityDate, { day: "2026-12-15", isOpen: true }),
    ).resolves.toEqual({ ok: true });

    expect(mocks.insert).toHaveBeenCalledWith({ day: "2026-12-15", kind: "open" });
  });

  it("lets an admin close an existing date without deleting its slots", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { day: "2026-12-15" }, error: null }) }) }),
      update: mocks.update,
    });
    mocks.update.mockReturnValue({ eq: () => Promise.resolve({ error: null }) });

    await expect(
      runHandler(setAdminAvailabilityDate, { day: "2026-12-15", isOpen: false }),
    ).resolves.toEqual({ ok: true });

    expect(mocks.update).toHaveBeenCalledWith({ kind: "blocked" });
    expect(mocks.from).toHaveBeenCalledWith("date_overrides");
  });

  it("lets an admin remove an availability time", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    mocks.from.mockReturnValue({
      delete: () => ({ eq: () => ({ select: () => ({ maybeSingle: () => Promise.resolve({ data: { id: "slot-id" }, error: null }) }) }) }),
    });

    await expect(
      runHandler(deleteAdminAvailabilityTime, { id: "d943e71e-98b0-4dd7-bfa4-fc8d9002c461" }),
    ).resolves.toEqual({ ok: true });
    expect(mocks.from).toHaveBeenCalledWith("availability_times");
  });
});
