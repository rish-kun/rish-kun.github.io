import type { Metadata } from "next";
import { Evidence, PageHeader, Quiet, Section, Wide } from "@/components/ui";
import { Activity } from "@/components/projects/Activity";
import { ProjectRows } from "@/components/projects/ProjectRows";
import { pageMeta } from "@/components/projects/meta";
import { bundledActivity } from "@/components/projects/project-activity";
import { flagships, others, projects } from "@/content/projects";

const description = "Selected systems work, developer tools, and AI agents. Start with the first two.";

export const metadata: Metadata = pageMeta({
  title: "Projects",
  description,
  path: "/projects/",
  og: "projects",
  imageAlt: "Projects by Rishit Verma: systems work, developer tools, and AI agents.",
});

export default function Projects() {
  const open = projects.filter((p) => p.visibility === "public").length;
  return (
    <>
      <PageHeader
        margin="Projects"
        title={
          <>
            Systems work, developer tools, and AI agents. <Quiet>Start with the first two.</Quiet>
          </>
        }
        aside={<Evidence value={String(projects.length)} caption={`projects, ${open} public`} />}
      >
        <p>
          What I’m building now and what I’ve shipped. Each row carries one number I can point to a source for; where
          I don’t have one yet, it shows a dash.
        </p>
      </PageHeader>

      <Section label="Start here" sub={`${flagships.length} projects`} i={3}>
        <Wide>
          <ProjectRows items={flagships} />
        </Wide>
      </Section>

      <Section label="Also built" sub={`${others.length} projects`} i={4}>
        <Wide>
          <ProjectRows items={others} />
        </Wide>
      </Section>

      <Activity initial={bundledActivity} />
    </>
  );
}
