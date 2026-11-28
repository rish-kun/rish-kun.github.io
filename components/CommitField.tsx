"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useTimeline, fmt, monthName } from "@/lib/timeline";

type Range = "recent" | "all";
const RECENT = 8;
const SHOWN_GROUPS = 9;

/** Fixed colours for the flagships; everything else is set in ink tints by rank. */
const FIXED: Record<string, string> = {
  "claude-tracker": "var(--blue)",
  "semantic-cache": "var(--red)",
};
const INK_STEPS = [
  "var(--ink)",
  "color-mix(in srgb, var(--ink) 55%, var(--paper))",
  "color-mix(in srgb, var(--ink) 80%, var(--paper))",
  "color-mix(in srgb, var(--ink) 36%, var(--paper))",
  "color-mix(in srgb, var(--ink) 68%, var(--paper))",
  "color-mix(in srgb, var(--ink) 26%, var(--paper))",
  "color-mix(in srgb, var(--ink) 46%, var(--paper))",
];
const OTHER = "Everything else";

export default function CommitField() {
  const { months } = useTimeline();
  const [range, setRange] = useState<Range>("recent");
  const [hl, setHl] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const view = useMemo(() => {
    const ms = range === "recent" ? months.slice(-RECENT) : months;
    const unit = range === "recent" ? 10 : 40;
    const across = range === "recent" ? 8 : 1;

    const totals = new Map<string, number>();
    for (const m of ms) for (const g of m.groups) totals.set(g.label, (totals.get(g.label) ?? 0) + g.commits);
    const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const named = ranked.filter(([l]) => !FIXED[l]).slice(0, SHOWN_GROUPS - 2).map(([l]) => l);
    const keep = new Set([...named, ...Object.keys(FIXED).filter((l) => totals.has(l))]);
    const color = new Map<string, string>();
    named.forEach((l, i) => color.set(l, INK_STEPS[i % INK_STEPS.length]));
    for (const l of Object.keys(FIXED)) color.set(l, FIXED[l]);
    color.set(OTHER, "var(--tint-2)");

    let k = 0;
    const cols = ms.map((m) => {
      const groups = new Map<string, number>();
      for (const g of m.groups) {
        const l = keep.has(g.label) ? g.label : OTHER;
        groups.set(l, (groups.get(l) ?? 0) + g.commits);
      }
      const order = [...groups.entries()].sort((a, b) => {
        if (a[0] === OTHER) return 1;
        if (b[0] === OTHER) return -1;
        return b[1] - a[1];
      });
      const cells: { label: string; i: number }[] = [];
      for (const [label, n] of order) {
        const c = Math.max(1, Math.round(n / unit));
        for (let j = 0; j < c; j++) cells.push({ label, i: k++ });
      }
      return { m, cells };
    });

    const legend = [
      ...Object.keys(FIXED).filter((l) => totals.has(l)),
      ...named,
      ...(ranked.some(([l]) => !keep.has(l)) ? [OTHER] : []),
    ].map((l) => ({
      label: l,
      total: l === OTHER ? ranked.filter(([x]) => !keep.has(x)).reduce((s, [, n]) => s + n, 0) : totals.get(l)!,
      color: color.get(l)!,
    }));

    return { ms, unit, across, cols, legend, color, sum: ms.reduce((s, m) => s + m.total, 0) };
  }, [months, range]);

  const hlInfo = hl ? view.legend.find((g) => g.label === hl) : null;

  return (
    <div className="grid" style={{ marginTop: 40, rowGap: 32 }}>
      <div className="field-side fs-side">
        <div className="seg" role="group" aria-label="Range">
          <button type="button" aria-pressed={range === "recent"} onClick={() => setRange("recent")}>
            Last 8 months
          </button>
          <button type="button" aria-pressed={range === "all"} onClick={() => setRange("all")}>
            All {months.length} months
          </button>
        </div>
        <p className="t-sm muted" style={{ marginTop: 16, marginBottom: 16 }}>
          {fmt(view.sum)} commits. One square = {view.unit} commits, stacked by project theme. Private and org work is
          grouped by theme, never named.
        </p>
        <div className="field-legend" onMouseLeave={() => setHl(null)}>
          {view.legend.map((g) => (
            <button
              key={g.label}
              type="button"
              aria-pressed={hl === g.label}
              onMouseEnter={() => setHl(g.label)}
              onFocus={() => setHl(g.label)}
              onBlur={() => setHl(null)}
              onClick={() => setHl((v) => (v === g.label ? null : g.label))}
            >
              <span className="sw" style={{ background: g.color }} aria-hidden />
              <span>{g.label}</span>
              <span className="muted">{fmt(g.total)}</span>
            </button>
          ))}
        </div>
        <p className="t-sm" style={{ marginTop: 12, minHeight: 20 }} aria-live="polite">
          {hlInfo ? (
            <>
              <b>{hlInfo.label}</b> <span className="muted">· {fmt(hlInfo.total)} commits in this range</span>
            </>
          ) : null}
        </p>
      </div>

      <div
        ref={ref}
        className={`field-scroll fs-field ${visible ? "field-on" : "field-off"}`}
        role="img"
        aria-label={`Commits per month by project theme, ${monthName(view.ms[0].month, true)} to ${monthName(
          view.ms[view.ms.length - 1].month,
          true,
        )}`}
      >
        <div
          className={`field-months ${range}`}
          key={range}
          style={{
            gridTemplateColumns: `repeat(${view.cols.length}, minmax(0, 1fr))`,
            minWidth: range === "all" ? view.cols.length * 7 : undefined,
            columnGap: range === "all" ? 2 : undefined,
          }}
        >
          {view.cols.map(({ m, cells }) => (
            <div className="f-month" key={m.month}>
              <div
                className={`f-cells ${hl ? "dim" : ""}`}
                style={{ gridTemplateColumns: `repeat(${view.across}, 1fr)` }}
              >
                {cells.map((c) => (
                  <i
                    key={c.i}
                    className={hl === c.label ? "hl" : ""}
                    style={{ background: view.color.get(c.label), "--i": c.i } as CSSProperties}
                  />
                ))}
              </div>
              {range === "recent" ? (
                <div className="f-label">
                  <div className="f-total">{fmt(m.total)}</div>
                  <div className="t-cap muted">
                    {monthName(m.month, true).slice(0, 3)}
                    <span className="f-yr"> {m.month.slice(0, 4)}</span>
                  </div>
                </div>
              ) : m.month.endsWith("-01") ? (
                <div className="f-label t-cap muted" style={{ whiteSpace: "nowrap" }}>
                  {m.month.slice(0, 4)}
                </div>
              ) : (
                <div className="f-label" style={{ borderTopColor: "var(--rule)" }} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
