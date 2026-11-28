import type { Metadata } from "next";
import { Evidence, PageHeader, Row, Rows, Section, Wide } from "@/components/ui";
import { flagships, others, projectMeta, type Project } from "@/content/projects";

/* PLACEHOLDER — stage 2 (projects) owns and replaces this file. */

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected systems work, developer tools, and AI agents. Start with the first two.",
};

function ProjectRows({ items }: { items: Project[] }) {
  return (
    <Rows>
      {items.map((p) => (
        <Row
          key={p.slug}
          href={`/projects/${p.slug}/`}
          title={p.name}
          desc={p.blurb}
          meta={projectMeta(p)}
          aside={<Evidence {...p.evidence} />}
        />
      ))}
    </Rows>
  );
}

export default function Projects() {
  return (
    <>
      <PageHeader margin="Projects" title="Projects">
        <p>Selected systems work, developer tools, and AI agents. Start with the first two.</p>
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
    </>
  );
}
