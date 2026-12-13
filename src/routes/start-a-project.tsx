import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProjectForm } from "@/components/site/ProjectForm";
import { bookingCalendarOptions } from "@/lib/bookings.functions";

export const Route = createFileRoute("/start-a-project")({
  loader: ({ context }) => context.queryClient.ensureQueryData(bookingCalendarOptions()),
  head: () => ({
    meta: [
      { title: "Start a Project — Rexolve Agency" },
      { name: "description", content: "Start your project with Rexolve Agency and arrange a session to discuss your idea." },
      { property: "og:title", content: "Start a Project — Rexolve Agency" },
      { property: "og:description", content: "Start your project with Rexolve Agency and arrange a session to discuss your idea." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StartProject,
});

function StartProject() {
  return (
    <>
      <PageHero eyebrow="Start a project" title={<>Let's build <span className="text-gradient">the solution.</span></>}>
        Share your details, then let’s discuss your idea and the right next steps for your business.
      </PageHero>
      <section className="mx-auto max-w-3xl px-5 pb-28 sm:px-8">
        <ProjectForm />
      </section>
    </>
  );
}
