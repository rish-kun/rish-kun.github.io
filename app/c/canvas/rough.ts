// Tiny hand-drawn-line helpers: seeded, so server and client render the same paths.

function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);

/** A rounded rectangle drawn twice, slightly off each time. */
export function roughRect(w: number, h: number, seed: number, r = 12): string {
  const rand = rng(seed);
  const j = (s = 2.4) => (rand() - 0.5) * s;
  let d = "";
  for (let pass = 0; pass < 2; pass++) {
    d +=
      `M${f(r + j())} ${f(j())} L${f(w - r + j())} ${f(j())} Q${f(w + j())} ${f(j())} ${f(w + j())} ${f(r + j())} ` +
      `L${f(w + j())} ${f(h - r + j())} Q${f(w + j())} ${f(h + j())} ${f(w - r + j())} ${f(h + j())} ` +
      `L${f(r + j())} ${f(h + j())} Q${f(j())} ${f(h + j())} ${f(j())} ${f(h - r + j())} ` +
      `L${f(j())} ${f(r + j())} Q${f(j())} ${f(j())} ${f(r + j(4))} ${f(j())} `;
  }
  return d;
}

/** A slightly bowed arrow with an open head. */
export function roughArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bend = 0,
  seed = 1,
): { d: string; mid: [number, number] } {
  const rand = rng(seed);
  const j = () => (rand() - 0.5) * 3;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = (x1 + x2) / 2 + nx * bend + j();
  const cy = (y1 + y2) / 2 + ny * bend + j();
  // tangent at the end of a quadratic = end - control
  const tx = x2 - cx;
  const ty = y2 - cy;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl;
  const uy = ty / tl;
  const head = 13;
  const a = 0.45;
  const hx1 = x2 - head * (ux * Math.cos(a) - uy * Math.sin(a));
  const hy1 = y2 - head * (uy * Math.cos(a) + ux * Math.sin(a));
  const hx2 = x2 - head * (ux * Math.cos(-a) - uy * Math.sin(-a));
  const hy2 = y2 - head * (uy * Math.cos(-a) + ux * Math.sin(-a));
  const d =
    `M${f(x1 + j())} ${f(y1 + j())} Q${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)} ` +
    `M${f(hx1)} ${f(hy1)} L${f(x2)} ${f(y2)} L${f(hx2)} ${f(hy2)}`;
  return { d, mid: [(x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4] };
}
