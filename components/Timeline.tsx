"use client";

import { useEffect, useMemo, useState } from "react";
import fallback from "@/lib/timeline-fallback.json";

type Group = { label: string; commits: number; url?: string };
type Month = { month: string; total: number; groups: Group[] };

const SOURCE = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";
const RECENT = 8;
const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
/** Labels folded into a broader theme before display. */
const FOLD: Record<string, string> = { "OpsPilot (Vayu AI hackathon)": "Hackathons" };
const fmt = (n: number) => n.toLocaleString("en-US");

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
          url: !folded && g.public === true && typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        });
    }
    out.push({
      month: m.month,
      total: Number.isFinite(m.total) ? m.total : 0,
      groups: [...merged.values()].sort((a, b) => b.commits - a.commits),
    });
  }
  out.sort((a, b) => a.month.localeCompare(b.month));
  const first = out.findIndex((m) => m.total > 0);
  return first < 0 ? null : out.slice(first);
}

const BUNDLED = parse(fallback) ?? [];

export default function Timeline() {
  const [months, setMonths] = useState<Month[]>(BUNDLED);
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);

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
  const current = months[sel];
  const { peak, total, lifetime } = useMemo(
    () => ({
      peak: Math.max(1, ...visible.map((m) => m.total)),
      total: visible.reduce((s, m) => s + m.total, 0),
      lifetime: months.reduce((s, m) => s + m.total, 0),
    }),
    [visible, months],
  );
  if (!current) return null;

  const label = (m: string, long = false) => {
    const [y, mm] = m.split("-");
    return `${(long ? LONG : NAMES)[Number(mm) - 1]} ${y}`;
  };

  const onKey = (e: React.KeyboardEvent) => {
    let next = sel;
    if (e.key === "ArrowLeft") next = Math.max(start, sel - 1);
    else if (e.key === "ArrowRight") next = Math.min(months.length - 1, sel + 1);
    else if (e.key === "Home") next = start;
    else if (e.key === "End") next = months.length - 1;
    else return;
    e.preventDefault();
    setPicked(next);
  };

  return (
    <div className="tl">
      <div className="tl-head">
        <p className="tl-total">
          <b>{fmt(total)}</b> commits {all ? `since ${months[0].month.slice(0, 4)}` : `in the last ${RECENT} months`}
          <span className="tl-life"> · {fmt(lifetime)} in all</span>
        </p>
        <div className="seg" role="group" aria-label="Range">
          <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>
            8 months
          </button>
          <button type="button" aria-pressed={all} onClick={() => setAll(true)}>
            All
          </button>
        </div>
      </div>

      <div
        className="tl-plot"
        data-all={all ? "" : undefined}
        role="slider"
        tabIndex={0}
        aria-label="Month"
        aria-valuemin={start}
        aria-valuemax={months.length - 1}
        aria-valuenow={sel}
        aria-valuetext={`${label(current.month, true)}: ${fmt(current.total)} commits`}
        onKeyDown={onKey}
      >
        {visible.map((m, i) => {
          const idx = start + i;
          return (
            <button
              type="button"
              tabIndex={-1}
              key={m.month}
              className="tl-bar"
              data-on={idx === sel ? "" : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(idx)}
              onClick={() => setPicked(idx)}
              aria-label={`${label(m.month, true)}: ${fmt(m.total)} commits`}
            >
              <i style={{ height: `${Math.max(1.5, (m.total / peak) * 100)}%` }} />
              {!all && <span>{NAMES[Number(m.month.slice(5)) - 1]}</span>}
            </button>
          );
        })}
      </div>
      {all && (
        <div className="tl-axis" aria-hidden>
          <span>{months[0].month.slice(0, 4)}</span>
          <span>{months[months.length - 1].month.slice(0, 4)}</span>
        </div>
      )}

      <div className="tl-detail" aria-live="polite">
        <p className="tl-month">
          {label(current.month, true)} <b>{fmt(current.total)}</b>
        </p>
        <ul>
          {current.groups.slice(0, 5).map((g) => (
            <li key={g.label}>
              <span className="tl-swatch" style={{ width: `${Math.max(2, (g.commits / current.total) * 100)}%` }} />
              <span className="tl-name">
                {g.url ? (
                  <a href={g.url} target="_blank" rel="noreferrer">
                    {g.label}
                  </a>
                ) : (
                  g.label
                )}
              </span>
              <span className="tl-n">{fmt(g.commits)}</span>
            </li>
          ))}
          {current.groups.length > 5 && (
            <li className="tl-more">
              + {current.groups.length - 5} more ·{" "}
              {fmt(current.groups.slice(5).reduce((s, g) => s + g.commits, 0))}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
