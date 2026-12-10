import { z } from "zod";

export const PROJECT_TYPES = [
  "Custom Software",
  "SaaS Development",
  "Business Automation",
  "Digital Systems",
  "Not Sure Yet",
] as const;

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const projectEnquirySchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your full name.").max(120),
  email: z.string().trim().min(1, "Please enter your email address.").email("Please enter a valid email address.").max(200),
  organisation: optionalText(160),
  projectType: z.enum(PROJECT_TYPES, { message: "Please choose a project type." }),
  challenge: z.string().trim().min(10, "Please describe your challenge (at least 10 characters).").max(5000),
  desiredSolution: z.string().trim().min(10, "Please tell us what the solution should do (at least 10 characters).").max(5000),
  additionalInfo: optionalText(5000),
});
export type ProjectEnquiry = z.infer<typeof projectEnquirySchema>;

export const contactSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().min(1, "Please enter your email address.").email("Please enter a valid email address.").max(200),
  subject: optionalText(200),
  message: z.string().trim().min(10, "Please write a message (at least 10 characters).").max(5000),
});
export type ContactMessage = z.infer<typeof contactSchema>;

/** Turns a zod error into a field -> first message map. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
