import Link from "next/link";
import { experience, formatRange } from "@/content/experience";
import { standing } from "@/content/now";
import { featuredProjects, flagshipProjects, projectHref, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import { getTimeline, lastMonths } from "@/lib/timeline";
import { getExtra } from "@/components/projects/extras";
import {
  CommitsExhibit,
  ContactExhibit,
  HeldOutExhibit,
  IngestExhibit,
  ProjectReceipts,
  RolesExhibit,
  ScanExhibit,
} from "@/components/exhibits";
import {
  ButtonLink,
  ContactPanel,
  Kind,
  Log,
  LogRow,
  Mark,
  Row,
  Rows,
  SectionHeader,
  Split,
  StatusBadge,
  Table,
  Tags,
  TextLink,
  type BadgeTone,
} from "@/components/ui";

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

/** Which line of the first-screen exhibits backs each flagship's lead number. */
const leadLine: Record<string, string> = {
  "claude-tracker": "ct-nofield",
  "semantic-cache": "sc-scan",
};

export default async function Home() {
  const timeline = await getTimeline();
  const months = lastMonths(timeline, 8);
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);

  return (
    <>
      {/* First screen: who I am, how to reach me, and the two projects to open first, with their evidence. */}
      <Split
        as="header"
        paneLabel="the two projects I point people at first"
        pane={
          <>
            <p className="pane-note">
              I like systems I can check. Here, what I say is on paper and what backs it is in ink, with its source.
            </p>
            <IngestExhibit />
            <ScanExhibit />
          </>
        }
      >
        <div className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={48} height={48} />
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

        <div className="cta">
          <ButtonLink href={site.resume} variant="primary">
            Resume (PDF)
          </ButtonLink>
          <ButtonLink href={mailto}>Email me</ButtonLink>
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
        </div>
        {site.availability && <p className="sec-note">{site.availability}</p>}

        <div className="start">
          <p className="start-label">
            <span id="start-here">Start here</span>
            <Link href="/projects/">
              All {projects.length} projects <span aria-hidden="true">→</span>
            </Link>
          </p>
          <div role="list" aria-labelledby="start-here">
            {flagshipProjects.map((p) => {
              const lead = p.metrics[0];
              return (
                <article className="start-row" role="listitem" key={p.slug}>
                  <h2>
                    <Link href={projectHref(p.slug)}>{p.name}</Link>
                    {p.command && <span className="cmd">{p.command}</span>}
                  </h2>
                  <p>
                    {p.short}
                    {lead && (
                      <>
                        {" "}
                        {leadLine[p.slug] ? <Mark to={leadLine[p.slug]}>{lead.value}</Mark> : <b>{lead.value}</b>}{" "}
                        {lead.label}.
                      </>
                    )}
                  </p>
                  <span className="go" aria-hidden="true">
                    →
                  </span>
                </article>
              );
            })}
          </div>
        </div>
      </Split>

      {featuredProjects.map((p, i) => {
        const flow = getExtra(p.slug)?.flow;
        const when = getExtra(p.slug)?.when ?? p.year;
        return (
          <Split
            key={p.slug}
            labelledBy={i === 0 ? "work" : `work-${p.slug}`}
            paneLabel={p.name}
            tight={i > 0}
            pane={<ProjectReceipts project={p} />}
          >
            {i === 0 && (
              <SectionHeader
                id="work"
                title="Selected work"
                more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
              />
            )}
            <article className="proj">
              <div className="proj-top">
                <h3 id={`work-${p.slug}`}>
                  <Link href={projectHref(p.slug)}>{p.name}</Link>
                </h3>
                {p.command && <span className="cmd">{p.command}</span>}
                <span className="cmd">{when}</span>
                {p.visibility === "private" && <StatusBadge tone="ring">Private</StatusBadge>}
              </div>
              <p>{p.summary}</p>
              {flow && (
                <p className="flow" aria-label="How it flows">
                  {flow.map((step) => (
                    <span key={step}>{step}</span>
                  ))}
                </p>
              )}
              <Tags items={p.stack} label="Stack" />
              <div className="row-links">
                <Link className="lnk" href={projectHref(p.slug)}>
                  Read the project <span aria-hidden="true">→</span>
                </Link>
                {p.links.map((l) => (
                  <TextLink key={l.href} href={l.href}>
                    {l.label}
                  </TextLink>
                ))}
              </div>
            </article>
          </Split>
        );
      })}

      <Split labelledBy="now" paneLabel="commits per month" pane={<CommitsExhibit timeline={timeline} months={months} />}>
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
      </Split>

      {latest.length > 0 && (
        <Split labelledBy="research" paneLabel="held-out results" pane={<HeldOutExhibit />}>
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
        </Split>
      )}

      <Split labelledBy="experience" paneLabel="numbers by role" pane={<RolesExhibit />}>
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
      </Split>

      <Split labelledBy="contact" paneLabel="contact" pane={<ContactExhibit />}>
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </Split>
    </>
  );
}
