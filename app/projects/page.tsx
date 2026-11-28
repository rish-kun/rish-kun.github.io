import type { Metadata } from "next";
import { PageHeader, RowList, Section, WorkRow } from "@/components/ui";
import { allProjects, projectGroups, projectsIntro } from "@/content/projects";

/* PLACEHOLDER (lead): a plain list so links work. Stage 2 (projects) replaces this page. */

export const metadata: Metadata = {
  title: "Projects",
  description: projectsIntro,
  alternates: { canonical: "/projects/" },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects" lede={projectsIntro} />
      {projectGroups.map((g) => (
        <Section key={g.id} id={g.id} label={g.label}>
          <RowList>
            {allProjects
              .filter((p) => p.group === g.id)
              .map((p) => (
                <WorkRow key={p.slug} project={p} compact />
              ))}
          </RowList>
        </Section>
      ))}
    </>
  );
}
