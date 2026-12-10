import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { submitProjectEnquiry } from "@/lib/enquiries.functions";
import { fieldErrors, PROJECT_TYPES, projectEnquirySchema } from "@/lib/enquiry-schema";
import { Field, inputClass } from "./Field";
import { SuccessPanel } from "./FormStatus";

export function ProjectForm() {
  const submit = useServerFn(submitProjectEnquiry);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({ mutationFn: submit });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = projectEnquirySchema.safeParse(raw);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    mutation.mutate({ data: parsed.data });
  }

  if (mutation.data?.ok) {
    return (
      <SuccessPanel
        title="Thank you — we've received it."
        text="Your project enquiry has been saved. We'll review your challenge and get back to you by email."
        onReset={() => mutation.reset()}
      />
    );
  }

  const err = (k: string) => errors[k];
  const aria = (k: string) => ({
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `${k}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="glass space-y-6 rounded-3xl p-6 sm:p-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="fullName" label="Full Name" error={err("fullName")}>
          <input id="fullName" name="fullName" autoComplete="name" className={inputClass} {...aria("fullName")} />
        </Field>
        <Field id="email" label="Email Address" error={err("email")}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputClass} {...aria("email")} />
        </Field>
        <Field id="organisation" label="Business / Organisation Name" optional>
          <input id="organisation" name="organisation" autoComplete="organization" className={inputClass} />
        </Field>
        <Field id="projectType" label="Project Type" error={err("projectType")}>
          <select id="projectType" name="projectType" defaultValue="" className={inputClass} {...aria("projectType")}>
            <option value="" disabled>
              Choose one
            </option>
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="challenge" label="Tell Us About Your Challenge" error={err("challenge")}>
        <textarea id="challenge" name="challenge" rows={5} className={inputClass} placeholder="What's slowing your business down?" {...aria("challenge")} />
      </Field>
      <Field id="desiredSolution" label="What Would You Like the Solution to Do?" error={err("desiredSolution")}>
        <textarea id="desiredSolution" name="desiredSolution" rows={4} className={inputClass} {...aria("desiredSolution")} />
      </Field>
      <Field id="additionalInfo" label="Additional Information" optional>
        <textarea id="additionalInfo" name="additionalInfo" rows={3} className={inputClass} />
      </Field>
      {mutation.isError || mutation.data?.ok === false ? (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your enquiry couldn't be sent. Please try again in a moment.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary-glow disabled:opacity-60 sm:w-auto"
      >
        {mutation.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {mutation.isPending ? "Sending…" : "Send Project Enquiry"}
      </button>
    </form>
  );
}
