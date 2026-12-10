import { createFileRoute } from "@tanstack/react-router";
import { FinalCta } from "@/components/site/FinalCta";
import { MockFor } from "@/components/site/MockFor";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SOLUTIONS } from "@/lib/content";

export const Route = createFileRoute("/solutions")({
  head: () => ({
    meta: [
      { title: "Solutions — Rexolve Agency" },
      { name: "description", content: "Common business problems and the kinds of digital systems Rexolve can develop to solve them." },
      { property: "og:title", content: "Solutions — Rexolve Agency" },
      { property: "og:description", content: "Common business problems and the kinds of digital systems Rexolve can develop to solve them." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Solutions,
});

function Solutions() {
  return (
    <>
      <PageHero eyebrow="Solutions" title={<>Start with the problem. <span className="text-gradient">End with a system.</span></>}>
        Here are some common challenges, and examples of what Rexolve can develop to address them. Every solution is
        shaped around the business it serves.
      </PageHero>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {SOLUTIONS.map((s, i) => (
          <section key={s.key} aria-labelledby={`sol-${s.key}`} className="border-t border-border py-20">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <Reveal className={i % 2 ? "lg:order-2" : ""}>
                <span className="font-mono text-sm text-muted-foreground">0{i + 1} / 0{SOLUTIONS.length}</span>
                <h2 id={`sol-${s.key}`} className="mt-4 text-3xl font-semibold sm:text-5xl">{s.title}</h2>
                <div className="mt-10 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-destructive">The problem</p>
                    <p className="mt-2 text-lg text-muted-foreground">{s.problem}</p>
                  </div>
                  <div className="h-px w-16 bg-[image:var(--gradient-primary)]" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary-glow">A potential solution</p>
                    <p className="mt-2 font-display text-2xl">{s.solution}</p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={120}>
                <div className="relative">
                  <div className="pointer-events-none absolute -inset-10 bg-[image:var(--glow-primary)] opacity-40" aria-hidden />
                  <div className="relative">
                    <MockFor kind={s.key} />
                    <p className="mt-3 text-center text-xs text-muted-foreground">Illustrative concept — an example of what Rexolve can develop.</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        ))}
      </div>
      <FinalCta title="Don't see your problem here? Tell us what you need." button="Start a Project" />
    </>
  );
}
