import { experience, formatRange } from "@/content/experience";
import { standing } from "@/content/now";
import { featuredProjects, projectHref, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import {
  ButtonLink,
  ContactPanel,
  Fact,
  Kind,
  Log,
  LogRow,
  MetricStrip,
  Page,
  Row,
  Rows,
  SectionHeader,
  StatusBadge,
  Table,
  Tags,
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
    { id: "now", title: "Now" },
    ...(latest.length ? [{ id: "research", title: "Latest research" }] : []),
    { id: "experience", title: "Experience" },
    { id: "contact", title: "Contact" },
  ];

  return (
    <Page
      toc={toc}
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
      <header>
        <div className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={56} height={56} />
          <div>
            <b>Hi, I’m {site.name}.</b>
            <p className="eyebrow">{site.school}</p>
          </div>
        </div>

        <h1 className="h1">{site.positioning}</h1>

        <p className="lede">
          <strong>Right now I’m building</strong>{" "}
          <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink>,{" "}
          <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink> and a{" "}
          <TextLink href="/projects/agent-harness/">self-evolving agent harness</TextLink>, exploring agentic
          engineering and MLOps, and leading APOGEE ’27 as a CoSTAAn.
        </p>
        <p className="aside-note">
          I like systems I can check, so this site is laid out like a reference: <kbd>⌘K</kbd> finds anything, and a
          dotted underline, like{" "}
          <Fact source="semantic-cache · README.md, “Vector search performance”">~10.9 ms</Fact>, shows where a
          number comes from.
        </p>

        <div className="cta">
          <ButtonLink href="/projects/" variant="primary" arrow>
            View projects
          </ButtonLink>
          <ButtonLink href={site.resume}>Resume (PDF)</ButtonLink>
          <span className="txt">
            <TextLink href={mailto}>Email</TextLink>
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
        </div>
        {site.availability && <p className="sec-note">{site.availability}</p>}

        <div className="built-for">
          <span id="built-for">Built for</span>
          <ul aria-labelledby="built-for">
            {site.builtFor.map((place) => (
              <li key={place}>{place}</li>
            ))}
          </ul>
        </div>
      </header>

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
        />
        <Rows label="Selected work">
          {featuredProjects.map((p) => (
            <Row
              key={p.slug}
              href={projectHref(p.slug)}
              title={p.name}
              summary={p.summary}
              aside={
                <>
                  {p.command && <span className="cmd">{p.command}</span>}
                  <span className="cmd">{p.year}</span>
                  {p.visibility === "private" && <StatusBadge tone="ring">Private</StatusBadge>}
                </>
              }
            >
              <MetricStrip items={p.metrics} />
              <Tags items={p.stack} label="Stack" />
            </Row>
          ))}
        </Rows>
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
          <SectionHeader id="research" title="Latest research" more={{ label: "Research index", href: "/research/" }} />
          <Rows label="Latest research">
            {latest.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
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
