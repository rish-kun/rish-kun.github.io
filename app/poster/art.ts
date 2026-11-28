// Procedural print art: halftone screens, ukiyo-e wave linework, block-print motifs, transit geometry.
// Everything returns SVG path data so it stays sharp at any zoom.

export const f = (n: number) => +n.toFixed(1);

export function rng(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type DotPart = { d: string; sw: number };

/**
 * A real halftone screen: dots on a rotated grid, sized by tone(x, y) in 0..1.
 * Dots are zero-length round-capped strokes, bucketed by size, so thousands of dots cost a few paths.
 */
export function halftone(o: {
  w: number;
  h: number;
  pitch: number;
  angle?: number;
  levels?: number;
  tone: (x: number, y: number) => number;
}): DotPart[] {
  const { w, h, pitch } = o;
  const a = ((o.angle ?? 45) * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const L = o.levels ?? 7;
  const out: string[] = Array.from({ length: L }, () => "");
  const n = Math.ceil(Math.hypot(w, h) / 2 / pitch);
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = w / 2 + (i * c - j * s) * pitch;
      const y = h / 2 + (i * s + j * c) * pitch;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const t = o.tone(x, y);
      if (t <= 0.03) continue;
      const q = Math.min(L - 1, Math.floor(Math.sqrt(Math.min(1, t)) * L));
      out[q] += `M${f(x)} ${f(y)}h.01`;
    }
  }
  return out.map((d, q) => ({ d, sw: (pitch * 1.3 * (q + 1)) / L })).filter((p) => p.d);
}

export type Pt = [number, number];

/**
 * Trochoid wave: broad troughs, sharp crests, and a curl when b > a.
 * `lean` pushes each crest forward like a breaking wave.
 */
export function trochoid(x0: number, y0: number, x1: number, a: number, b: number, lean = 0, phase = 0): Pt[] {
  const pts: Pt[] = [];
  const end = (x1 - x0) / a;
  const step = Math.PI / 16;
  for (let t = 0; t <= end + step; t += step) {
    const tt = t + phase;
    const crest = (Math.cos(tt) + 1) / 2;
    pts.push([x0 + a * t - b * Math.sin(tt) + lean * b * crest * crest, y0 - b * Math.cos(tt)]);
  }
  return pts;
}

/** Ukiyo-e wave edge: a slow rise, a crest that hooks forward, a steep fall. Returns path data. */
export function curl(x0: number, y0: number, x1: number, w: number, h: number): string {
  let d = `M${f(x0)} ${f(y0)}`;
  for (let x = x0; x < x1; x += w) {
    const X = (k: number) => f(x + k * w);
    const Y = (k: number) => f(y0 - k * h);
    d +=
      `C${X(0.35)} ${Y(0)} ${X(0.6)} ${Y(0.3)} ${X(0.7)} ${Y(1)}` +
      `C${X(0.8)} ${Y(1.05)} ${X(0.94)} ${Y(0.86)} ${X(0.905)} ${Y(0.6)}` +
      `C${X(0.875)} ${Y(0.76)} ${X(0.8)} ${Y(0.8)} ${X(0.775)} ${Y(0.58)}` +
      `C${X(0.75)} ${Y(0.26)} ${X(0.88)} ${Y(0)} ${X(1)} ${Y(0)}`;
  }
  return d;
}
/** Close a curl edge into a filled band. */
export const curlBand = (x0: number, y0: number, x1: number, w: number, h: number, floor: number) => {
  const n = Math.ceil((x1 - x0) / w);
  return `${curl(x0, y0, x1, w, h)}L${f(x0 + n * w)} ${floor}L${f(x0)} ${floor}Z`;
};

export const line = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${f(p[0])} ${f(p[1])}`).join("");

/** Close a wave edge down to a floor, for a filled band. */
export const band = (pts: Pt[], floor: number) =>
  `${line(pts)}L${f(pts[pts.length - 1][0])} ${floor}L${f(pts[0][0])} ${floor}Z`;

/** A flower block: n petals around the origin. */
export function flower(r: number, n: number, fat = 0.42): string {
  let d = "";
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    const l = a - fat;
    const rr = a + fat;
    d += `M0 0Q${f(Math.cos(l) * r * 0.75)} ${f(Math.sin(l) * r * 0.75)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}Q${f(
      Math.cos(rr) * r * 0.75,
    )} ${f(Math.sin(rr) * r * 0.75)} 0 0Z`;
  }
  return d;
}

/** A buti: the small sprig stamped across Sanganeri block prints. Drawn around the origin, about 60 tall. */
export const BUTI =
  "M0 30C-2 16 2 6 0 -6M0 12C-10 10 -16 2 -17 -6C-8 -6 -2 2 0 12ZM0 4C10 2 16 -6 17 -14C8 -14 2 -6 0 4Z" +
  "M0 -8C-9 -12 -12 -22 -8 -30C-2 -26 0 -18 0 -8ZM0 -8C9 -12 12 -22 8 -30C2 -26 0 -18 0 -8ZM0 -12C-4 -20 -3 -30 0 -36C3 -30 4 -20 0 -12Z";

/** A paisley (kairi), about 70 tall, around the origin. */
export const PAISLEY =
  "M-4 34C-26 30 -34 6 -22 -12C-12 -27 8 -34 22 -28C30 -24 30 -14 22 -12C14 -10 12 -18 16 -20C6 -22 -6 -16 -10 -4C-14 10 -2 22 12 18C22 15 26 4 20 -2C30 2 30 20 18 28C12 32 4 35 -4 34Z";

/** Multifoil arch (the cusped arches of Rajasthani jharokhas). Outline from bottom-left to bottom-right. */
export function arch(x: number, y: number, w: number, h: number, spring: number, cusps = 5): string {
  const pts: Pt[] = [];
  for (let i = 0; i <= cusps; i++) {
    const t = i / cusps;
    // quadratic bezier (0,spring) -> control (0, 0.12*spring) -> (w/2, 0): a pointed arch
    const u = 1 - t;
    pts.push([2 * u * t * 0 + t * t * (w / 2), u * u * spring + 2 * u * t * spring * 0.12]);
  }
  const all: Pt[] = [...pts, ...pts.slice(0, -1).reverse().map((p): Pt => [w - p[0], p[1]])];
  let d = `M${f(x)} ${f(y + h)}L${f(x + all[0][0])} ${f(y + all[0][1])}`;
  for (let i = 1; i < all.length; i++) {
    const r = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]) * 0.56;
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(x + all[i][0])} ${f(y + all[i][1])}`;
  }
  return `${d}L${f(x + w)} ${f(y + h)}`;
}

/** Crenellated wall top (kangura), left to right. */
export function kangura(x: number, y: number, w: number, tooth: number, h: number): string {
  const n = Math.round(w / tooth);
  const tw = w / n;
  let d = `M${f(x)} ${f(y)}`;
  for (let i = 0; i < n; i++) {
    const x0 = x + i * tw;
    d += `L${f(x0 + tw * 0.15)} ${f(y)}L${f(x0 + tw * 0.15)} ${f(y - h * 0.55)}Q${f(x0 + tw * 0.5)} ${f(y - h * 1.5)} ${f(
      x0 + tw * 0.85,
    )} ${f(y - h * 0.55)}L${f(x0 + tw * 0.85)} ${f(y)}`;
  }
  return `${d}L${f(x + w)} ${f(y)}`;
}

/** Transit-map route: straight runs joined by round corners. */
export function route(pts: Pt[], r = 34): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py);
    const l2 = Math.hypot(nx - x, ny - y);
    const k = Math.min(r, l1 / 2, l2 / 2);
    d += `L${f(x - ((x - px) / l1) * k)} ${f(y - ((y - py) / l1) * k)}Q${x} ${y} ${f(x + ((nx - x) / l2) * k)} ${f(
      y + ((ny - y) / l2) * k,
    )}`;
  }
  const last = pts[pts.length - 1];
  return `${d}L${last[0]} ${last[1]}`;
}

/** Row of dots along a rectangle edge: the perforation of a ticket or stamp. */
export function perforation(w: number, h: number, pitch = 22): string {
  let d = "";
  const nx = Math.round(w / pitch);
  const ny = Math.round(h / pitch);
  for (let i = 0; i <= nx; i++) d += `M${f((i * w) / nx)} 0h.01M${f((i * w) / nx)} ${h}h.01`;
  for (let j = 1; j < ny; j++) d += `M0 ${f((j * h) / ny)}h.01M${w} ${f((j * h) / ny)}h.01`;
  return d;
}

/** Scatter a stamped motif on a jittered grid, the way a hand block never lands twice in the same place. */
export function stampGrid(
  x: number,
  y: number,
  w: number,
  h: number,
  pitch: number,
  seed: number,
  skip?: (x: number, y: number) => boolean,
): { x: number; y: number; r: number }[] {
  const rnd = rng(seed);
  const out: { x: number; y: number; r: number }[] = [];
  const rows = Math.floor(h / (pitch * 0.86));
  const cols = Math.floor(w / pitch);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const px = x + (i + 0.5 + (j % 2 ? 0.5 : 0)) * pitch + (rnd() - 0.5) * 5;
      const py = y + (j + 0.5) * pitch * 0.86 + (rnd() - 0.5) * 5;
      const r = (rnd() - 0.5) * 7;
      if (px > x + w - pitch * 0.3) continue;
      if (skip?.(px, py)) continue;
      out.push({ x: f(px), y: f(py), r: f(r) });
    }
  }
  return out;
}
