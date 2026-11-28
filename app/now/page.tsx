import { log, standing, type NowRow } from "@/content/now";
import { nowSections } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import { formatCount, getTimeline, lastMonths, monthLabel, visibleGroups } from "@/lib/timeline";
import {
  ActivityChart,
  Log,
  LogRow,
  MarginNote,
  Page,
  PageHeader,
  SectionHeader,
  Spread,
  Table,
  TextLink,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "Now",
  description: "What I’m building right now, a dated log of what came before, and my commit timeline.",
  path: "/now/",
});

const title = (id: string) => nowSections.find((s) => s.id === id)!.title;

function Entry({ row }: { row: NowRow }) {
  return (
    <LogRow when={row.when} live={row.live}>
      <p>
        <b>{row.lead}</b>
        {row.rest}
        {row.link && (
          <>
            {" "}
            <TextLink href={row.link.href}>{row.live ? row.link.label : `${row.link.label} →`}</TextLink>
            {row.live ? "." : ""}
          </>
        )}
      </p>
    </LogRow>
  );
}

export default async function Now() {
  const timeline = await getTimeline();
  const recent = lastMonths(timeline, 8);
  const total = recent.reduce((n, m) => n + m.total, 0);
  const snapshot = new Date(timeline.generatedAt);
  const snapshotDate = Number.isNaN(snapshot.getTime())
    ? null
    : snapshot.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <Page>
      <PageHeader
        opener
        eyebrow="Now"
        title="Right now I’m building developer tooling and evaluated AI agents, and leading APOGEE ’27."
        lede={
          <>
            <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink> and{" "}
            <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink> are public, and the design of my
            self-evolving agent harness is written up as{" "}
            <TextLink href="/research/self-evolving-agent-harness/">working notes</TextLink>. Alongside them I ship
            internal campus portals at BITS Pilani.
          </>
        }
        toc={nowSections}
      />

      <section aria-labelledby="now">
        <SectionHeader id="now" title={title("now")} />
        <Log label="Right now">
          {standing.map((row) => (
            <Entry key={row.lead} row={row} />
          ))}
        </Log>
      </section>

      <section aria-labelledby="log">
        <SectionHeader id="log" title={title("log")} />
        <Spread
          margin={
            <MarginNote label="How rows are dated">
              A row only gets a month when my résumé or my commit history backs it. Otherwise it says “Now” or
              “Ongoing”.
            </MarginNote>
          }
        >
          <Log label="Log">
            {log.map((row) => (
              <Entry key={row.lead} row={row} />
            ))}
          </Log>
        </Spread>
      </section>

      <section aria-labelledby="activity">
        <SectionHeader id="activity" title={title("activity")} />
        <Spread
          margin={
            <>
              <MarginNote kind="spec" label="This snapshot">
                <dl>
                  <div>
                    <dt className="num">{formatCount(total)}</dt>
                    <dd>commits in the latest {recent.length} months of this snapshot</dd>
                  </div>
                  {snapshotDate && (
                    <div>
                      <dt>Generated</dt>
                      <dd>{snapshotDate}, from GitHub’s contributor stats</dd>
                    </div>
                  )}
                </dl>
              </MarginNote>
              <MarginNote label="What is counted">
                Default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
                more than 10,000 commits.
              </MarginNote>
            </>
          }
        >
          <p className="sec-note">
            Monthly commits across my public, private, and organization repositories, from GitHub’s contributor
            stats. Private and org repositories are grouped by project theme instead of named.
          </p>
          <ActivityChart months={timeline.months} window={8} />
        </Spread>

        <Table stack label="Commits by month, with the largest themes">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Mostly</th>
              <th scope="col" className="r">
                Commits
              </th>
            </tr>
          </thead>
          <tbody>
            {[...recent].reverse().map((m) => (
              <tr key={m.month}>
                <th scope="row" style={{ whiteSpace: "nowrap" }}>
                  {monthLabel(m.month, true)}
                </th>
                <td>
                  {visibleGroups(m)
                    .slice(0, 3)
                    .map((g) => `${g.label} (${formatCount(g.commits)})`)
                    .join(", ") || "—"}
                </td>
                <td className="r">{formatCount(m.total)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </Page>
  );
}
