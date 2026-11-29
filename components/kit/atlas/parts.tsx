import type { CSSProperties, ReactNode } from "react";

/**
 * The pieces every atlas drawing is made of. A drawing is one SVG in the
 * project's hue, lettered, with three routes through it. Each part says which
 * routes it is on (`on="bc"`) and when it comes in along each of them
 * (`at={{ b: 3, c: 3 }}`, in steps of the drawing's clock); atlas.css does the
 * rest. Nothing here moves by itself: a part is lit or it is not, and the
 * only motion is the route being inked in after the reader picks it.
 */
export type Keys = "a" | "b" | "c" | "ab" | "ac" | "bc" | "abc";
export type At = { a?: number; b?: number; c?: number };

/** The classes and custom properties that put a part on its routes. */
export function route(on: Keys, at: At = {}, extra?: CSSProperties) {
  return {
    className: on
      .split("")
      .map((k) => `on-${k}`)
      .join(" "),
    style: { "--da": at.a, "--db": at.b, "--dc": at.c, ...extra } as CSSProperties,
  };
}

/** A connector: a dotted rail that is always there, and the ink drawn over it when its route is picked. */
export function Wire({
  d,
  on,
  at,
  head,
  slow,
}: {
  d: string;
  on: Keys;
  at?: At;
  /** Where the arrowhead sits and which way it points, in degrees (0 is right). */
  head?: [x: number, y: number, deg: number];
  /** A long run takes longer to ink. */
  slow?: number;
}) {
  const r = route(on, at, slow ? ({ "--dur": `${slow}ms` } as CSSProperties) : undefined);
  return (
    <g className={`a-wire ${r.className}`} style={r.style}>
      <path className="a-rail" d={d} />
      <path className="a-ink" d={d} pathLength={1} />
      {head && <path className="a-ah" d="M-5.5-4.5 0 0l-5.5 4.5" transform={`translate(${head[0]} ${head[1]}) rotate(${head[2]})`} />}
    </g>
  );
}

/** A station: a glyph and its lettering. The glyph dims when the station is off the route; the words never do. */
export function Station({
  x,
  y,
  on,
  at,
  children,
  text,
}: {
  x: number;
  y: number;
  on: Keys;
  at?: At;
  /** The glyph, drawn around 0,0. */
  children: ReactNode;
  /** Lettering, placed in the drawing's own coordinates. */
  text?: ReactNode;
}) {
  const r = route(on, at);
  return (
    <g className={`a-st ${r.className}`} style={r.style}>
      <g className="a-gl" transform={`translate(${x} ${y})`}>
        {children}
      </g>
      {text}
    </g>
  );
}

/** A station's name, with its step number in the hue when it has one. */
export function Title({
  x,
  y,
  n,
  anchor = "middle",
  children,
}: {
  x: number;
  y: number;
  n?: number;
  anchor?: "start" | "middle" | "end";
  children: string;
}) {
  return (
    <text className="a-tt" x={x} y={y} textAnchor={anchor}>
      {n && <tspan className="a-n">{n} </tspan>}
      {children}
    </text>
  );
}

/* ---------- glyphs, each drawn around 0,0 ---------- */

/** A sheet of text: a prompt, a transcript. `ink` draws its lines in the strong tone (a response). */
export function Sheet({ ink }: { ink?: boolean }) {
  return (
    <>
      <rect className="sh" x="-17" y="-21" width="34" height="42" rx="6" />
      <rect className="s2" x="-16.25" y="-20.25" width="32.5" height="40.5" rx="5.25" strokeWidth="1.5" />
      <path className={ink ? "s3" : "s2"} d="M-9-10H9M-9-3H4M-9 4H7M-9 11h9" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

function Box({ w = 50, h = 42 }: { w?: number; h?: number }) {
  return (
    <>
      <rect className="sh" x={-w / 2} y={-h / 2} width={w} height={h} rx="7" />
      <rect className="s2" x={-w / 2 + 0.75} y={-h / 2 + 0.75} width={w - 1.5} height={h - 1.5} rx="6.25" strokeWidth="1.5" />
    </>
  );
}

/** The exact-key index: keys beside their stored responses, one of them found. */
export function KeyTable() {
  return (
    <>
      <Box />
      {[-11, 0, 11].map((y) => (
        <g key={y}>
          <rect className={y === 0 ? "c3" : "c2"} x="-17" y={y - 3} width="6" height="6" rx="1.5" />
          <rect className={y === 0 ? "c3" : "c2"} x="-7" y={y - 3} width={y === 11 ? 17 : 24} height="6" rx="3" />
        </g>
      ))}
    </>
  );
}

/** One embedding: a row of components between brackets. */
export function Vector() {
  const bars: [number, number][] = [
    [-13, -11],
    [-8, 7],
    [-3, -6],
    [2, 10],
    [7, -9],
    [12, 5],
  ];
  return (
    <>
      <Box />
      <path className="s3" d="M-16.5-14h-3v28h3M16.5-14h3v28h-3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {bars.map(([x, h]) => (
        <rect key={x} className={h < 0 ? "c3" : "c2"} x={x - 1.75} y={Math.min(0, h)} width="3.5" height={Math.abs(h)} rx="1.5" />
      ))}
    </>
  );
}

/**
 * The flat store: one contiguous block of rows, scanned in order. When the
 * station is lit every cell has been scanned and the best match is marked.
 * `cols` × `rows` cells; `best` is the row-major index of the nearest neighbour.
 */
export function Block({
  uid,
  cols,
  rows,
  best,
  pace = 1,
}: {
  uid: string;
  cols: number;
  rows: number;
  best: number;
  /** Stretches the scan, so a block with fewer cells takes as long as one with more. */
  pace?: number;
}) {
  const pitch = 14;
  const w = cols * pitch - 3;
  const h = rows * pitch - 3;
  const x0 = -w / 2;
  const y0 = -h / 2;
  const cells = Array.from({ length: cols * rows }, (_, j) => j);
  const at = (j: number) => [x0 + (j % cols) * pitch, y0 + Math.floor(j / cols) * pitch];
  const [bx, by] = at(best);
  return (
    <>
      <defs>
        <pattern id={uid} x={x0} y={y0} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
          <rect className="c1" width="11" height="11" rx="2.5" />
        </pattern>
      </defs>
      <rect className="sh" x={x0 - 7} y={y0 - 7} width={w + 14} height={h + 14} rx="9" />
      <rect className="s2" x={x0 - 6.25} y={y0 - 6.25} width={w + 12.5} height={h + 12.5} rx="8.25" strokeWidth="1.5" />
      <rect x={x0} y={y0} width={w} height={h} fill={`url(#${uid})`} />
      {cells.map((j) => {
        const [x, y] = at(j);
        return <rect key={j} className="c2 a-cell" style={{ "--j": j * pace } as CSSProperties} x={x} y={y} width="11" height="11" rx="2.5" />;
      })}
      <g className="a-cell" style={{ "--j": (cols * rows + 4) * pace } as CSSProperties}>
        <rect className="c3" x={bx} y={by} width="11" height="11" rx="2.5" />
        <rect className="s3" x={bx - 3.5} y={by - 3.5} width="18" height="18" rx="5.5" strokeWidth="1.5" opacity=".5" />
      </g>
    </>
  );
}

/** The threshold: a score on a line, and the mark it has to pass. The score sits past the mark on a semantic hit. */
export function Gauge() {
  return (
    <>
      <Box />
      <path className="s2" d="M-16 5h32" strokeWidth="2" strokeLinecap="round" />
      <path className="s3" d="M2-12v24" strokeWidth="1.5" strokeDasharray="2 3" strokeLinecap="round" />
      <circle className="c3 a-score" cx="-8" cy="5" r="4.5" />
    </>
  );
}

/** The chat-completions endpoint: the one filled glyph, like the CLI in claude-tracker's drawing. */
export function Model() {
  return (
    <>
      <rect className="c3" x="-23" y="-23" width="46" height="46" rx="12" />
      <path
        className="s0"
        d="M-11-10h22a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H-2l-6 5.5V6h-3a3 3 0 0 1-3-3V-7a3 3 0 0 1 3-3z"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path className="s0" d="M-6-2.5H6" strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

/** The entry store: the new entry on top, and one at the bottom on its way out. */
export function Store() {
  return (
    <>
      <Box />
      <rect className="c3" x="-17" y="-14" width="34" height="7" rx="3.5" />
      <rect className="c2" x="-17" y="-3.5" width="34" height="7" rx="3.5" />
      <rect className="s2" x="-16.25" y="7.75" width="32.5" height="5.5" rx="2.75" strokeWidth="1.5" strokeDasharray="2.5 3" />
    </>
  );
}

/** Claude Code with the plugin: a terminal window. */
export function Terminal() {
  return (
    <>
      <Box w={48} h={44} />
      <path className="s2" d="M-23.25-10h46.5" strokeWidth="1.5" />
      <circle className="c2" cx="-16.5" cy="-15.5" r="1.7" />
      <circle className="c2" cx="-11" cy="-15.5" r="1.7" />
      <path className="s3" d="m-13-2 6 5-6 5M-1 9.5h9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** cctrack: the filled square with a prompt, as on the project's cover. */
export function Cli() {
  return (
    <>
      <rect className="c3" x="-23" y="-23" width="46" height="46" rx="12" />
      <path className="s0" d="m-9-6 8 6-8 6M3 7h8" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** The Go API: a request going through. */
export function Api() {
  return (
    <>
      <circle className="sh" r="23" />
      <circle className="s2" r="22.25" strokeWidth="1.5" />
      <path className="s3" d="M-9 0H9M3-6l6 6-6 6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** Postgres. */
export function Database() {
  return (
    <g transform="translate(-23 -26)">
      <path className="sh" d="M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43z" />
      <path
        className="s2"
        d="M2 9c0 4 9 7 21 7s21-3 21-7M2 9c0-4 9-7 21-7s21 3 21 7v34c0 4-9 7-21 7S2 47 2 43zM2 26c0 4 9 7 21 7s21-3 21-7"
        strokeWidth="1.5"
      />
    </g>
  );
}

/** The dashboard: a window with a chart in it. */
export function Dashboard() {
  return (
    <>
      <Box w={58} h={48} />
      <path className="s2" d="M-28.25-12h56.5" strokeWidth="1.5" />
      <rect className="c2" x="-18" y="6" width="6.5" height="11" rx="2" />
      <rect className="c3" x="-7.5" y="-3" width="6.5" height="20" rx="2" />
      <rect className="c2" x="3" y="2" width="6.5" height="15" rx="2" />
      <rect className="c2" x="13.5" y="-6" width="6.5" height="23" rx="2" />
    </>
  );
}

/** A small padlock, for what never leaves the machine. */
export function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="s3" x="-4.5" y="-1" width="9" height="7.5" rx="2" strokeWidth="1.4" />
      <path className="s3" d="M-2.6-1v-2.4a2.6 2.6 0 0 1 5.2 0V-1" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}
