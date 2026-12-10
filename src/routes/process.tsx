import { createFileRoute } from "@tanstack/react-router";
import { FinalCta } from "@/components/site/FinalCta";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { PROCESS } from "@/lib/content";

export const Route = createFileRoute("/process")({
  head: () => ({
    meta: [
      { title: "Our Process — Rexolve Agency" },
      { name: "description", content: "Listen, discover, design, build, improve: how Rexolve turns a business challenge into a working solution." },
      { property: "og:title", content: "Our Process — Rexolve Agency" },
      { property: "og:description", content: "Listen, discover, design, build, improve: how Rexolve turns a business challenge into a working solution." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Process,
});

function Process() {
  return (
    <>
      <PageHero eyebrow="Our process" title={<>From first conversation to <span className="text-gradient">working system.</span></>}>
        Five stages that keep every project anchored to the problem it exists to solve.
      </PageHero>
      <section className="mx-auto max-w-5xl px-5 pb-12 sm:px-8">
        <ol className="relative">
          <div className="absolute bottom-0 left-5 top-0 w-px bg-[image:linear-gradient(to_bottom,var(--primary-glow),transparent)] sm:left-1/2" aria-hidden />
          {PROCESS.map((p, i) => (
            <li key={p.n} className="relative pb-20">
              <Reveal>
                <div className={`grid grid-cols-[40px_minmax(0,1fr)] gap-6 sm:grid-cols-2 sm:gap-16 ${i % 2 ? "" : ""}`}>
                  <span className="relative z-10 flex size-10 items-center justify-center rounded-full border border-primary-glow bg-background font-mono text-xs text-primary-glow shadow-[var(--shadow-elegant)] sm:absolute sm:left-1/2 sm:-translate-x-1/2">
                    {p.n}
                  </span>
                  <div className={i % 2 ? "sm:col-start-2" : "sm:col-start-1 sm:text-right"}>
                    <p className="font-display text-6xl font-semibold uppercase text-foreground/10 sm:text-8xl">{p.name}</p>
                    <h2 className="-mt-6 text-3xl font-semibold sm:-mt-10 sm:text-4xl">{p.line}</h2>
                    <p className="mt-4 text-lg text-muted-foreground">{p.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>
      <FinalCta title="Ready for step one?" text="It starts with listening. Tell us about your challenge." button="Start a Project" />
    </>
  );
}
