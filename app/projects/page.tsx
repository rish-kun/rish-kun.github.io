import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectCard } from "@/components/kit";
import { Page, PageHeader, SectionHeader } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);

  return (
    // The atmosphere is the two flagships' hues: claude-tracker's clay and semantic-cache's teal.
    <Page wide mesh={["clay", "teal"]}>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and the systems I’ve shipped." />

      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" bare />
        <div className="pj-flag-wrap">
          <ul className="pj-flag" aria-label="Flagship projects" data-spot-group>
            {flagships.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} receipts={3} summary="benefit" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" bare />
        <div className="pj-more-wrap">
          <ul className="pj-more" aria-label="More projects" data-spot-group>
            {rest.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} receipts={1} summary="auto" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}
