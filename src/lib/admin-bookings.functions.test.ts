import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), header: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ middleware: () => ({ handler: (handler: (input: unknown) => unknown) => handler }) }),
}));
vi.mock("@tanstack/react-start/server", () => ({ setResponseHeader: mocks.header }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
import { getAdminBookings } from "./admin-bookings.functions";

// The mock runs the server handler directly; authentication itself is checked in the browser.
async function runHandler() {
  const handler: unknown = getAdminBookings;
  if (typeof handler !== "function") throw new Error("Missing server handler");
  return handler({ context: { userId: "admin-user", supabase: { rpc: mocks.rpc, from: mocks.from } } });
}

describe("Private admin session access", () => {
  beforeEach(() => vi.clearAllMocks());
  it("does not read booking details for a non-admin", async () => {
    mocks.rpc.mockResolvedValue({ data: false, error: null });
    await expect(runHandler()).rejects.toThrow("Admin access is required");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("lets admins read booked session details", async () => {
    mocks.rpc.mockResolvedValue({ data: true, error: null });
    const sessions = [{ id: "session", full_name: "Visitor", organisation: "Company", email: "visitor@example.com", project_type: "SaaS", starts_at: "2026-12-14T12:00:00Z", ends_at: "2026-12-14T13:00:00Z", status: "confirmed" }];
    mocks.from.mockReturnValue({ select: () => ({ order: () => Promise.resolve({ data: sessions, error: null }) }) });
    await expect(runHandler()).resolves.toEqual(sessions);
    expect(mocks.rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-user", _role: "admin" });
    expect(mocks.header).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  });
});