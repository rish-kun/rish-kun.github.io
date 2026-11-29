import type { CSSProperties } from "react";

/*
 * Small charts drawn in HTML, CSS and inline SVG. No client JavaScript.
 * Ink (axes, labels, the bar to clear) comes from the site's text tokens;
 * series are drawn in the entry's own hue, through the kit's short names
 * (--k1 tint, --k2 mid, --k3 deep) that the entry page sets around the
 * body. Each chart carries its numbers as text (a legend or an aria-label),
 * and no series is told apart by colour alone.
 */

const sw = (value: string) => ({ "--sw": value }) as CSSProperties;

export interface StackPart {
  value: number;
  label: string;
  /** A tone of the entry's hue, e.g. "var(--k2)", or "transparent" for an outlined part. Leave out for the hatched fill. */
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
  const up = (v: number) => ({ bottom: `${(v / yMax) * 100}%` });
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
          const across = (t: number) => `${((t - lo) / (hi - lo)) * 100}%`;
          // One unit per threshold step across, one per prompt up: the plot box stretches it to any size.
          const line = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${i} ${yMax - p[key]}`).join("");
          const firstClean = s.points.find((p) => p.falseHits === 0);
          const xTicks = [lo, 0.8, 0.9, hi];
          return (
            <div className="rs-sweep" key={s.name}>
              <h3>{s.name}</h3>
              <div
                className="rs-plot"
                role="img"
                aria-label={`${s.name}: ${hitsLabel.toLowerCase()} falls from ${s.points[0].hits} at threshold ${lo.toFixed(
                  2,
                )} to ${s.points[last].hits} at ${hi.toFixed(2)}; false hits fall from ${
                  s.points[0].falseHits
                } and first reach zero at ${firstClean ? firstClean.threshold.toFixed(2) : "no threshold"}. Frozen threshold ${s.frozen.toFixed(2)}.`}
              >
                <div className="rs-plot-y">
                  {yTicks.map((t) => (
                    <span key={t} style={up(t)}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="rs-plot-a">
                  {yTicks.map((t) => (
                    <i key={t} style={up(t)} />
                  ))}
                  <svg viewBox={`0 0 ${last} ${yMax}`} preserveAspectRatio="none" focusable="false">
                    <path className="area" d={`${line("hits")}L${last} ${yMax}L0 ${yMax}Z`} />
                    <path className="false" d={line("falseHits")} />
                    <path className="hit" d={line("hits")} />
                  </svg>
                  <span className="rs-plot-f" style={{ left: across(s.frozen) }}>
                    <b>{s.frozen.toFixed(2)}</b>
                  </span>
                </div>
                <div className="rs-plot-x">
                  {xTicks.map((t) => (
                    <span key={t} className={t === lo ? "lo" : t === hi ? "hi" : undefined} style={{ left: across(t) }}>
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
