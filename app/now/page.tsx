import { log, standing, type NowRow } from "@/content/now";
import { pageMetadata } from "@/lib/metadata";
import { nowSections } from "@/lib/sections/site";
import { formatCount, getTimeline, lastMonths, snapshotDate, type TimelineMonth } from "@/lib/timeline";
import { CommitsExhibit, MonthThemesExhibit, TimelineFileExhibit } from "@/components/exhibits";
import { HistoryChart, Log, LogRow, Mark, PageHeader, SectionHeader, Split, TextLink, TocMobile } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Now",
  description: "What I’m building right now, a dated log of what came before, and my commit timeline.",
  path: "/now/",
});

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Oct 2026" → "2026-10". Only a single month with a year maps; ranges and "Ongoing" don't. */
function monthKey(when: string): string | null {
  const m = /^([A-Za-z]{3}) (\d{4})$/.exec(when.trim());
  if (!m) return null;
  const i = MONTHS.indexOf(m[1].toLowerCase());
  return i < 0 ? null : `${m[2]}-${String(i + 1).padStart(2, "0")}`;
}

/**
 * A log row's text. Where it quotes a commit count for a single month that
 * is in the table beside it, the count is marked and points at that month.
 */
function Rest({ row, shown }: { row: NowRow; shown: Set<string> }) {
  const key = monthKey(row.when);
  const m = key && shown.has(key) ? /^(.*?)(\d[\d,]* commits)(.*)$/.exec(row.rest) : null;
  if (!m || !key) return <>{row.rest}</>;
  return (
    <>
      {m[1]}
      <Mark to={`t-${key}`}>{m[2]}</Mark>
      {m[3]}
    </>
  );
}

function Entry({ row, shown }: { row: NowRow; shown: Set<string> }) {
  return (
    <LogRow when={row.when} live={row.live}>
      <p>
        <b>{row.lead}</b>
        <Rest row={row} shown={shown} />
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
  const recent: TimelineMonth[] = lastMonths(timeline, 8);
  const total = recent.reduce((n, m) => n + m.total, 0);
  const shown = new Set(recent.map((m) => m.month));
  const none = new Set<string>();

  return (
    <>
      <Split
        as="header"
        paneLabel="commits per month"
        pane={<CommitsExhibit timeline={timeline} months={recent} />}
      >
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
        <TocMobile items={nowSections} />

        <section className="section" aria-labelledby="now">
          <SectionHeader id="now" title="Right now" />
          <Log label="Right now">
            {standing.map((row) => (
              <Entry key={row.lead} row={row} shown={none} />
            ))}
          </Log>
        </section>
      </Split>

      <Split
        labelledBy="log"
        paneLabel="commits by month"
        pane={<MonthThemesExhibit timeline={timeline} months={recent} />}
      >
        <SectionHeader
          id="log"
          title="Log"
          note="A row gets a month only when my resume or my commit history backs it."
        />
        <Log label="Log">
          {log.map((row) => (
            <Entry key={row.lead} row={row} shown={shown} />
          ))}
        </Log>
      </Split>

      <Split labelledBy="activity" paneLabel="how commits are counted" pane={<TimelineFileExhibit timeline={timeline} />}>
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
        <div style={{ marginTop: 8 }}>
          <HistoryChart months={timeline.months} window={8} />
        </div>
        <p className="sec-note">
          Counts default-branch commits authored by rish-kun. GitHub’s contributor stats API excludes repositories with
          more than 10,000 commits.
        </p>
      </Split>
    </>
  );
}
