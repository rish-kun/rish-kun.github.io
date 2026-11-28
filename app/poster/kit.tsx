import type { CSSProperties, ReactNode } from "react";
import type { DotPart } from "./art";

export type Rect = { x: number; y: number; w: number; h: number };

/** The printed sheet, in world units. */
export const WORLD: Rect = { x: 0, y: 0, w: 5400, h: 4100 };

export const R = {
  hero: { x: 140, y: 140, w: 2300, h: 1500 },
  tracker: { x: 2540, y: 140, w: 2720, h: 1500 },
  homes: { x: 140, y: 1740, w: 1100, h: 1400 },
  works: { x: 1340, y: 1740, w: 1100, h: 1400 },
  cache: { x: 2540, y: 1740, w: 2720, h: 1400 },
  tide: { x: 140, y: 3240, w: 4020, h: 720 },
  contact: { x: 4260, y: 3240, w: 1000, h: 720 },
} satisfies Record<string, Rect>;

export const INK = { p: "#ff48b0", t: "#00838a", y: "#ffb511", k: "#0b2a5c" } as const;
export type Ink = keyof typeof INK;

export const at = (x: number, y: number, w?: number, h?: number, rot?: number): CSSProperties => ({
  left: x,
  top: y,
  width: w,
  height: h,
  transform: rot ? `rotate(${rot}deg)` : undefined,
});

/** One ink pass. Plates multiply over each other, and every plate but teal sits slightly out of register. */
export function Plate({ ink, w, h, children }: { ink: Ink; w: number; h: number; children: ReactNode }) {
  return (
    <svg className={`pl pl-${ink}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

export function Dots({ parts }: { parts: DotPart[] }) {
  return (
    <>
      {parts.map((p, i) => (
        <path key={i} className="ht" d={p.d} strokeWidth={p.sw} />
      ))}
    </>
  );
}

export function Spread({
  id,
  label,
  children,
}: {
  id: keyof typeof R;
  label: string;
  children: ReactNode;
}) {
  const r = R[id];
  return (
    <section className={`sp sp-${id}`} style={at(r.x, r.y, r.w, r.h)} aria-label={label}>
      {children}
    </section>
  );
}

/** Running head every spread shares: line-number roundel, title, and the two scripts I grew up between. */
export function Head({ no, title, jp, hi, w }: { no: string; title: string; jp: string; hi: string; w: number }) {
  return (
    <div className="hd" style={{ width: w }}>
      <span className="hd-no">{no}</span>
      <span className="hd-t">{title}</span>
      <span className="hd-r">
        <span lang="ja">{jp}</span>
        <i />
        <span lang="hi" className="deva">
          {hi}
        </span>
      </span>
    </div>
  );
}

const SCREEN_ANGLE: Record<Ink, number> = { p: 75, t: 45, y: 15, k: 45 };
const TINTS = [12, 25, 40, 60];

/** Shared pattern sheet: flat halftone tints per ink, seigaiha waves, jaali lattice, leheriya stripes. */
export function Defs() {
  const inks: Ink[] = ["p", "t", "y"];
  return (
    <svg className="rs-defs" width="0" height="0" aria-hidden focusable="false">
      <defs>
        {inks.flatMap((ink) =>
          TINTS.map((d) => (
            <pattern
              key={`${ink}${d}`}
              id={`ht-${ink}-${d}`}
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
              patternTransform={`rotate(${SCREEN_ANGLE[ink]})`}
            >
              <circle cx="5" cy="5" r={Math.sqrt((100 * d) / 100 / Math.PI).toFixed(2)} fill={INK[ink]} />
            </pattern>
          )),
        )}
        {inks.map((ink) => (
          <pattern key={`s${ink}`} id={`sei-${ink}`} width="80" height="40" patternUnits="userSpaceOnUse">
            {[
              [0, 0],
              [80, 0],
              [40, 20],
              [0, 40],
              [80, 40],
              [40, 60],
            ].map(([cx, cy], i) => (
              <g key={i} stroke={INK[ink]} strokeWidth="3.2">
                <circle cx={cx} cy={cy} r="40" fill="#fff" />
                <circle cx={cx} cy={cy} r="29" fill="none" />
                <circle cx={cx} cy={cy} r="18" fill="none" />
                <circle cx={cx} cy={cy} r="7" fill={INK[ink]} />
              </g>
            ))}
          </pattern>
        ))}
        {inks.map((ink) => (
          <pattern key={`j${ink}`} id={`jaali-${ink}`} width="56" height="56" patternUnits="userSpaceOnUse">
            <g fill="none" stroke={INK[ink]} strokeWidth="4">
              <rect x="14" y="14" width="28" height="28" />
              <rect x="14" y="14" width="28" height="28" transform="rotate(45 28 28)" />
              <path d="M28 0v8M28 48v8M0 28h8M48 28h8" />
            </g>
            <circle cx="28" cy="28" r="5" fill={INK[ink]} />
            <circle cx="0" cy="0" r="5" fill={INK[ink]} />
            <circle cx="56" cy="0" r="5" fill={INK[ink]} />
            <circle cx="0" cy="56" r="5" fill={INK[ink]} />
            <circle cx="56" cy="56" r="5" fill={INK[ink]} />
          </pattern>
        ))}
        {inks.map((ink) => (
          <pattern
            key={`l${ink}`}
            id={`leher-${ink}`}
            width="48"
            height="30"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-32)"
          >
            <path d="M-4 8L12 20L24 8L36 20L52 8" fill="none" stroke={INK[ink]} strokeWidth="8" strokeLinejoin="miter" />
          </pattern>
        ))}
        {inks.map((ink) => (
          <pattern key={`h${ink}`} id={`hatch-${ink}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 6h12" stroke={INK[ink]} strokeWidth="3.4" />
          </pattern>
        ))}
      </defs>
    </svg>
  );
}

/** A name seal. Text reads top to bottom, right column first, like a real hanko. */
export function Hanko({ x, y, r = 80, rot = -8, cols }: { x: number; y: number; r?: number; rot?: number; cols: string[] }) {
  const n = cols.length;
  const size = (r * 1.36) / Math.max(n, cols[0].length);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle r={r} fill="none" stroke="currentColor" strokeWidth={r * 0.1} />
      {cols.map((col, ci) =>
        [...col].map((ch, i) => (
          <text
            key={`${ci}-${i}`}
            className="d"
            x={((n - 1) / 2 - ci) * size * 1.04}
            y={(i - (col.length - 1) / 2) * size * 1.02 + size * 0.36}
            fontSize={size}
            textAnchor="middle"
          >
            {ch}
          </text>
        )),
      )}
    </g>
  );
}

/** Rectangular rubber stamp. */
export function Stamp({ x, y, text, rot = -6, size = 26 }: { x: number; y: number; text: string; rot?: number; size?: number }) {
  const w = text.length * size * 1.08 + size * 0.9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.7} fill="none" stroke="currentColor" strokeWidth={size * 0.14} />
      <text className="d" fontSize={size} textAnchor="middle" y={size * 0.36} letterSpacing={size * 0.08}>
        {text}
      </text>
    </g>
  );
}

/** Small chip list for stacks. */
export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips">
      {items.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}
