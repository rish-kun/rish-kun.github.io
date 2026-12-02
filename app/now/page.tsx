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
  title: "Activity & commits",
  description:
    "What I’m building now: claude-tracker, semantic-cache, and a self-evolving agent harness, plus a dated log and commit timeline.",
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
    // Green is the kit's "building now" hue, so it is this page's light.
    <Page toc={toc}>
      <PageHeader
        icon="now"
        eyebrow="Activity & commits"
        title="I’m building developer tools, evaluated AI agents, and campus portals."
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
        <SectionHeader id="log" title="Log" />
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
              Monthly commits across public, private, and organisation repositories from GitHub contributor stats:{" "}
              {formatCount(total)} over the latest eight months (as of {snapshotDate(timeline)}).
            </>
          }
        />
        <ActivityChart months={timeline.months} window={8} />

        <h3 className="sub-h">Latest two months</h3>
        <Log label="The two latest months on the commit timeline">
          {latest.map((m) => {
            const top = visibleGroups(m)
              .slice(0, 3)
              .map((g) => `${g.label} (${formatCount(g.commits)})`);
            return (
              <LogRow key={m.month} when={monthLabel(m.month, true)}>
                <p>
                  <b>{formatCount(m.total)} commits.</b>
                  {top.length > 0 && ` Top workstreams: ${list(top)}.`}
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
              <th scope="col">Top workstreams</th>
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
                <td className="r" data-label="Commits">{formatCount(m.total)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </Page>
  );
}
