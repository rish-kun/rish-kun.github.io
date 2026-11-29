import { IntentLink as Link } from "@/components/ui/IntentLink";
import { projectHref, projects, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { areaHue, lookOfProject } from "@/lib/kit/looks";
import { Chip, PageIcon, ProjectCardGrid, ProjectChips } from "@/components/kit";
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
    <Page wide>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and the systems I’ve shipped." />

      <section aria-labelledby="start-here" className="pj-flagships">
        <SectionHeader id="start-here" title="Flagships" />
        <ProjectCardGrid projects={flagships} label="Flagship projects" summary="benefit" />
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" />
        <ProjectCardGrid projects={rest} label="More projects" receipts={1} />
      </section>

      <section aria-labelledby="by-area" className="pj-areas">
        <SectionHeader id="by-area" title="By area" />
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
                            <PageIcon icon={look.icon} hue={look.hue} size="sm" />
                            <Link className="lnk" href={projectHref(p.slug)}>
                              {p.name}
                            </Link>
                            <ProjectChips project={p} areas={false} />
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
      </section>
    </Page>
  );
}
