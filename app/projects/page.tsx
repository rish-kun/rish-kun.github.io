import { IntentLink as Link } from "@/components/ui/IntentLink";
import { projectHref, projects, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { Chip, PageIcon, ProjectCard, areaHue, lookOfProject } from "@/components/kit";
import { Page, PageHeader, SectionHeader, Table } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

const AREAS: ProjectArea[] = ["Backend", "Infrastructure", "AI agents", "Developer tools", "Apps"];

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
                <ProjectCard project={p} receipts={1} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="by-area">
        <SectionHeader id="by-area" title="By area" />
        <div className="pj-areas">
          <Table stack label="Projects by area">
            <thead className="sr-only">
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Projects</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => {
                const inArea = projects.filter((p) => p.areas.includes(area));
                if (!inArea.length) return null;
                return (
                  <tr key={area}>
                    <th scope="row">
                      <Chip hue={areaHue[area]}>{area}</Chip>
                    </th>
                    <td>
                      <ul className="pj-area-list">
                        {inArea.map((p) => {
                          const look = lookOfProject(p.slug);
                          return (
                            <li key={p.slug}>
                              <Link href={projectHref(p.slug)}>
                                <PageIcon icon={look.icon} hue={look.hue} size="sm" />
                                {p.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </div>
      </section>
    </Page>
  );
}
