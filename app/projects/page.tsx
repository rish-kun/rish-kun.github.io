// PLACEHOLDER — stage 2 (P) replaces this file with the designed projects index.
import type { Metadata } from "next";
import { projectHref, projects } from "@/content/projects";
import { Dateline, EntryRow, PageHeader, PrivateMark, Rows, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected systems work, developer tools, and AI agents.",
  alternates: { canonical: "/projects/" },
};

export default function ProjectsPage() {
  return (
    <>
      <Dateline crumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]} right={`${projects.length} projects`} />
      <PageHeader
        kicker="Projects"
        title="Selected systems work, developer tools, and AI agents."
        standfirst={<p>Start with the first two.</p>}
      />
      <Section id="all" title="All projects">
        <Rows>
          {projects.map((p) => (
            <EntryRow
              key={p.slug}
              when={p.year}
              title={p.title}
              href={projectHref(p.slug)}
              abstract={p.summary}
              side={
                <>
                  <b>{p.kind}</b>
                  {p.visibility === "private" ? <PrivateMark /> : null}
                </>
              }
            />
          ))}
        </Rows>
      </Section>
      <div id="commits" />
    </>
  );
}
