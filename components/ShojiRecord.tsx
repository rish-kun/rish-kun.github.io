"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fmt, monthLabel, MONTH_NAMES } from "@/lib/timeline";
import { useTimeline } from "@/lib/useTimeline";

/* 記録 — each month is a paper pane; the light that comes through it is
 * how many commits I made. Projects are layered inside the light. */

type Range = "recent" | "all";
const RECENT = 8;
const LAYERS = 5;

export default function ShojiRecord() {
  const { data, live } = useTimeline();
  const [range, setRange] = useState<Range>("recent");
  const [sel, setSel] = useState<number | null>(null);
  const [lit, setLit] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const view = useMemo(
    () => (range === "recent" ? data.months.slice(-RECENT) : data.months),
    [data, range],
  );
  const max = Math.max(1, ...view.map((m) => m.total));
  const sum = view.reduce((s, m) => s + m.total, 0);
  const peak = view.reduce((bi, m, i) => (m.total > view[bi].total ? i : bi), 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLit(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => setSel(null), [range]);

  const m = sel != null ? view[sel] : null;
  const dense = range === "all";
  const updated = data.generatedAt
    ? new Date(data.generatedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <div className="record">
      <div className="record-bar">
        <div className="seg" role="group" aria-label="Range">
          <button type="button" aria-pressed={range === "recent"} onClick={() => setRange("recent")}>
            Last 8 months
          </button>
          <button type="button" aria-pressed={range === "all"} onClick={() => setRange("all")}>
            Since {data.months[0]?.key.slice(0, 4)}
          </button>
        </div>
        <p className="record-sum">
          <span className="num">{fmt(sum)}</span> commits
          {range === "recent" ? " in eight months" : " in all"} · peak{" "}
          <span className="num">{fmt(view[peak].total)}</span> in{" "}
          {monthLabel(view[peak].key)}
        </p>
      </div>

      <div
        ref={ref}
        className={`shoji${dense ? " is-dense" : ""}${lit ? " is-lit" : ""}`}
        style={{ "--n": view.length } as React.CSSProperties}
        onMouseLeave={() => setSel(null)}
      >
        {view.map((mm, i) => {
          const [y, mo] = mm.key.split("-");
          const pct = (mm.total / max) * 100;
          const layers = mm.groups.slice(0, LAYERS);
          const rest = mm.total - layers.reduce((s, g) => s + g.commits, 0);
          const showYear = dense && (mo === "01" || i === 0);
          return (
            <button
              key={mm.key}
              type="button"
              className="pane"
              aria-pressed={sel === i}
              aria-label={`${monthLabel(mm.key)}: ${fmt(mm.total)} commits`}
              onMouseEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onClick={() => setSel(sel === i ? null : i)}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="pane-paper">
                <span className="pane-light" style={{ "--h": `${pct}%` } as React.CSSProperties}>
                  {rest > 0 && <span className="layer layer-rest" style={{ flexGrow: rest }} />}
                  {[...layers].reverse().map((g) => (
                    <span key={g.label} className="layer" style={{ flexGrow: g.commits }} />
                  ))}
                </span>
              </span>
              {!dense && (
                <>
                  <span className="pane-month">{MONTH_NAMES[Number(mo) - 1].slice(0, 3)}</span>
                  <span className="pane-num num">{fmt(mm.total)}</span>
                </>
              )}
              {showYear && <span className="pane-year num">{y}</span>}
            </button>
          );
        })}
      </div>

      <div className="record-caption" aria-live="polite">
        {m ? (
          <>
            <p className="record-cap-head">
              {monthLabel(m.key)} · <span className="num">{fmt(m.total)}</span> commits
            </p>
            {m.groups.length > 0 ? (
              <ol className="record-groups">
                {m.groups.slice(0, 8).map((g) => (
                  <li key={g.label}>
                    <span>{g.label}</span>
                    <span className="num">{fmt(g.commits)}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">No commits that month.</p>
            )}
          </>
        ) : (
          <p className="muted">
            Hover, tap or tab to a pane to see what that month was made of. The
            light is stacked by project, largest at the bottom.
          </p>
        )}
      </div>

      <p className="footnote">
        Default-branch commits authored by rish-kun across public, private and
        organisation repositories, refreshed weekly from GitHub&rsquo;s
        contributor stats. Private work is grouped by theme, never named.
        Repositories with more than 10,000 commits are excluded by the API.
        {updated && (
          <>
            {" "}
            {live ? "Updated" : "Snapshot from"} {updated}.
          </>
        )}
      </p>
    </div>
  );
}
