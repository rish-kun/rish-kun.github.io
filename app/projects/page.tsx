import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectIndex } from "@/components/projects/ProjectIndex";
import { Page, PageHeader } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "A Claude Code usage tracker, a C++20 semantic cache, BITS fest backends, campus systems, and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

/** Built for BITS Pilani and run on campus. Every other project that is not a flagship is listed under "Also built". */
const CAMPUS = new Set(["bits-fest-backend", "university-admin-systems"]);

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const campus = projects.filter((p) => !p.flagship && CAMPUS.has(p.slug));
  const also = projects.filter((p) => !p.flagship && !CAMPUS.has(p.slug));

  return (
    // The atmosphere is the plain light: the colour on this page is the projects' own.
    <Page wide>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and what I’ve shipped." />

      {/* One index for all of them, in three kinds of work; the preview beside it follows the row in focus. */}
      <section aria-label="All projects">
        <ProjectIndex
          label="Projects"
          groups={[
            {
              id: "start-here",
              title: "Flagships",
              note: "The two I point people at first.",
              projects: flagships,
              receipts: 3,
              covers: true,
            },
            { id: "campus", title: "Campus systems", note: "Built for BITS Pilani.", projects: campus },
            { id: "more", title: "Also built", projects: also },
          ]}
        />
      </section>
    </Page>
  );
}
