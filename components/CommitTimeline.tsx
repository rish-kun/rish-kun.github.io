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
type Timeline = { generatedAt: string; login: string; months: Month[] };
type Range = "recent" | "all";

const RECENT_MONTHS = 8;
const MAX_SERIES = 8;
const OTHER = "Other";
const TOP_GROUPS = 5;
/**
 * Labels that always keep a colour, in legend order, with their palette slot
 * (0-based index into --c1..--c8). Slots 0-2 match the chart in the GitHub
 * profile README: blue, orange, teal. A label with no commits in the data is
 * skipped and its slot goes back to the ranked groups.
 */
const RESERVED: [label: string, slot: number][] = [
  ["claude-tracker", 0],
  ["semantic-cache", 6],
  ["DealProof (ContextCon)", 2],
  ["OpsPilot (Vayu AI hackathon)", 1],
];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const fmt = (n: number) => n.toLocaleString("en-US");
const monthIndex = (m: string) => Number(m.slice(5, 7)) - 1;
const longMonth = (m: string) => `${MONTH_NAMES[monthIndex(m)]} ${m.slice(0, 4)}`;
const shortMonth = (m: string) => MONTH_NAMES[monthIndex(m)].slice(0, 3);
const seriesColor = (i: number | undefined) =>
  i === undefined ? "var(--c-other)" : `var(--c${i + 1})`;

/** Accepts only the documented shape; anything else counts as a load error. */
function parseTimeline(raw: unknown): Timeline | null {
  if (!raw || typeof raw !== "object") return null;
  const t = raw as Record<string, unknown>;
  if (!Array.isArray(t.months)) return null;
  const months: Month[] = [];
  for (const m of t.months as Record<string, unknown>[]) {
    if (!m || typeof m.month !== "string" || !/^\d{4}-\d{2}$/.test(m.month)) return null;
    const groups: Group[] = [];
    for (const g of Array.isArray(m.groups) ? (m.groups as Record<string, unknown>[]) : []) {
      if (!g || typeof g.label !== "string" || typeof g.commits !== "number") continue;
      groups.push({
        label: g.label,
        commits: g.commits,
        public: g.public === true,
        url: typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        description: typeof g.description === "string" ? g.description : undefined,
      });
    }
    groups.sort((a, b) => b.commits - a.commits);
    months.push({
      month: m.month,
      total: typeof m.total === "number" ? m.total : groups.reduce((s, g) => s + g.commits, 0),
      groups,
    });
  }
  if (months.length === 0) return null;
  return {
    generatedAt: typeof t.generatedAt === "string" ? t.generatedAt : "",
    login: typeof t.login === "string" ? t.login : "",
    months,
  };
}

/** Rounds the axis maximum up to a tidy number. */
function niceMax(value: number) {
  if (value <= 0) return 10;
  const pow = Math.pow(10, Math.floor(Math.log10(value)));
  for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (step * pow >= value) return step * pow;
  }
  return 10 * pow;
}

function GroupName({ group }: { group: Group }) {
  return group.url ? (
    <a className="text-link" href={group.url} rel="noopener noreferrer">
      {group.label}
    </a>
  ) : (
    <>{group.label}</>
  );
}

export default function CommitTimeline() {
  const [state, setState] = useState<
    { status: "loading" } | { status: "error" } | { status: "ready"; data: Timeline }
  >({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  const [activeMonth, setActiveMonth] = useState<string | null>(null);
  const [isolated, setIsolated] = useState<string | null>(null);
  // Spoken only when a month is chosen with the previous/next buttons; the
  // chart's own buttons already carry the full breakdown in their labels.
  const [announcement, setAnnouncement] = useState("");
  const [showAllGroups, setShowAllGroups] = useState(false);
  const plotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetch(config.timeline.source, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((json) => {
        const data = parseTimeline(json);
        setState(data ? { status: "ready", data } : { status: "error" });
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setState({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  const data = state.status === "ready" ? state.data : null;

  const view = useMemo(() => {
    if (!data) return null;
    let months: Month[];
    if (range === "recent") {
      months = data.months.slice(-RECENT_MONTHS);
    } else {
      const first = data.months.findIndex((m) => m.total > 0);
      months = data.months.slice(Math.max(first, 0));
    }

    const sum = (list: Month[]) => {
      const totals = new Map<string, Group>();
      for (const m of list) {
        for (const g of m.groups) {
          const prev = totals.get(g.label);
          totals.set(g.label, { ...g, ...prev, commits: (prev?.commits ?? 0) + g.commits });
        }
      }
      return totals;
    };

    // One label-to-colour map for both views, so switching range never
    // repaints a group: reserved labels first (if they have any commits at
    // all), then the remaining slots by rank over the default recent window.
    // In full history, groups without a slot fold into "Other".
    const allTime = sum(data.months);
    const byRank = [...sum(data.months.slice(-RECENT_MONTHS)).values()].sort(
      (a, b) => b.commits - a.commits || a.label.localeCompare(b.label),
    );
    const colorIndex = new Map<string, number>();
    const order: string[] = [];
    for (const [label, slot] of RESERVED) {
      if ((allTime.get(label)?.commits ?? 0) > 0) {
        colorIndex.set(label, slot);
        order.push(label);
      }
    }
    const freeSlots = Array.from({ length: MAX_SERIES }, (_, i) => i).filter(
      (slot) => ![...colorIndex.values()].includes(slot),
    );
    for (const g of byRank) {
      if (freeSlots.length === 0) break;
      if (colorIndex.has(g.label)) continue;
      colorIndex.set(g.label, freeSlots.shift()!);
      order.push(g.label);
    }
    const orderIndex = new Map(order.map((label, i) => [label, i]));

    // The legend lists only what has commits in the visible range.
    const inRange = sum(months);
    const series = order.filter((label) => inRange.has(label)).map((label) => inRange.get(label)!);
    const rest = [...inRange.values()].filter((g) => !colorIndex.has(g.label));
    const ranked = [...inRange.values()].sort((a, b) => b.commits - a.commits);
    const total = months.reduce((s, m) => s + m.total, 0);
    const busiest = months.reduce((a, b) => (b.total > a.total ? b : a), months[0]);

    return {
      months,
      series,
      rest,
      otherTotal: rest.reduce((s, g) => s + g.commits, 0),
      colorIndex,
      orderIndex,
      total,
      busiest,
      axisMax: niceMax(busiest.total),
      described: ranked.filter((g) => g.description),
    };
  }, [data, range]);

  if (!view || !data) {
    return (
      <section className="panel" aria-labelledby="timeline-title">
        <div className="panel-head">
          <h2 id="timeline-title" className="panel-title">
            Commit timeline
          </h2>
          <span className="meta">timeline.json</span>
        </div>
        <div className="flex min-h-[22rem] flex-col items-start justify-center gap-3 px-4 py-8 sm:px-5">
          {state.status === "error" ? (
            <div role="alert" className="flex flex-col items-start gap-3">
              <p className="font-display text-lg font-semibold">
                The commit data didn&apos;t load.
              </p>
              <p className="max-w-[60ch] text-sm leading-relaxed text-muted">
                The chart reads a JSON file from GitHub, and that request failed. Check
                your connection and try again, or see the same activity on the{" "}
                <a className="text-link text-ink" href={`https://github.com/${config.login}`}>
                  GitHub profile
                </a>
                .
              </p>
              <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            </div>
          ) : (
            <p role="status" className="meta">
              Loading commit data from GitHub…
            </p>
          )}
        </div>
      </section>
    );
  }

  const { months, series, rest, colorIndex, orderIndex, axisMax } = view;
  const found = activeMonth ? months.findIndex((m) => m.month === activeMonth) : -1;
  const activeIdx = found === -1 ? months.length - 1 : found;
  const active = months[activeIdx];
  const dense = months.length > 16;
  const groupCap = Math.max(1, ...active.groups.map((g) => g.commits));
  const shownGroups = showAllGroups ? active.groups : active.groups.slice(0, TOP_GROUPS);

  const select = (i: number, focus = false) => {
    const clamped = Math.min(months.length - 1, Math.max(0, i));
    setActiveMonth(months[clamped].month);
    if (focus) {
      plotRef.current
        ?.querySelector<HTMLButtonElement>(`[data-i="${clamped}"]`)
        ?.focus();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const moves: Record<string, number> = {
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      Home: 0,
      End: months.length - 1,
    };
    if (e.key in moves) {
      e.preventDefault();
      select(moves[e.key], true);
    }
  };

  const dimmed = (label: string) => {
    if (!isolated) return false;
    if (isolated === OTHER) return colorIndex.has(label);
    return label !== isolated;
  };

  const refreshed = data.generatedAt
    ? new Date(data.generatedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  const legend = [
    ...series.map((g) => ({ key: g.label, label: g.label, commits: g.commits, i: colorIndex.get(g.label) })),
    ...(rest.length
      ? [{
          key: OTHER,
          label: `Other (${rest.length} ${rest.length === 1 ? "group" : "groups"})`,
          commits: view.otherTotal,
          i: undefined as number | undefined,
        }]
      : []),
  ];

  return (
    <section className="panel" aria-labelledby="timeline-title">
      <div className="panel-head">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 id="timeline-title" className="panel-title">
            Commit timeline
          </h2>
          {refreshed && <span className="meta">refreshed {refreshed}</span>}
        </div>
        <div role="group" aria-label="Time range" className="flex rounded-sm border border-rule p-0.5">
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
                setActiveMonth(null);
                setIsolated(null);
              }}
              className={`min-h-[2rem] rounded-[1px] px-2.5 text-sm transition-colors ${
                range === value ? "bg-ink font-medium text-bg" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_21rem]">
        {/* Chart */}
        <div className="min-w-0 px-4 py-4 sm:px-5">
          <p className="max-w-[72ch] text-sm leading-relaxed text-muted">{config.timeline.intro}</p>
          <p className="mt-3 text-sm text-ink">
            <span className="font-medium tabular-nums">{fmt(view.total)}</span> commits from{" "}
            {longMonth(months[0].month)} to {longMonth(months[months.length - 1].month)}. Busiest
            month: {longMonth(view.busiest.month)} (
            <span className="tabular-nums">{fmt(view.busiest.total)}</span>).
          </p>

          <div className="mt-5 flex">
            <div aria-hidden="true" className="relative h-56 w-11 shrink-0 font-mono text-[0.6875rem] text-muted sm:h-72">
              {[1, 0.5, 0].map((f) => (
                <span
                  key={f}
                  className="absolute right-2 -translate-y-1/2 leading-none"
                  style={{ top: `${(1 - f) * 100}%` }}
                >
                  {fmt(axisMax * f)}
                </span>
              ))}
            </div>
            <div className="relative h-56 min-w-0 flex-1 sm:h-72">
              {[1, 0.5, 0].map((f) => (
                <span
                  key={f}
                  aria-hidden="true"
                  className="absolute inset-x-0 border-t border-rule"
                  style={{ top: `${(1 - f) * 100}%` }}
                />
              ))}
              <div
                ref={plotRef}
                role="group"
                aria-label="Commits per month. Use the left and right arrow keys to move between months."
                className={`absolute inset-0 flex items-stretch ${dense ? "gap-px" : "gap-1 sm:gap-2"}`}
              >
                {months.map((m, i) => {
                  const isActive = i === activeIdx;
                  const others = m.groups.filter((g) => !colorIndex.has(g.label));
                  const stacked = m.groups.filter((g) => colorIndex.has(g.label));
                  const otherCommits = others.reduce((s, g) => s + g.commits, 0);
                  return (
                    <button
                      key={m.month}
                      type="button"
                      data-i={i}
                      tabIndex={isActive ? 0 : -1}
                      aria-pressed={isActive}
                      aria-label={`${longMonth(m.month)}: ${fmt(m.total)} commits${
                        m.groups.length
                          ? `. ${m.groups.map((g) => `${g.label} ${fmt(g.commits)}`).join(", ")}`
                          : ""
                      }`}
                      onClick={() => select(i)}
                      onFocus={() => select(i)}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") select(i);
                      }}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className={`relative flex min-w-0 flex-1 flex-col justify-end transition-colors focus-visible:z-10 ${
                        isActive ? "bg-raised" : ""
                      }`}
                    >
                      {m.total > 0 && (
                        <span
                          className={`mx-auto flex w-full flex-col-reverse overflow-hidden ${
                            dense ? "" : "max-w-[3.5rem] rounded-t-[2px]"
                          }`}
                          style={{ height: `${(m.total / axisMax) * 100}%`, minHeight: 2 }}
                        >
                          {stacked
                            .slice()
                            .sort((a, b) => orderIndex.get(a.label)! - orderIndex.get(b.label)!)
                            .map((g) => (
                              <span
                                key={g.label}
                                className="block w-full transition-opacity"
                                style={{
                                  flex: `${g.commits} 1 0`,
                                  background: seriesColor(colorIndex.get(g.label)),
                                  boxShadow: "inset 0 1px 0 var(--panel)",
                                  opacity: dimmed(g.label) ? 0.2 : 1,
                                }}
                              />
                            ))}
                          {otherCommits > 0 && (
                            <span
                              className="block w-full transition-opacity"
                              style={{
                                flex: `${otherCommits} 1 0`,
                                background: seriesColor(undefined),
                                opacity: isolated && isolated !== OTHER ? 0.2 : 1,
                              }}
                            />
                          )}
                        </span>
                      )}
                      {isActive && (
                        <span aria-hidden="true" className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-accent" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Month axis */}
          <div
            aria-hidden="true"
            className={`ml-11 mt-2 flex font-mono text-[0.6875rem] leading-4 text-muted ${
              dense ? "gap-px" : "gap-1 sm:gap-2"
            }`}
          >
            {months.map((m, i) => {
              const jan = m.month.endsWith("-01");
              return (
                <span key={m.month} className="min-w-0 flex-1">
                  {dense ? (
                    <span className="block whitespace-nowrap">{jan ? m.month.slice(0, 4) : " "}</span>
                  ) : (
                    <span className={`block text-center ${i === activeIdx ? "text-ink" : ""}`}>
                      {shortMonth(m.month)}
                      <span className="block">{jan || i === 0 ? m.month.slice(0, 4) : " "}</span>
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          {/* Legend */}
          <ul aria-label="Legend. Select an entry to isolate it in the chart." className="mt-4 flex flex-wrap gap-1.5">
            {legend.map((item) => {
              const on = isolated === item.key;
              return (
                <li key={item.key} className="min-w-0 max-w-full">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setIsolated(on ? null : item.key)}
                    className={`flex min-h-[2rem] max-w-full items-center gap-2 rounded-sm border px-2 text-left text-[0.8125rem] leading-5 transition-colors ${
                      on ? "border-ink bg-raised" : "border-rule hover:border-ink"
                    } ${isolated && !on ? "text-muted" : "text-ink"}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[1px]"
                      style={{ background: seriesColor(item.i) }}
                    />
                    <span className="min-w-0 [overflow-wrap:anywhere]">{item.label}</span>
                    <span className="font-mono text-xs text-muted">{fmt(item.commits)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Inspector */}
        <div className="flex min-w-0 flex-col border-t border-rule lg:border-l lg:border-t-0">
          <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
            <div>
              <h3 className="text-sm text-muted">{longMonth(active.month)}</h3>
              <p className="mt-1 font-mono text-3xl font-medium leading-none tracking-tight text-ink">
                {fmt(active.total)}
              </p>
              <p className="mt-1.5 text-sm text-muted">
                {active.total === 1 ? "commit" : "commits"}
                {active.groups.length > 0 &&
                  ` in ${active.groups.length} ${active.groups.length === 1 ? "group" : "groups"}`}
              </p>
            </div>
            <p className="sr-only" aria-live="polite">
              {announcement}
            </p>
            <div className="flex gap-1">
              {(
                [
                  [-1, "Previous month", "M6.5 2L3 5l3.5 3"],
                  [1, "Next month", "M3.5 2L7 5 3.5 8"],
                ] as [number, string, string][]
              ).map(([step, label, d]) => {
                const target = activeIdx + step;
                const disabled = target < 0 || target >= months.length;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    disabled={disabled}
                    onClick={() => {
                      select(target);
                      const m = months[target];
                      if (m) setAnnouncement(`${longMonth(m.month)}: ${fmt(m.total)} commits`);
                    }}
                    className="grid h-9 w-9 place-items-center rounded-sm border border-rule text-ink transition-colors hover:border-ink disabled:text-muted disabled:opacity-50 disabled:hover:border-rule"
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 border-t border-rule px-4 py-2 sm:px-5 lg:min-h-[11.5rem]">
            {active.groups.length === 0 ? (
              <p className="py-3 text-sm text-muted">No commits recorded this month.</p>
            ) : (
              <ul id="timeline-breakdown" aria-label={`Breakdown for ${longMonth(active.month)}`}>
                {shownGroups.map((g) => (
                  <li key={g.label} className="py-1.5">
                    <div className="flex items-baseline gap-2 text-[0.8125rem] leading-5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 translate-y-px rounded-[1px]"
                        style={{ background: seriesColor(colorIndex.get(g.label)) }}
                      />
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <GroupName group={g} />
                      </span>
                      <span className="font-mono text-ink">{fmt(g.commits)}</span>
                    </div>
                    <div aria-hidden="true" className="ml-[1.125rem] mt-1 h-0.5 bg-raised">
                      <div
                        className="h-full"
                        style={{
                          width: `${(g.commits / groupCap) * 100}%`,
                          background: seriesColor(colorIndex.get(g.label)),
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {active.groups.length > TOP_GROUPS && (
            <div className="px-4 pb-4 sm:px-5">
              <button
                type="button"
                className="btn w-full"
                aria-expanded={showAllGroups}
                aria-controls="timeline-breakdown"
                onClick={() => setShowAllGroups((v) => !v)}
              >
                {showAllGroups
                  ? `Show top ${TOP_GROUPS} only`
                  : `Show all ${active.groups.length} groups`}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Text fallback */}
      <details className="group border-t border-rule">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-muted transition-colors hover:text-ink sm:px-5 [&::-webkit-details-marker]:hidden">
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            aria-hidden="true"
            className="transition-transform group-open:rotate-90"
          >
            <path d="M3 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Show this data as a table
        </summary>
        <div className="px-4 pb-4 sm:px-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.8125rem] leading-5">
              <caption className="sr-only">
                Commits per month with a breakdown by project group, {longMonth(months[0].month)} to{" "}
                {longMonth(months[months.length - 1].month)}
              </caption>
              <thead>
                <tr className="border-b border-rule text-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">Month</th>
                  <th scope="col" className="py-2 pr-4 text-right font-medium">Commits</th>
                  <th scope="col" className="py-2 font-medium">Breakdown</th>
                </tr>
              </thead>
              <tbody>
                {months
                  .slice()
                  .reverse()
                  .map((m) => (
                    <tr key={m.month} className="border-b border-rule align-top">
                      <th scope="row" className="whitespace-nowrap py-2 pr-4 font-mono font-normal">
                        {m.month}
                      </th>
                      <td className="py-2 pr-4 text-right font-mono">{fmt(m.total)}</td>
                      <td className="py-2 text-muted">
                        {m.groups.length === 0
                          ? "No commits"
                          : m.groups.map((g, i) => (
                              <span key={g.label}>
                                {i > 0 && ", "}
                                <span className="text-ink">
                                  <GroupName group={g} />
                                </span>{" "}
                                {fmt(g.commits)}
                              </span>
                            ))}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {view.described.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-medium text-ink">What the groups cover</h3>
              <dl className="mt-2 grid gap-x-8 gap-y-3 text-[0.8125rem] leading-5 md:grid-cols-2">
                {view.described.map((g) => (
                  <div key={g.label}>
                    <dt className="text-ink">
                      <GroupName group={g} />
                    </dt>
                    <dd className="text-muted">{g.description}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </details>

      <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-muted sm:px-5">
        {config.timeline.footnote}
      </p>
    </section>
  );
}
