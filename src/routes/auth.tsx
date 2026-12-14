import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Field, inputClass } from "@/components/site/Field";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Admin Sign In — Rexolve Agency" },
    { name: "description", content: "Sign in to view Rexolve Agency booked sessions." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "Admin Sign In — Rexolve Agency" },
    { property: "og:description", content: "Private admin access to booked sessions." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminSignIn,
});

function AdminSignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) return navigate({ to: "/admin", replace: true });
      return undefined;
    }).catch(() => setError("Unable to check your session. Please sign in."));
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        setError("Sign-in failed. Check your email and password and try again.");
        return;
      }
      setPassword("");
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-20 sm:py-28">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">Private access</p>
      <h1 className="mt-3 font-display text-3xl font-semibold">Admin sign in</h1>
      <p className="mt-3 text-sm text-muted-foreground">View booked sessions and contact your visitors.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5 rounded-2xl border border-border bg-card p-6">
        <Field id="admin-email" label="Email">
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
        </Field>
        <Field id="admin-password" label="Password">
          <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
        </Field>
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" disabled={!ready || pending} className="w-full">{pending ? "Signing in…" : "Sign in"}</Button>
        <p className="text-xs text-muted-foreground">Access is for existing admin accounts only.</p>
      </form>
    </section>
  );
}