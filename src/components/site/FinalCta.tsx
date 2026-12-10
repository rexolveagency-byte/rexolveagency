import type { ReactNode } from "react";
import { CtaLink } from "./CtaLink";
import { Reveal } from "./Reveal";

export function FinalCta({ title, text, button }: { title: ReactNode; text?: string; button: string }) {
  return (
    <section className="px-5 py-24 sm:px-8">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-20 text-center sm:px-16">
          <div
            className="animate-glow pointer-events-none absolute -bottom-48 left-1/2 h-[480px] w-[820px] -translate-x-1/2 bg-[image:var(--glow-primary)]"
            aria-hidden
          />
          <div className="relative">
            <h2 className="mx-auto max-w-3xl text-balance text-4xl font-semibold leading-tight sm:text-6xl">{title}</h2>
            {text ? <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">{text}</p> : null}
            <div className="mt-10">
              <CtaLink to="/start-a-project">{button}</CtaLink>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
