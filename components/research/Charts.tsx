import type { CSSProperties } from "react";

/*
 * Small charts drawn in HTML, CSS and inline SVG, as line drawings: hairline
 * axes and grids, the series in the page's hue (--k3 and a mid tone), and
 * neutral ink for a reference line. No client JavaScript. Each one carries
 * its numbers as text (a legend or an aria-label), never as colour alone.
 * Type and stroke widths don't scale with the chart, so a chart reads the
 * same at 360px as in the full column.
 */

export interface StackPart {
  value: number;
  label: string;
  /**
   * How the part is drawn, so parts differ by pattern and not by colour
   * alone: an open outline, hatched, tinted, solid (the one part the figure
   * is about), or a dashed outline (something that sits outside the rest).
   */
  mark: "open" | "hatch" | "tint" | "solid" | "dash";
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
          <i key={p.label} data-mark={p.mark} style={{ flex: p.value }} />
        ))}
      </div>
      <ul className="rs-swatches" aria-hidden="true">
        {parts.map((p) => (
          <li key={p.label}>
            <b>
              <i data-mark={p.mark} />
              {p.value}
            </b>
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

/** Values on a shared scale, measured against one bar they have to clear. */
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
  // One hairline per tick, drawn as background layers so the rows share a grid.
  const grid = {
    "--bar-at": pct(bar),
    backgroundImage: ticks.map(() => "linear-gradient(var(--rs-grid), var(--rs-grid))").join(", "),
    backgroundPosition: ticks.map((t) => `${pct(t.at)} 0`).join(", "),
  } as CSSProperties;
  return (
    <>
      <div className="rs-gate" role="img" aria-label={`${label}: ${rows.map((r) => `${r.label} ${r.display}`).join(", ")}. ${barLabel}.`}>
        {rows.map((r) => (
          <div className="rs-gate-row" key={r.label}>
            <span>{r.label}</span>
            <div className="rs-track" style={grid}>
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

/** Small multiples: two lines per panel across a threshold sweep, with the frozen threshold marked. */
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
          <svg width="22" height="8" viewBox="0 0 22 8">
            <path className="hit" d="M1 4h20" />
          </svg>
          {hitsLabel}
        </li>
        <li>
          <svg width="22" height="8" viewBox="0 0 22 8">
            <path className="false" d="M1 4h20" />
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
          const last = s.points.length - 1;
          const lo = s.points[0].threshold;
          const hi = s.points[last].threshold;
          // The plot is `last` units wide and `yMax` tall; the SVG stretches to its box.
          const x = (t: number) => ((t - lo) / (hi - lo)) * last;
          const left = (t: number) => `${((t - lo) / (hi - lo)) * 100}%`;
          const path = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${i} ${yMax - p[key]}`).join("");
          const firstClean = s.points.find((p) => p.falseHits === 0);
          const xTicks = [lo, 0.8, 0.9, hi];
          return (
            <div className="rs-sweep" key={s.name}>
              <h4>{s.name}</h4>
              <div
                className="rs-plot"
                role="img"
                aria-label={`${s.name}: ${hitsLabel.toLowerCase()} falls from ${s.points[0].hits} at threshold ${lo.toFixed(
                  2,
                )} to ${s.points[last].hits} at ${hi.toFixed(2)}; false hits fall from ${
                  s.points[0].falseHits
                } and first reach zero at ${firstClean ? firstClean.threshold.toFixed(2) : "no threshold"}. Frozen threshold ${s.frozen.toFixed(2)}.`}
              >
                <div className="rs-plot-y" aria-hidden="true">
                  {yTicks.map((t) => (
                    <span key={t} style={{ bottom: `${(t / yMax) * 100}%` }}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="rs-plot-area" aria-hidden="true">
                  <svg viewBox={`0 0 ${last} ${yMax}`} preserveAspectRatio="none" focusable="false">
                    {yTicks.map((t) => (
                      <path key={t} className={t === 0 ? "axis" : "grid"} d={`M0 ${yMax - t}H${last}`} />
                    ))}
                    <path className="frozen" d={`M${x(s.frozen)} 0V${yMax}`} />
                    <path className="false" d={path("falseHits")} />
                    <path className="hit" d={path("hits")} />
                  </svg>
                  <span className="rs-plot-frozen" style={{ left: left(s.frozen) }}>
                    {s.frozen.toFixed(2)}
                  </span>
                </div>
                <div className="rs-plot-x" aria-hidden="true">
                  {xTicks.map((t) => (
                    <span key={t} data-at={t === lo ? "start" : t === hi ? "end" : undefined} style={{ left: left(t) }}>
                      {t.toFixed(2)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
