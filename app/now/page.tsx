import { log, standing, type NowRow } from "@/content/now";
import { projects } from "@/content/projects";
import { ProjectCardGrid, isBuildingNow } from "@/components/kit";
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
  description:
    "What I’m building right now: claude-tracker, semantic-cache and a self-evolving agent harness. Plus a dated log and my commit timeline.",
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
  // The projects the "Building" row names, so the cards can't drift from the log below them.
  const building = projects.filter(isBuildingNow);

  return (
    // Amber is the kit's "in progress" hue (lib/kit/looks.ts, statusLook).
    <Page toc={toc} hue="amber">
      <PageHeader
        icon="now"
        eyebrow="Now"
        title="Right now I’m building developer tooling and AI agents held to evals."
      >
        {building.length > 0 && (
          <div className="building">
            <ProjectCardGrid projects={building} label="Building now" variant="compact" as="h2" />
          </div>
        )}
      </PageHeader>

      <section aria-labelledby="now">
        <SectionHeader id="now" title="Right now" />
        <Log label="Right now">
          {/* The "Building" row is shown as the cards above; it stays in content because it drives "Building now". */}
          {standing
            .filter((row) => !(building.length > 0 && row.when === "Building"))
            .map((row) => (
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
              Monthly commits across my public, private and organization repositories, from GitHub’s contributor
              stats: {formatCount(total)} in the latest eight months, as of {snapshotDate(timeline)}.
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
      </section>
    </Page>
  );
}
