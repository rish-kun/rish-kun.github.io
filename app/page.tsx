import { experience, formatRange } from "@/content/experience";
import { flagshipProjects, projectHref, projects } from "@/content/projects";
import { site, mailto } from "@/content/site";
import { buildChangelog, type ChangeKind } from "@/lib/changelog";
import { formatCount, getTimeline, lastMonths, monthLabel, snapshotDate } from "@/lib/timeline";
import { Filter, Stream } from "@/components/changelog";
import {
  ButtonLink,
  ContactPanel,
  Fact,
  Page,
  SectionHeader,
  SmartLink,
  Table,
  TextLink,
  type TocItem,
} from "@/components/ui";

const WINDOW = 8;

export default async function Home() {
  const timeline = await getTimeline();
  const log = buildChangelog(timeline);
  const now = log.now.filter((e) => e.home);
  const shipped = log.shipped.filter((e) => e.home);
  const shown = [...now, ...shipped];
  const count = (k: ChangeKind) => shown.filter((e) => e.kind === k).length;
  const earlier = log.now.length + log.shipped.length - shown.length;

  const snapshot = experience.filter((r) => r.snapshot);
  const months = lastMonths(timeline, WINDOW);
  const max = Math.max(1, ...months.map((m) => m.total));
  const total = months.reduce((n, m) => n + m.total, 0);

  const toc: TocItem[] = [
    { id: "pinned", title: "Pinned" },
    { id: "changelog", title: "Changelog" },
    { id: "in-progress", title: "In progress", level: 3 },
    { id: "shipped", title: "Shipped", level: 3 },
    { id: "experience", title: "Experience" },
    { id: "contact", title: "Contact" },
  ];

  return (
    <Page
      toc={toc}
      rail={
        <>
          <h2 id="rail-activity">Activity</h2>
          <SmartLink
            href="/changelog/#activity"
            className="mini"
            aria-label={`${formatCount(total)} commits in the latest ${months.length} months of the snapshot of ${snapshotDate(timeline)}. See the commit timeline.`}
          >
            <span className="mini-bars" aria-hidden="true">
              {months.map((m, i) => (
                <i
                  key={m.month}
                  className={i === months.length - 1 ? "cur" : undefined}
                  style={{ height: `${(m.total / max) * 100}%` }}
                />
              ))}
            </span>
            <span className="mini-ax" aria-hidden="true">
              {months.map((m) => (
                <span key={m.month}>{monthLabel(m.month)[0]}</span>
              ))}
            </span>
            <span className="mini-cap" aria-hidden="true">
              <b>{formatCount(total)}</b> commits, {monthLabel(months[0].month)} to{" "}
              {monthLabel(months[months.length - 1].month, true)}
            </span>
          </SmartLink>
        </>
      }
      facts={{
        title: "At a glance",
        items: [
          { label: "Works on", value: "Backend, infrastructure, AI agents" },
          { label: "Writes", value: "C++, Python, TypeScript, Go, Rust, Swift" },
          { label: "Studying", value: "B.E. Computer Science, BITS Pilani, 2024–2028" },
        ],
      }}
    >
      <header className="hero">
        <p className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={44} height={44} />
          <span>
            <b>{site.name}</b>
            <span>{site.school}</span>
          </span>
        </p>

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
            Résumé (PDF) <span aria-hidden="true">↓</span>
          </ButtonLink>
          <ButtonLink href={mailto}>Email me</ButtonLink>
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
        </div>
        {site.availability && <p className="sec-note">{site.availability}</p>}
      </header>

      <section aria-labelledby="pinned" className="pinned">
        <div className="pin-h">
          <h2 id="pinned">Pinned</h2>
          <p>The two projects I point people at first</p>
          <SmartLink className="more" href="/projects/">
            All {projects.length} projects{" "}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </SmartLink>
        </div>
        <div className="pins">
          {flagshipProjects.map((p) => {
            const lead = p.metrics[0];
            return (
              <article key={p.slug} className="pin">
                <div className="pin-top">
                  <h3>
                    <SmartLink href={projectHref(p.slug)}>{p.name}</SmartLink>
                  </h3>
                  {p.command && <span className="cmd">{p.command}</span>}
                  <span className="go" aria-hidden="true">
                    →
                  </span>
                </div>
                <p>{p.short}</p>
                {lead && (
                  <p className="pin-n">
                    <Fact source={lead.source}>{lead.value}</Fact> <span>{lead.label}</span>
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="changelog">
        <SectionHeader
          id="changelog"
          title="Changelog"
          more={{ label: "Full log and commit chart", href: "/changelog/" }}
        />
        <div className="cl-bar">
          <p className="sec-note">
            I like systems I can check, so this site reads like release notes. A month appears only when my résumé or
            my commit history backs it, and a dotted number, like{" "}
            <Fact source="semantic-cache · README.md, “Vector search performance”">~10.9 ms</Fact>, shows its source
            in the bar at the bottom.
          </p>
          <Filter
            target="home-log"
            counts={{ all: shown.length, project: count("project"), research: count("research"), role: count("role") }}
          />
        </div>
        <Stream
          id="home-log"
          groups={[
            { id: "in-progress", title: "In progress", entries: now },
            { id: "shipped", title: "Shipped", entries: shipped },
          ]}
        >
          <p className="cl-more">
            <SmartLink className="more" href="/changelog/#shipped">
              {earlier > 0 ? `${earlier} more entries, and the commit chart` : "The full log, and the commit chart"}{" "}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </SmartLink>
          </p>
        </Stream>
      </section>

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
