/**
 * A tiny brush kit. Everything on the map is drawn from these: seeded wobble,
 * so the same stroke comes out the same on every load, at any zoom.
 */
export type P = [number, number];

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

/** Catmull-Rom through the points, as cubic Béziers. */
export function smooth(pts: P[], closed = false, tension = 0.5): string {
  const n = pts.length;
  if (n < 2) return "";
  const at = (i: number): P => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const t = tension / 3;
    d += `C${f(p1[0] + (p2[0] - p0[0]) * t)} ${f(p1[1] + (p2[1] - p0[1]) * t)} ${f(p2[0] - (p3[0] - p1[0]) * t)} ${f(
      p2[1] - (p3[1] - p1[1]) * t,
    )} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}

/** Subdivide a polyline and push the points around: a hand that can't draw straight. */
export function shake(pts: P[], seed: number, amp = 2, step = 60, closed = false): P[] {
  const r = rng(seed);
  const out: P[] = [];
  const n = pts.length;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      out.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 2 * amp, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 2 * amp]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

/** A loose closed wash through the given outline. */
export function wash(pts: P[], seed: number, amp = 6, step = 90): string {
  return smooth(shake(pts, seed, amp, step, true), true);
}

/** An organic blob. */
export function blob(cx: number, cy: number, rx: number, ry: number, seed: number, n = 11, irr = 0.16): string {
  const r = rng(seed);
  const pts: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.3;
    const m = 1 + (r() - 0.5) * 2 * irr;
    pts.push([cx + Math.cos(a) * rx * m, cy + Math.sin(a) * ry * m]);
  }
  return smooth(pts, true);
}

/** One pen line: a slight bow, a slight overshoot at both ends. */
export function line(a: P, b: P, seed: number, amp = 1.6, over = 3): string {
  const r = rng(seed);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const o1 = over * r();
  const o2 = over * r();
  const s: P = [a[0] - ux * o1, a[1] - uy * o1];
  const e: P = [b[0] + ux * o2, b[1] + uy * o2];
  const k = Math.max(2, Math.round(len / 70));
  const pts: P[] = [s];
  for (let i = 1; i < k; i++) {
    const t = i / k;
    pts.push([s[0] + (e[0] - s[0]) * t - uy * (r() - 0.5) * 2 * amp, s[1] + (e[1] - s[1]) * t + ux * (r() - 0.5) * 2 * amp]);
  }
  pts.push(e);
  return smooth(pts);
}

/** A sketched polygon: every edge its own pen stroke, corners never quite meeting. */
export function sketch(pts: P[], seed: number, closed = true, amp = 1.6, over = 4): string {
  let d = "";
  const n = pts.length;
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) d += line(pts[i], pts[(i + 1) % n], seed * 31 + i * 7 + 1, amp, over);
  return d;
}

export function rect(x: number, y: number, w: number, h: number): P[] {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
}

/** Hatching inside a box: a few quick parallel strokes. */
export function hatch(x: number, y: number, w: number, h: number, seed: number, gap = 9, slant = 0.6): string {
  const r = rng(seed);
  let d = "";
  for (let i = -h * slant; i < w; i += gap * (0.7 + r() * 0.6)) {
    const x1 = Math.max(x, x + i);
    const y1 = y + (x1 - (x + i)) / slant;
    const x2 = Math.min(x + w, x + i + h * slant);
    const y2 = y + (x2 - (x + i)) / slant;
    if (x2 > x1) d += `M${f(x1)} ${f(y1 + r() * 2)}L${f(x2)} ${f(y2 - r() * 2)}`;
  }
  return d;
}

/** A wavy horizontal stroke: water, sand ripples, roof tiles. */
export function wave(x: number, y: number, w: number, seed: number, amp = 3, wl = 26): string {
  const r = rng(seed);
  const pts: P[] = [];
  const k = Math.max(2, Math.round(w / wl));
  for (let i = 0; i <= k; i++) pts.push([x + (w * i) / k, y + (i % 2 ? -amp : amp) * (0.5 + r())]);
  return smooth(pts);
}
