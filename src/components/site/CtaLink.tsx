import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

type Props = { to: NonNullable<LinkProps["to"]>; children: ReactNode; variant?: "primary" | "ghost"; className?: string };

export function CtaLink({ to, children, variant = "primary", className = "" }: Props) {
  const base =
    "group inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-300";
  const styles =
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-[var(--shadow-elegant)] hover:-translate-y-0.5 hover:bg-primary-glow"
      : "border border-input text-foreground hover:border-primary-glow/60 hover:bg-accent";
  return (
    <Link to={to} className={`${base} ${styles} ${className}`}>
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}
