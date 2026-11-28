// Tiny pixel-art toolkit. Everything in the world is drawn with these.

export type Ctx = CanvasRenderingContext2D;
export type Cv = HTMLCanvasElement;
export type RGB = [number, number, number];

export function mk(w: number, h: number): [Cv, Ctx] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const x = c.getContext("2d")!;
  x.imageSmoothingEnabled = false;
  return [c, x];
}

// 4x4 ordered-dither matrix, values 0..15
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) => BAYER[((y & 3) << 2) | (x & 3)];

export function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export function mix(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
export const css = (c: RGB, a = 1) =>
  `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export function mixHex(a: string, b: string, t: number): string {
  return css(mix(hex(a), hex(b), t));
}

/** Deterministic 0..1 hash. */
export function rnd(n: number): number {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function rng(seed: number) {
  let s = seed | 0;
  const f = () => rnd((s = (s + 0x9e3779b9) | 0));
  return Object.assign(f, {
    int: (a: number, b: number) => a + Math.floor(f() * (b - a + 1)),
    pick: <T,>(arr: T[]): T => arr[Math.floor(f() * arr.length)],
    chance: (p: number) => f() < p,
  });
}

export function R(c: Ctx, x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Ordered-dither `col` over a rect; t = coverage 0..1. */
export function dith(c: Ctx, x: number, y: number, w: number, h: number, col: string, t: number) {
  if (t <= 0) return;
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  c.fillStyle = col;
  if (t >= 1) {
    c.fillRect(x, y, w, h);
    return;
  }
  const th = t * 16;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < th) c.fillRect(x + i, y + j, 1, 1);
}

/** Vertical dithered fade of one colour: coverage goes t0 (top) → t1 (bottom). */
export function fadeV(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  t0: number,
  t1: number,
) {
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  c.fillStyle = col;
  for (let j = 0; j < h; j++) {
    const th = lerp(t0, t1, h <= 1 ? 0 : j / (h - 1)) * 16;
    if (th <= 0) continue;
    for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < th) c.fillRect(x + i, y + j, 1, 1);
  }
}
export function fadeH(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  t0: number,
  t1: number,
) {
  x = Math.round(x);
  y = Math.round(y);
  w = Math.round(w);
  h = Math.round(h);
  c.fillStyle = col;
  for (let i = 0; i < w; i++) {
    const th = lerp(t0, t1, w <= 1 ? 0 : i / (w - 1)) * 16;
    if (th <= 0) continue;
    for (let j = 0; j < h; j++) if (bayer(x + i, y + j) < th) c.fillRect(x + i, y + j, 1, 1);
  }
}

/** Banded vertical gradient with dithered band edges (opaque). */
export function bands(c: Ctx, x: number, y: number, w: number, h: number, cols: string[]) {
  const n = cols.length - 1;
  R(c, x, y, w, h, cols[0]);
  for (let k = 0; k < n; k++) {
    const y0 = y + (h * k) / n;
    const hh = h / n;
    fadeV(c, x, y0, w, Math.ceil(hh), cols[k + 1], 0, 1);
    if (k < n - 1) R(c, x, y0 + hh, w, h - (y0 + hh - y), cols[k + 1]);
  }
}

export function line(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string, wd = 1) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  c.fillStyle = col;
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (let n = 0; n < 4000; n++) {
    c.fillRect(x0, y0, wd, wd);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
}

/** A hanging wire between two points with sag. */
export function wire(c: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, col: string) {
  c.fillStyle = col;
  const n = Math.abs(x1 - x0);
  const s = x1 > x0 ? 1 : -1;
  for (let i = 0; i <= n; i++) {
    const t = n === 0 ? 0 : i / n;
    const y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag;
    c.fillRect(x0 + i * s, Math.round(y), 1, 1);
  }
}
export function wireY(x0: number, y0: number, x1: number, y1: number, sag: number, x: number) {
  const t = (x - x0) / (x1 - x0);
  return lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag;
}

export function disc(c: Ctx, cx: number, cy: number, r: number, col: string) {
  c.fillStyle = col;
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r - y * y) + 0.35);
    c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}
export function ellipse(c: Ctx, cx: number, cy: number, rx: number, ry: number, col: string) {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) {
    const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))) + 0.35);
    c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}

/** Additive soft light, quantised and dithered so it stays pixel-art. */
export function glowSprite(r: number, col: string, strength = 0.55, squash = 1): Cv {
  const w = r * 2 + 1;
  const h = Math.round(r * squash) * 2 + 1;
  const [cv, c] = mk(w, h);
  const img = c.createImageData(w, h);
  const [R_, G_, B_] = hex(col);
  const levels = 6;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = (x - r) / r;
      const dy = (y - (h - 1) / 2) / (r * squash);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d >= 1) continue;
      const a = Math.pow(1 - d, 1.8) * levels;
      let q = Math.floor(a);
      if (a - q > (bayer(x, y) + 0.5) / 16) q++;
      const i = (y * w + x) * 4;
      img.data[i] = R_;
      img.data[i + 1] = G_;
      img.data[i + 2] = B_;
      img.data[i + 3] = Math.min(255, (q / levels) * strength * 255);
    }
  c.putImageData(img, 0, 0);
  return cv;
}

/** Downward light cone (street lamp), dithered. */
export function coneSprite(topW: number, botW: number, h: number, col: string, strength = 0.3): Cv {
  const [cv, c] = mk(botW, h);
  const img = c.createImageData(botW, h);
  const [R_, G_, B_] = hex(col);
  for (let y = 0; y < h; y++) {
    const hw = lerp(topW, botW, y / h) / 2;
    for (let x = 0; x < botW; x++) {
      const dx = Math.abs(x - botW / 2) / hw;
      if (dx >= 1) continue;
      const a = (1 - dx * dx) * (1 - (y / h) * 0.55) * 4;
      let q = Math.floor(a);
      if (a - q > (bayer(x, y) + 0.5) / 16) q++;
      const i = (y * botW + x) * 4;
      img.data[i] = R_;
      img.data[i + 1] = G_;
      img.data[i + 2] = B_;
      img.data[i + 3] = (q / 4) * strength * 255;
    }
  }
  c.putImageData(img, 0, 0);
  return cv;
}

// ---------- 3x5 pixel font -------------------------------------------------
const F: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110",
  E: "111100110100111", F: "111100110100100", G: "011100101101011", H: "101101111101101",
  I: "111010010010111", J: "001001001101010", K: "101101110101101", L: "100100100100111",
  M: "101111111101101", N: "110101101101101", O: "111101101101111", P: "110101110100100",
  Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101",
  Y: "101101010010010", Z: "111001010100111",
  "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110",
  "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010",
  "8": "111101111101111", "9": "111101111001110",
  ".": "000000000000010", "-": "000000111000000", "+": "000010111010000", "'": "010010000000000",
  ":": "000010000010000", "/": "001001010100100", "!": "010010010000010", ">": "100010001010100",
  "<": "001010100010001", "=": "000111000111000", "%": "101001010100101", "*": "000101010101000",
};
export function textW(s: string) {
  return s.length * 4 - 1;
}
export function text(c: Ctx, s: string, x: number, y: number, col: string) {
  c.fillStyle = col;
  x = Math.round(x);
  y = Math.round(y);
  for (const ch of s.toUpperCase()) {
    const g = F[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(x + (i % 3), y + ((i / 3) | 0), 1, 1);
    x += 4;
  }
}
export function textC(c: Ctx, s: string, cx: number, y: number, col: string) {
  text(c, s, Math.round(cx - textW(s) / 2), y, col);
}

/** Crisp bitmap text from a real font (used for kana/kanji signs). */
let FONT = "monospace";
export function setSignFont(f: string) {
  FONT = f;
}
export function glyphs(s: string, col: string, size = 16, vertical = false): Cv {
  const n = [...s].length;
  const [cv, c] = mk(vertical ? size : size * n, vertical ? size * n : size);
  c.font = `${size}px ${FONT}`;
  c.textBaseline = "top";
  c.fillStyle = "#fff";
  [...s].forEach((ch, i) => {
    const w = c.measureText(ch).width;
    const ox = Math.round((size - Math.min(size, w)) / 2);
    if (vertical) c.fillText(ch, ox, i * size, size);
    else c.fillText(ch, i * size + ox, 0, size);
  });
  const img = c.getImageData(0, 0, cv.width, cv.height);
  const [r, g, b] = hex(col);
  for (let i = 0; i < img.data.length; i += 4) {
    const on = img.data[i + 3] > 110;
    img.data[i] = r;
    img.data[i + 1] = g;
    img.data[i + 2] = b;
    img.data[i + 3] = on ? 255 : 0;
  }
  c.putImageData(img, 0, 0);
  return cv;
}

/** Flat-colour silhouette of a sprite (for reflections, shadows, foregrounds). */
export function tintCopy(src: Cv, col: string, alpha = 1): Cv {
  const [cv, c] = mk(src.width, src.height);
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = alpha;
  c.fillStyle = col;
  c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
