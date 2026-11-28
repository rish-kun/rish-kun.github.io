import type { CSSProperties, ReactNode } from "react";

/*
 * Parts for research exhibits, drawn in HTML, CSS and inline SVG for the
 * pane (ink in both themes, about 350px wide). No client JavaScript. Each
 * one carries its numbers as text, never as colour alone, and takes a
 * `lit` id where a <Mark> in the prose can point at it.
 *
 * They go inside <Exhibit> + <ExBody> from "@/components/ui". The exhibit
 * itself names the source.
 */

/** `lit` gives an element an id a <Mark> in the prose can point at. */
export const lit = (id?: string) => (id ? { id: `lit-${id}`, "data-lit": id } : {});

/** Lights with another line without being a link target (ids must be unique; `data-lit` need not be). */
export const litAlso = (id?: string) => (id ? { "data-lit": id } : {});

/** A value that fails the bar: colour plus a cross, never colour alone. */
export function Miss({ children, why }: { children: ReactNode; why: string }) {
  return (
    <span className="rx-miss">
      {children}
      <span className="sr-only"> ({why})</span>
    </span>
  );
}

export interface CountRow {
  label: string;
  value: number;
  /** The marked bar. One per chart. */
  current?: boolean;
  lit?: string;
}

/** Counts as horizontal bars on one linear scale, each with its number printed. */
export function CountBars({ rows, label }: { rows: CountRow[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <dl className="rx-bars" aria-label={label}>
      {rows.map((r) => (
        <div key={r.label} className={r.current ? "cur" : undefined} {...lit(r.lit)}>
          <dt>{r.label}</dt>
          <span className="track" aria-hidden="true">
            <i style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * One value on a track, with the bar it has to clear drawn as a tick.
 * `value`, `bar` and `max` share a unit.
 */
export function GateTrack({ value, bar, max, label }: { value: number; bar: number; max: number; label: string }) {
  const pct = (v: number) => `${Math.max(0, Math.min(1, v / max)) * 100}%`;
  return (
    <span className="rx-gate" role="img" aria-label={label} style={{ "--bar-at": pct(bar) } as CSSProperties}>
      <i style={{ width: pct(value) }} />
    </span>
  );
}

export interface SweepSeries {
  name: string;
  /** One point per threshold step, in order. */
  points: { threshold: number; hits: number; falseHits: number }[];
  /** The threshold that was frozen for this series. */
  frozen: number;
}

const W = 320;
const H = 156;
const PAD = { l: 24, r: 10, t: 14, b: 22 };

/** Two lines across a threshold sweep, with the frozen threshold marked. */
export function SweepChart({
  series,
  yMax,
  yTicks,
  hitsLabel,
  falseLabel,
}: {
  series: SweepSeries;
  yMax: number;
  yTicks: number[];
  hitsLabel: string;
  falseLabel: string;
}) {
  const s = series;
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
    <div className="rx-sweep">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${s.name}: ${hitsLabel.toLowerCase()} falls from ${s.points[0].hits} at threshold ${lo.toFixed(
          2,
        )} to ${s.points[s.points.length - 1].hits} at ${hi.toFixed(2)}; false hits fall from ${
          s.points[0].falseHits
        } and first reach zero at ${firstClean ? firstClean.threshold.toFixed(2) : "no threshold"}. Frozen threshold ${s.frozen.toFixed(2)}.`}
      >
        {yTicks.map((t) => (
          <g key={t}>
            <path className="grid" d={`M${PAD.l} ${y(t)}H${W - PAD.r}`} />
            <text x={PAD.l - 6} y={y(t) + 3} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} x={x(t)} y={H - 6} textAnchor={t === lo ? "start" : t === hi ? "end" : "middle"}>
            {t.toFixed(2)}
          </text>
        ))}
        <path className="false" d={path("falseHits")} />
        <path className="hit" d={path("hits")} />
        <path className="frozen" d={`M${fx} ${PAD.t - 4}V${H - PAD.b}`} />
        <text className="frozen-l" x={fx - 5} y={PAD.t + 4} textAnchor="end">
          frozen {s.frozen.toFixed(2)}
        </text>
      </svg>
      <ul className="rx-key" aria-hidden="true">
        <li>
          <svg width="20" height="8" viewBox="0 0 20 8">
            <path className="hit" d="M1 4h18" />
          </svg>
          {hitsLabel}
        </li>
        <li>
          <svg width="20" height="8" viewBox="0 0 20 8">
            <path className="false" d="M1 4h18" />
          </svg>
          {falseLabel}
        </li>
      </ul>
    </div>
  );
}

export interface Step {
  title: string;
  text: ReactNode;
  lit?: string;
}

/** Numbered steps top to bottom, with what can happen at the end. Reads in order without CSS. */
export function Steps({ steps, outcomes, label }: { steps: Step[]; outcomes?: Step[]; label: string }) {
  return (
    <>
      <ol className="rx-steps" aria-label={label}>
        {steps.map((s) => (
          <li key={s.title} {...lit(s.lit)}>
            <b>{s.title}</b>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      {outcomes && (
        <ul className="rx-outcomes" aria-label="What can happen next">
          {outcomes.map((o) => (
            <li key={o.title} {...lit(o.lit)}>
              <b>{o.title}</b>
              <span>{o.text}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** A solid box for a process, or a dashed one for a sandbox. Nest them to show what contains what. */
export function Box({
  title,
  note,
  sandbox,
  children,
  lit: litId,
}: {
  title: string;
  note?: ReactNode;
  sandbox?: boolean;
  children?: ReactNode;
  lit?: string;
}) {
  return (
    <div className={sandbox ? "rx-box sandbox" : "rx-box"} {...lit(litId)}>
      <b>{title}</b>
      {note && <small>{note}</small>}
      {children}
    </div>
  );
}

export interface FileRow {
  name: string;
  /** What the source says the file holds. Leave out when it says nothing. */
  note?: ReactNode;
  lit?: string;
}

/** The files in a directory, as the repository lists them. */
export function Listing({ files, label }: { files: FileRow[]; label: string }) {
  return (
    <ul className="rx-ls" aria-label={label}>
      {files.map((f) => (
        <li key={f.name} {...lit(f.lit)}>
          <b>{f.name}</b>
          {f.note && <span>{f.note}</span>}
        </li>
      ))}
    </ul>
  );
}

/** A sentence quoted from a source, word for word. */
export function Quote({ children, lit: litId }: { children: ReactNode; lit?: string }) {
  return (
    <p className="rx-quote" {...lit(litId)}>
      {children}
    </p>
  );
}
