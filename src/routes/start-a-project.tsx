import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ProjectForm } from "@/components/site/ProjectForm";

export const Route = createFileRoute("/start-a-project")({
  head: () => ({
    meta: [
      { title: "Start a Project — Rexolve Agency" },
      { name: "description", content: "Tell us about the challenge you're facing. You don't need to know what software you need." },
      { property: "og:title", content: "Start a Project — Rexolve Agency" },
      { property: "og:description", content: "Tell us about the challenge you're facing. You don't need to know what software you need." },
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
        Tell us about the challenge you're facing. You don't need to know exactly what software you need. Just explain
        the problem, and we'll take it from there.
      </PageHero>
      <section className="mx-auto max-w-3xl px-5 pb-28 sm:px-8">
        <ProjectForm />
      </section>
    </>
  );
}
