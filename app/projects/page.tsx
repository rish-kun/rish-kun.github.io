import { projectHref, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { Page, PageHeader, Row, Rows, StatusBadge } from "@/components/ui";

/*
 * PLACEHOLDER (stage 1). Stage 2 (projects) replaces this page and adds
 * app/projects/[slug]/page.tsx. It only exists so links resolve.
 */

export const metadata = pageMetadata({
  title: "Projects",
  description: "Selected systems work, developer tools, and AI agents.",
  path: "/projects/",
});

export default function Projects() {
  return (
    <Page>
      <PageHeader
        title="Projects"
        lede="Selected systems work, developer tools, and AI agents. Start with the first two."
      />
      <section>
        <Rows label="Projects">
          {projects.map((p) => (
            <Row
              key={p.slug}
              href={projectHref(p.slug)}
              title={p.name}
              summary={p.short}
              aside={
                <>
                  {p.command && <span className="cmd">{p.command}</span>}
                  <span className="cmd">{p.year}</span>
                  {p.visibility === "private" && <StatusBadge tone="ring">Private</StatusBadge>}
                </>
              }
            />
          ))}
        </Rows>
      </section>
    </Page>
  );
}
