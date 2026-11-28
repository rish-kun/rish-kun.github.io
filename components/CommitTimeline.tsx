"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Slot from "@/components/Slot";
import { config } from "@/config";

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

const RECENT_MONTHS = 8;
const MAX_SERIES = 8;
const OTHER = "Other";
const OTHER_COLOR = "var(--series-other)";

/**
 * Labels that always get the same colour slot, matching the chart on the
 * GitHub profile. A label with no commits in the data is skipped.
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
  return { year, name, short: name.slice(0, 3), isJanuary: month === "01" };
}

function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as { generatedAt?: unknown; months?: unknown };
  if (!Array.isArray(source.months)) return null;

  const months: Month[] = [];
  for (const entry of source.months) {
    if (!entry || typeof entry.month !== "string" || !/^\d{4}-\d{2}$/.test(entry.month)) continue;
    const groups: Group[] = (Array.isArray(entry.groups) ? entry.groups : [])
      .filter(
        (g: Group) => g && typeof g.label === "string" && Number.isFinite(g.commits) && g.commits > 0
      )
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
  const { timeline } = config;
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const plotRef = useRef<HTMLDivElement>(null);
  const columnRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
  // Reserved labels keep their slots; the remaining slots go to the busiest
  // groups of the default window. One mapping serves both ranges, so switching
  // never repaints anything and older groups without a slot fold into Other.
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

  if (state.status !== "ready" || view.length === 0) {
    return (
      <div className="timeline">
        {state.status === "loading" ? (
          <p className="readout" role="status">
            Counting commits<span className="ellipsis" aria-hidden>…</span>
          </p>
        ) : (
          <>
            <p className="readout" role="alert">
              The commit data could not be loaded right now.
            </p>
            <p className="caps timeline-controls">
              <button type="button" className="link" onClick={retry}>
                Try again
              </button>
              <a className="link" href={timeline.profileUrl} target="_blank" rel="noopener noreferrer">
                See it on GitHub ↗
              </a>
            </p>
          </>
        )}
        <div className="plot-placeholder" aria-hidden />
        <noscript>
          <p className="prose-small">
            This chart needs JavaScript. The same data is on{" "}
            <a className="link" href={timeline.profileUrl}>
              the GitHub profile
            </a>
            .
          </p>
        </noscript>
      </div>
    );
  }

  const active = view.find((m) => m.month === activeKey) ?? view[view.length - 1];
  const activeIndex = view.indexOf(active);
  const activeParts = monthParts(active.month);
  const maxTotal = Math.max(1, ...view.map((m) => m.total));
  const viewTotal = view.reduce((sum, m) => sum + m.total, 0);
  const updated = formatUpdated(state.data.generatedAt);
  const dense = view.length > 14;
  const rangeLabel = range === "recent" ? `the last ${view.length} months` : "all recorded months";
  const colorOf = (label: string) => colorByLabel.get(label) ?? OTHER_COLOR;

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

  /** Stack order follows the legend, with everything else folded into Other on top. */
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

  const select = (index: number) => {
    const clamped = Math.max(0, Math.min(view.length - 1, index));
    setActiveKey(view[clamped].month);
    return clamped;
  };

  const onColumnKeyDown = (event: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: view.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      columnRefs.current[select(moves[event.key])]?.focus();
    }
  };

  // Scrubbing: the pointer's x position picks the month, so the thin columns
  // of the full history stay usable with a finger.
  const onScrub = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.buttons === 0 && !dense) return;
    const plot = plotRef.current;
    if (!plot) return;
    const box = plot.getBoundingClientRect();
    if (box.width === 0) return;
    select(Math.floor(((event.clientX - box.left) / box.width) * view.length));
  };

  // The month in the sentence is a slot, like the ones in the hero: pressing it
  // steps one month back and wraps to the newest.
  const stepBack = () => select(activeIndex === 0 ? view.length - 1 : activeIndex - 1);

  return (
    <div className="timeline">
      <p className="readout">
        <span className="tnum">{formatCount(active.total)}</span> {commitWord(active.total)} in{" "}
        <Slot
          valueKey={active.month}
          onSwap={stepBack}
          label={`${activeParts.name} ${activeParts.year}. Show the month before`}
        >
          {activeParts.name} {activeParts.year}
        </Slot>
        .
      </p>

      <div className="caps timeline-controls" role="group" aria-label="Time range">
        {(
          [
            ["recent", `Last ${RECENT_MONTHS} months`],
            ["all", "Full history"],
          ] as [Range, string][]
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="link toggle"
            aria-pressed={range === value}
            onClick={() => {
              setRange(value);
              setActiveKey(null);
            }}
          >
            {label}
          </button>
        ))}
        <span className="muted">
          {formatCount(viewTotal)} {commitWord(viewTotal)} in {rangeLabel}
          {updated ? `, updated ${updated}` : ""}
        </span>
      </div>

      <div
        ref={plotRef}
        role="group"
        aria-label={`Commits per month for ${rangeLabel}. Use the left and right arrow keys to move between months.`}
        className="plot"
        data-dense={dense || undefined}
        onPointerMove={onScrub}
        onPointerDown={onScrub}
      >
        {view.map((month, index) => {
          const parts = monthParts(month.month);
          const isActive = month === active;
          const segments = segmentsOf(month);
          const height = month.total > 0 ? Math.max(1.2, (month.total / maxTotal) * 100) : 0;
          const showYear = dense ? parts.isJanuary : parts.isJanuary || index === 0;
          return (
            <button
              key={month.month}
              ref={(node) => {
                columnRefs.current[index] = node;
              }}
              type="button"
              className="column"
              tabIndex={index === activeIndex ? 0 : -1}
              aria-current={isActive ? "true" : undefined}
              aria-label={`${parts.name} ${parts.year}: ${formatCount(month.total)} ${commitWord(month.total)}`}
              onMouseEnter={() => setActiveKey(month.month)}
              onFocus={() => setActiveKey(month.month)}
              onClick={() => setActiveKey(month.month)}
              onKeyDown={(event) => onColumnKeyDown(event, index)}
            >
              <span className="column-plot">
                {!dense && (
                  <span className="column-count caps tnum" aria-hidden>
                    {formatCount(month.total)}
                  </span>
                )}
                <span
                  className="stack"
                  data-tight={height * 2 < segments.length * 6 || undefined}
                  style={{ height: `${height}%` }}
                >
                  {segments.map((segment) => (
                    <span
                      key={segment.key}
                      style={{ flex: `${segment.commits} 1 0px`, background: segment.color }}
                    />
                  ))}
                </span>
              </span>
              <span className="column-label caps" aria-hidden>
                {!dense && parts.short}
                {showYear && (
                  <span className="column-year" data-odd={Number(parts.year) % 2 === 1 || undefined}>
                    {dense ? parts.year : ` ’${parts.year.slice(2)}`}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="legend caps" aria-label={`Legend, with totals for ${rangeLabel}`}>
        {legend.map((entry) => (
          <li key={entry.label}>
            <Swatch color={entry.color} />
            {entry.label} <span className="muted tnum">{formatCount(entry.total)}</span>
          </li>
        ))}
      </ul>

      <div className="breakdown">
        <h3 className="caps muted">
          {activeParts.name} {activeParts.year}, by project
        </h3>
        {active.groups.length === 0 ? (
          <p className="prose-small">No commits recorded this month.</p>
        ) : (
          <ul>
            {active.groups.map((group) => (
              <li key={group.label}>
                <Swatch color={colorOf(group.label)} />
                <span className="breakdown-name">
                  {group.url ? (
                    <a className="link" href={group.url} target="_blank" rel="noopener noreferrer">
                      {group.label}
                    </a>
                  ) : (
                    group.label
                  )}
                  {!group.public && <span className="muted nowrap"> · private</span>}
                  {group.description && <span className="breakdown-note">{group.description}</span>}
                </span>
                <span className="tnum breakdown-count">{formatCount(group.commits)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="table-fallback">
        <summary className="caps">
          <span className="link">Show this data as a table</span>
        </summary>
        <div className="table-scroll">
          <table>
            <caption className="sr-only">Commits per month for {rangeLabel}, newest first</caption>
            <thead>
              <tr className="caps muted">
                <th scope="col">Month</th>
                <th scope="col" className="num">Commits</th>
                <th scope="col">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {[...view].reverse().map((month) => {
                const parts = monthParts(month.month);
                return (
                  <tr key={month.month}>
                    <th scope="row">
                      {parts.short} {parts.year}
                    </th>
                    <td className="num tnum">{formatCount(month.total)}</td>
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

      <p className="prose-small muted">{timeline.footnote}</p>
    </div>
  );
}
