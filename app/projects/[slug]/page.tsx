import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink, Facts, Measure, PageHeader, Section, Tags } from "@/components/ui";
import { getProject, projects } from "@/content/projects";

/* PLACEHOLDER — stage 2 (projects) owns and replaces this file. */

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: project.name, description: project.summary } : {};
}

export default async function ProjectPage({ params }: Params) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  return (
    <>
      <PageHeader margin={<BackLink href="/projects/">Projects</BackLink>} title={project.name}>
        <p>{project.summary}</p>
      </PageHeader>
      <Section label="Facts" i={3}>
        <Measure>
          <Facts
            items={[
              { key: "Year", value: project.year },
              { key: "Kind", value: project.kind },
              { key: "Visibility", value: project.visibility === "private" ? "Private" : "Public" },
            ]}
          />
          <Tags items={project.stack} className="mt-4" />
        </Measure>
      </Section>
    </>
  );
}
