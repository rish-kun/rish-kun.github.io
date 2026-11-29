import { IntentLink as Link } from "@/components/ui/IntentLink";
import { flagshipProjects, projectHref, projects, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { lookOfProject } from "@/lib/kit/looks";
import { WorkCards } from "@/components/home/WorkCards";
import { PageIcon, ProjectCardGrid } from "@/components/kit";
import { Page, PageHeader, SectionHeader, Table, type TocItem } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

const AREAS: ProjectArea[] = ["Backend", "Infrastructure", "AI agents", "Developer tools", "Apps"];

const toc: TocItem[] = [
  { id: "start-here", title: "Flagships" },
  { id: "more", title: "More work" },
  { id: "by-area", title: "By area" },
];

export default function Projects() {
  const rest = projects.filter((p) => !p.flagship);
  const open = projects.filter((p) => p.visibility === "public").length;

  return (
    <Page
      toc={toc}
      rail={
        <>
          <h2>In short</h2>
          <p className="rail-p">
            {projects.length} projects, {open} with public source
          </p>
        </>
      }
    >
      <PageHeader
        icon="projects"
        eyebrow="Projects"
        title="What I’m building now, and the systems I’ve shipped."
      />

      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" />
        <WorkCards projects={flagshipProjects} label="Flagship projects" />
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" />
        <div className="pj-more">
          <ProjectCardGrid projects={rest} label="More projects" receipts={1} />
        </div>
      </section>

      {/* Each project is a card once, above. Here it is a name led by its tile. */}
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
                    <th scope="row">{area}</th>
                    <td>
                      <ul className="pj-area-list">
                        {inArea.map((p) => (
                          <li key={p.slug}>
                            <Link href={projectHref(p.slug)}>
                              <PageIcon {...lookOfProject(p.slug)} size="md" />
                              <span>{p.name}</span>
                            </Link>
                          </li>
                        ))}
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
