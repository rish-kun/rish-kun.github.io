import type { Rect } from "@/lib/plan";

/** Screen = world * k + (x, y). */
export type Cam = { x: number; y: number; k: number };
export type Pad = { t: number; r: number; b: number; l: number };

export const K_MIN = 0.1;
export const K_MAX = 3;

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function fit(rect: Rect, vw: number, vh: number, pad: Pad, kMax = K_MAX): Cam {
  const w = Math.max(40, vw - pad.l - pad.r);
  const h = Math.max(40, vh - pad.t - pad.b);
  const k = clamp(Math.min(w / rect.w, h / rect.h), K_MIN, kMax);
  return {
    k,
    x: pad.l + (w - rect.w * k) / 2 - rect.x * k,
    y: pad.t + (h - rect.h * k) / 2 - rect.y * k,
  };
}

/**
 * Smooth and efficient zooming and panning (van Wijk & Nuij, 2003): the path a
 * camera takes when it zooms out just enough to keep both views in sight.
 * Views are [centreX, centreY, visibleWorldWidth].
 */
type View = [number, number, number];
const RHO = 1.36;

export function zoomPath(p0: View, p1: View) {
  const [ux0, uy0, w0] = p0;
  const [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0;
  const dy = uy1 - uy0;
  const d2 = dx * dx + dy * dy;
  const r2 = RHO * RHO;
  let S: number;
  let at: (t: number) => View;
  if (d2 < 1e-6) {
    S = Math.log(w1 / w0) / RHO;
    at = (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(RHO * t * S)];
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / RHO;
    at = (t) => {
      const s = t * S;
      const c0 = Math.cosh(r0);
      const u = (w0 / (r2 * d1)) * (c0 * Math.tanh(RHO * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(RHO * s + r0)];
    };
  }
  return { at, S: Math.abs(S) };
}

export const toView = (c: Cam, vw: number, vh: number): View => [
  (vw / 2 - c.x) / c.k,
  (vh / 2 - c.y) / c.k,
  vw / c.k,
];
export const fromView = (v: View, vw: number, vh: number): Cam => {
  const k = vw / v[2];
  return { k, x: vw / 2 - v[0] * k, y: vh / 2 - v[1] * k };
};

/** easeInOutCubic for flights, easeOutQuint for short nudges. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 5);

/** Keep the drawing in view: the view centre must stay over the sheet. */
export function bound(c: Cam, vw: number, vh: number, sheet: Rect): Cam {
  const cx = (vw / 2 - c.x) / c.k;
  const cy = (vh / 2 - c.y) / c.k;
  const fx = clamp(cx, sheet.x, sheet.x + sheet.w);
  const fy = clamp(cy, sheet.y, sheet.y + sheet.h);
  return { k: c.k, x: vw / 2 - fx * c.k, y: vh / 2 - fy * c.k };
}
