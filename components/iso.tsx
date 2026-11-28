import type { CSSProperties, ReactNode } from "react";

/**
 * A small isometric drawing kit. Scenes are described in ground coordinates
 * (x runs down-right, y runs down-left, z is up) and projected here, so every
 * face in an illustration shares one geometry and one light source.
 */

export const C = 0.8660254;
export const S = 0.5;

export type Pt = [number, number];
export type V3 = [number, number, number];

export const pt = (x: number, y: number, z = 0): Pt => [(x - y) * C, (x + y) * S - z];

const r2 = (n: number) => Math.round(n * 100) / 100;
const points = (list: Pt[]) => list.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");

/** Colour families. Each has a top, a left (+y) and a right (+x) shade. */
export type Tone = "paper" | "ink" | "blue" | "orange" | "yellow" | "teal" | "floor";

export const shade = (tone: Tone, face: "t" | "l" | "r") => `var(--${tone}-${face})`;

type BoxProps = {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  tone: Tone;
  className?: string;
  style?: CSSProperties;
};

export function Box({ x, y, z = 0, w, d, h, tone, className, style }: BoxProps) {
  const top = [pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)];
  const left = [pt(x, y + d, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x, y + d, z)];
  const right = [pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x + w, y, z)];
  return (
    <g className={className} style={style}>
      <polygon points={points(left)} style={{ fill: shade(tone, "l") }} />
      <polygon points={points(right)} style={{ fill: shade(tone, "r") }} />
      <polygon points={points(top)} style={{ fill: shade(tone, "t") }} />
    </g>
  );
}

/** A flat shape lying on the ground plane (or at height z). */
export function Plate({
  x,
  y,
  z = 0,
  w,
  d,
  fill,
  opacity,
  className,
}: {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  fill: string;
  opacity?: number;
  className?: string;
}) {
  return (
    <polygon
      className={className}
      points={points([pt(x, y, z), pt(x + w, y, z), pt(x + w, y + d, z), pt(x, y + d, z)])}
      style={{ fill }}
      opacity={opacity}
    />
  );
}

export function Cyl({
  x,
  y,
  z = 0,
  r,
  h,
  tone,
  className,
}: {
  x: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  tone: Tone;
  className?: string;
}) {
  const [cx, cy] = pt(x, y, z);
  const rx = r2(r * 1.2247);
  const ry = r2(r * 0.7071);
  const body = `M${r2(cx - rx)},${r2(cy - h)} V${r2(cy)} A${rx},${ry} 0 0 0 ${r2(cx + rx)},${r2(cy)} V${r2(cy - h)} Z`;
  return (
    <g className={className}>
      <path d={body} style={{ fill: `url(#cyl-${tone})` }} />
      <ellipse cx={r2(cx)} cy={r2(cy - h)} rx={rx} ry={ry} style={{ fill: shade(tone, "t") }} />
    </g>
  );
}

export function CylGradient({ tone }: { tone: Tone }) {
  return (
    <linearGradient id={`cyl-${tone}`} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" style={{ stopColor: shade(tone, "l") }} />
      <stop offset="1" style={{ stopColor: shade(tone, "r") }} />
    </linearGradient>
  );
}

const FACE = {
  top: [C, S, -C, S],
  left: [C, S, 0, 1],
  right: [C, -S, 0, 1],
  /** On the ground, reading up-right along the y axis. */
  lane: [C, -S, C, S],
} as const;

/**
 * Draw ordinary 2D content on a face. `at` is the face's top-left corner in
 * ground coordinates; inside, u runs right and v runs down (for "top", u is
 * the x axis and v the y axis).
 */
export function Face({
  plane,
  at,
  children,
  className,
}: {
  plane: keyof typeof FACE;
  at: V3;
  children: ReactNode;
  className?: string;
}) {
  const [a, b, c, d] = FACE[plane];
  const [tx, ty] = pt(at[0], at[1], at[2]);
  return (
    <g className={className} transform={`matrix(${a} ${b} ${c} ${d} ${r2(tx)} ${r2(ty)})`}>
      {children}
    </g>
  );
}

/** A polyline through ground points with rounded corners, as path data. */
export function isoPath(path: V3[], radius = 14): string {
  const p = path.map(([x, y, z]) => pt(x, y, z));
  if (p.length < 2) return "";
  let d = `M${r2(p[0][0])},${r2(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [ax, ay] = p[i - 1];
    const [bx, by] = p[i];
    const [cx, cy] = p[i + 1];
    const inLen = Math.hypot(bx - ax, by - ay);
    const outLen = Math.hypot(cx - bx, cy - by);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    const sx = bx - ((bx - ax) / inLen) * r;
    const sy = by - ((by - ay) / inLen) * r;
    const ex = bx + ((cx - bx) / outLen) * r;
    const ey = by + ((cy - by) / outLen) * r;
    d += ` L${r2(sx)},${r2(sy)} Q${r2(bx)},${r2(by)} ${r2(ex)},${r2(ey)}`;
  }
  const last = p[p.length - 1];
  return `${d} L${r2(last[0])},${r2(last[1])}`;
}

/** Open arrowhead at the end of a ground-space segment. */
export function ArrowHead({
  from,
  to,
  size = 11,
  className,
  style,
}: {
  from: V3;
  to: V3;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const [ax, ay] = pt(...from);
  const [bx, by] = pt(...to);
  const angle = Math.atan2(by - ay, bx - ax);
  const wing = (offset: number): Pt => [
    bx - size * Math.cos(angle + offset),
    by - size * Math.sin(angle + offset),
  ];
  const [l, r] = [wing(0.62), wing(-0.62)];
  return (
    <path
      className={className}
      style={style}
      d={`M${r2(l[0])},${r2(l[1])} L${r2(bx)},${r2(by)} L${r2(r[0])},${r2(r[1])}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Screen-space offset for a move of (dx, dy, dz) in ground space. */
export const delta = (dx: number, dy: number, dz = 0) => {
  const [x, y] = pt(dx, dy, dz);
  return { x: r2(x), y: r2(y) };
};
