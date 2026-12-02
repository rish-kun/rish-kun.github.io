import { projects, projectHref, type Project } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectCard } from "@/components/kit";
import { allNumbers, getExtra, lineOf, plain } from "@/components/projects/extras";
import { Sourced } from "@/components/projects/parts";
import { Page, PageHeader, SectionHeader, TextLink } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "A Claude Code usage tracker, a C++20 semantic cache, BITS fest backends, campus systems, and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

/** Built for BITS Pilani: the fest backend and the internal systems. Everything else here is my own. */
const CAMPUS = ["bits-fest-backend", "university-admin-systems"];

/** A project's line with its numbers as receipts. */
const line = (p: Project) => <Sourced text={lineOf(p)} numbers={allNumbers(p)} />;

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const campus = projects.filter((p) => CAMPUS.includes(p.slug));
  const rest = projects.filter((p) => !p.flagship && !CAMPUS.includes(p.slug));

  return (
    // The plain light: this page lists every project, so no one hue is its own.
    <Page wide>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and what I’ve shipped." />

      {/* The two I point people at first: each leads with its tension, then the numbers behind it. */}
      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" bare />
        <div className="pj-flag-wrap">
          <ul className="pj-flag" aria-label="Flagship projects" data-spot-group>
            {flagships.map((p) => (
              <li key={p.slug}>
                <ProjectCard
                  project={p}
                  receipts={3}
                  // Plain here: the numbers are the receipts listed under it.
                  line={plain(lineOf(p))}
                  foot={
                    getExtra(p.slug)?.decision && (
                      <TextLink href={`${projectHref(p.slug)}#decision`}>
                        Decision record<span className="sr-only"> for {p.name}</span> →
                      </TextLink>
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="campus">
        <SectionHeader
          id="campus"
          title="Campus systems"
          note="Built for BITS Pilani’s fests and administration. The repositories are private."
          bare
        />
        <div className="pj-more-wrap">
          <ul className="pj-campus" aria-label="Campus systems" data-spot-group>
            {campus.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} receipts={0} line={line(p)} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" note="Agents, a Mac app, and a job finder." bare />
        <div className="pj-more-wrap">
          <ul className="pj-more kit-as-rows" aria-label="More projects" data-spot-group>
            {rest.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} receipts={0} line={line(p)} layout="side" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}
