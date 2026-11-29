import type { CSSProperties } from "react";

/*
 * Small charts drawn in HTML, CSS and inline SVG. No client JavaScript. The
 * series are drawn in the entry's own hue (--k1…--k3, set on the article by
 * <Article>) and the rest in the site's neutrals, so they follow the theme.
 * Each one carries its numbers as text (a legend or an aria-label), and no
 * two series differ by colour alone.
 */

const sw = (value: string) => ({ "--sw": value }) as CSSProperties;

export interface StackPart {
  value: number;
  label: string;
  /** A token, e.g. "var(--k3)" for the entry's deep tone. Leave out for the hatched fill. */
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
              {/* A value of zero draws no bar: a sliver would read as "a little". */}
              {r.value > 0 && <i style={{ width: pct(r.value) }} />}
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

/** A position along an axis, as a percentage with no trailing noise. */
const at = (v: number) => `${Number((v * 100).toFixed(2))}%`;

/**
 * Small multiples: two lines per panel across a threshold sweep, with the
 * frozen threshold marked. The same encoding as the entry's cover: the
 * filled area is what is recovered.
 *
 * The plot is one SVG stretched to its box (strokes do not scale), and every
 * label is HTML around it. So the type is the same size at 360px as at
 * 1280px, and a panel can be any shape.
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
            <path className="area" d="M1 3h20v7H1z" />
            <path className="hit" d="M1 3h20" />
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
          // The plot's own units: 0–100 across, 0–100 down.
          const x = (t: number) => ((t - lo) / (hi - lo)) * 100;
          const y = (v: number) => 100 - (v / yMax) * 100;
          const path = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${x(p.threshold).toFixed(2)} ${y(p[key]).toFixed(2)}`).join("");
          const firstClean = s.points.find((p) => p.falseHits === 0);
          const frozen = s.points.find((p) => p.threshold === s.frozen);
          const xTicks = [lo, 0.8, 0.9, hi];
          return (
            <div className="rs-sweep" key={s.name}>
              <h4>{s.name}</h4>
              <div
                className="rs-plot"
                role="img"
                aria-label={`${s.name}: ${hitsLabel.toLowerCase()} falls from ${s.points[0].hits} at threshold ${lo.toFixed(
                  2,
                )} to ${s.points[s.points.length - 1].hits} at ${hi.toFixed(2)}; false hits fall from ${
                  s.points[0].falseHits
                } and first reach zero at ${firstClean ? firstClean.threshold.toFixed(2) : "no threshold"}. Frozen threshold ${s.frozen.toFixed(2)}.`}
              >
                <div className="rs-plot-y" aria-hidden="true">
                  {yTicks.map((t) => (
                    <span key={t} style={{ bottom: at(t / yMax) }}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="rs-plot-area" aria-hidden="true">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
                    <path className="area" d={`${path("hits")}L100 100L0 100Z`} />
                    {yTicks.map((t) => (
                      <path key={t} className={t === 0 ? "base" : "grid"} d={`M0 ${y(t)}H100`} />
                    ))}
                    <path className="false" d={path("falseHits")} />
                    <path className="hit" d={path("hits")} />
                  </svg>
                  <i className="rs-plot-frozen" style={{ left: at(x(s.frozen) / 100) }}>
                    <b>{s.frozen.toFixed(2)}</b>
                  </i>
                  {/* What is still recovered at the frozen threshold: the point the caption is about. */}
                  {frozen && <i className="rs-plot-dot" style={{ left: at(x(s.frozen) / 100), bottom: at(frozen.hits / yMax) }} />}
                </div>
                <div className="rs-plot-x" aria-hidden="true">
                  {xTicks.map((t) => (
                    <span key={t} className={t === lo ? "lo" : t === hi ? "hi" : undefined} style={{ left: at(x(t) / 100) }}>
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
