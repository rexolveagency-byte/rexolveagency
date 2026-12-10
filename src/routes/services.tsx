import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { CtaLink } from "@/components/site/CtaLink";
import { FinalCta } from "@/components/site/FinalCta";
import { MockFor } from "@/components/site/MockFor";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SERVICES } from "@/lib/content";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Rexolve Agency" },
      { name: "description", content: "Custom software development, SaaS development, business automation and digital systems development." },
      { property: "og:title", content: "Services — Rexolve Agency" },
      { property: "og:description", content: "Custom software development, SaaS development, business automation and digital systems development." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Services,
});

const MOCK: Record<string, string> = {
  "custom-software": "staff",
  saas: "saas",
  automation: "orders",
  "digital-systems": "overview",
};

function Services() {
  return (
    <>
      <PageHero eyebrow="Services" title={<>Four ways we turn problems into <span className="text-gradient">working software.</span></>}>
        Every engagement starts with your challenge. These are the disciplines we bring to solving it.
      </PageHero>
      <div className="mx-auto max-w-7xl space-y-8 px-5 pb-8 sm:px-8">
        {SERVICES.map((s, i) => (
          <section key={s.slug} id={s.slug} className="scroll-mt-28">
            <Reveal>
              <div className="grid items-center gap-10 rounded-[2rem] border border-border bg-card p-6 sm:p-12 lg:grid-cols-2">
                <div className={i % 2 ? "lg:order-2" : ""}>
                  <span className="font-mono text-sm text-primary-glow">0{i + 1}</span>
                  <h2 className="mt-4 text-3xl font-semibold sm:text-5xl">{s.title}</h2>
                  <p className="mt-4 font-display text-xl text-foreground/90">{s.line}</p>
                  <p className="mt-5 text-muted-foreground">{s.body}</p>
                  <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                    {s.examples.map((e) => (
                      <li key={e} className="flex items-start gap-2.5 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary-glow" aria-hidden />
                        {e}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10">
                    <CtaLink to="/start-a-project">Discuss your project</CtaLink>
                  </div>
                </div>
                <div className="rounded-3xl bg-background/60 p-4 sm:p-8">
                  <MockFor kind={MOCK[s.slug] ?? "overview"} />
                </div>
              </div>
            </Reveal>
          </section>
        ))}
      </div>
      <FinalCta title="Have a challenge that doesn't fit into a box?" button="Tell Us About It" />
    </>
  );
}
