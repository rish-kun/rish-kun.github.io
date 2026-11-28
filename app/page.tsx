import { education } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { standing } from "@/content/now";
import { featuredProjects, flagshipProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import { AREAS, areaHue, lookOfResearch, statusLook, typeHue } from "@/content/wiki";
import { getTimeline } from "@/lib/timeline";
import { CommitCover } from "@/components/covers/CommitCover";
import { ProjectBoard, ProjectGallery, ProjectTable, StartHere } from "@/components/db/ProjectViews";
import { ModKey } from "@/components/shell/ModKey";
import {
  ButtonLink,
  Chip,
  Chips,
  ContactPanel,
  Fact,
  Icon,
  Log,
  LogRow,
  Page,
  PageIcon,
  PageLink,
  Properties,
  Row,
  Rows,
  SectionHeader,
  Table,
  TextLink,
  Views,
  type TocItem,
} from "@/components/ui";

const WORKS_ON = AREAS.filter((a) => ["Backend", "Infrastructure", "AI agents"].includes(a));
const WRITES = ["C++", "Python", "TypeScript", "Go", "Rust", "Swift"];

export default async function Home() {
  const timeline = await getTimeline();
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);
  const costaan = experience.find((r) => r.id === "costaan");
  const degree = education[0];

  const toc: TocItem[] = [
    { id: "projects", title: "Projects" },
    { id: "now", title: "Now" },
    ...(latest.length ? [{ id: "research", title: "Research" }] : []),
    { id: "experience", title: "Experience" },
    { id: "contact", title: "Contact" },
  ];

  return (
    <Page
      toc={toc}
      cover={<CommitCover months={timeline.months} />}
      icon={<PageIcon size="lg" photo={{ src: "/img/rishit-avatar.jpg", alt: "Rishit, smiling, outdoors in the sun" }} />}
      rail={<StartHere projects={flagshipProjects} id="start-rail" />}
    >
      <header className="home-head">
        <p className="hello">
          <b>Hi, I’m {site.name}.</b> {site.school}
        </p>

        <h1 className="h1">{site.positioning}</h1>

        <p className="lede">
          <strong>Right now I’m building</strong> <PageLink href="/projects/claude-tracker/">claude-tracker</PageLink>,{" "}
          <PageLink href="/projects/semantic-cache/">semantic-cache</PageLink> and a{" "}
          <PageLink href="/projects/agent-harness/">self-evolving agent harness</PageLink>, exploring agentic
          engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn.
        </p>

        <div className="cta">
          <ButtonLink href="/projects/" variant="primary" arrow>
            View projects
          </ButtonLink>
          <ButtonLink href={site.resume}>Resume (PDF)</ButtonLink>
          <span className="txt">
            <a className="tl" href={mailto}>
              Email
            </a>
            <a className="tl" href={site.github.href} target="_blank" rel="noopener noreferrer">
              GitHub
              <Icon name="ext" size={12} />
            </a>
            <a className="tl" href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
              LinkedIn
              <Icon name="ext" size={12} />
            </a>
          </span>
        </div>
        {site.availability && <p className="sec-note">{site.availability}</p>}

        {/* Under 1180px the rail is gone, so the two flagships sit here, inside the first screen on a phone. */}
        <div className="start-inline">
          <StartHere projects={flagshipProjects} id="start-inline" />
        </div>

        <Properties
          items={[
            {
              label: "Works on",
              icon: "build",
              value: (
                <Chips>
                  {WORKS_ON.map((a) => (
                    <Chip key={a} hue={areaHue[a]}>
                      {a}
                    </Chip>
                  ))}
                </Chips>
              ),
            },
            {
              label: "Exploring",
              icon: "compass",
              value: (
                <Chips>
                  <Chip outline>Agentic engineering</Chip>
                  <Chip outline>MLOps</Chip>
                </Chips>
              ),
            },
            ...(costaan
              ? [
                  {
                    label: "Leading",
                    icon: "flag" as const,
                    value: (
                      <>
                        APOGEE ’27 as a CoSTAAn <span className="sub">{formatRange(costaan.start, costaan.end)}</span>
                      </>
                    ),
                  },
                ]
              : []),
            {
              label: "Studying",
              icon: "cap",
              value: (
                <>
                  B.E. Computer Science, BITS Pilani <span className="sub">{degree.years}</span>
                </>
              ),
            },
            {
              label: "Writes",
              icon: "code",
              value: (
                <Chips>
                  {WRITES.map((l) => (
                    <Chip key={l} outline>
                      {l}
                    </Chip>
                  ))}
                </Chips>
              ),
            },
          ]}
        />

        <p className="aside-note">
          I like systems I can check, so I keep this site like my own wiki: every page starts with its properties, links
          run both ways,{" "}
          <span className="kb-only">
            <ModKey /> finds anything,
          </span>
          <span className="touch-only">search finds anything,</span> and a dotted underline, like{" "}
          <Fact source="semantic-cache · README.md, “Vector search performance”">~10.9 ms</Fact>, shows where a number
          comes from. Every one of them is a row in <TextLink href="/numbers/">Numbers</TextLink>.
        </p>
      </header>

      <section aria-labelledby="projects">
        <SectionHeader
          id="projects"
          title="Projects"
          count={projects.length}
          more={{ label: "Open as a page", href: "/projects/" }}
        />
        <Views
          label="Projects"
          views={[
            {
              id: "selected",
              label: "Selected work",
              icon: "gallery",
              note: `Selected · ${featuredProjects.length} of ${projects.length}`,
            },
            { id: "all", label: "All projects", icon: "table", note: `${projects.length} projects` },
            { id: "area", label: "By area", icon: "board", note: "Grouped by area" },
          ]}
        >
          <ProjectGallery projects={featuredProjects} label="Selected work" />
          <ProjectTable projects={projects} />
          <ProjectBoard projects={projects} />
        </Views>
      </section>

      <section aria-labelledby="now">
        <SectionHeader id="now" title="Now" more={{ label: "Full log", href: "/now/" }} />
        <Log label="What I’m doing now">
          {standing.map((row) => (
            <LogRow key={row.lead} when={row.when} live={row.live}>
              <p>
                <b>{row.lead}</b>
                {row.rest}
                {row.link && (
                  <>
                    {" "}
                    <TextLink href={row.link.href}>{row.link.label}</TextLink>.
                  </>
                )}
              </p>
            </LogRow>
          ))}
        </Log>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research">
          <SectionHeader
            id="research"
            title="Research"
            count={research.length}
            more={{ label: "Open as a page", href: "/research/" }}
          />
          <Rows label="Latest research">
            {latest.map((e) => {
              const look = lookOfResearch(e.slug);
              return (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={e.abstract}
                  icon={<PageIcon icon={look.icon} hue={look.hue} />}
                >
                  <Chips>
                    <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>
                    <Chip hue={statusLook[e.status].hue} mark={statusLook[e.status].mark}>
                      {statusLabel[e.status]}
                    </Chip>
                    <Chip outline>{formatEntryDate(e)}</Chip>
                    {e.tags.slice(0, 3).map((t) => (
                      <Chip key={t} outline>
                        {t}
                      </Chip>
                    ))}
                  </Chips>
                </Row>
              );
            })}
          </Rows>
        </section>
      )}

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" more={{ label: "Full history", href: "/about/#experience" }} />
        <Table ruled stack label="Experience">
          <thead>
            <tr>
              <th scope="col">
                <Icon name="user" size={13} />
                Role
              </th>
              <th scope="col">
                <Icon name="place" size={13} />
                Where
              </th>
              <th scope="col" className="r">
                <Icon name="cal" size={13} />
                When
              </th>
            </tr>
          </thead>
          <tbody>
            {snapshot.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.title}</th>
                <td>
                  {r.org}
                  <small>{r.short}</small>
                </td>
                <td className="r num">{formatRange(r.start, r.end)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </section>
    </Page>
  );
}
