import { buildChangelog } from "@/lib/changelog";
import { pageMetadata } from "@/lib/metadata";
import { formatCount, getTimeline, lastMonths, monthLabel, snapshotDate, visibleGroups } from "@/lib/timeline";
import { Filter, Stream } from "@/components/changelog";
import { ActivityChart, Page, PageHeader, SectionHeader, Table, TextLink, type TocItem } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Changelog",
  description: "What I’m building right now, a dated log of what came before, and my commit timeline.",
  path: "/changelog/",
});

const toc: TocItem[] = [
  { id: "log", title: "The log" },
  { id: "in-progress", title: "In progress", level: 3 },
  { id: "shipped", title: "Shipped", level: 3 },
  { id: "activity", title: "Commit timeline" },
];

const WINDOW = 8;

export default async function Changelog() {
  const timeline = await getTimeline();
  const recent = lastMonths(timeline, WINDOW);
  const total = recent.reduce((n, m) => n + m.total, 0);
  const log = buildChangelog(timeline);
  // Months that have an entry in the log: the chart and the table link to them.
  const anchors = new Set(log.shipped.flatMap((e) => (e.anchor ? [e.anchor.slice(2)] : [])));

  return (
    <Page toc={toc}>
      <PageHeader
        eyebrow="Changelog"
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
        toc={toc}
      />

      <section aria-labelledby="log">
        <SectionHeader id="log" title="The log" />
        <div className="cl-bar">
          <p className="sec-note">
            A row gets a month only when my resume or my commit history backs it. The line under each entry says
            which.
          </p>
          <Filter target="full-log" counts={log.counts} />
        </div>
        <Stream
          id="full-log"
          groups={[
            { id: "in-progress", title: "In progress", entries: log.now },
            { id: "shipped", title: "Shipped", entries: log.shipped },
          ]}
        />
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
        <ActivityChart months={timeline.months} window={WINDOW} anchors={anchors} />

        <div className="mt-s5">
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
                  <th scope="row" className="num" style={{ whiteSpace: "nowrap" }}>
                    {anchors.has(m.month) ? (
                      <a className="lnk" href={`#m-${m.month}`} aria-label={`${monthLabel(m.month, true)}, in the log`}>
                        {m.month.replace("-", ".")}
                      </a>
                    ) : (
                      <span aria-label={monthLabel(m.month, true)}>{m.month.replace("-", ".")}</span>
                    )}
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
        </div>
        <p className="sec-note">
          Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
          more than 10,000 commits.
        </p>
      </section>
    </Page>
  );
}
