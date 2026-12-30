import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
  select: vi.fn(),
  single: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({
      handler: (handler: (input: unknown) => unknown) => handler,
    }),
    handler: (handler: (input: unknown) => unknown) => handler,
  }),
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: mocks.from },
}));

import { submitContactMessage, submitProjectEnquiry } from "./enquiries.functions";

function runHandler(data: unknown) {
  const handler: unknown = submitProjectEnquiry;
  if (typeof handler !== "function") throw new Error("Missing server handler");
  return handler({ data });
}

function runContactHandler(data: unknown) {
  const handler: unknown = submitContactMessage;
  if (typeof handler !== "function") throw new Error("Missing server handler");
  return handler({ data });
}

describe("Project enquiry submission", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({ insert: mocks.insert });
    mocks.insert.mockReturnValue({ select: mocks.select });
    mocks.select.mockReturnValue({ single: mocks.single });
  });

  it("returns the private booking capability after saving the enquiry", async () => {
    mocks.single.mockResolvedValue({
      data: { id: "enquiry-id", booking_token: "booking-token" },
      error: null,
    });

    await expect(
      runHandler({
        fullName: "Visitor",
        email: "visitor@example.com",
        organisation: "",
        projectType: "SaaS Development",
      }),
    ).resolves.toEqual({ ok: true, enquiryId: "enquiry-id", token: "booking-token" });

    expect(mocks.from).toHaveBeenCalledWith("enquiries");
    expect(mocks.insert).toHaveBeenCalledWith({
      full_name: "Visitor",
      email: "visitor@example.com",
      organisation: null,
      project_type: "SaaS Development",
    });
  });

  it("returns a safe failure and logs only the Supabase error code", async () => {
    const error = {
      code: "PGRST205",
      message: "relation missing",
      details: "visitor@example.com",
      hint: "private details",
    };
    mocks.single.mockResolvedValue({ data: null, error });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(
      runHandler({
        fullName: "Visitor",
        email: "visitor@example.com",
        organisation: "",
        projectType: "SaaS Development",
      }),
    ).resolves.toEqual({ ok: false });

    expect(errorSpy).toHaveBeenCalledWith("project enquiry insert failed", { code: "PGRST205" });
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain("visitor@example.com");
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain("private details");
    errorSpy.mockRestore();
  });

  it("does not include contact message content in failure logs", async () => {
    mocks.insert.mockResolvedValue({
      error: { code: "42501", message: "private message text" },
    });
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(
      runContactHandler({
        fullName: "Visitor",
        email: "visitor@example.com",
        subject: "Project question",
        message: "Private enquiry details",
      }),
    ).resolves.toEqual({ ok: false });

    expect(errorSpy).toHaveBeenCalledWith("contact message insert failed", { code: "42501" });
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain("Private enquiry details");
    errorSpy.mockRestore();
  });
});
