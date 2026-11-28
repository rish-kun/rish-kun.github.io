"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import fallback from "@/lib/timeline-fallback.json";
import { MONTH_LONG, fmt } from "@/lib/books";

type Group = { label: string; commits: number; public: boolean; url?: string };
type Month = { month: string; total: number; groups: Group[] };

const SOURCE = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";
const RECENT = 8;
/** Themes folded into a broader label before display. */
const FOLD: Record<string, string> = { "OpsPilot (Vayu AI hackathon)": "Hackathons" };

function parse(raw: unknown): Month[] | null {
  const months = (raw as { months?: unknown })?.months;
  if (!Array.isArray(months)) return null;
  const out: Month[] = [];
  for (const m of months) {
    if (!m || typeof m.month !== "string" || !/^\d{4}-\d{2}$/.test(m.month)) continue;
    const merged = new Map<string, Group>();
    for (const g of Array.isArray(m.groups) ? m.groups : []) {
      if (!g || typeof g.label !== "string" || !(g.commits > 0)) continue;
      const label = FOLD[g.label] ?? g.label;
      const folded = label !== g.label;
      const prev = merged.get(label);
      if (prev) prev.commits += g.commits;
      else
        merged.set(label, {
          label,
          commits: g.commits,
          public: !folded && g.public === true,
          url: !folded && typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        });
    }
    out.push({ month: m.month, total: Number.isFinite(m.total) ? m.total : 0, groups: [...merged.values()].sort((a, b) => b.commits - a.commits) });
  }
  out.sort((a, b) => a.month.localeCompare(b.month));
  const first = out.findIndex((m) => m.total > 0);
  return first < 0 ? null : out.slice(first);
}

const BUNDLED = parse(fallback) ?? [];
const nameOf = (m: string, long = true) => {
  const [y, mm] = m.split("-").map(Number);
  const n = MONTH_LONG[mm - 1];
  return long ? `${n} ${y}` : n.slice(0, 3);
};

export default function PrintingHistory() {
  const [months, setMonths] = useState<Month[]>(BUNDLED);
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const shelf = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetch(SOURCE, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const next = j && parse(j);
        if (next && next.length >= RECENT) setMonths(next);
      })
      .catch(() => {});
    return () => ctl.abort();
  }, []);

  const start = all ? 0 : Math.max(0, months.length - RECENT);
  const visible = months.slice(start);
  const sel = picked !== null && picked >= start && picked < months.length ? picked : months.length - 1;
  const cur = months[sel];
  const peak = useMemo(() => Math.max(1, ...visible.map((m) => m.total)), [visible]);
  const total = useMemo(() => months.reduce((s, m) => s + m.total, 0), [months]);
  const windowTotal = visible.reduce((s, m) => s + m.total, 0);
  const curMax = Math.max(1, ...(cur?.groups.map((g) => g.commits) ?? [1]));

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    let n = sel + d;
    if (e.key === "Home") n = start;
    if (e.key === "End") n = months.length - 1;
    n = Math.max(start, Math.min(months.length - 1, n));
    setPicked(n);
    shelf.current?.querySelector<HTMLButtonElement>(`[data-i="${n}"]`)?.focus();
  };

  if (!cur) return null;
  return (
    <div className="ph" data-all={all || undefined}>
      <div className="ph-head">
        <p className="ph-total">
          <span className="ph-big tnum">{fmt(total)}</span>
          <span className="ph-big-l">commits since {nameOf(months[0].month)}</span>
        </p>
        <div className="seg" role="group" aria-label="Range">
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>
            Last 8 months
          </button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>
            Since 2020
          </button>
        </div>
      </div>

      <div className="ph-body">
        <div className="ph-shelf" ref={shelf} role="listbox" aria-label={`Commits per month, ${fmt(windowTotal)} in this range`} onKeyDown={onKey}>
          {visible.map((m, k) => {
            const i = start + k;
            const on = i === sel;
            const yearStart = m.month.endsWith("-01") || k === 0;
            return (
              <button
                key={m.month}
                type="button"
                role="option"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                data-i={i}
                className="ph-spine"
                style={{ ["--hh" as string]: `${Math.max(2, (m.total / peak) * 100)}%` }}
                onClick={() => setPicked(i)}
                onMouseEnter={() => setPicked(i)}
                aria-label={`${nameOf(m.month)}: ${fmt(m.total)} commits`}
              >
                <span className="ph-book">{!all && m.total / peak > 0.16 && <span className="ph-book-t">{nameOf(m.month, false)}</span>}</span>
                {!all && <span className="ph-n tnum">{fmt(m.total)}</span>}
                {!all && m.total / peak <= 0.16 && <span className="ph-short">{nameOf(m.month, false).slice(0, 1)}</span>}
                {all && yearStart && <span className="ph-year">{m.month.slice(0, 4)}</span>}
              </button>
            );
          })}
        </div>

        <div className="ph-detail" aria-live="polite">
          <p className="ph-month">
            {nameOf(cur.month)} <span className="tnum">· {fmt(cur.total)} commits</span>
          </p>
          <ol className="ph-groups">
            {cur.groups.slice(0, 7).map((g) => (
              <li key={g.label}>
                <span className="ph-g-bar" style={{ ["--w" as string]: `${(g.commits / curMax) * 100}%` }} aria-hidden="true" />
                <span className="ph-g-l">
                  {g.public && g.url ? (
                    <a href={g.url} target="_blank" rel="noreferrer">
                      {g.label}
                      <span className="sr-only"> (opens GitHub)</span>
                    </a>
                  ) : (
                    g.label
                  )}
                </span>
                <span className="ph-g-n tnum">{fmt(g.commits)}</span>
              </li>
            ))}
            {cur.groups.length > 7 && <li className="ph-more">and {cur.groups.length - 7} smaller</li>}
          </ol>
        </div>
      </div>
      <p className="ph-foot">
        Default-branch commits authored by rish-kun, refreshed weekly from GitHub&rsquo;s contributor stats. Private and organisation
        repositories are grouped by theme, never named. Repositories with more than 10,000 commits are excluded by the API.
      </p>
    </div>
  );
}
