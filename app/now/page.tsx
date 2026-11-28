import { log, standing, type NowRow } from "@/content/now";
import { pageMetadata } from "@/lib/metadata";
import { formatCount, getTimeline, lastMonths, monthLabel, visibleGroups } from "@/lib/timeline";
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
import { PageIcon } from "@/components/ui";
import { WorkstreamCover } from "@/components/covers/WorkstreamCover";
import { Backlinks } from "@/components/wiki/Backlinks";

export const metadata = pageMetadata({
  title: "Now",
  description: "What I’m working on at the moment, a dated log of what came before, and my commit timeline.",
  path: "/now/",
});

const toc: TocItem[] = [
  { id: "now", title: "Right now" },
  { id: "log", title: "Log" },
  { id: "activity", title: "Commit timeline" },
];

function Entry({ row }: { row: NowRow }) {
  return (
    <LogRow when={row.when} live={row.live}>
      <p>
        <b>{row.lead}</b>
        {row.rest}
        {row.link && (
          <>
            {" "}
            <TextLink href={row.link.href}>{row.link.label}</TextLink>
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

  return (
    <Page toc={toc} cover={<WorkstreamCover months={timeline.months} />} icon={<PageIcon size="lg" icon="now" />}>
      <PageHeader
        title="Now"
        lede="What I’m building and working on at the moment, then a dated record of what came before. A row only gets a month when my resume or my commit history backs it."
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
              Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub’s
              contributor stats. {formatCount(total)} in the last 8 months. Private and org repositories are grouped by
              project theme instead of named.
            </>
          }
        />
        <ActivityChart months={timeline.months} window={8} />

        <div className="mt-s5">
          <Table ruled stack label="Commits by month, with the largest themes">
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
                  <td data-label="Mostly">
                    {visibleGroups(m)
                      .slice(0, 3)
                      .map((g) => `${g.label} (${formatCount(g.commits)})`)
                      .join(", ") || "—"}
                  </td>
                  <td className="r num" data-label="Commits">
                    {formatCount(m.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <p className="sec-note">
          Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
          more than 10,000 commits.
        </p>
      </section>

      <Backlinks path="/now/" />
    </Page>
  );
}
