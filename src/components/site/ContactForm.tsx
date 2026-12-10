import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { submitContactMessage } from "@/lib/enquiries.functions";
import { contactSchema, fieldErrors } from "@/lib/enquiry-schema";
import { Field, inputClass } from "./Field";
import { SuccessPanel } from "./FormStatus";

export function ContactForm() {
  const submit = useServerFn(submitContactMessage);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({ mutationFn: submit });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = contactSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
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
        title="Message received."
        text="Thanks for getting in touch. Your message has been saved and we'll reply by email."
        onReset={() => mutation.reset()}
      />
    );
  }

  const aria = (k: string) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  return (
    <form noValidate onSubmit={onSubmit} className="glass space-y-6 rounded-3xl p-6 sm:p-10">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="fullName" label="Name" error={errors["fullName"]}>
          <input id="fullName" name="fullName" autoComplete="name" className={inputClass} {...aria("fullName")} />
        </Field>
        <Field id="email" label="Email Address" error={errors["email"]}>
          <input id="email" name="email" type="email" autoComplete="email" className={inputClass} {...aria("email")} />
        </Field>
      </div>
      <Field id="subject" label="Subject" optional>
        <input id="subject" name="subject" className={inputClass} />
      </Field>
      <Field id="message" label="Message" error={errors["message"]}>
        <textarea id="message" name="message" rows={6} className={inputClass} {...aria("message")} />
      </Field>
      {mutation.isError || mutation.data?.ok === false ? (
        <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Your message couldn't be sent. Please try again in a moment.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary-glow disabled:opacity-60 sm:w-auto"
      >
        {mutation.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {mutation.isPending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
