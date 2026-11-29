import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectCard } from "@/components/kit";
import { AtlasEntry } from "@/components/projects/atlas";
import { Page, PageHeader, SectionHeader } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "A Claude Code usage tracker, a C++20 semantic cache, BITS fest backends, campus systems, and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);

  return (
    // The atmosphere is the two flagships' hues: claude-tracker's clay and semantic-cache's teal.
    <Page wide>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and what I’ve shipped." />

      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" bare />
        {/* Each flagship is an entry of the atlas: its mechanism drawn, and the decision and result beside it. */}
        <ul className="pj-atlas" aria-label="Flagship projects">
          {flagships.map((p) => (
            <li key={p.slug}>
              <AtlasEntry project={p} layout="beside" />
            </li>
          ))}
        </ul>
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
