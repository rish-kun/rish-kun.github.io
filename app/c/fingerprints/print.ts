import type { Series } from "@/lib/timeline";

/**
 * A "print" is a set of nested ridges, like a fingerprint or a tree's rings.
 * Reading outward from the core is reading forward in time:
 *   - every month with commits adds a band of ridges (more commits, more and heavier ridges)
 *   - every quiet month adds one dotted hairline (long silences are capped at five)
 *   - the busiest month is printed in the second ink
 * The overall shape (lean, lobes, where ridges break) is seeded by the project's name,
 * so the same history always makes the same print.
 */

export type Ring = {
  R: number; // 0..1, normalised radius
  mi: number; // index into series
  quiet: boolean;
  w: number; // stroke width as a fraction of ring spacing
  peak: boolean;
  breaks: [number, number][];
  phase: number;
};

export type Print = {
  rings: Ring[];
  series: Series;
  harm: { a: number; p: number; h: number }[];
  gMax: number;
  drift: [number, number];
  unit: number;
  peakIndex: number;
  swap: boolean; // one month is most of the print: let the main ink carry it
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAX_RIDGES = 62;
const MIN_RIDGES = 20;
const QUIET_CAP = 5;

export function buildPrint(series: Series, seed: string): Print {
  const rnd = mulberry32(hash(seed));
  const maxC = Math.max(1, ...series.map((m) => m.commits));
  const peakIndex = series.findIndex((m) => m.commits === maxC);

  const raw = series.map((m) => (m.commits > 0 ? Math.sqrt(m.commits) * 1.5 : 0));
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  const scale = sum > MAX_RIDGES ? MAX_RIDGES / sum : sum < MIN_RIDGES ? MIN_RIDGES / sum : 1;

  // shape: a few low harmonics, seeded
  const harm = [
    { h: 2, a: 0.05 + rnd() * 0.09, p: rnd() * Math.PI * 2 },
    { h: 3, a: rnd() * 0.055, p: rnd() * Math.PI * 2 },
    { h: 4, a: rnd() * 0.03, p: rnd() * Math.PI * 2 },
    { h: 5, a: rnd() * 0.02, p: rnd() * Math.PI * 2 },
  ];
  let gMax = 0;
  for (let i = 0; i < 360; i++) gMax = Math.max(gMax, shape(harm, (i / 360) * Math.PI * 2));
  const driftAngle = rnd() * Math.PI * 2;
  const driftMag = 0.06 + rnd() * 0.16;
  const drift: [number, number] = [Math.cos(driftAngle) * driftMag, Math.sin(driftAngle) * driftMag];

  const rings: Ring[] = [];
  let pos = 2.4; // core, in ridge units
  let quietRun = 0;
  let phase = rnd() * 10;
  series.forEach((m, mi) => {
    if (m.commits === 0) {
      quietRun++;
      if (quietRun <= QUIET_CAP) {
        pos += 0.85;
        rings.push({ R: pos, mi, quiet: true, w: 0, peak: false, breaks: [], phase });
      }
      return;
    }
    if (quietRun > 0) pos += 0.5;
    quietRun = 0;
    const n = Math.max(1, Math.round(raw[mi] * scale));
    const intensity = Math.sqrt(m.commits / maxC);
    pos += 0.35; // a breath between months
    for (let k = 0; k < n; k++) {
      pos += 1;
      phase += 0.11 + rnd() * 0.08;
      const breaks: [number, number][] = [];
      const nb = rnd() < 0.55 ? 1 : rnd() < 0.5 ? 2 : 0;
      for (let b = 0; b < nb; b++) {
        const a0 = rnd() * Math.PI * 2;
        breaks.push([a0, a0 + 0.04 + rnd() * 0.1]);
      }
      rings.push({
        R: pos,
        mi,
        quiet: false,
        w: 0.26 + 0.4 * intensity + (rnd() - 0.5) * 0.08,
        peak: mi === peakIndex,
        breaks,
        phase,
      });
    }
  });
  const outer = pos + 0.8;
  rings.forEach((r) => (r.R /= outer));
  const ridges = rings.filter((r) => !r.quiet);
  const swap = ridges.filter((r) => r.peak).length > ridges.length * 0.5;
  return { rings, series, harm, gMax, drift, unit: 1 / outer, peakIndex, swap };
}

function shape(harm: Print["harm"], th: number): number {
  let g = 1;
  for (const { h, a, p } of harm) g += a * Math.cos(h * th + p);
  return g;
}

function wobble(th: number, phase: number): number {
  return (
    Math.sin(3 * th + phase) * 0.5 + Math.sin(5 * th - phase * 1.3) * 0.3 + Math.sin(8 * th + phase * 0.7) * 0.2
  );
}

export type DrawOpts = {
  ink: string;
  key: string; // second ink, for the busiest month
  progress?: number; // 0..1, how much of the history is drawn
  highlight?: number | null; // series index to pull forward
  breathe?: number; // radians, animates the ridges gently
};

const RMAX = 0.455; // of canvas size

export function drawPrint(ctx: CanvasRenderingContext2D, size: number, p: Print, o: DrawOpts) {
  ctx.clearRect(0, 0, size, size);
  const progress = o.progress ?? 1;
  const shown = progress * p.rings.length;
  const spacing = p.unit * RMAX * size;
  const breathe = o.breathe ?? 0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // core
  ctx.fillStyle = o.ink;
  const c0 = centre(p, 0, size);
  ctx.beginPath();
  ctx.arc(c0[0], c0[1], Math.max(1.2, spacing * 0.55), 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < p.rings.length && i < shown; i++) {
    const ring = p.rings[i];
    const partial = Math.min(1, shown - i);
    const [cx, cy] = centre(p, ring.R, size);
    const rad = ring.R * RMAX * size;
    const dim = o.highlight != null && o.highlight !== ring.mi;
    ctx.globalAlpha = dim ? 0.22 : 1;

    if (ring.quiet) {
      ctx.strokeStyle = o.ink;
      ctx.globalAlpha *= 0.55;
      ctx.lineWidth = Math.max(0.6, spacing * 0.12);
      ctx.setLineDash([0.1, Math.max(3, spacing * 0.9)]);
      trace(ctx, p, ring, cx, cy, rad, size, 0, Math.PI * 2 * partial, breathe);
      ctx.setLineDash([]);
      continue;
    }

    ctx.strokeStyle = ring.peak !== p.swap ? o.key : o.ink;
    ctx.lineWidth = Math.max(0.7, spacing * ring.w);
    // split the loop at its breaks
    const start = ring.phase % (Math.PI * 2);
    const cuts = ring.breaks
      .map(([a, b]) => [norm(a - start), norm(a - start) + (b - a)] as [number, number])
      .sort((x, y) => x[0] - y[0]);
    let from = 0;
    const end = Math.PI * 2 * partial;
    for (const [a, b] of cuts) {
      if (a > from && from < end) trace(ctx, p, ring, cx, cy, rad, size, start + from, start + Math.min(a, end), breathe);
      from = Math.max(from, b);
    }
    if (from < end) trace(ctx, p, ring, cx, cy, rad, size, start + from, start + end, breathe);
  }
  ctx.globalAlpha = 1;
}

function norm(a: number) {
  const t = Math.PI * 2;
  return ((a % t) + t) % t;
}

function centre(p: Print, R: number, size: number): [number, number] {
  const k = (1 - R) * RMAX * size;
  return [size / 2 + p.drift[0] * k, size / 2 + p.drift[1] * k];
}

function trace(
  ctx: CanvasRenderingContext2D,
  p: Print,
  ring: Ring,
  cx: number,
  cy: number,
  rad: number,
  size: number,
  a0: number,
  a1: number,
  breathe: number,
) {
  const steps = Math.max(8, Math.ceil(((a1 - a0) / (Math.PI * 2)) * (90 + ring.R * 260)));
  const amp = p.unit * RMAX * size * 0.3 * (0.4 + ring.R);
  ctx.beginPath();
  for (let s = 0; s <= steps; s++) {
    const th = a0 + ((a1 - a0) * s) / steps;
    const r = (rad * shape(p.harm, th)) / p.gMax + wobble(th, ring.phase + breathe) * amp;
    const x = cx + Math.cos(th) * r;
    const y = cy + Math.sin(th) * r;
    if (s === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** Which month is under a point? Returns a series index, or null outside the print. */
export function monthAt(p: Print, size: number, x: number, y: number): number | null {
  let R = 0.5;
  for (let i = 0; i < 5; i++) {
    const [cx, cy] = centre(p, R, size);
    const dx = x - cx;
    const dy = y - cy;
    const th = Math.atan2(dy, dx);
    R = (Math.hypot(dx, dy) * p.gMax) / (RMAX * size * shape(p.harm, th));
  }
  if (R > 1.04) return null;
  let best: Ring | null = null;
  for (const ring of p.rings) {
    if (!best || Math.abs(ring.R - R) < Math.abs(best.R - R)) best = ring;
  }
  return best ? best.mi : null;
}
