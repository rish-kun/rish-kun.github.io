"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { timelineCopy } from "@/config";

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
/** Groups shown in the month breakdown before "Show all". */
const BREAKDOWN_LIMIT = 6;

// Colour slots --c1 … --c8 in globals.css. The first three match the chart in
// the GitHub profile README (blue, orange, teal); violet is held for semantic-cache.
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
const RESERVED = [
  { label: "claude-tracker", slot: 1 },
  { label: "semantic-cache", slot: 7 },
  { label: "DealProof (ContextCon)", slot: 3 },
  { label: "OpsPilot (Vayu AI hackathon)", slot: 2 },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const fmt = (n: number) => n.toLocaleString("en-US");

function parts(month: string) {
  const [y, m] = month.split("-").map(Number);
  return { year: y, index: m - 1 };
}
const longName = (month: string) => {
  const { year, index } = parts(month);
  return `${MONTH_NAMES[index]} ${year}`;
};
const shortName = (month: string) => {
  const { year, index } = parts(month);
  return `${MONTH_NAMES[index].slice(0, 3)} ${year}`;
};

function isTimeline(value: unknown): value is Timeline {
  if (!value || typeof value !== "object") return false;
  const months = (value as Timeline).months;
  return (
    Array.isArray(months) &&
    months.every(
      (m) =>
        typeof m?.month === "string" &&
        /^\d{4}-\d{2}$/.test(m.month) &&
        typeof m.total === "number" &&
        Array.isArray(m.groups),
    )
  );
}

/** Only link out to http(s) URLs from the data file. */
function safeUrl(url?: string) {
  return url && /^https?:\/\//.test(url) ? url : undefined;
}

/** Round the axis up to a 1/2/2.5/5 × 10ⁿ step so gridlines land on readable values. */
function axis(max: number) {
  if (max <= 0) return { top: 4, ticks: [0, 2, 4] };
  const rough = max / 4;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => s >= rough) ?? rough;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= top + step / 2; t += step) ticks.push(Math.round(t));
  return { top, ticks };
}

export default function CommitTimeline() {
  const [data, setData] = useState<Timeline | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [range, setRange] = useState<Range>("recent");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const colRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const controller = new AbortController();
    fetch(timelineCopy.dataUrl, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: unknown) => {
        if (!isTimeline(json) || json.months.length === 0) {
          throw new Error("Unexpected timeline shape");
        }
        setData(json);
        setFailed(false);
      })
      .catch((err: unknown) => {
        if ((err as Error)?.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  const months = useMemo(() => {
    if (!data) return [];
    return range === "recent" ? data.months.slice(-RECENT_MONTHS) : data.months;
  }, [data, range]);

  // One label-to-colour map for both views, so switching range never recolours a
  // group. Reserved labels keep their slots whenever they have commits anywhere
  // in the data; the remaining slots go to the largest groups of the default
  // (recent) window. In full history, groups without a slot fold into "Other".
  const palette = useMemo(() => {
    const sum = (list: Month[]) => {
      const totals = new Map<string, number>();
      for (const m of list) {
        for (const g of m.groups) totals.set(g.label, (totals.get(g.label) ?? 0) + g.commits);
      }
      return totals;
    };
    const all = sum(data?.months ?? []);
    const recent = sum((data?.months ?? []).slice(-RECENT_MONTHS));
    const reserved = RESERVED.filter((r) => (all.get(r.label) ?? 0) > 0);
    const taken = new Set(reserved.map((r) => r.label));
    const free = SLOTS.filter((slot) => !reserved.some((r) => r.slot === slot));
    const ranked = [...recent.entries()]
      .filter(([label, commits]) => !taken.has(label) && commits > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, Math.min(free.length, MAX_SERIES - reserved.length))
      .map(([label], i) => ({ label, slot: free[i] }));
    const order = [...reserved, ...ranked].map((s) => ({
      label: s.label,
      color: `var(--c${s.slot})`,
    }));
    return { order, colorOf: new Map(order.map((s) => [s.label, s.color])) };
  }, [data]);

  // Legend for the visible range: coloured series that have commits in it, plus "Other".
  const series = useMemo(() => {
    const totals = new Map<string, { commits: number; url?: string }>();
    for (const m of months) {
      for (const g of m.groups) {
        const entry = totals.get(g.label) ?? { commits: 0 };
        entry.commits += g.commits;
        entry.url = entry.url ?? safeUrl(g.url);
        totals.set(g.label, entry);
      }
    }
    const top = palette.order
      .filter((s) => (totals.get(s.label)?.commits ?? 0) > 0)
      .map((s) => ({ ...s, ...totals.get(s.label)! }));
    const others = [...totals.entries()].filter(
      ([label, v]) => !palette.colorOf.has(label) && v.commits > 0,
    );
    return {
      top,
      otherCommits: others.reduce((sum, [, v]) => sum + v.commits, 0),
      otherCount: others.length,
      colorOf: palette.colorOf,
    };
  }, [months, palette]);

  const scale = useMemo(() => axis(Math.max(0, ...months.map((m) => m.total))), [months]);
  const rangeTotal = months.reduce((sum, m) => sum + m.total, 0);

  const activeKey =
    hovered ?? (selected && months.some((m) => m.month === selected) ? selected : null) ??
    months[months.length - 1]?.month ??
    null;
  const focusKey =
    selected && months.some((m) => m.month === selected)
      ? selected
      : months[months.length - 1]?.month;
  const active = months.find((m) => m.month === activeKey) ?? null;

  const move = useCallback(
    (from: number, to: number) => {
      const clamped = Math.min(months.length - 1, Math.max(0, to));
      if (clamped === from) return;
      const key = months[clamped].month;
      setSelected(key);
      setHovered(null);
      colRefs.current.get(key)?.focus();
    },
    [months],
  );

  if (failed && !data) {
    return (
      <div className="timeline">
        <div className="tl-state" role="alert">
          <p>
            The commit data could not be loaded from GitHub.{" "}
            <button type="button" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>
              Try again
            </button>{" "}
            or read the{" "}
            <a href={timelineCopy.dataUrl}>raw timeline.json</a>.
          </p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="timeline">
        <div className="tl-state" role="status">
          <p>Loading commit data from GitHub…</p>
        </div>
        <noscript>
          <p className="footnote">
            The chart needs JavaScript. The same numbers are in the{" "}
            <a href={timelineCopy.dataUrl}>raw timeline.json</a>.
          </p>
        </noscript>
      </div>
    );
  }

  const dense = months.length > 16;
  const first = months[0].month;
  const last = months[months.length - 1].month;

  const segmentsFor = (m: Month) => {
    const segs: { key: string; color: string; commits: number }[] = [];
    for (const s of series.top) {
      const g = m.groups.find((x) => x.label === s.label);
      if (g && g.commits > 0) segs.push({ key: s.label, color: s.color, commits: g.commits });
    }
    const other = m.groups
      .filter((g) => !series.colorOf.has(g.label))
      .reduce((sum, g) => sum + g.commits, 0);
    if (other > 0) segs.push({ key: OTHER, color: "var(--c-other)", commits: other });
    return segs;
  };

  const tickLabel = (m: Month, i: number) => {
    const { year, index } = parts(m.month);
    if (dense) return index === 0 ? `’${String(year).slice(2)}` : "";
    const name = MONTH_NAMES[index].slice(0, 3);
    return index === 0 ? `${name} ’${String(year).slice(2)}` : name;
  };

  return (
    <div className="timeline">
      <div className="tl-bar">
        <p className="tl-summary">
          {shortName(first)} to {shortName(last)}:{" "}
          <strong>{fmt(rangeTotal)} commits</strong>
        </p>
        <div className="tl-range" role="group" aria-label="Time range">
          <button
            type="button"
            aria-pressed={range === "recent"}
            onClick={() => setRange("recent")}
          >
            Last {RECENT_MONTHS} months
          </button>
          <button
            type="button"
            aria-pressed={range === "all"}
            onClick={() => setRange("all")}
          >
            Full history
          </button>
        </div>
      </div>

      <div className="tl-layout">
        <div>
          <div className="tl-plate">
            <div className="tl-chart">
              <div className="tl-yaxis" aria-hidden="true">
                {scale.ticks.map((t) => (
                  <span key={t} style={{ bottom: `${(t / scale.top) * 100}%` }}>
                    {fmt(t)}
                  </span>
                ))}
              </div>
              <div className="tl-plot">
                {scale.ticks.slice(1).map((t) => (
                  <div
                    key={t}
                    className="tl-gridline"
                    style={{ bottom: `${(t / scale.top) * 100}%` }}
                  />
                ))}
                <div
                  className={dense ? "tl-cols dense" : "tl-cols"}
                  role="group"
                  aria-label="Commits per month. Use the left and right arrow keys to move between months."
                  onMouseLeave={() => setHovered(null)}
                >
                  {months.map((m, i) => (
                    <button
                      key={m.month}
                      type="button"
                      className="tl-col"
                      ref={(el) => {
                        if (el) colRefs.current.set(m.month, el);
                        else colRefs.current.delete(m.month);
                      }}
                      tabIndex={m.month === focusKey ? 0 : -1}
                      data-active={m.month === activeKey}
                      aria-label={`${longName(m.month)}: ${fmt(m.total)} commits`}
                      aria-pressed={m.month === focusKey}
                      onMouseEnter={() => setHovered(m.month)}
                      onFocus={() => setSelected(m.month)}
                      onClick={() => {
                        setSelected(m.month);
                        setHovered(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowLeft") { e.preventDefault(); move(i, i - 1); }
                        else if (e.key === "ArrowRight") { e.preventDefault(); move(i, i + 1); }
                        else if (e.key === "Home") { e.preventDefault(); move(i, 0); }
                        else if (e.key === "End") { e.preventDefault(); move(i, months.length - 1); }
                      }}
                    >
                      {segmentsFor(m).map((s) => (
                        <span
                          key={s.key}
                          className="tl-seg"
                          style={{
                            height: `${(s.commits / scale.top) * 100}%`,
                            background: s.color,
                          }}
                        />
                      ))}
                    </button>
                  ))}
                </div>
              </div>
              <div className={dense ? "tl-xaxis dense" : "tl-xaxis"} aria-hidden="true">
                {months.map((m, i) => (
                  <span key={m.month} data-active={!dense && m.month === activeKey}>
                    {tickLabel(m, i)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <ul className="tl-legend" aria-label="Legend: largest groups in this range">
            {series.top.map((s) => (
              <li key={s.label}>
                <span className="swatch" style={{ background: s.color }} aria-hidden="true" />
                {s.url ? <a href={s.url}>{s.label}</a> : <span>{s.label}</span>}
                <span className="n">{fmt(s.commits)}</span>
              </li>
            ))}
            {series.otherCommits > 0 && (
              <li>
                <span className="swatch" style={{ background: "var(--c-other)" }} aria-hidden="true" />
                <span>
                  {OTHER} ({series.otherCount} smaller {series.otherCount === 1 ? "group" : "groups"})
                </span>
                <span className="n">{fmt(series.otherCommits)}</span>
              </li>
            )}
          </ul>
        </div>

        <div className="tl-detail" aria-live="polite">
          {active && (
            <>
              <h3>{longName(active.month)}</h3>
              <p className="total">
                {fmt(active.total)} {active.total === 1 ? "commit" : "commits"}
              </p>
              {active.groups.length === 0 ? (
                <p className="footnote">No commits recorded this month.</p>
              ) : (
                <ol>
                  {[...active.groups]
                    .sort((a, b) => b.commits - a.commits)
                    .slice(0, showAll ? undefined : BREAKDOWN_LIMIT)
                    .map((g) => {
                      const url = safeUrl(g.url);
                      return (
                        <li key={g.label}>
                          <span
                            className="swatch"
                            style={{ background: series.colorOf.get(g.label) ?? "var(--c-other)" }}
                            aria-hidden="true"
                          />
                          <span>
                            {url ? <a href={url}>{g.label}</a> : g.label}
                            {g.description && <span className="desc">{g.description}</span>}
                          </span>
                          <span className="n">{fmt(g.commits)}</span>
                        </li>
                      );
                    })}
                </ol>
              )}
              {active.groups.length > BREAKDOWN_LIMIT && (
                <button
                  type="button"
                  className="tl-more"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((v) => !v)}
                >
                  {showAll
                    ? `Show the top ${BREAKDOWN_LIMIT} only`
                    : `Show all ${active.groups.length} groups`}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <details className="more">
        <summary>Show these months as a table</summary>
        <div className="tl-table-wrap" tabIndex={0} role="region" aria-label="Commit timeline table">
          <table className="tl-table">
            <caption>
              Commits per month, {shortName(first)} to {shortName(last)}, newest first.
            </caption>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Commits</th>
                <th scope="col">Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {[...months].reverse().map((m) => (
                <tr key={m.month}>
                  <th scope="row">{shortName(m.month)}</th>
                  <td className="num">{fmt(m.total)}</td>
                  <td>
                    {m.groups.length === 0
                      ? "None"
                      : [...m.groups]
                          .sort((a, b) => b.commits - a.commits)
                          .map((g) => `${g.label} ${fmt(g.commits)}`)
                          .join("; ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="footnote">
        {timelineCopy.footnote} Data generated{" "}
        <time dateTime={data.generatedAt}>{data.generatedAt.slice(0, 10)}</time>.
      </p>
    </div>
  );
}
