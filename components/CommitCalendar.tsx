"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useTimeline, fmt, monthName, MONTHS, type Month } from "@/lib/timeline";

/**
 * Commit calendar: one row per year, one column per month. The page's
 * twelve layout columns are the twelve months, so the grid the whole site is
 * set on is also the chart. Square area is proportional to commits.
 */
export function CommitCalendar() {
  const { months: allMonths } = useTimeline();
  const [active, setActive] = useState<number | null>(null);
  const [focusIdx, setFocusIdx] = useState<number>(-1);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { rows, total, max, maxIdx, first, lastM } = useMemo(() => {
    let months = allMonths;
    const start = months.findIndex((m) => m.total > 0);
    months = months.slice(Math.max(0, start));
    const byKey = new Map(months.map((m) => [m.month, m] as const));
    const years = Array.from(new Set(months.map((m) => m.month.slice(0, 4)))).sort();
    const max = Math.max(...months.map((m) => m.total));
    const firstKey = months[0].month;
    const lastKey = months[months.length - 1].month;
    let idx = 0;
    let maxIdx = -1;
    const rows = years.map((y) => ({
      year: y,
      cells: Array.from({ length: 12 }, (_, mi) => {
        const key = `${y}-${String(mi + 1).padStart(2, "0")}`;
        const inRange = key >= firstKey && key <= lastKey;
        const m = byKey.get(key) ?? (inRange ? { month: key, total: 0, groups: [] } : null);
        if (!m) return null;
        const i = idx++;
        if (m.total === max && maxIdx < 0) maxIdx = i;
        return { m, i };
      }),
    }));
    return {
      rows,
      total: months.reduce((s, m) => s + m.total, 0),
      max,
      maxIdx,
      first: firstKey,
      lastM: lastKey,
      count: idx,
    };
  }, [allMonths]);

  const flat = useMemo(() => rows.flatMap((r) => r.cells.filter(Boolean)) as { m: Month; i: number }[], [rows]);
  const activeMonth = active != null ? flat[active]?.m : null;

  // count-up for the headline number
  const [shown, setShown] = useState(total);
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) {
      setShown(total);
      return;
    }
    ran.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now() + 500;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1300));
      const e = 1 - Math.pow(1 - p, 4);
      setShown(Math.round(total * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = focusIdx < 0 ? flat.length - 1 : focusIdx;
    let next = cur;
    if (e.key === "ArrowRight") next = cur + 1;
    else if (e.key === "ArrowLeft") next = cur - 1;
    else if (e.key === "ArrowDown") next = cur + 12;
    else if (e.key === "ArrowUp") next = cur - 12;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = flat.length - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else return;
    e.preventDefault();
    next = Math.max(0, Math.min(flat.length - 1, next));
    setFocusIdx(next);
    setActive(next);
    cellRefs.current[next]?.focus();
  };

  const tabbable = focusIdx < 0 ? flat.length - 1 : focusIdx;

  return (
    <section className="cal" aria-labelledby="cal-title">
      <div className="grid cal-head t-sm">
        <h2 id="cal-title" style={{ gridColumn: "1 / span 4" }}>
          <b className="t-lead" style={{ fontWeight: 700 }}>
            {fmt(shown)}
          </b>{" "}
          commits
        </h2>
        <p className="muted cal-range" style={{ gridColumn: "span 4" }}>
          {monthName(first, true)} – {monthName(lastM, true)}, one row per year
        </p>
        <p className="muted cal-key" style={{ gridColumn: "span 4", textAlign: "right" }}>
          Area = commits that month
        </p>
      </div>
      <div className="grid cal-grid cal-months t-cap muted" aria-hidden="true">
        <span className="cal-yearpad" />
        {MONTHS.map((m) => (
          <span key={m}>{m.slice(0, 1)}<span className="m-rest">{m.slice(1, 3)}</span></span>
        ))}
      </div>
      <div
        className="cal-rows"
        role="group"
        aria-label="Commits per month, arrow keys to move"
        onKeyDown={onKey}
        onMouseLeave={() => setActive(null)}
      >
        {rows.map((r) => (
          <div key={r.year} className="grid cal-grid cal-row">
            <span className="cal-year">{r.year}</span>
            {r.cells.map((c, mi) => {
              if (!c) return <span key={mi} />;
              const k = c.m.total > 0 ? Math.max(0.09, Math.sqrt(c.m.total / max)) : 0;
              const style = { "--k": k.toFixed(4), "--i": c.i } as CSSProperties;
              return (
                <button
                  key={mi}
                  ref={(el) => {
                    cellRefs.current[c.i] = el;
                  }}
                  type="button"
                  tabIndex={c.i === tabbable ? 0 : -1}
                  className={`cal-cell ${c.i === maxIdx ? "max" : ""} ${active === c.i ? "on" : ""}`}
                  style={style}
                  aria-label={`${monthName(c.m.month)}: ${fmt(c.m.total)} commits`}
                  onMouseEnter={() => setActive(c.i)}
                  onFocus={() => {
                    setActive(c.i);
                    setFocusIdx(c.i);
                  }}
                >
                  {c.m.total > 0 ? (
                    <>
                      <span className="sq" />
                      <span className="num">{fmt(c.m.total)}</span>
                    </>
                  ) : (
                    <span className="zero" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="grid">
        <p className="cal-caption t-sm" aria-live="polite" style={{ gridColumn: "1 / -1" }}>
          {activeMonth ? (
            <>
              <b>{monthName(activeMonth.month)}</b>
              <span className="muted">
                {" "}
                · {fmt(activeMonth.total)} {activeMonth.total === 1 ? "commit" : "commits"}
                {activeMonth.groups.length
                  ? " · " +
                    activeMonth.groups
                      .slice(0, 3)
                      .map((g) => `${g.label} ${fmt(g.commits)}`)
                      .join(" · ")
                  : ""}
              </span>
            </>
          ) : (
            <span className="muted">
              Every commit I’ve authored on default branches, public, private and org. Hover a month, or use the arrow keys.
            </span>
          )}
        </p>
      </div>
    </section>
  );
}
