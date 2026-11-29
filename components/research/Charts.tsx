import type { CSSProperties } from "react";

/*
 * Small charts drawn in HTML, CSS and inline SVG. No client JavaScript.
 * Marks take their colour from the entry's kit palette (--k1…--k3, set on
 * the entry by its hue class) and axes from --line-ui and --text-3, so they
 * follow the theme. Each one carries its numbers as text (a legend or an
 * aria-label), never as colour alone.
 */

const sw = (value: string) => ({ "--sw": value }) as CSSProperties;

export interface StackPart {
  value: number;
  label: string;
  /** A CSS colour, e.g. "var(--k3)". Leave out for the hatched fill (a part outside the scale). */
  tone?: string;
}

/** One bar split into parts, with the count and name of each part underneath. */
export function StackBar({ parts, unit }: { parts: StackPart[]; unit: string }) {
  const total = parts.reduce((n, p) => n + p.value, 0);
  return (
    <>
      <div
        className="rs-stack"
        role="img"
        aria-label={`${total} ${unit}: ${parts.map((p) => `${p.value} ${p.label}`).join(", ")}`}
      >
        {parts.map((p) => (
          <i key={p.label} className={p.tone ? undefined : "rs-hatch"} style={{ flex: p.value, ...(p.tone ? sw(p.tone) : {}) }} />
        ))}
      </div>
      <ul className="rs-swatches" aria-hidden="true">
        {parts.map((p) => (
          <li key={p.label} className={p.tone ? undefined : "rs-hatch"} style={p.tone ? sw(p.tone) : undefined}>
            <b>{p.value}</b>
            {p.label}
          </li>
        ))}
      </ul>
    </>
  );
}

export interface GateRow {
  label: string;
  /** Same unit as `bar` and `max`. */
  value: number;
  /** How the value is written at the end of the row. */
  display: string;
}

/** Horizontal bars measured against one bar they have to clear. */
export function GateBars({
  rows,
  bar,
  max,
  barLabel,
  ticks,
  label,
}: {
  rows: GateRow[];
  bar: number;
  max: number;
  barLabel: string;
  ticks: { at: number; label: string }[];
  label: string;
}) {
  const pct = (v: number) => `${(v / max) * 100}%`;
  return (
    <>
      <div className="rs-gate" role="img" aria-label={`${label}: ${rows.map((r) => `${r.label} ${r.display}`).join(", ")}. ${barLabel}.`}>
        {rows.map((r) => (
          <div className="rs-gate-row" key={r.label}>
            <span>{r.label}</span>
            <div className="rs-track" style={{ "--bar-at": pct(bar) } as CSSProperties}>
              <i style={{ width: pct(r.value) }} />
            </div>
            <span>{r.display}</span>
          </div>
        ))}
      </div>
      <div className="rs-gate-ax" aria-hidden="true">
        <span />
        <div>
          {ticks.map((t) => (
            <span
              key={t.label}
              className={t.at === bar ? "at" : undefined}
              style={{
                left: pct(t.at),
                transform: t.at === 0 ? "none" : t.at === max ? "translateX(-100%)" : undefined,
              }}
            >
              {t.label}
            </span>
          ))}
        </div>
        <span />
      </div>
    </>
  );
}

export interface SweepSeries {
  name: string;
  /** One point per threshold step, in order. */
  points: { threshold: number; hits: number; falseHits: number }[];
  /** The threshold that was frozen for this series. */
  frozen: number;
}

const W = 200;
const H = 132;
const PAD = { l: 22, r: 8, t: 14, b: 20 };

/**
 * Small multiples across a threshold sweep: the filled area is what is
 * recovered, the line is false hits, the dashed rule is the frozen
 * threshold. The same marks as the entry's cover, here with axes.
 */
export function SweepCharts({
  series,
  yMax,
  yTicks,
  hitsLabel,
  falseLabel,
}: {
  series: SweepSeries[];
  yMax: number;
  yTicks: number[];
  hitsLabel: string;
  falseLabel: string;
}) {
  return (
    <>
      <ul className="rs-key" aria-hidden="true">
        <li>
          <svg width="22" height="10" viewBox="0 0 22 10">
            <path className="area" d="M1 1h20v9H1z" />
            <path className="hit" d="M1 1h20" />
          </svg>
          {hitsLabel}
        </li>
        <li>
          <svg width="22" height="10" viewBox="0 0 22 10">
            <path className="false" d="M1 5h20" />
          </svg>
          {falseLabel}
        </li>
        <li>
          <svg width="8" height="12" viewBox="0 0 8 12">
            <path className="frozen" d="M4 0v12" />
          </svg>
          Frozen threshold
        </li>
      </ul>
      <div className="rs-sweeps">
        {series.map((s) => {
          const lo = s.points[0].threshold;
          const hi = s.points[s.points.length - 1].threshold;
          const x = (t: number) => PAD.l + ((t - lo) / (hi - lo)) * (W - PAD.l - PAD.r);
          const y = (v: number) => H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b);
          const path = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${x(p.threshold).toFixed(1)} ${y(p[key]).toFixed(1)}`).join("");
          const firstClean = s.points.find((p) => p.falseHits === 0);
          const fx = x(s.frozen);
          const xTicks = [lo, 0.8, 0.9, hi];
          return (
            <div className="rs-sweep" key={s.name}>
              {/* A label, not a heading: the chart below names its series for screen readers. */}
              <p className="rs-sweep-t" aria-hidden="true">
                {s.name}
              </p>
              <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`${s.name}: ${hitsLabel.toLowerCase()} falls from ${s.points[0].hits} at threshold ${lo.toFixed(
                  2,
                )} to ${s.points[s.points.length - 1].hits} at ${hi.toFixed(2)}; false hits fall from ${
                  s.points[0].falseHits
                } and first reach zero at ${firstClean ? firstClean.threshold.toFixed(2) : "no threshold"}. Frozen threshold ${s.frozen.toFixed(2)}.`}
              >
                <path className="area" d={`${path("hits")}L${x(hi).toFixed(1)} ${y(0)}L${x(lo).toFixed(1)} ${y(0)}Z`} />
                {yTicks.map((t) => (
                  <g key={t}>
                    <path className={t === 0 ? "axis" : "grid"} d={`M${PAD.l} ${y(t)}H${W - PAD.r}`} />
                    <text x={PAD.l - 5} y={y(t) + 3} textAnchor="end">
                      {t}
                    </text>
                  </g>
                ))}
                {xTicks.map((t) => (
                  <g key={t}>
                    <path className="axis" d={`M${x(t)} ${y(0)}v3`} />
                    <text x={x(t)} y={H - 5} textAnchor={t === lo ? "start" : t === hi ? "end" : "middle"}>
                      {t.toFixed(2)}
                    </text>
                  </g>
                ))}
                <path className="hit" d={path("hits")} />
                <path className="false" d={path("falseHits")} />
                <path className="frozen" d={`M${fx} ${PAD.t - 2}V${y(0)}`} />
                <text className="frozen-l" x={fx - 4} y={PAD.t + 6} textAnchor="end">
                  {s.frozen.toFixed(2)}
                </text>
              </svg>
            </div>
          );
        })}
      </div>
    </>
  );
}
