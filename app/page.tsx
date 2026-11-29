import { experience, formatRange } from "@/content/experience";
import { featuredProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import { lookOfResearch } from "@/lib/kit/looks";
import { HomeAtmosphere } from "@/components/home/HomeAtmosphere";
import { WorkCards } from "@/components/home/WorkCards";
import { PageIcon } from "@/components/kit/PageIcon";
import {
  ButtonLink,
  ContactPanel,
  Kind,
  Mention,
  Page,
  Row,
  Rows,
  SectionHeader,
  StatusBadge,
  Table,
  TextLink,
  type BadgeTone,
  type TocItem,
} from "@/components/ui";

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);

  const toc: TocItem[] = [
    { id: "work", title: "Selected work" },
    ...(latest.length ? [{ id: "research", title: "Latest research" }] : []),
    { id: "experience", title: "Experience" },
    { id: "contact", title: "Contact" },
  ];

  return (
    <Page
      toc={toc}
      backdrop={<HomeAtmosphere />}
      facts={{
        title: "At a glance",
        items: [
          { label: "Works on", value: "Backend, infrastructure, AI agents" },
          { label: "Writes", value: "C++, Python, TypeScript, Go, Rust, Swift" },
          { label: "Studying", value: "B.E. Computer Science, BITS Pilani, 2024–2028" },
          { label: "Email", value: <TextLink href={mailto}>Say hello</TextLink> },
          {
            label: "Elsewhere",
            value: <TextLink href={site.github.href}>github.com/{site.github.handle}</TextLink>,
          },
        ],
      }}
    >
      <header className="home-head">
        <div className="hello">
          <span className="hello-pic">
            <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={46} height={46} />
          </span>
          <div>
            <b>Hi, I’m {site.name}.</b>
            <p className="eyebrow">{site.school}</p>
          </div>
        </div>

        <h1 className="h1">{site.positioning}</h1>

        <p className="lede">
          <strong>Right now I’m building</strong>{" "}
          <Mention href="/projects/claude-tracker/">claude-tracker</Mention>,{" "}
          <Mention href="/projects/semantic-cache/">semantic-cache</Mention> and a{" "}
          <Mention href="/projects/agent-harness/">self-evolving agent harness</Mention>, exploring agentic
          engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn.
        </p>
        <div className="cta">
          <ButtonLink href={site.resume} variant="primary" icon="download">
            Resume (PDF)
          </ButtonLink>
          <ButtonLink href={mailto} icon="mail">
            Email me
          </ButtonLink>
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
          {site.availability && <p className="avail">{site.availability}</p>}
        </div>
      </header>

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
        />
        <WorkCards projects={featuredProjects} label="Selected work" />
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research">
          <SectionHeader id="research" title="Latest research" more={{ label: "Research index", href: "/research/" }} />
          <Rows label="Latest research">
            {latest.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
                icon={<PageIcon {...lookOfResearch(e.slug)} size="md" />}
                title={e.title}
                summary={e.abstract}
                meta={
                  <>
                    <Kind>{typeLabel[e.type]}</Kind>
                    <span className="when">{formatEntryDate(e)}</span>
                    <StatusBadge tone={statusTone[e.status]}>{statusLabel[e.status]}</StatusBadge>
                  </>
                }
              />
            ))}
          </Rows>
        </section>
      )}

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" more={{ label: "Full history", href: "/about/#experience" }} />
        <Table stack label="Experience">
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Where</th>
              <th scope="col" className="r">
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
                <td className="r">{formatRange(r.start, r.end)}</td>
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
