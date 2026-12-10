import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Boxes, Clock, FileStack, Repeat } from "lucide-react";
import { FinalCta } from "@/components/site/FinalCta";
import { HomeHero } from "@/components/site/HomeHero";
import { MockFor } from "@/components/site/MockFor";
import { SectionLabel } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { PROCESS, SERVICES } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rexolve Agency — You bring the problem. We build the solution." },
      { name: "description", content: "Rexolve turns business challenges into practical digital solutions through custom software, SaaS development and business systems." },
      { property: "og:title", content: "Rexolve Agency — You bring the problem. We build the solution." },
      { property: "og:description", content: "Custom software, SaaS development and business systems built around real problems." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const PROBLEMS = [
  { icon: Boxes, title: "Disconnected tools", text: "Information lives in five places and nobody sees the whole picture." },
  { icon: FileStack, title: "Manual processes", text: "Spreadsheets, paper and copy-paste slow every step down." },
  { icon: Clock, title: "Scattered information", text: "Time lost searching for the latest version of anything." },
  { icon: Repeat, title: "Repetitive tasks", text: "The same work done by hand, every day, that software could handle." },
];

const BUILD = [
  ["inventory", "Inventory Management Systems"],
  ["orders", "Order Management Systems"],
  ["staff", "Employee Management Systems"],
  ["booking", "Booking and Scheduling Platforms"],
  ["overview", "Business Management Systems"],
  ["saas", "Custom SaaS Platforms"],
] as const;

function Index() {
  return (
    <>
      <HomeHero />

      {/* Problem */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal className="max-w-3xl">
          <SectionLabel>The problem</SectionLabel>
          <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">Your business deserves better systems.</h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Most businesses don't lose time in one dramatic moment. They lose it quietly — to disconnected tools,
            manual processes, scattered information and tasks repeated over and over again.
          </p>
        </Reveal>
        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map((p, i) => (
            <Reveal key={p.title} delay={i * 80} className="h-full">
              <div className="group h-full bg-background p-8 transition-colors hover:bg-card">
                <p.icon className="size-6 text-primary-glow" aria-hidden />
                <h3 className="mt-8 text-xl font-semibold">{p.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Approach */}
      <section className="relative border-y border-border bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 py-24 sm:px-8 lg:grid-cols-2">
          <Reveal>
            <SectionLabel>The Rexolve approach</SectionLabel>
            <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">
              We don't just build software. <span className="text-gradient">We solve problems.</span>
            </h2>
          </Reveal>
          <ol className="space-y-10 lg:pt-14">
            {[
              ["First, understand the challenge.", "We learn how your business really works and where it hurts."],
              ["Then, identify the right solution.", "Not the trendiest technology — the one that actually fits."],
              ["Finally, design and build it.", "A system developed specifically to address the problem."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 100}>
                <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-6">
                  <span className="font-display text-5xl font-semibold text-primary-glow/40">{i + 1}</span>
                  <div>
                    <h3 className="text-2xl font-semibold">{t}</h3>
                    <p className="mt-2 text-muted-foreground">{d}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Services preview */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <SectionLabel>Services</SectionLabel>
            <h2 className="mt-5 text-4xl font-semibold sm:text-6xl">What we do.</h2>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-sm text-primary-glow hover:underline">
            All services <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-14 divide-y divide-border border-y border-border">
          {SERVICES.map((s, i) => (
            <Reveal key={s.slug} delay={i * 60}>
              <Link
                to="/services"
                hash={s.slug}
                className="group grid gap-4 py-10 transition-colors md:grid-cols-[80px_1.2fr_1fr_auto] md:items-center"
              >
                <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                <h3 className="text-3xl font-semibold transition-colors group-hover:text-primary-glow sm:text-4xl">{s.title}</h3>
                <p className="text-muted-foreground">{s.short}</p>
                <ArrowUpRight className="hidden size-6 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary-glow md:block" aria-hidden />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What we can build */}
      <section className="relative overflow-hidden border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <Reveal className="max-w-3xl">
            <SectionLabel>What we can build</SectionLabel>
            <h2 className="mt-5 text-4xl font-semibold leading-tight sm:text-6xl">Solutions shaped around your needs.</h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Examples of the kinds of systems Rexolve can develop. The previews below are illustrative concepts,
              not existing products or client deployments.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {BUILD.map(([k, t], i) => (
              <Reveal key={k} delay={(i % 3) * 80}>
                <div className="rounded-3xl border border-border bg-background p-5 transition-transform duration-500 hover:-translate-y-1">
                  <MockFor kind={k} />
                  <div className="flex items-center justify-between gap-3 px-1 pt-5">
                    <h3 className="text-lg font-semibold">{t}</h3>
                    <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      Concept
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-10">
            <Link to="/solutions" className="inline-flex items-center gap-2 text-sm text-primary-glow hover:underline">
              Explore solutions <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal className="max-w-3xl">
          <SectionLabel>How we work</SectionLabel>
          <h2 className="mt-5 text-4xl font-semibold sm:text-6xl">Five stages. One clear path.</h2>
        </Reveal>
        <ol className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-4">
          <div className="absolute left-0 right-0 top-5 hidden h-px bg-[image:var(--gradient-primary)] opacity-50 md:block" aria-hidden />
          {PROCESS.map((p, i) => (
            <Reveal key={p.n} delay={i * 100}>
              <li className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-5 md:block">
                <span className="relative z-10 flex size-10 items-center justify-center rounded-full border border-primary-glow/50 bg-background font-mono text-xs text-primary-glow">
                  {p.n}
                </span>
                <div className="md:mt-6">
                  <h3 className="text-2xl font-semibold">{p.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{p.line}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
        <div className="mt-12">
          <Link to="/process" className="inline-flex items-center gap-2 text-sm text-primary-glow hover:underline">
            See our process <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <FinalCta
        title="Every problem has a solution worth building."
        text="Tell us what is slowing your business down. Let's explore what the right digital solution could look like."
        button="Start a Project"
      />
    </>
  );
}
