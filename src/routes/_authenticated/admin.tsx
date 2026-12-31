import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { adminBookingsOptions } from "@/lib/admin-bookings.functions";
import { formatBookingDate, formatBookingTime } from "@/lib/booking-schema";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AvailabilityManager } from "@/components/admin/AvailabilityManager";
import { createGmailComposeUrl } from "@/lib/email-session";

export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminBookingsOptions()),
  head: () => ({ meta: [
    { title: "Booked Sessions — Rexolve Admin" },
    { name: "description", content: "View booked session details and contact visitors." },
    { name: "robots", content: "noindex, nofollow" },
    { property: "og:title", content: "Booked Sessions — Rexolve Admin" },
    { property: "og:description", content: "Private Rexolve session details." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminSessions,
  errorComponent: SessionsError,
  notFoundComponent: () => <p className="p-8">Session page not found.</p>,
  pendingComponent: () => <p role="status" className="p-8">Loading sessions…</p>,
});

function SessionsError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <section className="mx-auto max-w-5xl px-5 py-20"><h1 className="font-display text-3xl">Sessions unavailable</h1><p role="alert" className="my-5 text-muted-foreground">{error instanceof Error ? error.message : "Unable to load sessions."}</p><Button onClick={async () => { await router.invalidate(); reset(); }}>Try again</Button></section>;
}

function AdminSessions() {
  const { data: sessions, isFetching, refetch } = useSuspenseQuery(adminBookingsOptions());
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      await navigate({ to: "/auth", replace: true });
    } catch {
      setError("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-glow">Rexolve admin</p><h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Booked sessions</h1><p className="mt-3 text-sm text-muted-foreground">All dates and times are in WAT (UTC+1).</p></div>
        <div className="flex gap-2"><Button variant="outline" disabled={isFetching} onClick={async () => { await refetch(); }}>Refresh</Button><Button variant="outline" disabled={signingOut} onClick={signOut}>{signingOut ? "Signing out…" : "Sign out"}</Button></div>
      </div>
      {error ? <p role="alert" className="mt-5 text-destructive">{error}</p> : null}
      <AvailabilityManager />
      <p className="mt-8 text-sm text-muted-foreground">{sessions.length} booked {sessions.length === 1 ? "session" : "sessions"}. Create a Google Meet link, then email it to the visitor.</p>
      <div className="mt-5 space-y-4">
        {sessions.length === 0 ? <div className="rounded-2xl border border-border bg-card p-8"><h2 className="font-display text-xl">No sessions booked yet</h2><p className="mt-2 text-sm text-muted-foreground">New bookings will appear here. Use Refresh to check for updates.</p></div> : sessions.map((session) => (
          <article key={session.id} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="min-w-0 break-words font-display text-xl font-semibold">{session.full_name}</h2><span className="rounded-full bg-secondary px-3 py-1 text-xs capitalize text-muted-foreground">{session.status}</span></div>
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Organisation</dt><dd className="mt-1 break-words">{session.organisation || "Not provided"}</dd></div>
              <div><dt className="text-muted-foreground">Project type</dt><dd className="mt-1 break-words">{session.project_type}</dd></div>
              <div><dt className="text-muted-foreground">Email</dt><dd className="mt-1 break-all">{session.email ? <a href={`mailto:${session.email}`} className="text-primary-glow underline underline-offset-4">{session.email}</a> : "Not provided"}</dd></div>
              <div><dt className="text-muted-foreground">Session date & time</dt><dd className="mt-1">{formatBookingDate(session.starts_at)}<br />{formatBookingTime(session.starts_at)}{session.ends_at ? ` – ${formatBookingTime(session.ends_at)}` : ""} WAT</dd></div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="https://meet.google.com/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium">Open Google Meet</a>
              {session.email ? (
                <a
                  href={createGmailComposeUrl({
                    email: session.email,
                    sessionName: session.project_type,
                    startsAt: session.starts_at,
                    endsAt: session.ends_at,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                  Email visitor
                </a>
              ) : (
                <Button disabled>Visitor email unavailable</Button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}