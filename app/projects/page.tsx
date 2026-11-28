import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { Arrow, Meta, PageHeader, Row, Rows, Section, Tags } from "@/components/ui";

/* STAGE 1 PLACEHOLDER. Stage 2 (P) replaces this file with the designed index. */

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected systems work, developer tools, and AI agents.",
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        label="Projects"
        lead="Selected systems work, developer tools, and AI agents."
        rest="Start with the first two."
      />
      <Section flush>
        <Rows>
          {projects.map((p) => (
            <Row
              key={p.slug}
              href={`/projects/${p.slug}/`}
              meta={
                <Meta>
                  {p.year}
                  {p.visibility === "private" ? " · private" : ""}
                </Meta>
              }
              end={<Arrow />}
            >
              <h3>{p.name}</h3>
              <p>{p.summary}</p>
              <Tags items={p.stack} />
            </Row>
          ))}
        </Rows>
      </Section>
    </>
  );
}
