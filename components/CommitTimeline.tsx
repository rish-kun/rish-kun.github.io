"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { content } from "@/content";

type Group = {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
};

type Month = { month: string; total: number; groups: Group[] };

type Timeline = { generatedAt?: string; months: Month[] };

type LoadState = { status: "loading" } | { status: "error" } | { status: "ready"; data: Timeline };

type Range = "recent" | "all";

type Item =
  | { kind: "year"; year: string; total: number }
  | { kind: "gap"; key: string; text: string }
  | { kind: "month"; month: Month };

const RECENT_MONTHS = 8;
const MAX_SERIES = 8;
const OTHER = "Other";
const OTHER_COLOR = "var(--series-other)";

/**
 * Labels that always keep the same colour slot, in legend order. Slot 1 is the
 * site's own orange. A label with no commits in the data is skipped.
 */
const RESERVED_SERIES: [label: string, slot: number][] = [
  ["claude-tracker", 1],
  ["semantic-cache", 4],
  ["DealProof (ContextCon)", 3],
  ["OpsPilot (Vayu AI hackathon)", 2],
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const formatCount = (n: number) => n.toLocaleString("en-US");
const commitWord = (n: number) => (n === 1 ? "commit" : "commits");

function monthParts(key: string) {
  const [year, month] = key.split("-");
  const name = MONTH_NAMES[Number(month) - 1] ?? key;
  return { year, name, short: name.slice(0, 3) };
}

function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(source.months)) return null;

  const months: Month[] = [];
  for (const entry of source.months) {
    if (!entry || typeof entry.month !== "string" || !/^\d{4}-\d{2}$/.test(entry.month)) continue;
    const groups: Group[] = (Array.isArray(entry.groups) ? entry.groups : [])
      .filter((g: Group) => g && typeof g.label === "string" && Number.isFinite(g.commits) && g.commits > 0)
      .map((g: Group) => ({
        label: g.label,
        commits: g.commits,
        public: g.public === true,
        url: typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        description: typeof g.description === "string" ? g.description : undefined,
      }))
      .sort((a: Group, b: Group) => b.commits - a.commits);
    const total = Number.isFinite(entry.total)
      ? entry.total
      : groups.reduce((sum, g) => sum + g.commits, 0);
    months.push({ month: entry.month, total, groups });
  }

  if (months.length === 0) return null;
  months.sort((a, b) => a.month.localeCompare(b.month));
  return {
    generatedAt: typeof source.generatedAt === "string" ? source.generatedAt : undefined,
    months,
  };
}

function formatUpdated(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getUTCDate()} ${MONTH_NAMES[date.getUTCMonth()].slice(0, 3)} ${date.getUTCFullYear()}`;
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden className="swatch" style={{ background: color }} />;
}

export default function CommitTimeline() {
  const { timeline, github } = content;
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  /** undefined = the newest month; null = everything closed. */
  const [openKey, setOpenKey] = useState<string | null | undefined>(undefined);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(timeline.dataUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((raw) => {
        const data = parseTimeline(raw);
        setState(data ? { status: "ready", data } : { status: "error" });
      })
      .catch((error) => {
        if (error?.name !== "AbortError") setState({ status: "error" });
      });
    return () => controller.abort();
  }, [timeline.dataUrl, attempt]);

  const months = state.status === "ready" ? state.data.months : null;

  // A colour belongs to a project, never to its rank in the current view.
  // Reserved labels take fixed slots; the remaining slots go to the busiest
  // groups of the default window. One mapping serves both views, so switching
  // range never repaints anything and older groups fold into Other.
  const colorByLabel = useMemo(() => {
    const all = months ?? [];
    const present = new Set(all.flatMap((month) => month.groups.map((g) => g.label)));
    const totals = new Map<string, number>();
    for (const month of all.slice(-RECENT_MONTHS)) {
      for (const group of month.groups) {
        totals.set(group.label, (totals.get(group.label) ?? 0) + group.commits);
      }
    }
    const assigned = new Map<string, string>();
    const freeSlots = new Set(Array.from({ length: MAX_SERIES }, (_, i) => i + 1));
    for (const [label, slot] of RESERVED_SERIES) {
      if (!present.has(label)) continue;
      assigned.set(label, `var(--series-${slot})`);
      freeSlots.delete(slot);
    }
    const ranked = [...totals.entries()]
      .filter(([label]) => !assigned.has(label))
      .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
    for (const slot of freeSlots) {
      const next = ranked.shift();
      if (!next) break;
      assigned.set(next[0], `var(--series-${slot})`);
    }
    return assigned;
  }, [months]);

  const view = useMemo(() => {
    if (!months) return [];
    if (range === "recent") return months.slice(-RECENT_MONTHS);
    const first = months.findIndex((m) => m.total > 0);
    return months.slice(Math.max(first, 0));
  }, [months, range]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  const heading = (
    <div className="tl-intro">
      <h2 id="timeline-heading" className="label">
        Commit timeline
      </h2>
      <p className="small">{timeline.intro}</p>
    </div>
  );

  if (state.status !== "ready" || view.length === 0) {
    return (
      <section id="timeline" aria-labelledby="timeline-heading" className="band band-ink timeline">
        <div className="tl-head">
          {heading}
          <div className="tl-state">
            {state.status === "loading" ? (
              <p role="status" className="tl-state-text">
                Counting commits…
              </p>
            ) : (
              <>
                <p role="alert" className="tl-state-text">
                  The commit data did not load.
                </p>
                <p className="tl-state-actions">
                  <button type="button" onClick={retry} className="pill">
                    Try again
                  </button>
                  <a href={github} target="_blank" rel="noopener noreferrer" className="link">
                    See the same chart on GitHub
                  </a>
                </p>
              </>
            )}
            <noscript>
              <p className="small">
                This chart needs JavaScript. The same data is on <a href={github}>the GitHub profile</a>.
              </p>
            </noscript>
          </div>
        </div>
      </section>
    );
  }

  const newest = view[view.length - 1];
  const activeKey = openKey === undefined ? newest.month : openKey;
  const maxTotal = Math.max(1, ...view.map((m) => m.total));
  const viewTotal = view.reduce((sum, m) => sum + m.total, 0);
  const updated = formatUpdated(state.data.generatedAt);
  const colorOf = (label: string) => colorByLabel.get(label) ?? OTHER_COLOR;
  const rangeLabel = range === "recent" ? `the last ${view.length} months` : "all recorded months";

  // Legend entries carry their total for the visible range; series with no
  // commits in the range are left out.
  const viewTotals = new Map<string, number>();
  let otherTotal = 0;
  for (const month of view) {
    for (const group of month.groups) {
      if (colorByLabel.has(group.label)) {
        viewTotals.set(group.label, (viewTotals.get(group.label) ?? 0) + group.commits);
      } else {
        otherTotal += group.commits;
      }
    }
  }
  const legend = [...colorByLabel.entries()]
    .filter(([label]) => viewTotals.has(label))
    .map(([label, color]) => ({ label, color, total: viewTotals.get(label) ?? 0 }));
  if (otherTotal > 0) legend.push({ label: OTHER, color: OTHER_COLOR, total: otherTotal });

  /** Segment order follows the legend, with everything else folded into Other last. */
  const segmentsOf = (month: Month) => {
    const segments: { key: string; commits: number; color: string }[] = [];
    for (const [label, color] of colorByLabel) {
      const group = month.groups.find((g) => g.label === label);
      if (group) segments.push({ key: label, commits: group.commits, color });
    }
    const other = month.groups
      .filter((g) => !colorByLabel.has(g.label))
      .reduce((sum, g) => sum + g.commits, 0);
    if (other > 0) segments.push({ key: OTHER, commits: other, color: OTHER_COLOR });
    return segments;
  };

  // Newest first. The full history gets a heading per year, and a run of empty
  // months collapses into one quiet line.
  const items: Item[] = [];
  const newestFirst = [...view].reverse();
  for (let i = 0; i < newestFirst.length; i++) {
    const month = newestFirst[i];
    const parts = monthParts(month.month);
    if (range === "all" && (i === 0 || monthParts(newestFirst[i - 1].month).year !== parts.year)) {
      const total = newestFirst
        .filter((m) => m.month.startsWith(parts.year))
        .reduce((sum, m) => sum + m.total, 0);
      items.push({ kind: "year", year: parts.year, total });
    }
    if (month.total > 0) {
      items.push({ kind: "month", month });
      continue;
    }
    let j = i;
    while (
      j + 1 < newestFirst.length &&
      newestFirst[j + 1].total === 0 &&
      newestFirst[j + 1].month.startsWith(parts.year)
    ) {
      j++;
    }
    const oldest = monthParts(newestFirst[j].month);
    const span = j === i ? parts.short : `${oldest.short} – ${parts.short}`;
    items.push({
      kind: "gap",
      key: month.month,
      text: range === "all" ? `${span}: no commits` : `${span} ${parts.year}: no commits`,
    });
    i = j;
  }

  const onListKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>("button.tl-btn") ?? []);
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : Math.max(0, Math.min(buttons.length - 1, at + (event.key === "ArrowDown" ? 1 : -1)));
    buttons[next]?.focus();
  };

  return (
    <section id="timeline" aria-labelledby="timeline-heading" className="band band-ink timeline">
      <div className="tl-head">
        {heading}
        <div>
          <p className="tl-total">
            <span className="tl-total-num">{formatCount(viewTotal)}</span>
            <span className="tl-total-cap">
              {commitWord(viewTotal)} in {rangeLabel}
              {updated ? <span className="tl-updated">, updated {updated}</span> : null}
            </span>
          </p>
          <div role="group" aria-label="Time range" className="tl-range">
            {(
              [
                ["recent", `Last ${RECENT_MONTHS} months`],
                ["all", "Full history"],
              ] as [Range, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={range === value}
                onClick={() => {
                  setRange(value);
                  setOpenKey(undefined);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul className="tl-legend" aria-label="Legend">
        {legend.map((entry) => (
          <li key={entry.label}>
            <Swatch color={entry.color} />
            {entry.label}
            <span className="tl-legend-n">{formatCount(entry.total)}</span>
          </li>
        ))}
      </ul>

      <ol
        ref={listRef}
        className={`tl-rows ${range === "all" ? "is-compact" : ""}`}
        aria-label={`Commits per month for ${rangeLabel}, newest first. Select a month to see its breakdown.`}
        onKeyDown={onListKeyDown}
      >
        {items.map((item) => {
          if (item.kind === "year") {
            return (
              <li key={`y-${item.year}`} className="tl-year">
                <span className="tl-year-n">{item.year}</span>
                <span className="tl-year-t">
                  {formatCount(item.total)} {commitWord(item.total)}
                </span>
              </li>
            );
          }
          if (item.kind === "gap") {
            return (
              <li key={`g-${item.key}`} className="tl-gap">
                {item.text}
              </li>
            );
          }

          const { month } = item;
          const parts = monthParts(month.month);
          const isOpen = month.month === activeKey;
          const scale = Math.sqrt(month.total / maxTotal);
          const detailId = `tl-${month.month}`;

          return (
            <li key={month.month} className={`tl-row ${isOpen ? "is-open" : ""}`}>
              <button
                type="button"
                className="tl-btn"
                aria-expanded={isOpen}
                aria-controls={detailId}
                onClick={() => setOpenKey(isOpen ? null : month.month)}
                style={{ "--k": scale.toFixed(3) } as CSSProperties}
              >
                <span className="tl-when">
                  <span className="tl-mon">{parts.short}</span>{" "}
                  <span className="tl-yr">{parts.year}</span>
                </span>
                <span className="tl-num">
                  {formatCount(month.total)}
                  <span className="sr-only"> {commitWord(month.total)}</span>
                </span>
                <span className="tl-track" aria-hidden>
                  <span className="tl-bar" style={{ width: `${(month.total / maxTotal) * 100}%` }}>
                    {segmentsOf(month).map((segment) => (
                      <span
                        key={segment.key}
                        style={{ flex: `${segment.commits} 1 0px`, background: segment.color }}
                      />
                    ))}
                  </span>
                </span>
              </button>

              {isOpen && (
                <div id={detailId} className="tl-detail">
                  <h3 className="sr-only">
                    {parts.name} {parts.year} breakdown
                  </h3>
                  <ul>
                    {month.groups.map((group) => (
                      <li key={group.label}>
                        <Swatch color={colorOf(group.label)} />
                        <span className="tl-g">
                          {group.url ? (
                            <a href={group.url} target="_blank" rel="noopener noreferrer" className="link">
                              {group.label}
                            </a>
                          ) : (
                            <span className="tl-g-name">{group.label}</span>
                          )}
                          {!group.public && <span className="tl-g-priv"> private</span>}
                          {group.description && <span className="tl-g-desc">{group.description}</span>}
                        </span>
                        <span className="tl-g-n">{formatCount(group.commits)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <details className="tl-table">
        <summary>
          <span className="when-closed">Show this data as a table</span>
          <span className="when-open">Hide the table</span>
        </summary>
        <div className="tl-table-scroll">
          <table>
            <caption className="sr-only">Commits per month for {rangeLabel}, newest first</caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="num">
                  Commits
                </th>
                <th scope="col">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {newestFirst.map((month) => {
                const parts = monthParts(month.month);
                return (
                  <tr key={month.month}>
                    <th scope="row">
                      {parts.short} {parts.year}
                    </th>
                    <td className="num">{formatCount(month.total)}</td>
                    <td>
                      {month.groups.length === 0
                        ? "None"
                        : month.groups.map((g) => `${g.label} ${formatCount(g.commits)}`).join(", ")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      <p className="small tl-foot">{timeline.footnote}</p>
    </section>
  );
}
