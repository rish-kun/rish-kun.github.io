"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { site } from "@/content";

type Group = {
  label: string;
  commits: number;
  public: boolean;
  url?: string;
  description?: string;
};

type Month = { month: string; total: number; groups: Group[] };

type Timeline = { generatedAt?: string; months: Month[] };

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: Timeline };

type Range = "recent" | "all";

const RECENT_MONTHS = 8;
const MAX_SERIES = 8;
const OTHER = "Other";
const OTHER_COLOR = "var(--series-other)";

/**
 * Labels that always get the same colour slot, matching the chart in the
 * GitHub profile README. The two flagship slots are also the colours of their
 * bands above. A label with no commits in the data is skipped.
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
    if (!entry || typeof entry.month !== "string" || !/^\d{4}-\d{2}$/.test(entry.month)) {
      continue;
    }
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
  return (
    <span
      aria-hidden
      className="inline-block h-2.5 w-2.5 flex-none"
      style={{ background: color, forcedColorAdjust: "none" }}
    />
  );
}

const profileUrl = site.github;

export default function CommitTimeline() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(site.timelineUrl, { signal: controller.signal })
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
  }, [attempt]);

  const months = state.status === "ready" ? state.data.months : null;

  // A colour belongs to a project, never to its rank in the current view.
  // Reserved labels take fixed slots; the remaining slots go to the busiest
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

  // Newest month first: the list reads like a log.
  const view = useMemo(() => {
    if (!months) return [];
    if (range === "recent") return months.slice(-RECENT_MONTHS).reverse();
    const first = months.findIndex((m) => m.total > 0);
    return months.slice(Math.max(first, 0)).reverse();
  }, [months, range]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  const heading = (
    <div className="max-w-[34rem]">
      <h2 id="timeline-heading" className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
        Commit timeline
      </h2>
      <p className="mt-3 leading-relaxed">
        Monthly commits across my public, private, and organization repositories, refreshed weekly.
        Private and org repositories are grouped by project theme instead of named. Pick a month
        to see its breakdown.
      </p>
    </div>
  );

  if (state.status !== "ready" || view.length === 0) {
    return (
      <div>
        {heading}
        <div className="mt-10 flex min-h-[18rem] flex-col items-start justify-center gap-4">
          {state.status === "loading" ? (
            <p role="status" className="mono text-sm text-muted">
              Loading commit data…
            </p>
          ) : (
            <>
              <p role="alert" className="text-ink">
                The commit data could not be loaded right now.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={retry} className="link min-h-11 font-semibold">
                  Try again
                </button>
                <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="link">
                  See the same chart on GitHub
                </a>
              </div>
            </>
          )}
          <noscript>
            <p className="text-muted">
              This chart needs JavaScript. The same data is on{" "}
              <a href={profileUrl} className="link">
                the GitHub profile
              </a>
              .
            </p>
          </noscript>
        </div>
      </div>
    );
  }

  const active = view.find((m) => m.month === activeKey) ?? view[0];
  const activeIndex = view.indexOf(active);
  const maxTotal = Math.max(1, ...view.map((m) => m.total));
  const viewTotal = view.reduce((sum, m) => sum + m.total, 0);
  const updated = formatUpdated(state.data.generatedAt);
  const compact = range === "all";
  const colorOf = (label: string) => colorByLabel.get(label) ?? OTHER_COLOR;

  // Legend entries carry their total for the visible range.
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

  const onRowKeyDown = (event: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: view.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      const next = Math.max(0, Math.min(view.length - 1, moves[event.key]));
      rowRefs.current[next]?.focus();
    }
  };

  const activeParts = monthParts(active.month);
  const rangeLabel = range === "recent" ? `the last ${view.length} months` : "all recorded months";

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        {heading}
        <div role="group" aria-label="Time range" className="flex flex-none gap-5">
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
                setActiveKey(null);
              }}
              className={`min-h-11 border-b-2 text-[0.9375rem] font-semibold ${
                range === value
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="mono mt-8 text-[0.8125rem] text-muted">
        <span className="font-semibold text-ink">{formatCount(viewTotal)}</span> {commitWord(viewTotal)} in{" "}
        {rangeLabel}
        {updated ? ` · updated ${updated}` : ""}
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.8125rem] text-body" aria-label="Legend">
        {legend.map((entry) => (
          <li key={entry.label} className="inline-flex items-center gap-2">
            <Swatch color={entry.color} />
            {entry.label}
            <span className="mono text-muted">{formatCount(entry.total)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div
          role="group"
          aria-label={`Commits per month for ${rangeLabel}, newest first. Use the up and down arrow keys to move between months.`}
          className={compact ? "max-h-[30rem] overflow-y-auto overscroll-contain pr-2" : ""}
        >
          {view.map((month, index) => {
            const parts = monthParts(month.month);
            const isActive = month === active;
            const showYear = index === 0 || parts.short === "Dec";
            const width = month.total > 0 ? Math.max(0.6, (month.total / maxTotal) * 100) : 0;
            return (
              <button
                key={month.month}
                ref={(node) => {
                  rowRefs.current[index] = node;
                }}
                type="button"
                tabIndex={index === activeIndex ? 0 : -1}
                aria-current={isActive ? "true" : undefined}
                aria-label={`${parts.name} ${parts.year}: ${formatCount(month.total)} ${commitWord(month.total)}`}
                onMouseEnter={() => setActiveKey(month.month)}
                onFocus={() => setActiveKey(month.month)}
                onClick={() => setActiveKey(month.month)}
                onKeyDown={(event) => onRowKeyDown(event, index)}
                className={`mono grid w-full grid-cols-[4.75rem_minmax(0,1fr)_3.25rem] items-center gap-x-2 text-left text-[0.8125rem] focus-visible:-outline-offset-2 ${
                  compact ? "h-[1.375rem]" : "h-11"
                } ${isActive ? "text-ink" : "text-muted"}`}
              >
                <span aria-hidden className={isActive ? "font-semibold" : ""}>
                  {parts.short}
                  {(showYear || !compact) && <span className="opacity-70"> {parts.year}</span>}
                </span>
                <span aria-hidden className="flex h-full items-center">
                  <span
                    className={`flex ${compact ? "h-2.5" : "h-6"} ${
                      isActive ? "" : "opacity-80"
                    }`}
                    style={{ width: `${width}%`, outline: isActive ? "2px solid var(--ink)" : undefined, outlineOffset: 2 }}
                  >
                    {segmentsOf(month).map((segment) => (
                      <span
                        key={segment.key}
                        className="block h-full"
                        style={{
                          flex: `${segment.commits} 1 0px`,
                          background: segment.color,
                          forcedColorAdjust: "none",
                        }}
                      />
                    ))}
                  </span>
                </span>
                <span aria-hidden className={`text-right tabular-nums ${isActive ? "font-semibold" : ""}`}>
                  {formatCount(month.total)}
                </span>
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="lg:pt-1">
          <h3 className="flex flex-wrap items-baseline gap-x-3 text-xl font-bold text-ink">
            {activeParts.name} {activeParts.year}
            <span className="mono text-[0.8125rem] font-normal text-muted">
              {formatCount(active.total)} {commitWord(active.total)}
            </span>
          </h3>

          {active.groups.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No commits recorded this month.</p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {active.groups.map((group) => (
                <li key={group.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 text-[0.9375rem] leading-snug">
                  <span className="pt-[0.35rem]">
                    <Swatch color={colorOf(group.label)} />
                  </span>
                  <span className="min-w-0">
                    {group.url ? (
                      <a href={group.url} target="_blank" rel="noopener noreferrer" className="link">
                        {group.label}
                      </a>
                    ) : (
                      <span className="text-ink">{group.label}</span>
                    )}
                    {!group.public && <span className="text-[0.8125rem] text-muted"> · private</span>}
                    {group.description && (
                      <span className="block text-[0.8125rem] text-muted">{group.description}</span>
                    )}
                  </span>
                  <span className="mono text-[0.8125rem] leading-[1.35rem] text-ink tabular-nums">
                    {formatCount(group.commits)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <details className="group mt-8">
        <summary className="link inline-flex min-h-11 cursor-pointer items-center text-[0.9375rem]">
          <span className="group-open:hidden">Show this data as a table</span>
          <span className="hidden group-open:inline">Hide the table</span>
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <caption className="sr-only">Commits per month for {rangeLabel}, newest first</caption>
            <thead>
              <tr className="border-b border-line text-muted">
                <th scope="col" className="py-2.5 pr-4 font-semibold">Month</th>
                <th scope="col" className="px-4 py-2.5 text-right font-semibold">Commits</th>
                <th scope="col" className="py-2.5 pl-4 font-semibold">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {view.map((month) => {
                const parts = monthParts(month.month);
                return (
                  <tr key={month.month} className="border-b border-line align-top last:border-0">
                    <th scope="row" className="whitespace-nowrap py-2.5 pr-4 font-semibold text-ink">
                      {parts.short} {parts.year}
                    </th>
                    <td className="mono px-4 py-2.5 text-right text-ink tabular-nums">
                      {formatCount(month.total)}
                    </td>
                    <td className="py-2.5 pl-4">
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

      <p className="mt-2 max-w-[38rem] text-[0.8125rem] leading-relaxed text-muted">
        Counts default-branch commits authored by rish-kun. GitHub&rsquo;s contributor stats API
        excludes repositories with more than 10,000 commits.
      </p>
    </div>
  );
}
