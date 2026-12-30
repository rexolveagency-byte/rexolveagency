import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL } from "@/lib/contact";
import { Logo } from "./Logo";

const COLS = [
  {
    title: "Company",
    links: [
      { to: "/about", label: "About" },
      { to: "/process", label: "Our Process" },
      { to: "/contact", label: "Contact" },
      { to: "/admin", label: "Admin sessions" },
    ],
  },
  {
    title: "What we do",
    links: [
      { to: "/services", label: "Services" },
      { to: "/solutions", label: "Solutions" },
      { to: "/start-a-project", label: "Start a Project" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="relative border-t border-border bg-secondary/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo className="h-8" />
          <p className="mt-5 font-display text-xl text-foreground">You bring the problem. We build the solution.</p>
          <p className="mt-3 text-sm text-muted-foreground">Software Solutions & SaaS Development.</p>
          <a className="mt-3 inline-block text-sm text-muted-foreground underline-offset-4 hover:text-primary-glow hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{c.title}</h2>
            <ul className="mt-4 space-y-3">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-foreground/85 transition-colors hover:text-primary-glow">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-6 text-xs text-muted-foreground sm:px-8">
          © Rexolve Agency. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
