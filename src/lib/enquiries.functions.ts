import { createServerFn } from "@tanstack/react-start";
import { contactSchema, projectEnquirySchema } from "./enquiry-schema";

export const submitProjectEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => projectEnquirySchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: enquiry, error } = await supabaseAdmin.from("enquiries").insert({
      full_name: data.fullName,
      email: data.email,
      organisation: data.organisation || null,
      project_type: data.projectType,
    }).select("id, booking_token").single();
    if (error) {
      console.error("project enquiry insert failed", { code: error.code });
      return { ok: false as const };
    }
    if (!enquiry) {
      console.error("project enquiry insert returned no row");
      return { ok: false as const };
    }
    return { ok: true as const, enquiryId: enquiry.id, token: enquiry.booking_token };
  });

export const submitContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").insert({
      full_name: data.fullName,
      email: data.email,
      subject: data.subject || null,
      message: data.message,
    });
    if (error) {
      console.error("contact message insert failed", { code: error.code });
      return { ok: false as const };
    }
    return { ok: true as const };
  });
