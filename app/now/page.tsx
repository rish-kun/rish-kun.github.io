import { log, standing, type NowRow } from "@/content/now";
import { pageMetadata } from "@/lib/metadata";
import { formatCount, getTimeline, lastMonths, monthLabel, snapshotDate, visibleGroups } from "@/lib/timeline";
import {
  ActivityChart,
  Log,
  LogRow,
  Page,
  PageHeader,
  SectionHeader,
  Table,
  TextLink,
  type TocItem,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "Now",
  description: "What I’m building right now, a dated log of what came before, and my commit timeline.",
  path: "/now/",
});

const toc: TocItem[] = [
  { id: "now", title: "Right now" },
  { id: "log", title: "Log" },
  { id: "activity", title: "Commit timeline" },
];

/** "a, b and c" */
const list = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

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
  // Newest first: two months written out, the rest in a table.
  const latest = recent.slice(-2).reverse();
  const earlier = recent.slice(0, -2).reverse();

  return (
    <Page toc={toc}>
      <PageHeader
        eyebrow="Now"
        title="Right now I’m building developer tooling and AI agents held to evals."
        lede={
          <>
            <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink> and{" "}
            <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink> are public, and the design of my
            self-evolving agent harness is written up as{" "}
            <TextLink href="/research/self-evolving-agent-harness/">working notes</TextLink>. Alongside them I lead
            APOGEE ’27 as a CoSTAAn and ship internal campus portals at BITS Pilani.
          </>
        }
      />

      <section aria-labelledby="now">
        <SectionHeader id="now" title="Right now" />
        <Log label="Right now">
          {standing.map((row) => (
            <Entry key={row.lead} row={row} />
          ))}
        </Log>
      </section>

      <section aria-labelledby="log">
        <SectionHeader
          id="log"
          title="Log"
          note="A row gets a month only when my resume or my commit history backs it."
        />
        <Log label="Log">
          {log.map((row) => (
            <Entry key={row.lead} row={row} />
          ))}
        </Log>
      </section>

      <section aria-labelledby="activity">
        <SectionHeader
          id="activity"
          title="Commit timeline"
          note={
            <>
              Monthly commits across my public, private, and organization repositories, from GitHub’s contributor
              stats. This page was built from the snapshot of {snapshotDate(timeline)}: {formatCount(total)} commits
              in the latest eight months in this snapshot. Private and org repositories are grouped by project theme
              instead of named.
            </>
          }
        />
        <ActivityChart months={timeline.months} window={8} />

        <h3 className="sub-h">The two latest months</h3>
        <Log label="The two latest months on the commit timeline">
          {latest.map((m) => {
            const top = visibleGroups(m)
              .slice(0, 3)
              .map((g) => `${g.label} (${formatCount(g.commits)})`);
            return (
              <LogRow key={m.month} when={monthLabel(m.month, true)}>
                <p>
                  <b>{formatCount(m.total)} commits.</b>
                  {top.length > 0 && ` The largest workstreams: ${list(top)}.`}
                </p>
              </LogRow>
            );
          })}
        </Log>

        <h3 className="sub-h">Earlier months</h3>
        <Table stack label="Commits in the earlier months of the snapshot, with the largest workstreams">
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
            {earlier.map((m) => (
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
        <p className="sec-note">
          Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
          more than 10,000 commits.
        </p>
      </section>
    </Page>
  );
}
