import { projects, type Project } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { ProjectCard } from "@/components/kit";
import { allNumbers, lineOf } from "@/components/projects/extras";
import { Sourced } from "@/components/projects/parts";
import { Page, PageHeader, SectionHeader } from "@/components/ui";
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

/**
 * A project's one line, with its number as a receipt. This is the card's lead proof
 * point: the number where the line has one, and the line's own claim where it has
 * none. The rest of a project's numbers are on its page.
 */
const line = (p: Project) => <Sourced text={lineOf(p)} numbers={allNumbers(p)} />;

/** One reading path on every card: the name, the line, a quiet word on its state, then the drawing. */
const card = (p: Project) => (
  <ProjectCard project={p} layout="end" receipts={0} tags="text" alias={false} line={line(p)} />
);

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const campus = projects.filter((p) => CAMPUS.includes(p.slug));
  const rest = projects.filter((p) => !p.flagship && !CAMPUS.includes(p.slug));

  return (
    // The plain light: this page lists every project, so no one hue is its own.
    <Page wide>
      <PageHeader title="Projects" />

      {/* The two I point people at first, one to a line: its name, its line, and its drawing at the end. */}
      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" bare />
        <div className="pj-wrap">
          <ul className="pj-flag" aria-label="Flagship projects" data-spot-group>
            {flagships.map((p) => (
              <li key={p.slug}>
                {/* The drawing is on the card at every width, so the name needs no tile beside it. */}
                <ProjectCard
                  project={p}
                  layout="end"
                  receipts={0}
                  tags="text"
                  alias={false}
                  icon={false}
                  line={line(p)}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="campus">
        <SectionHeader id="campus" title="Campus systems" bare />
        <div className="pj-wrap">
          <ul className="pj-list kit-as-rows" aria-label="Campus systems" data-spot-group>
            {campus.map((p) => (
              <li key={p.slug}>{card(p)}</li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" bare />
        <div className="pj-wrap">
          <ul className="pj-list kit-as-rows" aria-label="More projects" data-spot-group>
            {rest.map((p) => (
              <li key={p.slug}>{card(p)}</li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}
