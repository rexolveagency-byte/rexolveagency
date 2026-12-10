import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div
        className="animate-glow pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 bg-[image:var(--glow-primary)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-20 text-center sm:px-8 sm:pt-28">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary-glow">{eyebrow}</p>
        <h1 className="mx-auto mt-6 max-w-4xl text-balance text-5xl font-semibold leading-[1.02] sm:text-7xl">
          {title}
        </h1>
        {children ? (
          <div className="mx-auto mt-8 max-w-2xl text-pretty text-lg text-muted-foreground">{children}</div>
        ) : null}
      </div>
    </section>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary-glow">{children}</p>;
}
