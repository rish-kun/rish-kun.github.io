import { projects, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { Chip, ProjectCardGrid, areaHue, lookOfProject } from "@/components/kit";
import { Page, PageHeader, SectionHeader, WorkLink } from "@/components/ui";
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

  // The same light as Home: the two flagships' own hues.
  const [hue, hue2] = flagships.map((p) => lookOfProject(p.slug).hue);

  return (
    <Page wide hue={hue} hue2={hue2}>
      <PageHeader icon="projects" eyebrow="Projects" title="What I’m building now, and the systems I’ve shipped." />

      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Flagships" />
        <div className="cards pj-flag">
          <ProjectCardGrid projects={flagships} label="Flagship projects" summary="benefit" />
        </div>
      </section>

      <section aria-labelledby="more">
        <SectionHeader id="more" title="More work" />
        <div className="cards">
          <ProjectCardGrid projects={rest} label="More projects" receipts={1} />
        </div>
      </section>

      <section aria-labelledby="by-area">
        <SectionHeader id="by-area" title="By area" />
        <dl className="pj-areas">
          {AREAS.map((area) => {
            const inArea = projects.filter((p) => p.areas.includes(area));
            if (!inArea.length) return null;
            return (
              <div key={area}>
                <dt>
                  <Chip hue={areaHue[area]}>{area}</Chip>
                </dt>
                <dd>
                  <ul>
                    {inArea.map((p) => (
                      <li key={p.slug}>
                        <WorkLink slug={p.slug}>{p.name}</WorkLink>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
      </section>
    </Page>
  );
}
