import { CtaLink } from "./CtaLink";
import { BookingMock, InventoryMock, OverviewMock } from "./Mockups";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="animate-glow pointer-events-none absolute -top-32 right-[-10%] h-[700px] w-[900px] bg-[image:var(--glow-primary)]"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-24 pt-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-32 lg:pt-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary-glow" />
            Software Solutions & SaaS Development
          </p>
          <h1 className="mt-8 text-[clamp(3rem,8vw,6.5rem)] font-semibold leading-[0.95]">
            You bring the problem.
            <br />
            <span className="text-gradient">We build the solution.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg text-muted-foreground">
            Rexolve turns business challenges into practical digital solutions through custom software, SaaS
            development and intelligent business systems.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <CtaLink to="/start-a-project">Start a Project</CtaLink>
            <CtaLink to="/services" variant="ghost">
              Explore Our Services
            </CtaLink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-xl lg:h-[540px]">
          <OverviewMock />
          <div className="animate-float mt-4 w-[78%] sm:absolute sm:-bottom-2 sm:-left-10 sm:mt-0 sm:w-[62%]">
            <InventoryMock />
          </div>
          <div className="animate-float-slow hidden sm:absolute sm:-right-6 sm:top-[46%] sm:block sm:w-[44%]">
            <BookingMock />
          </div>
        </div>
      </div>
    </section>
  );
}
