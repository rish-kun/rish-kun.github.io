"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import fallback from "@/lib/timeline-fallback.json";

type Group = { label: string; commits: number; public: boolean; url?: string };
type Month = { month: string; total: number; groups: Group[] };

const SOURCE = "https://raw.githubusercontent.com/rish-kun/rish-kun/main/timeline.json";
const RECENT = 8;
const NAMES = [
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
          public: !folded && g.public === true,
          url: !folded && typeof g.url === "string" && g.url.startsWith("https://") ? g.url : undefined,
        });
    }
    const groups = [...merged.values()].sort((a, b) => b.commits - a.commits);
    out.push({ month: m.month, total: Number.isFinite(m.total) ? m.total : 0, groups });
  }
  out.sort((a, b) => a.month.localeCompare(b.month));
  const first = out.findIndex((m) => m.total > 0);
  return first < 0 ? null : out.slice(first);
}

const BUNDLED = parse(fallback) ?? [];

export default function CommitRibbon() {
  const [months, setMonths] = useState<Month[]>(BUNDLED);
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);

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
  const sel = picked !== null && picked >= start && picked < months.length ? picked : months.length - 1;
  const current = months[sel];

  const { peak, windowTotal } = useMemo(() => {
    const visible = months.slice(start);
    return {
      peak: Math.max(1, ...visible.map((m) => m.total)),
      windowTotal: visible.reduce((s, m) => s + m.total, 0),
    };
  }, [months, start]);

  if (!current) return null;

  const [year, mm] = current.month.split("-");
  const top = current.groups.slice(0, 3);
  const rest = current.groups.length - top.length;

  const pickFromPointer = (clientX: number) => {
    const el = plot.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const count = months.length - start;
    const i = Math.min(count - 1, Math.max(0, Math.floor(((clientX - r.left) / r.width) * count)));
    setPicked(start + i);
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
    <section className="ribbon fade-in" style={{ ["--d" as string]: "620ms" }} aria-label="Commit timeline">
      <div className="ribbon-head">
        <div className="ribbon-title label">
          <span>
            <b>{fmt(windowTotal)}</b> commits, {all ? `since ${months[0].month.slice(0, 4)}` : `last ${RECENT} months`}
          </span>
          <span className="seg" role="group" aria-label="Range">
            <span
              className="seg-thumb"
              aria-hidden
              style={{ width: all ? 48 : 84, transform: `translateX(${all ? 84 : 0}px)` }}
            />
            <button type="button" style={{ width: 84 }} aria-pressed={!all} onClick={() => setAll(false)}>
              8 months
            </button>
            <button type="button" style={{ width: 48 }} aria-pressed={all} onClick={() => setAll(true)}>
              All
            </button>
          </span>
        </div>

        <div className="ribbon-read label" aria-live="polite">
          <div className="big">
            {NAMES[Number(mm) - 1]} {year} · {fmt(current.total)} {current.total === 1 ? "commit" : "commits"}
          </div>
          <div className="ribbon-groups">
            {top.map((g) =>
              g.url ? (
                <a key={g.label} href={g.url} target="_blank" rel="noreferrer">
                  {g.label} {fmt(g.commits)}
                </a>
              ) : (
                <span key={g.label}>
                  {g.label} {fmt(g.commits)}
                </span>
              )
            )}
            {rest > 0 && <span>+{rest} more</span>}
          </div>
        </div>
      </div>

      <div
        ref={plot}
        className="ribbon-plot"
        role="slider"
        tabIndex={0}
        aria-label="Month"
        aria-valuemin={start}
        aria-valuemax={months.length - 1}
        aria-valuenow={sel}
        aria-valuetext={`${NAMES[Number(mm) - 1]} ${year}, ${fmt(current.total)} commits`}
        onKeyDown={onKey}
        onPointerMove={(e) => pickFromPointer(e.clientX)}
        onPointerDown={(e) => pickFromPointer(e.clientX)}
      >
        {months.map((m, i) => (
          <div key={m.month} className="ribbon-col" data-out={i < start} data-on={i === sel}>
            <div
              className="ribbon-bar"
              style={{
                height: `${Math.sqrt(m.total / peak) * 100}%`,
                ["--n" as string]: Math.max(0, i - (months.length - RECENT)),
              }}
            />
          </div>
        ))}
      </div>

      <div className="ribbon-axis label" aria-hidden>
        {months.map((m, i) => {
          const month = Number(m.month.slice(5));
          const isYear = all && (month === 1 || i === 0);
          return (
            <div key={m.month} className="ribbon-tick" data-out={i < start} data-on={i === sel} data-year={isYear}>
              <span>{all ? (isYear ? m.month.slice(0, 4) : "") : NAMES[month - 1].slice(0, 3)}</span>
            </div>
          );
        })}
      </div>

      <div className="ribbon-foot label">
        <span>Public, private and org repos. Private work appears as a theme, never by name.</span>
        <span>Square-root scale</span>
      </div>
    </section>
  );
}
