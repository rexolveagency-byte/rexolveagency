import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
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
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);
  const isRecoveryFlow = useRef(false);

  useEffect(() => {
    setReady(true);

    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.slice(1));
    isRecoveryFlow.current =
      url.searchParams.get("type") === "recovery" ||
      hashParams.get("type") === "recovery";
    setRecoveryMode(isRecoveryFlow.current);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        isRecoveryFlow.current = true;
        setRecoveryMode(true);
      }
    });

    supabase.auth.getUser().then(({ data }) => {
      if (data.user && !isRecoveryFlow.current) return navigate({ to: "/admin", replace: true });
      return undefined;
    }).catch(() => setError("Unable to check your session. Please sign in."));

    return () => subscription.unsubscribe();
  }, [navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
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

  async function handleRecoveryRequest() {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (recoveryError) {
        setError("Unable to send a password reset link right now. Please try again.");
        return;
      }
      setMessage("If an account exists for that email, a password reset link has been sent.");
    } catch {
      setError("Unable to request a password reset right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      setPending(false);
      return;
    }

    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        setError("Unable to update the password. The recovery link may be invalid or expired.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Unable to update the password right now. Please request a new recovery link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-5 py-20 sm:py-28">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">Private access</p>
      {recoveryMode ? (
        <>
          <h1 className="mt-3 font-display text-3xl font-semibold">Set a new password</h1>
          <p className="mt-3 text-sm text-muted-foreground">Choose a new password for your admin account.</p>
          <form onSubmit={handlePasswordUpdate} className="mt-8 space-y-5 rounded-2xl border border-border bg-card p-6">
            <Field id="new-admin-password" label="New password">
              <input id="new-admin-password" type="password" autoComplete="new-password" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={inputClass} />
            </Field>
            <Field id="confirm-admin-password" label="Confirm new password">
              <input id="confirm-admin-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={inputClass} />
            </Field>
            {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" disabled={!ready || pending} className="w-full">{pending ? "Updating password…" : "Update password"}</Button>
          </form>
        </>
      ) : (
        <>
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
            {message ? <p role="status" className="text-sm text-muted-foreground">{message}</p> : null}
            <Button type="submit" disabled={!ready || pending} className="w-full">{pending ? "Signing in…" : "Sign in"}</Button>
            <button type="button" onClick={handleRecoveryRequest} disabled={!ready || pending || !email.trim()} className="w-full text-sm text-muted-foreground underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-50">Forgot password?</button>
            <p className="text-xs text-muted-foreground">Access is for existing admin accounts only.</p>
          </form>
        </>
      )}
    </section>
  );
}