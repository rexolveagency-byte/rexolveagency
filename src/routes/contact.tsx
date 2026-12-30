import { createFileRoute } from "@tanstack/react-router";
import { ContactForm } from "@/components/site/ContactForm";
import { CtaLink } from "@/components/site/CtaLink";
import { PageHero } from "@/components/site/PageHero";
import { CONTACT_EMAIL } from "@/lib/contact";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Rexolve Agency" },
      { name: "description", content: "Have a question, an idea or a business challenge? Get in touch with Rexolve Agency." },
      { property: "og:title", content: "Contact — Rexolve Agency" },
      { property: "og:description", content: "Have a question, an idea or a business challenge? Get in touch with Rexolve Agency." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let's start a <span className="text-gradient">conversation.</span></>}>
        Have a question, an idea or a business challenge? We'd like to hear about it.
      </PageHero>
      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-28 sm:px-8 lg:grid-cols-[1.5fr_1fr]">
        <ContactForm />
        <aside className="space-y-6">
          <div className="rounded-3xl border border-border bg-card p-8">
            <h2 className="text-xl font-semibold">Have a project in mind?</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Our project enquiry form helps you describe your challenge in a little more detail.
            </p>
            <div className="mt-6">
              <CtaLink to="/start-a-project">Start a Project</CtaLink>
            </div>
          </div>
          <div className="rounded-3xl border border-border p-8">
            <h2 className="text-xl font-semibold">Email</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Email us at{" "}
              <a className="text-primary-glow underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
              . You can also use the form to send us a message.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}
