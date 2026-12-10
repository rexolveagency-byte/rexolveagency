import { createFileRoute } from "@tanstack/react-router";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero, SectionLabel } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Rexolve Agency" },
      { name: "description", content: "Rexolve Agency builds practical software and digital systems around the real challenges businesses face." },
      { property: "og:title", content: "About — Rexolve Agency" },
      { property: "og:description", content: "Rexolve Agency builds practical software and digital systems around the real challenges businesses face." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const PILLARS = [
  ["Our Mission", "To help businesses overcome challenges and improve their operations through practical, innovative and reliable software solutions."],
  ["Our Vision", "To become a trusted software solutions and SaaS development company, building digital products and systems that make a meaningful difference."],
  ["Our Philosophy", "We believe the best software begins with understanding the problem. Technology is not the starting point. The solution is."],
] as const;

function About() {
  return (
    <>
      <PageHero eyebrow="About Rexolve" title={<>Building solutions for the way <span className="text-gradient">businesses work.</span></>}>
        Rexolve Agency was built around a simple idea: technology should solve real problems. We work to understand
        the challenges businesses face and develop practical software and digital systems that make their operations
        more effective.
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {PILLARS.map(([t, d], i) => (
            <Reveal key={t} delay={i * 100} className="h-full">
              <article className={`h-full rounded-3xl border border-border p-8 sm:p-10 ${i === 2 ? "bg-accent" : "bg-card"}`}>
                <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-primary-glow">{t}</h2>
                <p className="mt-6 font-display text-2xl leading-snug">{d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2">
        <Reveal>
          <SectionLabel>What makes our approach different</SectionLabel>
          <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">Understanding first. Software second.</h2>
        </Reveal>
        <Reveal delay={120} className="space-y-6 text-lg text-muted-foreground">
          <p>
            Many projects start with a technology and look for a problem to fit it. We work the other way around. Before
            deciding what should be built, we take the time to understand each challenge: how the business operates,
            where time is lost, and what a better outcome looks like.
          </p>
          <p>
            Only then do we decide on the right solution — whether that is a custom application, a SaaS platform, an
            automated workflow or a connected system. The result is software with a clear reason to exist.
          </p>
        </Reveal>
      </section>
      <FinalCta title="Have a challenge in mind?" text="Tell us about it. We'll start by listening." button="Start a Project" />
    </>
  );
}
