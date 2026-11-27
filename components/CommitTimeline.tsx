"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: Timeline };

type Range = "recent" | "all";

const RECENT_MONTHS = 8;
const MAX_SERIES = 8;
const PLOT_HEIGHT = 240;
const OTHER = "Other";
const OTHER_COLOR = "var(--series-other)";

/**
 * Labels that always get the same colour slot, matching the chart in the
 * GitHub profile README (blue, orange, teal) plus yellow for semantic-cache.
 * Listed in legend order. A label with no commits in the data is skipped.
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

/** Round axis: at most four steps of 1, 2 or 5 × 10ⁿ. */
function axisTicks(maxValue: number): number[] {
  if (maxValue <= 0) return [0, 1];
  const rough = maxValue / 4;
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? 10 * power;
  const whole = Math.max(1, Math.round(step));
  const ticks: number[] = [];
  for (let value = 0; value < maxValue + whole; value += whole) ticks.push(value);
  return ticks;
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
      className="inline-block h-2.5 w-2.5 flex-none rounded-[3px]"
      style={{ background: color, forcedColorAdjust: "none" }}
    />
  );
}

export default function CommitTimeline() {
  const { timeline } = config;
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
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
  // Reserved labels take the same slots as the chart on the GitHub profile;
  // the remaining slots go to the busiest groups of the default window. The
  // one mapping serves both views, so switching range never repaints anything
  // and older groups without a slot fold into Other.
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

  // Full history is wider than a phone: start it scrolled to the newest month.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [range, months]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  const heading = (
    <div className="max-w-prose">
      <h2 id="timeline-heading" className="text-h2 font-bold tracking-tight">
        {timeline.heading}
      </h2>
      <p className="mt-3">{timeline.intro}</p>
    </div>
  );

  if (state.status !== "ready" || view.length === 0) {
    return (
      <section aria-labelledby="timeline-heading" className="container-site py-14 sm:py-20">
        {heading}
        <div
          className="mt-8 flex flex-col items-start justify-center gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6"
          style={{ minHeight: PLOT_HEIGHT + 120 }}
        >
          {state.status === "loading" ? (
            <p role="status" className="text-muted">
              Loading commit data…
            </p>
          ) : (
            <>
              <p role="alert" className="text-ink">
                The commit data could not be loaded right now.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <button type="button" onClick={retry} className="btn-secondary">
                  Try again
                </button>
                <a
                  href={timeline.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-sm font-semibold"
                >
                  See the same chart on GitHub
                </a>
              </div>
            </>
          )}
          <noscript>
            <p className="text-muted">
              This chart needs JavaScript. The same data is on{" "}
              <a href={timeline.profileUrl} className="link">
                the GitHub profile
              </a>
              .
            </p>
          </noscript>
        </div>
      </section>
    );
  }

  const active = view.find((m) => m.month === activeKey) ?? view[view.length - 1];
  const activeIndex = view.indexOf(active);
  const ticks = axisTicks(Math.max(...view.map((m) => m.total)));
  const axisMax = ticks[ticks.length - 1];
  const viewTotal = view.reduce((sum, m) => sum + m.total, 0);
  const updated = formatUpdated(state.data.generatedAt);
  const showMonthNames = view.length <= 14;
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

  const focusColumn = (index: number) => {
    const clamped = Math.max(0, Math.min(view.length - 1, index));
    columnRefs.current[clamped]?.focus();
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
      focusColumn(moves[event.key]);
    }
  };

  const activeParts = monthParts(active.month);
  const rangeLabel = range === "recent" ? `the last ${view.length} months` : "all recorded months";

  return (
    <section aria-labelledby="timeline-heading" className="container-site py-14 sm:py-20">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        {heading}
        <div
          role="group"
          aria-label="Time range"
          className="inline-flex flex-none self-start rounded-lg border border-line-strong p-0.5 lg:self-auto"
        >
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
              className={`min-h-10 rounded-md px-3 text-sm font-semibold transition-colors ${
                range === value ? "bg-ink text-page" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-line bg-surface p-4 sm:p-6">
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink tabular-nums">{formatCount(viewTotal)}</span>{" "}
          {commitWord(viewTotal)} in {rangeLabel}
          {updated ? `, updated ${updated}` : ""}
        </p>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-meta text-body" aria-label="Legend">
          {legend.map((entry) => (
            <li key={entry.label} className="inline-flex items-center gap-1.5">
              <Swatch color={entry.color} />
              {entry.label}
              <span className="text-muted tabular-nums">{formatCount(entry.total)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex">
          {/* Y axis stays put while the plot scrolls. */}
          <div
            aria-hidden
            className="relative w-10 flex-none text-meta text-muted tabular-nums"
            style={{ height: PLOT_HEIGHT }}
          >
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-2 translate-y-1/2 leading-none"
                style={{ bottom: `${(tick / axisMax) * 100}%` }}
              >
                {formatCount(tick)}
              </span>
            ))}
          </div>

          <div ref={scrollerRef} className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden pt-2">
            <div
              role="group"
              aria-label={`Commits per month for ${rangeLabel}. Use the left and right arrow keys to move between months.`}
              className="relative flex"
              style={{ minWidth: showMonthNames ? undefined : view.length * 11 }}
            >
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0" style={{ height: PLOT_HEIGHT }}>
                {ticks.map((tick) => (
                  <span
                    key={tick}
                    className={`absolute inset-x-0 h-px ${tick === 0 ? "bg-line-strong" : "bg-line"}`}
                    style={{ bottom: `${(tick / axisMax) * 100}%` }}
                  />
                ))}
              </div>

              {view.map((month, index) => {
                const parts = monthParts(month.month);
                const isActive = month === active;
                const segments = segmentsOf(month);
                const barHeight =
                  month.total > 0 ? Math.max(2, (month.total / axisMax) * PLOT_HEIGHT) : 0;
                const gap =
                  barHeight >= segments.length * 6 ? 2 : barHeight >= segments.length * 3 ? 1 : 0;
                const showYear = parts.isJanuary || index === 0;

                return (
                  <button
                    key={month.month}
                    ref={(node) => {
                      columnRefs.current[index] = node;
                    }}
                    type="button"
                    tabIndex={index === activeIndex ? 0 : -1}
                    aria-current={isActive ? "true" : undefined}
                    aria-label={`${parts.name} ${parts.year}: ${formatCount(month.total)} ${commitWord(month.total)}`}
                    onMouseEnter={() => setActiveKey(month.month)}
                    onFocus={() => setActiveKey(month.month)}
                    onClick={() => setActiveKey(month.month)}
                    onKeyDown={(event) => onColumnKeyDown(event, index)}
                    className={`relative flex min-w-0 flex-1 flex-col items-center rounded-md focus-visible:-outline-offset-2 ${
                      isActive ? "bg-sunken" : ""
                    }`}
                  >
                    <span className="flex w-full items-end justify-center" style={{ height: PLOT_HEIGHT }}>
                      <span
                        className="flex w-[72%] max-w-6 flex-col-reverse overflow-hidden rounded-t"
                        style={{ height: barHeight, gap }}
                      >
                        {segments.map((segment) => (
                          <span
                            key={segment.key}
                            className="block w-full"
                            style={{
                              flex: `${segment.commits} 1 0px`,
                              background: segment.color,
                              forcedColorAdjust: "none",
                            }}
                          />
                        ))}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className={`flex h-10 w-full flex-col items-center pt-1.5 text-meta leading-4 ${
                        isActive ? "font-semibold text-ink" : "text-muted"
                      }`}
                    >
                      {showMonthNames && <span>{parts.short}</span>}
                      {showYear && (
                        <span className={showMonthNames ? "" : "absolute left-0.5 whitespace-nowrap"}>
                          {parts.year}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-line pt-5">
          <h3 className="flex flex-wrap items-baseline gap-x-3 text-h3 font-bold">
            {activeParts.name} {activeParts.year}
            <span className="text-sm font-normal text-muted tabular-nums">
              {formatCount(active.total)} {commitWord(active.total)}
            </span>
          </h3>

          {active.groups.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No commits recorded this month.</p>
          ) : (
            <ul className="mt-4 grid gap-x-10 gap-y-3 md:grid-cols-2">
              {active.groups.map((group) => (
                <li key={group.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-2.5 text-sm">
                  <span className="pt-[0.4rem]">
                    <Swatch color={colorOf(group.label)} />
                  </span>
                  <span className="min-w-0">
                    {group.url ? (
                      <a
                        href={group.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link font-semibold"
                      >
                        {group.label}
                      </a>
                    ) : (
                      <span className="font-semibold text-ink">{group.label}</span>
                    )}
                    {!group.public && <span className="text-meta text-muted"> · private</span>}
                    {group.description && (
                      <span className="block text-meta text-muted">{group.description}</span>
                    )}
                  </span>
                  <span className="text-ink tabular-nums">{formatCount(group.commits)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <details className="group mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-accent-ink underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
          <span className="group-open:hidden">Show this data as a table</span>
          <span className="hidden group-open:inline">Hide the table</span>
        </summary>
        <div className="mt-2 overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <caption className="sr-only">Commits per month for {rangeLabel}, newest first</caption>
            <thead>
              <tr className="border-b border-line text-meta text-muted">
                <th scope="col" className="px-4 py-2.5 font-semibold">Month</th>
                <th scope="col" className="px-4 py-2.5 text-right font-semibold">Commits</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {[...view].reverse().map((month) => {
                const parts = monthParts(month.month);
                return (
                  <tr key={month.month} className="border-b border-line align-top last:border-0">
                    <th scope="row" className="whitespace-nowrap px-4 py-2.5 font-semibold text-ink">
                      {parts.short} {parts.year}
                    </th>
                    <td className="px-4 py-2.5 text-right text-ink tabular-nums">
                      {formatCount(month.total)}
                    </td>
                    <td className="px-4 py-2.5">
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

      <p className="mt-3 max-w-prose text-meta text-muted">{timeline.footnote}</p>
    </section>
  );
}
