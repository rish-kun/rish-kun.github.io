// BITS Pilani in the sun, then the Thar at golden hour.
import {
  Ctx, Cv, mk, R, dith, fadeV, fadeH, line, wire, wireY, disc, ellipse, text, textC, textW, rng, rnd,
} from "./gfx";
import type { Built, Piece } from "./types";
import { RAJ, DESERT_X } from "./types";

export const D = {
  ink: "#2a1d3a", sh: "#6a4a7e", sh2: "#8a5f86",
  s1: "#fbe6c2", s2: "#f0c998", s3: "#dba06c", s4: "#b8744a", s5: "#8a4f3a",
  w1: "#fff6e4", w2: "#f2e2c8", w3: "#d6bfa6",
  terra: "#c8553d", terra2: "#9c3a30",
  g1: "#a8d060", g2: "#79b048", g3: "#4f8a3e", g4: "#2f6238", g5: "#1f4a34",
  teal: "#2a9a94", teal2: "#1a6a70", gold: "#f7a81e", gold2: "#ffd24a",
  pink: "#e8457e", blue: "#3a6fd0", sky: "#8fc8ec",
  sand1: "#f8dca0", sand2: "#eec07a", sand3: "#d89c58", sand4: "#b8733f", sand5: "#8f5236",
  trunk: "#6a4436", trunk2: "#4a2e2c",
};

function text2(c: Ctx, s: string, x: number, y: number, col: string, k = 2) {
  const [t, tc] = mk(textW(s), 5);
  text(tc, s, 0, 0, col);
  c.drawImage(t, 0, 0, t.width, 5, Math.round(x), Math.round(y), t.width * k, 5 * k);
}

/** Round, layered canopy tree. */
export function tree(w: number, h: number, seed: number, pal = [D.g5, D.g4, D.g3, D.g2, D.g1]): Cv {
  const [cv, c] = mk(w, h);
  const r = rng(seed);
  const tw = Math.max(3, Math.round(w / 9));
  const cx = Math.round(w / 2);
  const crownH = Math.round(h * 0.62);
  // trunk
  R(c, cx - tw / 2, crownH - 6, tw, h - crownH + 6, D.trunk);
  R(c, cx - tw / 2, crownH - 6, 1, h - crownH + 6, "#8a5c44");
  R(c, cx + tw / 2 - 1, crownH - 6, 1, h - crownH + 6, D.trunk2);
  line(c, cx, crownH + 2, cx - w / 5, crownH - 10, D.trunk, 2);
  line(c, cx, crownH + 6, cx + w / 5, crownH - 8, D.trunk, 2);
  // blobs from dark to light, light biased up-left
  const blobs: [number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    blobs.push([cx + Math.cos(a) * d * (w / 2 - 8), crownH / 2 + Math.sin(a) * d * (crownH / 2 - 8), r.int(6, 10)]);
  }
  for (const [x, y, rr] of blobs) disc(c, x, y + 2, rr, pal[0]);
  for (const [x, y, rr] of blobs) disc(c, x, y, rr - 1, pal[1]);
  for (const [x, y, rr] of blobs) disc(c, x - 1, y - 2, rr - 3, pal[2]);
  for (const [x, y, rr] of blobs) if (y < crownH * 0.6) disc(c, x - 2, y - 3, Math.max(1, rr - 6), pal[3]);
  for (let i = 0; i < w * 1.2; i++) {
    const x = r.int(4, w - 5), y = r.int(2, crownH - 2);
    const id = c.getImageData(x, y, 1, 1).data;
    if (id[3]) R(c, x, y, r.chance(0.4) ? 2 : 1, 1, y < crownH * 0.45 ? pal[4] : pal[0]);
  }
  return cv;
}

/** Khejri: the desert tree, thin and wind-shaped. */
function khejri(w: number, h: number, seed: number): Cv {
  const [cv, c] = mk(w, h);
  const r = rng(seed);
  const cx = Math.round(w * 0.45);
  line(c, cx, h, cx + 2, h * 0.5, D.trunk2, 3);
  line(c, cx + 2, h * 0.5, cx - w * 0.25, h * 0.25, D.trunk2, 2);
  line(c, cx + 2, h * 0.55, cx + w * 0.3, h * 0.28, D.trunk2, 2);
  line(c, cx + 1, h * 0.4, cx + 4, h * 0.14, D.trunk2, 1);
  for (let i = 0; i < 14; i++) {
    const x = r.int(6, w - 7), y = r.int(4, Math.round(h * 0.36));
    ellipse(c, x, y + 1, r.int(4, 8), 3, "#4a6a3a");
    ellipse(c, x, y, r.int(3, 7), 2, "#7a9a4a");
    R(c, x - 2, y - 2, 3, 1, "#a8c060");
  }
  return cv;
}

function bush(w: number, seed: number, flower?: string): Cv {
  const h = Math.round(w * 0.55);
  const [cv, c] = mk(w, h);
  const r = rng(seed);
  for (let i = 0; i < 7; i++) {
    const x = r.int(4, w - 5);
    disc(c, x, h - 3, r.int(3, 5), D.g4);
  }
  for (let i = 0; i < 7; i++) disc(c, r.int(4, w - 5), h - 5, r.int(2, 4), D.g3);
  for (let i = 0; i < 6; i++) R(c, r.int(3, w - 4), r.int(1, h - 5), 2, 1, D.g1);
  if (flower) for (let i = 0; i < 6; i++) R(c, r.int(2, w - 3), r.int(1, h - 3), 2, 2, flower);
  R(c, 0, h - 1, w, 1, D.g5);
  return cv;
}

function arch(c: Ctx, x: number, y: number, w: number, h: number, inner: string, deep: string) {
  const r = Math.floor(w / 2);
  disc(c, x + r, y + r, r, inner);
  R(c, x, y + r, w, h - r, inner);
  // depth on the left (light from upper-left casts shade inside the right jamb)
  fadeH(c, x, y, Math.ceil(w * 0.45), h, deep, 0.9, 0.1);
  R(c, x, y + h - 1, w, 1, deep);
}

function lampPost(h = 50): Cv {
  const [cv, c] = mk(11, h);
  R(c, 5, 8, 1, h - 8, "#3a3550");
  R(c, 4, h - 5, 3, 5, "#3a3550");
  R(c, 2, 2, 7, 6, "#fff6d0");
  R(c, 2, 2, 7, 1, "#3a3550");
  R(c, 1, 8, 9, 1, "#3a3550");
  R(c, 4, 0, 3, 2, "#3a3550");
  return cv;
}

export function peacock(frame: number): Cv {
  const [cv, c] = mk(34, 20);
  // train
  for (let i = 0; i < 20; i++) {
    R(c, i, 10 + Math.round(i * 0.08), 1, 4 - Math.round(i * 0.05), i % 4 < 2 ? "#1f8a6a" : "#2aa880");
  }
  for (const [x, y] of [[2, 11], [7, 12], [12, 11], [5, 9]]) {
    R(c, x, y, 2, 2, "#2a4ad0");
    R(c, x, y, 1, 1, "#f7c21e");
  }
  ellipse(c, 23, 11, 5, 3, "#1f5fd0");
  R(c, 26, 3, 2, 8, "#1f5fd0");
  R(c, 26, 2, 3, 3, "#2a78e8");
  R(c, 29, 3, 2, 1, "#f2e2c8");
  R(c, 27, 0, 1, 2, "#1f5fd0");
  R(c, 25, 0, 1, 1, "#2a78e8");
  R(c, 29, 0, 1, 1, "#2a78e8");
  R(c, 28, 3, 1, 1, "#ffffff");
  const l = frame ? 1 : -1;
  R(c, 22 + l, 14, 1, 6, "#8a6a5a");
  R(c, 25 - l, 14, 1, 6, "#8a6a5a");
  return cv;
}

export function camel(dark?: string): Cv {
  const [cv, c] = mk(30, 24);
  const b = dark ?? "#c88a52", s = dark ?? "#9a6238";
  ellipse(c, 13, 11, 8, 4, b);
  disc(c, 12, 6, 4, b);
  R(c, 20, 3, 3, 9, b);
  R(c, 21, 1, 6, 4, b);
  R(c, 26, 3, 2, 2, b);
  R(c, 21, 0, 1, 1, s);
  for (const x of [7, 10, 16, 19]) R(c, x, 13, 2, 11, x % 3 ? b : s);
  R(c, 4, 9, 1, 6, s);
  if (!dark) {
    R(c, 8, 5, 9, 4, "#c8323c");
    R(c, 8, 8, 9, 1, "#f7a81e");
    R(c, 10, 9, 1, 3, "#2a9a94");
    R(c, 14, 9, 1, 3, "#2a9a94");
  }
  return cv;
}

export function buildRaj(): Built & { far: Cv; mid: Cv; back: Cv } {
  const pieces: Piece[] = [];
  const out: Built = { pieces, lights: [], emitters: [], lamps: [], marks: {} };
  const L = (x: number, y: number, r: number, col: string, a = 1, flicker = 0, squash = 1, day = true) =>
    out.lights.push({ x, y, r, col, a, flicker, squash, day });
  const put = (x: number, cv: Cv, o: Partial<Piece> = {}) => pieces.push({ x, cv, ...o });

  // ---- arrivals: bus stand + auto ----------------------------------------
  {
    const X = 2004, w = 96, h = 78;
    const [cv, c] = mk(w, h);
    // small terminal wall with door
    R(c, 0, 10, 70, h - 10, D.w2);
    R(c, 0, 10, 70, 3, D.w1);
    R(c, 0, 8, 74, 3, D.terra);
    R(c, 0, 7, 74, 1, "#e8785a");
    fadeV(c, 0, 13, 70, 30, D.sh2, 0.25, 0);
    R(c, 30, 30, 24, h - 30, "#2a3a5a");
    R(c, 32, 32, 20, h - 32, "#8fc8ec");
    fadeV(c, 32, 32, 20, h - 32, "#e8f8ff", 0.6, 0);
    R(c, 41, 32, 2, h - 32, "#2a3a5a");
    R(c, 4, 16, 62, 11, D.blue);
    R(c, 4, 16, 62, 1, "#7fa8f0");
    text(c, "ARRIVALS", 8, 19, "#ffffff");
    text(c, "PILANI", 42, 19, D.gold2);
    R(c, 6, 34, 18, 12, D.gold);
    text(c, "TOKYO", 7, 36, D.ink);
    text(c, "<", 7, 41, D.ink);
    R(c, 10, 42, 9, 1, D.ink);
    // bench
    R(c, 6, h - 12, 20, 2, D.s5);
    R(c, 7, h - 10, 2, 10, D.trunk2);
    R(c, 23, h - 10, 2, 10, D.trunk2);
    R(c, 58, h - 14, 8, 14, D.teal); // bin
    R(c, 58, h - 14, 8, 2, D.teal2);
    put(X, cv, { shadow: true });
    out.marks.arrive = { x: X + 42, y: 0 };
    // auto-rickshaw
    const [a, ac] = mk(34, 26);
    R(ac, 4, 2, 22, 4, D.gold2);
    R(ac, 3, 5, 24, 2, D.gold);
    R(ac, 4, 7, 2, 10, D.ink);
    R(ac, 24, 7, 2, 10, D.ink);
    R(ac, 2, 13, 28, 9, "#2f9a4a");
    R(ac, 2, 13, 28, 1, "#6fd07a");
    R(ac, 26, 8, 6, 8, "#2f9a4a");
    R(ac, 27, 9, 4, 4, "#bfeaff");
    R(ac, 8, 9, 8, 5, D.ink);
    R(ac, 9, 8, 4, 4, "#c88a6a");
    R(ac, 2, 17, 28, 1, D.gold2);
    disc(ac, 7, 22, 3, D.ink);
    disc(ac, 28, 22, 3, D.ink);
    disc(ac, 7, 22, 1, "#c0c0d0");
    disc(ac, 28, 22, 1, "#c0c0d0");
    R(ac, 32, 14, 2, 2, "#fff6d0");
    put(X + 104, a, { shadow: true });
  }

  // ---- festival gate (fest backend) ---------------------------------------
  {
    const X = 2196, w = 170, h = 132;
    const [cv, c] = mk(w, h);
    const pillar = (x: number) => {
      R(c, x, 20, 20, h - 20, D.s2);
      R(c, x, 20, 3, h - 20, D.s1);
      R(c, x + 15, 20, 5, h - 20, D.s3);
      fadeH(c, x + 9, 20, 6, h - 20, D.s3, 0, 1);
      R(c, x - 2, 16, 24, 5, D.s1);
      R(c, x - 2, 20, 24, 1, D.s4);
      R(c, x - 3, h - 8, 26, 8, D.s3);
      R(c, x - 3, h - 8, 26, 1, D.s1);
      for (let y = 34; y < h - 14; y += 22) {
        R(c, x, y, 20, 3, D.terra);
        R(c, x, y + 3, 20, 1, D.terra2);
        for (let i = 0; i < 5; i++) R(c, x + 2 + i * 4, y + 7, 2, 2, D.teal);
      }
      // chhatri cap
      disc(c, x + 10, 12, 8, D.terra);
      R(c, x, 12, 21, 6, "rgba(0,0,0,0)");
      c.clearRect(x - 2, 13, 26, 3);
      R(c, x - 2, 13, 24, 3, D.s1);
      disc(c, x + 7, 8, 2, "#e8785a");
      R(c, x + 10, 0, 1, 5, D.gold);
    };
    pillar(34);
    pillar(116);
    // arch banner
    R(c, 28, 24, 114, 26, "#3a2a8a");
    fadeH(c, 28, 24, 114, 26, D.pink, 0, 0.9);
    fadeV(c, 28, 40, 114, 10, "#f7a81e", 0, 0.5);
    R(c, 28, 24, 114, 2, D.gold2);
    R(c, 28, 48, 114, 2, D.gold2);
    text2(c, "OASIS", 40, 29, "#ffffff");
    text(c, "+", 84, 32, D.gold2);
    text2(c, "APOGEE", 92, 29, "#ffffff");
    text(c, "BITS PILANI", 63, 42, "#ffe8b0");
    // marigold swags
    for (let s = 0; s < 3; s++) {
      const x0 = 54 + s * 21, x1 = x0 + 21;
      for (let x = x0; x <= x1; x += 2) {
        const y = wireY(x0, 52, x1, 52, 8, x);
        R(c, x, y, 2, 2, x % 4 ? D.gold : "#ff7a1e");
      }
    }
    // lantern strings out to side poles
    R(c, 4, 34, 2, h - 34, D.trunk);
    R(c, w - 6, 34, 2, h - 34, D.trunk);
    const lcols = ["#ff5a5a", "#ffd24a", "#4ad0c8", "#ff7ac0", "#7a8cff", "#ff9a3a"];
    const strings: [number, number, number, number, number][] = [
      [5, 36, 36, 24, 9], [136, 24, w - 5, 36, 9], [54, 54, 116, 54, 22],
    ];
    strings.forEach(([x0, y0, x1, y1, sag], si) => {
      wire(c, x0, y0, x1, y1, sag, D.ink);
      const n = Math.floor((x1 - x0) / 9);
      for (let i = 1; i < n; i++) {
        const x = x0 + (i * (x1 - x0)) / n;
        const y = Math.round(wireY(x0, y0, x1, y1, sag, x));
        const col = lcols[(i + si * 2) % lcols.length];
        R(c, x - 1, y + 1, 4, 5, col);
        R(c, x, y, 2, 7, col);
        R(c, x, y + 2, 1, 2, "#ffffff");
        L(X + x, h - y - 3, 9, col, 0.55, 0.04);
      }
    });
    // bunting
    for (let i = 0; i < 12; i++) {
      const x = 8 + i * 13;
      if (x > 28 && x < 140) continue;
      const col = lcols[i % 6];
      R(c, x, 46, 5, 1, col);
      R(c, x + 1, 47, 3, 2, col);
      R(c, x + 2, 49, 1, 2, col);
    }
    // ticket booth with QR
    R(c, 8, h - 46, 22, 46, D.teal);
    R(c, 8, h - 46, 22, 2, "#5ad0c8");
    R(c, 26, h - 46, 4, 46, D.teal2);
    R(c, 6, h - 50, 26, 5, D.terra);
    R(c, 11, h - 40, 14, 12, "#12303a");
    R(c, 14, h - 36, 6, 8, "#c88a6a");
    R(c, 14, h - 38, 6, 3, D.ink);
    R(c, 11, h - 24, 14, 14, "#ffffff");
    const q = rng(5);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (q.chance(0.5)) R(c, 12 + i * 2, h - 23 + j * 2, 2, 2, D.ink);
    for (const [qx, qy] of [[12, h - 23], [20, h - 23], [12, h - 15]]) {
      R(c, qx, qy, 4, 4, D.ink);
      R(c, qx + 1, qy + 1, 2, 2, "#ffffff");
    }
    // turnstile
    R(c, 62, h - 20, 4, 20, "#8a8aa0");
    R(c, 58, h - 22, 12, 3, "#c0c0d0");
    R(c, 54, h - 14, 20, 2, "#c0c0d0");
    R(c, 63, h - 26, 2, 4, "#59e08a");
    R(c, 96, h - 20, 4, 20, "#8a8aa0");
    R(c, 92, h - 22, 12, 3, "#c0c0d0");
    R(c, 88, h - 14, 20, 2, "#c0c0d0");
    R(c, 97, h - 26, 2, 4, "#59e08a");
    // speaker + rangoli pots
    R(c, 142, h - 26, 14, 26, "#2a2438");
    disc(c, 149, h - 18, 4, "#4a4460");
    disc(c, 149, h - 7, 5, "#4a4460");
    disc(c, 149, h - 7, 2, "#2a2438");
    for (const px of [38, 128]) {
      R(c, px - 6, h - 6, 5, 6, D.terra);
      disc(c, px - 4, h - 9, 3, D.gold);
    }
    put(X, cv, { shadow: true });
    out.marks.gateTop = { x: X + 85, y: h - 24 };
  }

  // ---- clock tower (admin systems) ----------------------------------------
  {
    const X = 2448, w = 196, h = 156;
    const [cv, c] = mk(w, h);
    const wingY = 70;
    // wings
    R(c, 0, wingY, w, h - wingY, D.w2);
    fadeV(c, 0, wingY, w, 30, D.w1, 0.9, 0.1);
    R(c, 0, wingY - 4, w, 5, D.w1);
    R(c, 0, wingY, w, 1, D.w3);
    R(c, 0, wingY - 6, w, 2, D.terra);
    for (let i = 0; i < w; i += 6) R(c, i, wingY - 9, 3, 3, D.w2); // crenel
    R(c, 0, wingY + 38, w, 2, D.w3);
    R(c, 0, wingY + 40, w, 1, D.w1);
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      const ax = 8 + i * 21;
      arch(c, ax, wingY + 8, 12, 26, "#7a5a86", D.ink); // upper windows
      R(c, ax + 5, wingY + 8, 1, 26, D.w2);
      arch(c, ax - 2, wingY + 48, 16, h - wingY - 48, "#8a628a", "#3a2a4a"); // arcade
      R(c, ax - 4, wingY + 60, 2, h - wingY - 60, D.w1);
    }
    // tower
    const tx = 82, tw = 32;
    R(c, tx, 26, tw, h - 26, D.w1);
    R(c, tx + tw - 8, 26, 8, h - 26, D.w3);
    fadeH(c, tx + tw - 16, 26, 8, h - 26, D.w3, 0, 1);
    R(c, tx - 2, 24, tw + 4, 3, D.w1);
    R(c, tx - 2, 27, tw + 4, 1, D.w3);
    R(c, tx - 2, 60, tw + 4, 2, D.terra);
    // dome
    disc(c, tx + tw / 2, 22, 12, D.terra);
    c.clearRect(tx - 2, 23, tw + 4, 1);
    R(c, tx - 2, 23, tw + 4, 2, D.w1);
    disc(c, tx + tw / 2 - 4, 16, 3, "#e8785a");
    R(c, tx + tw / 2, 2, 1, 10, D.gold);
    R(c, tx + tw / 2 + 1, 3, 6, 4, D.terra); // flag
    // clock face
    disc(c, tx + tw / 2, 44, 11, D.s4);
    disc(c, tx + tw / 2, 44, 9, "#fffaf0");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      R(c, tx + tw / 2 + Math.round(Math.sin(a) * 8), 44 - Math.round(Math.cos(a) * 8), 1, 1, D.ink);
    }
    out.marks.clock = { x: X + tx + tw / 2, y: h - 44 };
    // tower windows + door
    arch(c, tx + 11, 68, 10, 20, "#7a5a86", D.ink);
    arch(c, tx + 11, 96, 10, 16, "#7a5a86", D.ink);
    arch(c, tx + 7, h - 34, 18, 34, "#5a3a5a", "#2a1d3a");
    R(c, tx + 15, h - 26, 2, 26, "#3a2a4a");
    // steps
    R(c, tx - 8, h - 3, tw + 16, 3, D.s2);
    R(c, tx - 4, h - 6, tw + 8, 3, D.s1);
    // bougainvillea spilling over the left wing
    const r = rng(12);
    for (let i = 0; i < 80; i++) {
      const x = r.int(0, 34), y = wingY - 8 + r.int(0, 30 - Math.floor(x * 0.6));
      R(c, x, y, 2, 2, r.pick([D.pink, "#f27aa6", "#c8306a", D.g3]));
    }
    // notice board
    R(c, 150, h - 26, 22, 16, D.s5);
    R(c, 151, h - 25, 20, 14, "#3a5a4a");
    for (let i = 0; i < 3; i++) R(c, 153 + i * 6, h - 23 + (i % 2) * 2, 4, 6, i === 1 ? D.gold2 : "#ffffff");
    R(c, 154, h - 10, 2, 10, D.s5);
    R(c, 166, h - 10, 2, 10, D.s5);
    put(X, cv, { shadow: true });
  }

  // ---- the stage (CoSTAAn / APOGEE '27) ------------------------------------
  {
    const X = 2730, w = 172, h = 116;
    const [cv, c] = mk(w, h);
    const truss = (x: number, y: number, len: number, vertical: boolean) => {
      const a = "#c8ccd8", b = "#8a8ea4";
      if (vertical) {
        R(c, x, y, 1, len, a);
        R(c, x + 5, y, 1, len, b);
        for (let i = 0; i < len; i += 6) {
          line(c, x, y + i, x + 5, y + i + 5, b);
          R(c, x, y + i, 6, 1, a);
        }
      } else {
        R(c, x, y, len, 1, a);
        R(c, x, y + 5, len, 1, b);
        for (let i = 0; i < len; i += 6) {
          line(c, x + i, y, x + i + 5, y + 5, b);
          R(c, x + i, y, 1, 6, a);
        }
      }
    };
    // deck
    R(c, 16, h - 18, 124, 18, "#2a2438");
    R(c, 16, h - 18, 124, 2, "#5a5470");
    for (let i = 20; i < 138; i += 8) R(c, i, h - 14, 1, 14, "#3a3450");
    // LED wall
    R(c, 28, 22, 100, h - 40, "#1a1430");
    R(c, 30, 24, 96, h - 46, "#3a1a6a");
    fadeV(c, 30, 24, 96, h - 46, "#f7622e", 0, 0.85);
    fadeH(c, 30, 24, 50, h - 46, "#7a2ad0", 0.5, 0);
    for (let i = 0; i < 22; i++) R(c, 30 + ((i * 37) % 94), 26 + ((i * 23) % 34), 1, 1, "#ffffff");
    for (let x = 30; x < 126; x += 12) R(c, x, 24, 1, h - 46, "#2a1648");
    text2(c, "APOGEE", 38, 34, "#ffffff", 2);
    text2(c, "'27", 90, 34, D.gold2, 2);
    text(c, "45TH EDITION", 40, 48, "#ffe8b0");
    text(c, "LOADING IN", 40, 56, "#ffffff");
    R(c, 82, 56, 30, 5, "#1a1430");
    R(c, 83, 57, 17, 3, "#59e08a");
    truss(18, 12, h - 30, true);
    truss(132, 12, h - 30, true);
    truss(14, 8, 130, false);
    // par cans (engine tints the beams)
    for (let i = 0; i < 6; i++) {
      R(c, 30 + i * 18, 14, 5, 5, "#2a2438");
      R(c, 31 + i * 18, 19, 3, 1, ["#ff5a5a", "#ffd24a", "#4ad0c8", "#ff7ac0", "#7a8cff", "#ffffff"][i]);
    }
    out.marks.stage = { x: X + 30, y: h - 19, w: 18 };
    // speaker stacks
    for (const sx of [2, 142]) {
      for (let k = 0; k < 2; k++) {
        R(c, sx, h - 34 + k * 17, 14, 17, "#2a2438");
        R(c, sx, h - 34 + k * 17, 14, 1, "#5a5470");
        disc(c, sx + 7, h - 25 + k * 17, 5, "#4a4460");
        disc(c, sx + 7, h - 25 + k * 17, 2, "#1a1430");
      }
    }
    // scaffold + ladder + crates
    for (let i = 0; i < 3; i++) {
      R(c, 158 + i * 6, h - 60, 1, 60, "#c8ccd8");
    }
    for (let y = h - 60; y < h; y += 14) R(c, 158, y, 13, 1, "#c8ccd8");
    line(c, 158, h - 46, 170, h - 32, "#8a8ea4");
    line(c, 170, h - 18, 158, h - 4, "#8a8ea4");
    R(c, 156, h - 62, 16, 2, D.s5);
    R(c, 60, h - 28, 14, 10, D.s4);
    R(c, 60, h - 28, 14, 1, D.s2);
    R(c, 62, h - 24, 10, 1, D.s5);
    R(c, 76, h - 26, 10, 8, "#2a2438"); // monitor wedge
    // cable drum
    disc(c, 110, h - 24, 6, D.s5);
    disc(c, 110, h - 24, 4, D.s3);
    disc(c, 110, h - 24, 1, D.ink);
    wire(c, 86, h - 19, 104, h - 19, 3, D.ink);
    // worker
    R(c, 94, h - 34, 6, 10, D.gold);
    R(c, 95, h - 39, 4, 5, "#c88a6a");
    R(c, 94, h - 41, 6, 3, "#fff07a");
    R(c, 95, h - 24, 2, 6, "#2a3a5a");
    R(c, 98, h - 24, 2, 6, "#2a3a5a");
    put(X, cv, { shadow: true });
    L(X + 78, 60, 50, "#ff8a4a", 0.35, 0.03);
  }

  // ---- chai stall (Wall Street Club) --------------------------------------
  {
    const X = 2980, w = 124, h = 84;
    const [cv, c] = mk(w, h);
    // ticker pole
    R(c, 100, 30, 2, h - 30, "#3a3550");
    R(c, 82, 4, 40, 28, "#141a2a");
    R(c, 82, 4, 40, 1, "#4a5470");
    text(c, "WSC FUND", 86, 7, D.gold2);
    const cr = rng(31);
    let py = 20;
    for (let i = 0; i < 11; i++) {
      const d = cr.int(-3, 4);
      const up = d >= 0;
      const top = Math.min(py, py - d), hh = Math.max(2, Math.abs(d));
      R(c, 86 + i * 3, clampY(top - 1), 1, hh + 2, up ? "#59e08a" : "#ff5a5a");
      R(c, 85 + i * 3, clampY(top), 3, hh, up ? "#59e08a" : "#ff5a5a");
      py = Math.max(15, Math.min(27, py - d));
    }
    function clampY(v: number) {
      return Math.max(14, Math.min(28, v));
    }
    out.marks.ticker = { x: X + 84, y: h - 30, w: 36 };
    // stall posts + tin roof
    R(c, 4, 26, 3, h - 26, D.trunk);
    R(c, 70, 26, 3, h - 26, D.trunk);
    for (let i = 0; i < 80; i += 3) {
      R(c, i, 18 + Math.round(i * 0.04), 2, 8, i % 6 ? "#9aa4b8" : "#c8d0e0");
    }
    R(c, 0, 26, 80, 1, "#5a6478");
    // striped awning
    for (let i = 0; i < 68; i += 6) {
      R(c, 6 + i, 27, 3, 9, D.terra);
      R(c, 9 + i, 27, 3, 9, D.w1);
      R(c, 6 + i, 36, 3, 1, D.terra2);
      R(c, 9 + i, 36, 3, 1, D.w3);
    }
    // back wall shade
    R(c, 7, 37, 63, h - 37, "#6a4a5a");
    fadeV(c, 7, 37, 63, 24, "#3a2a4a", 0.8, 0.2);
    // hanging snack strips
    for (let i = 0; i < 6; i++) {
      for (let k = 0; k < 4; k++) R(c, 12 + i * 9, 38 + k * 4, 4, 3, [D.gold2, "#ff5a5a", "#4ad0c8", "#59e08a", D.pink, "#ffffff"][(i + k) % 6]);
    }
    // counter
    R(c, 6, h - 26, 66, 26, D.s4);
    R(c, 6, h - 26, 66, 3, D.s2);
    R(c, 6, h - 23, 66, 1, D.s5);
    for (let i = 10; i < 70; i += 9) R(c, i, h - 20, 1, 20, D.s5);
    text(c, "CHAI", 14, h - 16, D.w1);
    text(c, "+ CHARTS", 32, h - 16, D.gold2);
    // jars, kettle, cups
    for (let i = 0; i < 3; i++) {
      R(c, 10 + i * 9, h - 36, 7, 10, "rgba(220,240,255,0.7)");
      R(c, 10 + i * 9, h - 37, 7, 2, D.terra);
      R(c, 11 + i * 9, h - 31, 5, 5, [D.s3, D.gold, D.s5][i]);
    }
    R(c, 44, h - 31, 10, 5, "#3a3550"); // stove
    R(c, 45, h - 39, 8, 8, "#b8c0d0");
    R(c, 45, h - 39, 8, 1, "#e8f0ff");
    R(c, 53, h - 37, 3, 1, "#b8c0d0");
    R(c, 48, h - 41, 2, 2, "#3a3550");
    for (let i = 0; i < 4; i++) R(c, 60 + (i % 2) * 4, h - 30 - Math.floor(i / 2) * 4, 3, 4, D.terra);
    // chaiwala
    R(c, 28, h - 44, 9, 18, "#e8e0d0");
    R(c, 29, h - 51, 7, 7, "#b87a5a");
    R(c, 29, h - 52, 7, 2, D.ink);
    // bench
    R(c, 76, h - 10, 20, 2, D.s5);
    R(c, 78, h - 8, 2, 8, D.trunk2);
    R(c, 92, h - 8, 2, 8, D.trunk2);
    put(X, cv, { shadow: true });
    out.emitters.push({ x: X + 50, y: 42, kind: "steam" });
  }

  // ---- workshop (agent harness) -------------------------------------------
  {
    const X = 3184, w = 146, h = 100;
    const [cv, c] = mk(w, h);
    // corrugated shed
    R(c, 0, 20, w, h - 20, "#8a9ab0");
    for (let i = 0; i < w; i += 4) R(c, i, 20, 1, h - 20, "#6a7a94");
    for (let i = 2; i < w; i += 4) R(c, i, 20, 1, h - 20, "#aab8cc");
    for (let i = 0; i < w; i++) {
      const y = 20 - Math.round(Math.sin((i / w) * Math.PI) * 14);
      R(c, i, y, 1, 22 - y, i % 4 < 2 ? "#5a6a86" : "#7a8aa6");
      R(c, i, y, 1, 1, "#c8d4e4");
    }
    R(c, 0, 20, w, 2, "#4a5a76");
    // sign
    R(c, 28, 24, 78, 12, "#1a2438");
    R(c, 28, 24, 78, 1, "#4ad0c8");
    text(c, "AGENT LAB", 33, 28, "#4ad0c8");
    text(c, "EVALS", 76, 28, D.gold2);
    // open bay
    R(c, 14, 40, 104, h - 40, "#2a2438");
    fadeV(c, 14, 40, 104, 30, "#14101f", 0.9, 0.2);
    for (let y = 40; y < 48; y += 2) R(c, 14, y, 104, 1, "#6a7a94"); // rolled shutter
    R(c, 12, 38, 108, 2, "#4a5a76");
    // shelves of plugins
    for (let s = 0; s < 2; s++) {
      R(c, 18, 60 + s * 14, 34, 1, "#6a7a94");
      for (let i = 0; i < 4; i++) {
        R(c, 19 + i * 8, 52 + s * 14, 7, 8, [D.gold, "#4ad0c8", D.pink, "#7a8cff"][(i + s) % 4]);
        R(c, 19 + i * 8, 52 + s * 14, 7, 1, "#ffffff");
      }
    }
    text(c, "PLUGINS", 20, h - 18, "#8a9ab0");
    // the kernel
    R(c, 94, 56, 20, h - 56, "#3a4a6a");
    R(c, 94, 56, 20, 1, "#7a8aaa");
    R(c, 97, 60, 14, 9, "#0e1a14");
    out.marks.kernel = { x: X + 98, y: h - 68, w: 12 };
    disc(c, 104, 78, 4, "#e8f0ff");
    line(c, 104, 78, 106, 75, "#ff5a5a");
    text(c, "KRNL", 96, 86, "#aab8cc");
    // bench + robot
    R(c, 54, h - 20, 36, 2, D.s4);
    R(c, 56, h - 18, 2, 18, D.s5);
    R(c, 86, h - 18, 2, 18, D.s5);
    R(c, 62, h - 40, 14, 12, "#d8e0f0"); // head
    R(c, 62, h - 40, 14, 1, "#ffffff");
    R(c, 64, h - 36, 4, 4, "#1a2438");
    R(c, 70, h - 36, 4, 4, "#1a2438");
    out.marks.robot = { x: X + 65, y: 35 };
    R(c, 68, h - 43, 2, 3, "#8a9ab0");
    disc(c, 69, h - 45, 1, "#ff5a5a");
    R(c, 64, h - 28, 10, 8, "#aab8cc");
    R(c, 66, h - 26, 6, 3, D.gold);
    line(c, 74, h - 26, 82, h - 30, "#8a9ab0", 2);
    line(c, 82, h - 30, 84, h - 22, "#8a9ab0", 2);
    R(c, 80, h - 23, 6, 2, "#d8e0f0"); // the arm it is rebuilding
    out.marks.spark = { x: X + 84, y: 23 };
    // sandbox crate outside
    R(c, 122, h - 18, 22, 18, D.s3);
    R(c, 122, h - 18, 22, 2, D.s1);
    R(c, 124, h - 16, 18, 4, D.sand1);
    text(c, "SAND", 126, h - 10, D.s5);
    R(c, 0, h - 30, 12, 30, "#6a7a94"); // gas bottle
    disc(c, 6, h - 30, 5, "#c8553d");
    R(c, 1, h - 30, 11, 30, "#c8553d");
    R(c, 1, h - 30, 2, 30, "#e8785a");
    R(c, 4, h - 37, 5, 3, "#8a9ab0");
    // dish
    line(c, 124, 14, 124, 4, "#5a6a86");
    ellipse(c, 126, 2, 6, 3, "#e8f0ff");
    put(X, cv, { shadow: true });
    L(X + 84, 24, 16, "#bfe8ff", 0.9, 0.5);
    out.emitters.push({ x: X + 84, y: 23, kind: "spark" });
  }

  // ---- health centre (Vitalize) -------------------------------------------
  {
    const X = 3418, w = 116, h = 88;
    const [cv, c] = mk(w, h);
    R(c, 0, 16, w, h - 16, D.w1);
    R(c, w - 14, 16, 14, h - 16, D.w2);
    fadeV(c, 0, 16, w, 20, "#dfeee8", 0.5, 0);
    R(c, 0, 12, w, 5, "#ffffff");
    R(c, 0, 16, w, 1, D.w3);
    R(c, 0, 10, w, 2, "#2fae7a");
    // big cross
    R(c, 12, 22, 22, 22, "#2fae7a");
    R(c, 20, 25, 6, 16, "#ffffff");
    R(c, 15, 30, 16, 6, "#ffffff");
    text(c, "VITALIZE", 42, 24, "#1a6a50");
    text(c, "HEALTHCARE", 42, 31, "#2fae7a");
    text(c, "UHI NODE", 42, 38, "#8a9ab0");
    // windows + door
    for (const wx of [8, 28]) {
      R(c, wx, 54, 14, 16, "#3a5a7a");
      R(c, wx + 1, 55, 12, 14, "#8fd0ec");
      R(c, wx + 1, 55, 6, 6, "#d8f4ff");
      R(c, wx + 7, 55, 1, 14, "#3a5a7a");
    }
    R(c, 52, 50, 26, h - 50, "#3a5a7a");
    R(c, 54, 52, 22, h - 52, "#8fd0ec");
    fadeV(c, 54, 52, 22, h - 52, "#e8fbff", 0.7, 0.1);
    R(c, 64, 52, 2, h - 52, "#3a5a7a");
    R(c, 50, 46, 30, 4, "#2fae7a");
    // FHIR rack in the window: records in rows
    for (let i = 0; i < 4; i++) R(c, 86, 54 + i * 5, 20, 3, i % 2 ? "#c8d8e8" : "#aabccc");
    for (let i = 0; i < 4; i++) R(c, 87, 55 + i * 5, 2, 1, "#2fae7a");
    R(c, 84, 52, 24, 22, "rgba(0,0,0,0)");
    // ramp + bench
    for (let i = 0; i < 22; i++) R(c, 80 + i, h - 1 - Math.floor(i / 6), 1, 1 + Math.floor(i / 6), D.w3);
    plantPot(c, 4, h);
    plantPot(c, 106, h);
    // mast
    R(c, 100, -2, 1, 14, "#8a9ab0");
    for (let i = 0; i < 3; i++) R(c, 98 - i, 1 + i * 3, 5 + i * 2, 1, "#8a9ab0");
    put(X, cv, { shadow: true });
    L(X + 23, 55, 18, "#59e0a0", 0.5, 0.02);
  }
  function plantPot(c: Ctx, x: number, y: number) {
    R(c, x, y - 6, 6, 6, D.terra);
    disc(c, x + 3, y - 9, 4, D.g3);
    disc(c, x + 2, y - 10, 2, D.g1);
  }

  // ---- campus boundary gate ------------------------------------------------
  {
    const X = DESERT_X - 60, w = 96, h = 54;
    const [cv, c] = mk(w, h);
    R(c, 0, 20, 34, h - 20, D.s2);
    R(c, 0, 20, 34, 3, D.s1);
    for (let y = 28; y < h; y += 7) R(c, 0, y, 34, 1, D.s3);
    for (let i = 0; i < 34; i += 12) R(c, i + ((i / 12) % 2) * 3, 24, 1, h, D.s3);
    for (const px of [34, 78]) {
      R(c, px, 6, 12, h - 6, D.s2);
      R(c, px, 6, 2, h - 6, D.s1);
      R(c, px + 9, 6, 3, h - 6, D.s4);
      R(c, px - 2, 2, 16, 5, D.terra);
      disc(c, px + 6, 1, 3, D.s1);
    }
    // open iron gate leaves
    for (let i = 0; i < 5; i++) R(c, 47 + i * 2, 18, 1, h - 18, D.ink);
    R(c, 46, 20, 10, 1, D.ink);
    R(c, 90, 20, 6, h - 20, D.s2);
    for (let y = 28; y < h; y += 7) R(c, 90, y, 6, 1, D.s3);
    put(X, cv, { shadow: true });
  }

  // ---- highway sign (Openlane) --------------------------------------------
  {
    const X = 3740, w = 124, h = 104;
    const [cv, c] = mk(w, h);
    R(c, 8, 10, 3, h - 10, "#8a8ea4");
    R(c, 8, 10, 1, h - 10, "#c8ccd8");
    R(c, 110, 10, 3, h - 10, "#8a8ea4");
    R(c, 110, 10, 1, h - 10, "#c8ccd8");
    for (let i = 8; i < 112; i += 8) line(c, i, 6, i + 8, 12, "#8a8ea4");
    R(c, 6, 5, 110, 1, "#c8ccd8");
    R(c, 6, 12, 110, 1, "#8a8ea4");
    // green board
    R(c, 14, 14, 94, 42, "#ffffff");
    R(c, 15, 15, 92, 40, "#1f7a4a");
    fadeV(c, 15, 15, 92, 40, "#145a38", 0, 0.5);
    text2(c, "OPENLANE", 22, 20, "#ffffff", 2);
    R(c, 20, 33, 82, 1, "#ffffff");
    text(c, "JOBS", 20, 38, "#ffffff");
    text(c, "INTERNSHIPS", 20, 46, "#ffffff");
    // lane arrows
    for (const [ax, ok] of [[74, true], [86, true], [98, false]] as const) {
      const col = ok ? "#ffffff" : "#ff7a5a";
      R(c, ax + 2, 39, 1, 12, col);
      R(c, ax + 1, 40, 3, 1, col);
      R(c, ax, 41, 5, 1, col);
      if (!ok) {
        line(c, ax, 44, ax + 4, 48, col);
        line(c, ax + 4, 44, ax, 48, col);
      }
    }
    // blue eligibility plate
    R(c, 30, 60, 62, 12, "#2a5fd0");
    R(c, 30, 60, 62, 1, "#8ab0ff");
    text(c, "ELIGIBLE ONLY", 35, 64, "#ffffff");
    R(c, 60, 56, 1, 4, "#8a8ea4");
    // milestone
    R(c, 52, h - 18, 14, 18, "#ffffff");
    disc(c, 59, h - 18, 7, D.gold2);
    R(c, 52, h - 17, 14, 4, D.gold2);
    text(c, "0", 58, h - 21, D.ink);
    text(c, "KM", 55, h - 10, D.ink);
    put(X, cv, { shadow: true });
    out.marks.road = { x: X + 60, y: 0 };
  }

  // ---- camp ----------------------------------------------------------------
  {
    const X = 3956, w = 170, h = 96;
    const [cv, c] = mk(w, h);
    // pole + string lights to the tree
    R(c, 150, 20, 2, h - 20, D.trunk);
    const x0 = 34, y0 = 22, x1 = 151, y1 = 22;
    wire(c, x0, y0, x1, y1, 14, D.ink);
    for (let i = 1; i < 12; i++) {
      const x = x0 + (i * (x1 - x0)) / 12;
      const y = Math.round(wireY(x0, y0, x1, y1, 14, x));
      const col = ["#ffd24a", "#ff7a5a", "#4ad0c8", "#ff7ac0"][i % 4];
      R(c, x, y + 1, 2, 3, col);
      L(X + x + 1, h - y - 2, 10, col, 0.9, 0.05, 1, false);
    }
    // tent
    for (let i = 0; i < 56; i++) {
      const t = Math.abs(i - 28) / 28;
      const top = Math.round(38 + t * 44);
      const stripe = Math.floor(i / 7) % 2;
      R(c, 62 + i, top, 1, h - top, stripe ? D.terra : D.w1);
      if (i > 28) dith(c, 62 + i, top, 1, h - top, D.sh, 0.4);
    }
    R(c, 90, 30, 1, 10, D.trunk);
    R(c, 91, 31, 6, 4, D.gold); // pennant
    // open flap: warm inside
    for (let i = 0; i < 22; i++) {
      const t = Math.abs(i - 11) / 11;
      const top = Math.round(52 + t * 30);
      R(c, 79 + i, top, 1, h - top, "#5a2a3a");
      if (i > 6 && i < 16) R(c, 79 + i, Math.max(top, 70), 1, h - Math.max(top, 70), "#f7a84a");
    }
    R(c, 84, h - 8, 12, 8, "#3a5fd0"); // sleeping bag
    R(c, 86, h - 12, 4, 4, D.gold2); // lantern inside
    // guy ropes
    line(c, 62, h - 14, 54, h - 1, D.w3);
    line(c, 117, h - 14, 125, h - 1, D.w3);
    // fire ring, tripod + pot
    for (let i = 0; i < 6; i++) R(c, 22 + i * 3, h - 3 + (i % 2), 3, 3, "#8a7a86");
    line(c, 20, h - 1, 30, h - 30, D.trunk2);
    line(c, 42, h - 1, 31, h - 30, D.trunk2);
    R(c, 30, h - 28, 1, 10, D.ink);
    R(c, 26, h - 19, 10, 7, "#2a2438");
    R(c, 25, h - 20, 12, 2, "#4a4460");
    out.marks.fire = { x: X + 31, y: 2 };
    // log seat + headphones + speaker
    R(c, 44, h - 8, 16, 8, D.trunk);
    disc(c, 44, h - 4, 4, "#c89a6a");
    disc(c, 44, h - 4, 2, D.trunk);
    R(c, 50, h - 14, 8, 6, "#2a2438");
    disc(c, 54, h - 11, 2, "#4ad0c8");
    R(c, 48, h - 10, 1, 2, D.ink);
    // running shoes
    R(c, 122, h - 4, 8, 4, "#ff5a5a");
    R(c, 122, h - 1, 9, 1, "#ffffff");
    R(c, 132, h - 4, 8, 4, "#ff5a5a");
    R(c, 132, h - 1, 9, 1, "#ffffff");
    // crate of finds with sale tags
    R(c, 128, h - 22, 18, 12, D.s4);
    R(c, 128, h - 22, 18, 1, D.s2);
    R(c, 130, h - 28, 6, 6, "#2a2438");
    R(c, 138, h - 26, 6, 4, "#e8f0ff");
    R(c, 144, h - 30, 5, 4, D.gold2);
    text(c, "%", 145, h - 30, D.terra);
    // map on a board
    R(c, 100, h - 34, 18, 14, D.s1);
    R(c, 100, h - 34, 18, 1, D.s4);
    line(c, 103, h - 24, 108, h - 30, D.terra);
    line(c, 108, h - 30, 114, h - 26, D.terra);
    R(c, 113, h - 27, 2, 2, D.terra2);
    R(c, 108, h - 20, 1, 20, D.trunk);
    put(X, cv, { shadow: true });
    L(X + 31, 8, 46, "#ff9a3a", 1, 0.25, 1, false);
    L(X + 31, 1, 40, "#ff9a3a", 0.8, 0.2, 0.3, false);
    L(X + 90, 12, 22, "#ffb85a", 0.8, 0.05, 1, false);
    out.emitters.push({ x: X + 31, y: 4, kind: "fire" });
    put(X - 26, khejri(64, 92, 5));
    put(X + 190, camel(), { shadow: true });
  }

  // ---- signpost (contact) --------------------------------------------------
  {
    const X = 4168, w = 70, h = 78;
    const [cv, c] = mk(w, h);
    R(c, 32, 6, 4, h - 6, D.trunk);
    R(c, 32, 6, 1, h - 6, "#8a5c44");
    const plank = (y: number, s: string, right: boolean, col: string) => {
      const pw = textW(s) + 10;
      const x = right ? 30 : 38 - pw;
      R(c, x, y, pw, 9, col);
      R(c, x, y, pw, 1, D.s1);
      R(c, x, y + 8, pw, 1, D.s5);
      if (right) {
        R(c, x + pw, y + 2, 2, 5, col);
        R(c, x + pw + 2, y + 4, 1, 1, col);
      } else {
        R(c, x - 2, y + 2, 2, 5, col);
        R(c, x - 3, y + 4, 1, 1, col);
      }
      text(c, s, x + 5, y + 2, D.ink);
    };
    plank(8, "RESUME", true, D.s2);
    plank(20, "GITHUB", false, D.sand2);
    plank(32, "LINKEDIN", true, D.s3);
    plank(44, "EMAIL", false, D.s2);
    // mailbox
    R(c, 48, h - 22, 2, 22, D.trunk);
    R(c, 42, h - 32, 16, 10, D.teal);
    disc(c, 50, h - 32, 0, D.teal);
    R(c, 42, h - 32, 16, 2, "#5ad0c8");
    R(c, 58, h - 34, 1, 8, D.ink);
    R(c, 59, h - 34, 4, 3, D.terra);
    put(X, cv, { shadow: true });
  }

  // ---- campus greenery, lamps, bikes ---------------------------------------
  const tr = rng(77);
  for (const x of [2120, 2372, 2408, 2660, 2690, 2920, 3120, 3150, 3345, 3550]) {
    const w = tr.int(52, 76), h = tr.int(86, 120);
    put(x - w / 2, tree(w, h, x), { front: tr.chance(0.25), shadow: true });
  }
  for (const x of [2160, 2400, 2700, 2950, 3136, 3380, 3560]) put(x, lampPost(48));
  for (const x of [2130, 2384, 2640, 2905, 3102, 3340, 3396, 3536])
    put(x, bush(tr.int(18, 30), x, tr.chance(0.5) ? tr.pick([D.pink, D.gold2, "#ffffff"]) : undefined), { front: tr.chance(0.4) });
  {
    // campus bicycles
    const [b, bc] = mk(28, 18);
    const wheel = (cx: number) => {
      for (let a = 0; a < 16; a++) {
        const t = (a / 16) * Math.PI * 2;
        R(bc, cx + Math.cos(t) * 5, 12 + Math.sin(t) * 5, 1, 1, D.ink);
      }
    };
    wheel(6);
    wheel(21);
    line(bc, 6, 12, 12, 5, D.terra);
    line(bc, 12, 5, 19, 5, D.terra);
    line(bc, 19, 5, 21, 12, D.terra);
    line(bc, 12, 5, 14, 12, D.terra);
    line(bc, 14, 12, 6, 12, D.terra);
    R(bc, 10, 3, 4, 1, D.ink);
    R(bc, 18, 2, 3, 1, D.ink);
    R(bc, 19, 2, 1, 3, D.terra);
    put(2420, b, { shadow: true });
    put(3078, b, { shadow: true });
  }
  // desert dressing
  for (const x of [3700, 3900, 4110, 4250]) put(x, khejri(tr.int(40, 60), tr.int(60, 90), x), { front: x === 4110 });
  for (const x of [3668, 3720, 3860, 3930, 4150, 4240, 4270]) {
    const [s, sc] = mk(16, 8);
    for (let i = 0; i < 7; i++) line(sc, 8, 8, 2 + i * 2, 1 + rnd(x + i) * 4, i % 2 ? "#8a8a4a" : "#b8a85a");
    put(x, s, { front: x % 20 === 0 });
  }

  // ================= parallax strips =======================================
  const segLen = RAJ.end - RAJ.start;
  const split = (f: number) => (DESERT_X - RAJ.start - 160) * f + 160; // where campus gives way to desert

  // back (f = 0.6): hostels behind trees, then near dunes
  const bw = Math.round(segLen * 0.6 + 520), bh = 170;
  const [back, b] = mk(bw, bh);
  {
    const sp = split(0.6);
    const r = rng(41);
    // hostel blocks
    let x = -20;
    while (x < sp - 60) {
      const w = r.int(90, 150), h = r.int(52, 74);
      const top = bh - h;
      R(b, x, top, w, h, "#f0d4b0");
      fadeV(b, x, top, w, h, "#e8b890", 0, 0.6);
      R(b, x, top - 3, w, 4, "#fbe8c8");
      R(b, x, top - 5, w, 2, "#d8785a");
      R(b, x + w - 8, top, 8, h, "#d8a880");
      for (let fy = top + 8; fy < bh - 12; fy += 18) {
        R(b, x, fy + 13, w - 8, 1, "#d8a880");
        for (let wx = x + 6; wx < x + w - 18; wx += 13) {
          R(b, wx, fy, 7, 10, "#8a6a8a");
          R(b, wx, fy, 7, 3, "#6a4a7e");
          if (r.chance(0.2)) R(b, wx + 1, fy + 6, 5, 4, r.pick(["#e8457e", "#3a6fd0", "#f7a81e", "#fff6e4"])); // laundry
        }
      }
      x += w + r.int(30, 90);
    }
    // trees in front of them
    x = 10;
    while (x < sp) {
      const w = r.int(40, 64), h = r.int(60, 100);
      const t = tree(w, h, Math.round(x) + 500, ["#2f5a44", "#3f7a4c", "#5f9a50", "#8aba5a", "#b0d470"]);
      b.drawImage(t, x, bh - h);
      x += r.int(50, 130);
    }
    // near dunes
    for (let i = Math.round(sp - 80); i < bw; i++) {
      const t = (i - sp + 80) / 120;
      const hgt = Math.min(1, Math.max(0, t)) * (26 + Math.sin(i / 47) * 12 + Math.sin(i / 19 + 2) * 5 + Math.sin(i / 113) * 14);
      const top = Math.round(bh - Math.max(0, hgt));
      R(b, i, top, 1, bh - top, "#e8b46a");
      R(b, i, top, 1, 1, "#fbe0a8");
      const shade = Math.cos(i / 47) < 0;
      if (shade) for (let y = top + 1; y < bh; y++) if (((i + y) & 1) === 0) R(b, i, y, 1, 1, "#c88a52");
    }
    for (let k = 0; k < 9; k++) {
      const kx = sp + 60 + k * 150 + r.int(0, 60);
      if (kx < bw - 60) b.drawImage(khejri(r.int(30, 46), r.int(40, 60), kx), kx, bh - r.int(52, 70));
    }
  }

  // mid (f = 0.3): water tower, far trees, then mid dunes with a caravan
  const mw = Math.round(segLen * 0.3 + 520), mh = 150;
  const [mid, m] = mk(mw, mh);
  {
    const sp = split(0.3);
    const r = rng(43);
    for (let i = 0; i < mw; i++) {
      const camp = i < sp;
      const k = Math.min(1, Math.max(0, (i - sp + 60) / 120));
      const treeH = 22 + Math.sin(i / 9) * 4 + Math.sin(i / 23 + 1) * 7 + Math.sin(i / 3.1) * 2;
      const duneH = 34 + Math.sin(i / 71 + 1) * 16 + Math.sin(i / 29) * 6;
      const hgt = treeH * (1 - k) + duneH * k;
      const top = Math.round(mh - hgt);
      const col = camp && k < 0.5 ? "#6a9a68" : "#e8c088";
      R(m, i, top, 1, mh - top, col);
      R(m, i, top, 1, 2, camp && k < 0.5 ? "#8ab878" : "#f8dcae");
      if (k > 0.5 && Math.cos(i / 71 + 1) < -0.1) for (let y = top + 2; y < mh; y++) if (bayer4(i, y) < 6) R(m, i, y, 1, 1, "#d09a6a");
    }
    function bayer4(x: number, y: number) {
      return [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][((y & 3) << 2) | (x & 3)];
    }
    // water tower
    const wx = 240;
    R(m, wx, mh - 84, 2, 60, "#c8b8b0");
    R(m, wx + 16, mh - 84, 2, 60, "#c8b8b0");
    line(m, wx, mh - 70, wx + 17, mh - 50, "#c8b8b0");
    line(m, wx + 17, mh - 70, wx, mh - 50, "#c8b8b0");
    ellipse(m, wx + 9, mh - 90, 14, 8, "#e8dcd0");
    ellipse(m, wx + 7, mh - 92, 9, 4, "#f8f0e4");
    // far domes
    for (const dx of [80, 420, 560]) {
      if (dx > sp - 40) continue;
      R(m, dx, mh - 52, 40, 30, "#e8cdb0");
      disc(m, dx + 20, mh - 52, 9, "#d89a80");
      R(m, dx, mh - 53, 40, 2, "#f8e4cc");
      for (let i = 0; i < 4; i++) R(m, dx + 5 + i * 9, mh - 46, 4, 8, "#b89aa0");
    }
    // caravan on the ridge
    const cx = Math.round(sp + 230);
    for (let i = 0; i < 4; i++) {
      const x = cx + i * 26;
      const top = Math.round(mh - (34 + Math.sin(x / 71 + 1) * 16 + Math.sin(x / 29) * 6));
      const cm = camel("#8a5a56");
      m.drawImage(cm, 0, 0, 30, 24, x, top - 13, 20, 16);
      if (i < 3) R(m, x + 18, top - 9, 9, 1, "#8a5a56");
    }
    void r;
  }

  // far (f = 0.1): haze and distant ridges
  const fw = Math.round(segLen * 0.1 + 520), fh = 110;
  const [far, f] = mk(fw, fh);
  {
    for (let i = 0; i < fw; i++) {
      const h1 = 30 + Math.sin(i / 60) * 12 + Math.sin(i / 23 + 2) * 5;
      const h2 = 18 + Math.sin(i / 37 + 4) * 7 + Math.sin(i / 90) * 6;
      const t1 = Math.round(fh - h1), t2 = Math.round(fh - h2);
      R(f, i, t1, 1, fh - t1, "#c8b4c8");
      R(f, i, t2, 1, fh - t2, "#dcc0b8");
    }
    fadeV(f, 0, fh - 30, fw, 30, "#f4dcc0", 0, 0.8);
  }

  return { ...out, far, mid, back };
}
