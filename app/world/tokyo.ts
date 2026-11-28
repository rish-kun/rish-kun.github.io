// Tokyo, night, rain. Every sprite is drawn here, by hand, in code.
import {
  Ctx, Cv, mk, R, dith, fadeV, fadeH, line, wire, disc, ellipse, text, textC, textW, glyphs, rng, rnd,
} from "./gfx";
import type { Built, Piece } from "./types";

export const N = {
  ink: "#0b0a1f", d1: "#141136", d2: "#1c1747", d3: "#272059", d4: "#352b72", d5: "#4a3c92",
  d6: "#6a58b8", pink: "#ff4f9a", mag: "#c9347a", cyan: "#4de8e0", teal: "#1b9aa0",
  lamp: "#ffd98a", amber: "#f7a83e", red: "#ef4a4a", cool: "#a8dcff", white: "#eef6ff",
  green: "#59e08a", wood: "#4a2c3a", wood2: "#6b3d44",
};

type Wall = [string, string, string]; // dark, mid, light

function wall(c: Ctx, x: number, y: number, w: number, h: number, p: Wall, tint?: string) {
  R(c, x, y, w, h, p[1]);
  R(c, x, y, 1, h, p[2]);
  R(c, x + w - 2, y, 2, h, p[0]);
  fadeV(c, x + 1, y, w - 3, Math.min(h, 40), p[0], 0.5, 0);
  if (tint) fadeV(c, x, y + h - Math.min(h, 46), w, Math.min(h, 46), tint, 0, 0.3);
}

function win(c: Ctx, x: number, y: number, w: number, h: number, kind: number, seed: number) {
  R(c, x - 1, y - 1, w + 2, h + 2, N.d1);
  if (kind === 0) {
    R(c, x, y, w, h, "#17143f");
    c.fillStyle = N.d4;
    c.fillRect(x + 1, y + 1, 1, 1);
    c.fillRect(x + 2, y + 2, 1, 1);
  } else {
    const col = kind === 1 ? N.lamp : kind === 2 ? "#7fd0ff" : "#ffb37a";
    const hi = kind === 1 ? "#fff3c9" : kind === 2 ? "#d6f2ff" : "#ffe0b8";
    R(c, x, y, w, h, col);
    R(c, x, y, Math.ceil(w / 2), Math.ceil(h / 2), hi);
    const r = rnd(seed);
    if (r < 0.35) R(c, x, y, w, Math.floor(h * 0.45), kind === 2 ? "#4f9fd6" : "#d99a4a"); // blind
    else if (r < 0.6) R(c, x + w - 3, y, 3, h, kind === 2 ? "#4f9fd6" : "#c9843c"); // curtain
    else if (r < 0.75) {
      // someone home
      R(c, x + 2, y + h - 4, 3, 4, N.d2);
      R(c, x + 2, y + h - 6, 2, 2, N.d2);
    }
  }
  R(c, x + Math.floor(w / 2), y, 1, h, N.d1);
  R(c, x - 1, y + h + 1, w + 2, 1, N.d5);
}

function ac(c: Ctx, x: number, y: number) {
  R(c, x, y, 9, 6, "#5b5890");
  R(c, x, y, 9, 1, "#8a86c4");
  R(c, x + 1, y + 2, 4, 3, N.d1);
  R(c, x + 6, y + 2, 2, 1, N.d2);
  R(c, x + 6, y + 4, 2, 1, N.d2);
}

function lantern(c: Ctx, x: number, y: number, col = "#e2413f", ch = "") {
  R(c, x + 2, y - 2, 3, 2, N.ink);
  R(c, x, y, 7, 9, col);
  R(c, x + 1, y - 1, 5, 11, col);
  R(c, x + 1, y, 2, 8, "#ff8a6a");
  R(c, x + 2, y + 10, 3, 1, N.ink);
  if (ch) {
    R(c, x + 3, y + 2, 1, 5, N.ink);
    R(c, x + 2, y + 4, 3, 1, N.ink);
  }
}

function plant(c: Ctx, x: number, y: number, s: number) {
  R(c, x + 1, y - 4, 5, 4, "#7a3f4a");
  R(c, x, y - 5, 7, 1, "#9a5560");
  const g = ["#1f6b5a", "#2e8f6a", "#4fc08a"];
  for (let i = 0; i < 9; i++) {
    const a = rnd(s + i);
    R(c, x + Math.floor(a * 7) - 1, y - 6 - Math.floor(rnd(s + i * 3) * 7), 2, 2, g[i % 3]);
  }
}

function bike(c: Ctx, x: number, y: number, col = "#8fa0d8") {
  const wheel = (cx: number) => {
    for (let a = 0; a < 16; a++) {
      const t = (a / 16) * Math.PI * 2;
      c.fillStyle = "#0e0c26";
      c.fillRect(Math.round(cx + Math.cos(t) * 5), Math.round(y - 5 + Math.sin(t) * 5), 1, 1);
    }
    c.fillStyle = "#5b5890";
    c.fillRect(cx, y - 5, 1, 1);
  };
  wheel(x + 5);
  wheel(x + 20);
  line(c, x + 5, y - 5, x + 11, y - 12, col);
  line(c, x + 11, y - 12, x + 18, y - 12, col);
  line(c, x + 18, y - 12, x + 20, y - 5, col);
  line(c, x + 11, y - 12, x + 13, y - 5, col);
  line(c, x + 13, y - 5, x + 5, y - 5, col);
  R(c, x + 9, y - 14, 4, 1, N.ink);
  R(c, x + 17, y - 15, 1, 3, col);
  R(c, x + 16, y - 15, 3, 1, N.ink);
  R(c, x + 20, y - 16, 5, 4, "#6b3d44"); // basket
}

function neonV(s: string, col: string, size = 16): Cv {
  const g = glyphs(s, col, size, true);
  const [cv, c] = mk(g.width + 6, g.height + 6);
  R(c, 0, 0, cv.width, cv.height, col);
  R(c, 1, 1, cv.width - 2, cv.height - 2, "#120d2c");
  dith(c, 1, 1, cv.width - 2, cv.height - 2, col, 0.12);
  c.drawImage(g, 3, 3);
  return cv;
}
function neonH(s: string, col: string, size = 16, bg = "#120d2c"): Cv {
  const g = glyphs(s, col, size, false);
  const [cv, c] = mk(g.width + 6, g.height + 6);
  R(c, 0, 0, cv.width, cv.height, col);
  R(c, 1, 1, cv.width - 2, cv.height - 2, bg);
  c.drawImage(g, 3, 3);
  return cv;
}

function vending(c: Ctx, x: number, y: number, body: string, body2: string, seed: number, w = 19) {
  const h = 42;
  const top = y - h;
  R(c, x, top, w, h, body);
  R(c, x, top, 1, h, "#ffffff");
  R(c, x + w - 2, top, 2, h, body2);
  R(c, x, top, w, 2, "#ffffff");
  // lit display
  R(c, x + 2, top + 4, w - 7, 21, "#f4fbff");
  R(c, x + 2, top + 4, w - 7, 1, "#bfe9ff");
  const cans = ["#ef4a4a", "#f7a83e", "#59e08a", "#4de8e0", "#ff4f9a", "#fff07a", "#7b6cf0", "#a0522d"];
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < Math.floor((w - 8) / 3); i++) {
      const cc = cans[Math.floor(rnd(seed + r * 9 + i) * cans.length)];
      R(c, x + 3 + i * 3, top + 6 + r * 7, 2, 4, cc);
      R(c, x + 3 + i * 3, top + 6 + r * 7, 1, 1, "#ffffff");
      // price lamps: blue = cold, red = hot
      R(c, x + 3 + i * 3, top + 11 + r * 7, 2, 1, rnd(seed + r * 5 + i * 7) < 0.3 ? "#ff5a5a" : "#3aa0ff");
    }
  }
  // coin panel
  R(c, x + w - 4, top + 5, 2, 8, "#2a2456");
  R(c, x + w - 4, top + 6, 2, 1, N.green);
  R(c, x + w - 4, top + 10, 2, 2, "#c0c8e8");
  // brand strip + tray
  R(c, x + 2, top + 27, w - 5, 5, body2);
  R(c, x + 3, top + 34, w - 7, 5, "#0e0c26");
  R(c, x + 3, top + 34, w - 7, 1, "#2a2456");
  R(c, x, y - 2, w, 2, "#0e0c26");
}

function streetLamp(h = 64): Cv {
  const [cv, c] = mk(22, h);
  R(c, 3, 6, 2, h - 6, "#3c3672");
  R(c, 3, 6, 1, h - 6, "#6a62b0");
  R(c, 2, h - 6, 4, 6, "#2a2456");
  R(c, 3, 4, 14, 2, "#3c3672");
  R(c, 4, 3, 2, 2, "#3c3672");
  R(c, 13, 5, 8, 3, "#2a2456");
  R(c, 14, 8, 6, 2, "#fff3c9");
  return cv;
}

function pole(h = 104): Cv {
  const [cv, c] = mk(40, h);
  R(c, 19, 0, 3, h, "#2b2558");
  R(c, 19, 0, 1, h, "#4a3c92");
  R(c, 6, 8, 28, 2, "#2b2558");
  R(c, 10, 18, 20, 2, "#2b2558");
  for (const x of [7, 14, 26, 32]) R(c, x, 5, 2, 3, "#7d74c4");
  // transformer
  R(c, 23, 24, 8, 12, "#3c3672");
  R(c, 23, 24, 8, 1, "#6a62b0");
  R(c, 24, 36, 6, 1, N.ink);
  R(c, 14, 30, 5, 8, "#3c3672");
  // rungs + notices
  for (let y = 40; y < h - 26; y += 9) R(c, 17, y, 7, 1, "#4a3c92");
  R(c, 18, h - 26, 5, 9, "#d8d2f0");
  R(c, 19, h - 24, 3, 1, N.red);
  R(c, 19, h - 21, 3, 1, "#4a3c92");
  return cv;
}

export function buildTokyo(months: number[]): Built & { far: Cv; mid: Cv; back: Cv; midInfo: { x: number; w: number; h: number; i: number }[] } {
  const pieces: Piece[] = [];
  const out: Built = { pieces, lights: [], emitters: [], lamps: [], marks: {} };
  const L = (x: number, y: number, r: number, col: string, a = 1, flicker = 0, squash = 1) =>
    out.lights.push({ x, y, r, col, a, flicker, squash });
  const put = (x: number, cv: Cv, o: Partial<Piece> = {}) => pieces.push({ x, cv, ...o });

  // ---- home ---------------------------------------------------------------
  {
    const X = 6, w = 100, h = 152;
    const [cv, c] = mk(w, h);
    const p: Wall = ["#1b1746", "#2a2360", "#3d3382"];
    wall(c, 0, 10, 76, h - 10, p, N.mag);
    R(c, 0, 8, 78, 3, "#3d3382");
    R(c, 0, 7, 78, 1, "#5a4eae");
    // water tank + antenna
    R(c, 10, 0, 16, 8, "#2a2360");
    R(c, 10, 0, 16, 1, "#5a4eae");
    R(c, 50, -2, 1, 10, "#5a4eae");
    R(c, 46, 1, 9, 1, "#5a4eae");
    for (let f = 0; f < 4; f++) {
      const y = 18 + f * 32;
      R(c, 0, y + 24, 76, 2, "#17133c"); // walkway slab
      R(c, 0, y + 26, 76, 1, "#3d3382");
      if (f < 3) {
        for (let i = 0; i < 2; i++) {
          const dx = 6 + i * 36;
          R(c, dx, y + 4, 10, 20, "#1b6a78"); // door
          R(c, dx, y + 4, 1, 20, "#2f93a0");
          R(c, dx + 7, y + 14, 1, 2, N.lamp);
          win(c, dx + 15, y + 6, 12, 10, [1, 0, 3, 0, 2, 1][f * 2 + i], f * 7 + i);
          if ((f + i) % 2 === 0) ac(c, dx + 17, y + 18);
        }
        // rail
        for (let i = 0; i < 76; i += 3) R(c, i, y + 17, 1, 7, "#4a3c92");
        R(c, 0, y + 16, 76, 1, "#6a58b8");
      }
    }
    // laundry + umbrella on 2nd floor
    R(c, 44, 60, 5, 6, "#e8f4ff");
    R(c, 51, 60, 4, 7, N.pink);
    R(c, 57, 60, 6, 5, "#7fd0ff");
    R(c, 42, 59, 24, 1, "#8a86c4");
    // ground floor: lit entrance
    const gy = h - 38;
    R(c, 0, gy, 76, 38, "#1b1746");
    R(c, 0, gy, 76, 2, "#3d3382");
    R(c, 40, gy + 8, 18, 30, "#ffe6a8");
    R(c, 40, gy + 8, 18, 3, "#fff6dc");
    R(c, 48, gy + 8, 1, 30, "#c98f4a");
    R(c, 39, gy + 7, 20, 1, "#5a4eae");
    R(c, 39, gy + 7, 1, 31, "#5a4eae");
    R(c, 58, gy + 7, 1, 31, "#5a4eae");
    fadeV(c, 40, gy + 26, 18, 12, "#e6a85a", 0, 0.6);
    R(c, 43, gy + 30, 4, 8, "#8a5a3a"); // genkan shoes shelf
    // mailboxes
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      R(c, 8 + i * 8, gy + 10 + j * 7, 7, 6, "#5b5890");
      R(c, 9 + i * 8, gy + 12 + j * 7, 5, 1, N.ink);
    }
    R(c, 14, gy + 13, 3, 1, "#e8f4ff");
    // nameplate
    const np = glyphs("ただいま", "#ffe6a8", 8, false);
    R(c, 62, gy + 12, 12, 9, N.ink);
    c.drawImage(np, 0, 0, 32, 8, 5, gy + 27, 32, 8);
    plant(c, 62, h, 3);
    plant(c, 28, h, 9);
    R(c, 70, h - 14, 2, 14, "#8a86c4"); // umbrella stand
    R(c, 68, h - 14, 2, 10, N.pink);
    // outside stairs
    const sx = 78;
    for (let f = 0; f < 3; f++) {
      const y0 = 44 + f * 32;
      for (let i = 0; i < 11; i++) {
        const xx = f % 2 === 0 ? sx + i * 2 : sx + 20 - i * 2;
        R(c, xx, y0 + 30 - i * 3, 2, 1, "#6a58b8");
        R(c, xx, y0 + 31 - i * 3, 2, 2, "#2a2360");
      }
      line(c, f % 2 === 0 ? sx : sx + 21, y0 + 22, f % 2 === 0 ? sx + 21 : sx, y0 - 10, "#4a3c92");
    }
    R(c, sx - 1, 40, 1, h - 40, "#3d3382");
    R(c, sx + 22, 40, 1, h - 40, "#3d3382");
    put(X, cv);
    L(X + 49, 20, 34, N.lamp, 0.9);
    L(X + 49, 6, 26, N.lamp, 0.5, 0, 0.4);
    out.marks.homeDoor = { x: X + 49, y: 0 };
    const [b, bc] = mk(28, 18);
    bike(bc, 0, 18, "#ff8fb8");
    put(X + 2, b, { front: false });
  }

  // ---- ramen-ya -----------------------------------------------------------
  {
    const X = 118, w = 74, h = 100;
    const [cv, c] = mk(w + 14, h + 20);
    const oy = 20;
    wall(c, 0, oy, w, h, ["#2a1a3a", "#3a2448", "#553560"], "#ff7a3a");
    // tiled eave
    for (let i = -2; i < w + 2; i += 4) {
      R(c, i, oy + 42, 4, 5, "#241c50");
      R(c, i, oy + 42, 3, 1, "#4a3c92");
    }
    R(c, -2, oy + 47, w + 4, 2, N.ink);
    win(c, 10, oy + 14, 14, 12, 1, 4);
    win(c, 34, oy + 14, 14, 12, 0, 5);
    ac(c, 54, oy + 24);
    R(c, 0, oy, w, 3, "#553560");
    // shopfront
    const gy = oy + 50;
    R(c, 4, gy, w - 8, h - 50, "#ffcf8a");
    R(c, 4, gy, w - 8, 6, "#fff0c8");
    // counter + stools + cook
    R(c, 4, gy + 26, w - 8, 3, "#7a4a3a");
    R(c, 4, gy + 29, w - 8, 21, "#c98f4a");
    for (const sx of [14, 30, 52]) {
      R(c, sx, gy + 34, 6, 2, "#5a2c2c");
      R(c, sx + 2, gy + 36, 2, 14, "#3a2448");
    }
    R(c, 28, gy + 14, 8, 12, "#3a2448"); // customer
    R(c, 29, gy + 9, 6, 6, "#3a2448");
    R(c, 50, gy + 12, 7, 9, "#e8f4ff"); // cook
    R(c, 51, gy + 7, 5, 5, "#f0c8a0");
    R(c, 50, gy + 5, 7, 3, "#e8f4ff");
    // wooden posts
    R(c, 0, gy - 2, 4, h - 48, N.wood);
    R(c, w - 4, gy - 2, 4, h - 48, N.wood);
    R(c, 0, gy - 2, 1, h - 48, N.wood2);
    // noren
    R(c, 4, gy, w - 8, 15, "#c8323c");
    R(c, 4, gy, w - 8, 2, "#7a1c2a");
    for (let i = 1; i < 4; i++) R(c, 4 + (i * (w - 8)) / 4, gy + 5, 1, 10, "#ffcf8a");
    for (let i = 0; i < 4; i++) R(c, 5 + (i * (w - 8)) / 4, gy + 13, (w - 8) / 4 - 2, 2, "#a02030");
    const nt = glyphs("らーめん", "#fff3dc", 12, false);
    c.drawImage(nt, 13, gy + 2);
    // vertical neon
    const nv = neonV("麺", "#ffb24a");
    c.drawImage(nv, w - 8, oy + 8);
    R(c, w - 10, oy + 12, 2, 2, N.d5);
    lantern(c, 6, gy + 18, "#e2413f", "x");
    // steam pipe
    R(c, 62, oy - 12, 4, 12, "#5b5890");
    R(c, 60, oy - 14, 8, 3, "#8a86c4");
    // menu board
    R(c, w - 2, h + oy - 22, 12, 16, "#241c50");
    R(c, w - 1, h + oy - 21, 10, 12, "#0e0c26");
    for (let i = 0; i < 4; i++) R(c, w, h + oy - 19 + i * 3, 4 + (i % 2) * 3, 1, "#ffd98a");
    R(c, w, h + oy - 6, 1, 6, "#4a3c92");
    R(c, w + 8, h + oy - 6, 1, 6, "#4a3c92");
    put(X, cv);
    L(X + 37, 22, 44, "#ffb86a", 1);
    L(X + 37, 4, 34, "#ffb86a", 0.6, 0, 0.35);
    L(X + w + 3, 100, 22, "#ffb24a", 0.9, 0.08);
    L(X + 9, 26, 12, "#ff5a4a", 0.8);
    out.emitters.push({ x: X + 64, y: h + 14, kind: "steam" });
  }

  // ---- konbini ------------------------------------------------------------
  {
    const X = 204, w = 116, h = 74;
    const [cv, c] = mk(w, h);
    R(c, 0, 0, w, h, "#d8ecf4");
    // sign band
    R(c, 0, 0, w, 16, "#f6fbff");
    R(c, 0, 3, w, 3, "#19b6a8");
    R(c, 0, 7, w, 2, "#ff6a9e");
    R(c, 0, 10, w, 3, "#2f7fe0");
    R(c, 30, 1, 56, 14, "#f6fbff");
    text(c, "24H", 36, 5, "#19b6a8");
    text(c, "MART", 52, 5, "#2f7fe0");
    R(c, 0, 16, w, 1, "#8fb6c8");
    // glass + interior
    R(c, 3, 18, w - 6, h - 20, "#eafaff");
    const shelfCols = ["#ef4a4a", "#f7a83e", "#59e08a", "#4de8e0", "#ff4f9a", "#fff07a", "#7b6cf0"];
    for (let s = 0; s < 4; s++) {
      const yy = 23 + s * 10;
      R(c, 4, yy + 6, 52, 1, "#9fc4d6");
      for (let i = 0; i < 17; i++) {
        R(c, 5 + i * 3, yy + 1 + (rnd(i * 5 + s) < 0.3 ? 1 : 0), 2, 5, shelfCols[Math.floor(rnd(i * 13 + s * 7) * 7)]);
      }
    }
    // counter + clerk
    R(c, 84, 42, 28, 12, "#bcd8e4");
    R(c, 84, 42, 28, 1, "#ffffff");
    R(c, 94, 32, 8, 10, "#19b6a8");
    R(c, 95, 26, 6, 6, "#f0c8a0");
    R(c, 95, 25, 6, 2, "#2a2456");
    R(c, 104, 36, 5, 6, "#5b5890"); // register
    // hot case
    R(c, 86, 34, 6, 8, "#ffd98a");
    R(c, 87, 36, 4, 1, "#c8323c");
    // door frames
    for (const dx of [58, 70, 82]) R(c, dx, 18, 1, h - 18, "#7fa6b8");
    R(c, 3, 18, w - 6, 1, "#7fa6b8");
    R(c, 60, 34, 9, 3, "#19b6a8");
    R(c, 72, 34, 9, 3, "#19b6a8");
    // window posters
    R(c, 6, 20, 10, 8, "#ff6a9e");
    R(c, 7, 22, 8, 1, "#ffffff");
    R(c, 20, 20, 8, 8, "#fff07a");
    R(c, 21, 23, 6, 2, "#ef4a4a");
    // floor glow + bins
    fadeV(c, 3, h - 10, w - 6, 8, "#ffffff", 0, 0.5);
    R(c, 0, h - 2, w, 2, "#8fb6c8");
    R(c, 0, 16, 3, h - 16, "#b8d4e0");
    R(c, w - 3, 16, 3, h - 16, "#8fb6c8");
    for (let i = 0; i < 2; i++) {
      R(c, 6 + i * 9, h - 13, 8, 13, i ? "#2f7fe0" : "#5b5890");
      R(c, 7 + i * 9, h - 11, 6, 2, N.ink);
    }
    put(X, cv);
    L(X + 58, 30, 70, "#9fd8ff", 0.4);
    L(X + 58, 2, 64, "#bfeaff", 0.7, 0, 0.3);
    L(X + 58, 70, 40, "#bfeaff", 0.3, 0, 0.4);
  }

  // ---- vending corner (semantic-cache) ------------------------------------
  {
    const X = 336, w = 74, h = 66;
    const [cv, c] = mk(w, h);
    // back wall + canopy
    R(c, 2, 14, w - 4, h - 14, "#1b1746");
    fadeV(c, 2, 14, w - 4, h - 14, "#3d6fb8", 0.1, 0.5);
    R(c, 0, 8, w, 7, "#272059");
    R(c, 0, 8, w, 1, "#6a58b8");
    R(c, 0, 14, w, 1, N.ink);
    // LED marquee
    R(c, 6, 0, 62, 9, "#0b0a1f");
    R(c, 5, 0, 64, 1, "#4a3c92");
    text(c, "SEMANTIC-CACHE", 9, 2, N.cyan);
    R(c, 3, 15, 2, h - 15, "#3c3672");
    R(c, w - 5, 15, 2, h - 15, "#3c3672");
    vending(c, 7, h, "#eaf6ff", "#9fc4e8", 1, 21);
    vending(c, 29, h, "#e8404a", "#9c1f3a", 2, 19);
    vending(c, 49, h, "#2f6fe0", "#1b3f9c", 3, 19);
    // strip light
    R(c, 6, 16, w - 12, 1, "#ffffff");
    // "HIT" lamp on the first machine
    R(c, 9, h - 15, 12, 5, "#0b0a1f");
    text(c, "HIT", 10, h - 15, N.green);
    put(X, cv);
    L(X + 37, 26, 56, "#9fd0ff", 0.55, 0.02);
    L(X + 37, 2, 50, "#bfe4ff", 0.8, 0, 0.3);
    L(X + 37, 60, 26, N.cyan, 0.6);
    out.marks.vend = { x: X + 17, y: 8 };
    // recycle bin beside
    const [b, bc] = mk(10, 16);
    R(bc, 0, 0, 10, 16, "#5b5890");
    R(bc, 0, 0, 10, 2, "#8a86c4");
    disc(bc, 3, 6, 1, N.ink);
    disc(bc, 7, 6, 1, N.ink);
    put(X + w + 2, b);
  }

  // ---- shuttered tobacconist ---------------------------------------------
  {
    const X = 430, w = 70, h = 118;
    const [cv, c] = mk(w, h);
    wall(c, 0, 0, w, h, ["#1b1746", "#262058", "#3a2f7c"], N.teal);
    R(c, 0, 0, w, 3, "#4a3c92");
    for (let f = 0; f < 2; f++) for (let i = 0; i < 3; i++) win(c, 7 + i * 21, 12 + f * 26, 13, 12, [0, 1, 0, 2, 0, 0][f * 3 + i], i + f * 3 + 20);
    ac(c, 8, 28);
    R(c, 0, 64, w, 12, "#f2e6c8");
    R(c, 0, 64, w, 1, "#ffffff");
    const t = glyphs("たばこ", "#b0282f", 12, false);
    c.drawImage(t, 6, 64);
    text(c, "TOBACCO", 42, 68, "#1b1746");
    for (let y = 78; y < h - 2; y += 3) {
      R(c, 4, y, w - 8, 2, "#4c4686");
      R(c, 4, y + 2, w - 8, 1, "#2a2456");
    }
    R(c, 4, 78, 1, h - 80, "#6a62b0");
    R(c, 30, 92, 9, 6, "#e8f4ff");
    R(c, 31, 94, 7, 1, N.red);
    R(c, 12, 100, 6, 5, N.pink);
    put(X, cv);
    L(X + 35, 48, 24, "#fff3c9", 0.5);
  }

  // ---- post office (claude-tracker) ---------------------------------------
  {
    const X = 570, w = 140, h = 98;
    const [cv, c] = mk(w, h);
    wall(c, 0, 0, w, h, ["#3a3058", "#544a72", "#7a6e9a"], "#ff7a3a");
    // tiles
    for (let y = 4; y < 40; y += 5) R(c, 1, y, w - 3, 1, "#463c66");
    R(c, 0, 0, w, 3, "#8a7eaa");
    for (let i = 0; i < 5; i++) win(c, 10 + i * 26, 10, 16, 14, [0, 1, 0, 0, 2][i], 40 + i);
    R(c, 100, 4, 1, -14, N.d5);
    // sign band
    R(c, 0, 34, w, 20, "#e8552d");
    R(c, 0, 34, w, 2, "#ff8a5a");
    R(c, 0, 52, w, 2, "#a8361c");
    const pm = glyphs("〒", "#ffffff", 16, false);
    c.drawImage(pm, 6, 36);
    const pt = glyphs("郵便局", "#ffffff", 16, false);
    c.drawImage(pt, 28, 36);
    text(c, "POST", 84, 38, "#ffe2d2");
    text(c, "CCTRACK", 84, 45, "#ffffff");
    // LED counter above the door (digits animated by the engine)
    R(c, 114, 37, 24, 13, "#1a0c14");
    out.marks.led = { x: X + 115, y: h - 39, w: 22, h: 11 };
    // ground floor: counter window
    const gy = 56;
    R(c, 6, gy + 4, 62, 24, "#ffeec0");
    R(c, 6, gy + 4, 62, 3, "#fff8e0");
    R(c, 6, gy + 22, 62, 6, "#b8905a");
    R(c, 6, gy + 22, 62, 1, "#e8c890");
    for (const dx of [26, 47]) R(c, dx, gy + 4, 1, 18, "#8a6e4a");
    // clerk
    R(c, 12, gy + 13, 9, 9, "#2a4a8a");
    R(c, 13, gy + 8, 7, 6, "#f0c8a0");
    R(c, 13, gy + 7, 7, 2, "#2a2456");
    // pigeonholes with letters that never leave
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      R(c, 29 + i * 4, gy + 7 + j * 5, 3, 4, "#8a6e4a");
      if (rnd(i * 3 + j) < 0.7) R(c, 29 + i * 4, gy + 8 + j * 5, 3, 2, "#fff8e0");
    }
    R(c, 50, gy + 9, 14, 9, "#3a3058"); // scale
    text(c, "123", 52, gy + 11, N.green);
    // out-slot: numbers only
    R(c, 6, gy + 31, 62, 9, "#3a3058");
    R(c, 28, gy + 33, 20, 3, N.ink);
    R(c, 30, gy + 34, 16, 1, "#ffd98a");
    out.marks.slot = { x: X + 38, y: h - gy - 35 };
    // door
    R(c, 78, gy + 2, 36, 40, "#ffeec0");
    R(c, 78, gy + 2, 36, 4, "#fff8e0");
    R(c, 95, gy + 2, 2, 40, "#8a6e4a");
    R(c, 77, gy + 1, 38, 1, "#3a3058");
    fadeV(c, 78, gy + 28, 36, 14, "#e8a85a", 0, 0.5);
    R(c, 92, gy + 20, 2, 5, "#8a6e4a");
    R(c, 98, gy + 20, 2, 5, "#8a6e4a");
    // ATM sign
    R(c, 120, gy + 6, 16, 9, "#2f7fe0");
    text(c, "ATM", 123, gy + 8, "#ffffff");
    R(c, 120, gy + 18, 16, 24, "#2a2456");
    R(c, 122, gy + 20, 12, 8, "#7fd0ff");
    put(X, cv);
    L(X + 70, 54, 60, "#ff8a4a", 0.7);
    L(X + 37, 24, 46, "#ffe2a0", 0.9);
    L(X + 96, 18, 40, "#ffe2a0", 0.9);
    L(X + 70, 2, 60, "#ffd9a0", 0.6, 0, 0.3);
    // post box + scooter
    const [pb, p] = mk(14, 26);
    R(p, 1, 0, 12, 18, "#e2332f");
    R(p, 1, 0, 12, 2, "#ff6a5a");
    R(p, 1, 0, 2, 18, "#ff6a5a");
    R(p, 3, 5, 8, 2, N.ink);
    R(p, 5, 10, 4, 1, "#ffffff");
    R(p, 6, 9, 2, 4, "#ffffff");
    R(p, 4, 9, 6, 1, "#ffffff");
    R(p, 5, 18, 4, 8, "#8a1c1c");
    R(p, 3, 24, 8, 2, "#5a1010");
    put(X - 18, pb);
    const [sc, s] = mk(30, 22);
    disc(s, 6, 17, 4, N.ink);
    disc(s, 24, 17, 4, N.ink);
    disc(s, 6, 17, 1, "#8a86c4");
    disc(s, 24, 17, 1, "#8a86c4");
    R(s, 8, 12, 14, 5, "#e2332f");
    R(s, 4, 10, 6, 4, "#e2332f");
    R(s, 21, 4, 2, 12, "#c0c8e8");
    R(s, 19, 3, 6, 2, N.ink);
    R(s, 2, 2, 10, 9, "#e2332f");
    R(s, 2, 2, 10, 1, "#ff6a5a");
    R(s, 5, 5, 4, 1, "#ffffff");
    R(s, 6, 4, 2, 4, "#ffffff");
    R(s, 10, 9, 8, 3, N.ink);
    put(X + w + 6, sc);
  }

  // ---- karaoke tower ------------------------------------------------------
  {
    const X = 726, w = 62, h = 196;
    const [cv, c] = mk(w + 22, h);
    wall(c, 0, 0, w, h, ["#17133c", "#211b50", "#30276c"], N.pink);
    R(c, 0, 0, w, 3, "#4a3c92");
    R(c, 20, -8, 18, 8, "#211b50");
    const bandsDef: [string, string, string][] = [
      ["BAR", "#1b9aa0", "#eef6ff"], ["MAHJONG", "#5a2a8a", "#ffd98a"], ["DVD", "#f7a83e", "#1b1746"],
      ["CAFE", "#3a6a3a", "#eef6ff"], ["KARAOKE", "#c9347a", "#ffffff"], ["BILLIARD", "#2f5fd0", "#ffffff"],
    ];
    bandsDef.forEach(([s, bg, fg], i) => {
      const y = 8 + i * 26;
      R(c, 3, y, w - 6, 9, bg);
      R(c, 3, y, w - 6, 1, fg);
      textC(c, s, w / 2, y + 2, fg);
      for (let k = 0; k < 3; k++) win(c, 6 + k * 18, y + 13, 12, 9, rnd(i * 5 + k) < 0.6 ? 1 + ((i + k) % 3) : 0, i * 9 + k);
    });
    // entrance
    R(c, 6, h - 34, w - 12, 34, "#0e0c26");
    R(c, 8, h - 32, w - 16, 32, "#ff8ac0");
    fadeV(c, 8, h - 32, w - 16, 32, "#5a1a5a", 0.9, 0.1);
    for (let i = 0; i < 6; i++) R(c, 10 + i * 2, h - 2 - i * 3, w - 20 - i * 4, 1, "#ffd0e8");
    const nv = neonV("カラオケ", N.pink);
    c.drawImage(nv, w - 1, 30);
    R(c, w - 3, 40, 3, 2, N.d5);
    R(c, w - 3, 86, 3, 2, N.d5);
    put(X, cv);
    L(X + w + 10, 130, 40, N.pink, 1, 0.12);
    L(X + 31, 14, 36, "#ff8ac0", 0.9);
    L(X + 31, 2, 30, "#ff8ac0", 0.6, 0, 0.3);
    L(X + 31, 84, 34, N.mag, 0.4);
  }

  // ---- kissaten (hushnote) ------------------------------------------------
  {
    const X = 864, w = 90, h = 92;
    const [cv, c] = mk(w, h);
    wall(c, 0, 0, w, h, ["#2a1626", "#402234", "#5a3246"], N.amber);
    // slate roof edge + ivy
    R(c, 0, 0, w, 4, "#241c50");
    for (let i = 0; i < w; i += 4) R(c, i, 4, 3, 2, "#352b72");
    for (let i = 0; i < 46; i++) {
      const x = Math.floor(rnd(i) * 30), y = Math.floor(rnd(i + 99) * (20 + (30 - x)));
      R(c, x, 5 + y, 2, 2, ["#1f6b5a", "#2e8f6a", "#17523f"][i % 3]);
    }
    win(c, 38, 12, 14, 12, 3, 61);
    win(c, 62, 12, 14, 12, 0, 62);
    // record in the upstairs window
    disc(c, 45, 18, 4, N.ink);
    disc(c, 45, 18, 1, N.amber);
    // wooden fascia + lettering
    R(c, 0, 34, w, 12, "#2a1626");
    R(c, 0, 34, w, 1, "#7a4a52");
    const kg = glyphs("喫茶", "#ffd98a", 12, false);
    c.drawImage(kg, 5, 34);
    // HUSH in 2x pixel type
    const [t, tc] = mk(textW("HUSH"), 5);
    text(tc, "HUSH", 0, 0, "#ffd98a");
    c.drawImage(t, 0, 0, t.width, 5, 36, 35, t.width * 2, 10);
    // cassette neon
    R(c, 70, 36, 15, 8, N.cyan);
    R(c, 71, 37, 13, 6, "#12202c");
    disc(c, 75, 40, 1, N.cyan);
    disc(c, 80, 40, 1, N.cyan);
    // bay window
    R(c, 6, 50, 46, 30, "#2a1626");
    R(c, 8, 52, 42, 24, "#ffbf6a");
    R(c, 8, 52, 42, 4, "#ffe2a8");
    fadeV(c, 8, 60, 42, 16, "#c8742a", 0, 0.5);
    for (const dx of [22, 36]) R(c, dx, 52, 1, 24, "#2a1626");
    R(c, 8, 63, 42, 1, "#2a1626");
    // reel-to-reel + listener
    R(c, 11, 66, 10, 9, "#402234");
    disc(c, 13, 69, 2, "#2a1626");
    disc(c, 18, 69, 2, "#2a1626");
    R(c, 26, 64, 7, 12, "#2a1626");
    R(c, 27, 59, 5, 5, "#2a1626");
    R(c, 26, 60, 1, 3, N.cyan); // headphones
    R(c, 32, 60, 1, 3, N.cyan);
    R(c, 40, 70, 8, 6, "#402234"); // cup + lamp
    R(c, 42, 58, 4, 3, "#fff3c9");
    R(c, 6, 80, 46, 3, "#5a3246");
    // door
    R(c, 60, 50, 22, h - 50, "#3a1e2c");
    R(c, 60, 50, 22, 1, "#7a4a52");
    R(c, 60, 50, 1, h - 50, "#7a4a52");
    disc(c, 71, 62, 5, "#ffbf6a");
    disc(c, 70, 61, 2, "#ffe2a8");
    R(c, 78, 72, 2, 2, "#ffd98a");
    R(c, 62, 78, 18, 1, "#2a1626");
    plant(c, 53, h, 31);
    plant(c, 83, h, 37);
    put(X, cv);
    // A-board
    const [ab, a] = mk(13, 18);
    R(a, 1, 0, 11, 14, "#3a1e2c");
    R(a, 2, 1, 9, 12, "#16121e");
    text(a, "NO", 3, 2, "#ffd98a");
    text(a, "WI", 3, 8, "#ffd98a");
    R(a, 1, 14, 1, 4, "#7a4a52");
    R(a, 11, 14, 1, 4, "#7a4a52");
    put(X - 16, ab);
    L(X + 29, 28, 44, "#ffb45a", 1);
    L(X + 29, 2, 36, "#ffb45a", 0.6, 0, 0.3);
    L(X + 71, 30, 20, "#ffb45a", 0.7);
    L(X + 77, 52, 16, N.cyan, 0.8, 0.05);
    out.emitters.push({ x: X + 30, y: 50, kind: "note" });
  }

  // ---- izakaya ------------------------------------------------------------
  {
    const X = 972, w = 96, h = 104;
    const [cv, c] = mk(w, h);
    wall(c, 0, 14, w, h - 14, ["#231a3c", "#35274e", "#4c3a66"], "#ff5a4a");
    // kawara roof
    for (let r = 0; r < 4; r++) for (let i = -1; i < w / 5 + 1; i++) {
      R(c, i * 5 - r, r * 4 + 2, 5, 4, "#241c50");
      R(c, i * 5 - r, r * 4 + 2, 4, 1, "#4a3c92");
    }
    R(c, 0, 0, w, 3, "#352b72");
    R(c, 0, 18, w, 2, N.ink);
    win(c, 12, 28, 18, 12, 1, 71);
    win(c, 40, 28, 18, 12, 3, 72);
    win(c, 68, 28, 18, 12, 0, 73);
    // lower eave
    for (let i = -1; i < w / 4 + 1; i++) {
      R(c, i * 4, 50, 4, 4, "#241c50");
      R(c, i * 4, 50, 3, 1, "#4a3c92");
    }
    R(c, 0, 54, w, 2, N.ink);
    // lattice front
    R(c, 4, 58, w - 8, h - 58, "#ffc070");
    for (let i = 6; i < 46; i += 3) R(c, i, 58, 2, h - 58, N.wood);
    R(c, 4, 82, 44, 2, N.wood);
    R(c, 48, 58, 2, h - 58, N.wood);
    // door with indigo noren
    R(c, 52, 58, 38, 14, "#2b3f9a");
    for (let i = 1; i < 3; i++) R(c, 52 + (i * 38) / 3, 62, 1, 10, "#ffc070");
    const sake = glyphs("酒", "#eef6ff", 12, false);
    c.drawImage(sake, 65, 59);
    fadeV(c, 52, 84, 38, 20, "#b85a2a", 0, 0.6);
    R(c, 70, 76, 1, h - 76, N.wood);
    R(c, 90, 58, 2, h - 58, N.wood);
    for (let i = 0; i < 5; i++) lantern(c, 5 + i * 9, 60, i % 2 ? "#f2ead0" : "#e2413f", "x");
    // beer crates
    R(c, 78, h - 16, 12, 8, "#f2c230");
    R(c, 78, h - 8, 12, 8, "#e2413f");
    for (let i = 0; i < 3; i++) R(c, 80 + i * 4, h - 14, 2, 4, "#7a4a12");
    put(X, cv);
    L(X + 26, 36, 40, "#ff6a4a", 0.9, 0.03);
    L(X + 60, 18, 40, "#ffb86a", 0.9);
    L(X + 50, 2, 44, "#ff9a5a", 0.6, 0, 0.3);
  }

  // ---- appraiser (DealProof) ----------------------------------------------
  {
    const X = 1118, w = 88, h = 100;
    const [cv, c] = mk(w + 14, h);
    wall(c, 0, 0, w, h, ["#0f2a34", "#173e48", "#23606a"], N.amber);
    R(c, 0, 0, w, 3, "#2f8088");
    win(c, 10, 10, 16, 12, 1, 81);
    win(c, 36, 10, 16, 12, 0, 82);
    win(c, 62, 10, 16, 12, 0, 83);
    ac(c, 64, 24);
    // gold sign
    R(c, 4, 32, w - 8, 22, "#e0b040");
    R(c, 5, 33, w - 10, 20, "#0c2a22");
    const kt = glyphs("鑑定", "#ffd86a", 16, false);
    c.drawImage(kt, 8, 35);
    text(c, "DEALPROOF", 42, 37, "#ffd86a");
    text(c, "CLAIMS", 42, 45, "#7fd8b0");
    // display window
    R(c, 6, 60, 46, 28, "#ffe2a0");
    R(c, 6, 60, 46, 3, "#fff6d8");
    R(c, 6, 73, 46, 1, "#a8784a");
    R(c, 6, 86, 46, 2, "#a8784a");
    R(c, 10, 65, 5, 8, "#2f6fe0"); // vase
    R(c, 11, 63, 3, 2, "#2f6fe0");
    disc(c, 24, 69, 3, "#e0b040"); // watch
    disc(c, 24, 69, 1, "#ffffff");
    R(c, 34, 66, 10, 7, "#2a2456"); // camera
    disc(c, 39, 69, 2, "#8a86c4");
    R(c, 10, 78, 8, 8, "#c8323c"); // lacquer box
    R(c, 24, 76, 4, 10, "#59e08a"); // jade
    R(c, 36, 79, 10, 7, "#f2ead0"); // scroll
    R(c, 37, 81, 8, 1, N.ink);
    for (const dx of [21, 37]) R(c, dx, 60, 1, 28, "#173e48");
    // door
    R(c, 58, 58, 24, h - 58, "#12303a");
    R(c, 60, 60, 20, 22, "#ffe2a0");
    fadeV(c, 60, 60, 20, 22, "#b87a3a", 0, 0.6);
    text(c, "OPEN", 62, 64, "#12303a");
    R(c, 78, 84, 2, 2, "#e0b040");
    // claim-ledger lamps (the engine lights them)
    R(c, 58, 50, 24, 7, "#0b0a1f");
    out.marks.lamps = { x: X + 61, y: h - 55 };
    // hanko seal sign
    const cx = w + 4;
    disc(c, cx, 24, 9, "#e2332f");
    disc(c, cx, 24, 7, "#1a0c14");
    const sm = glyphs("済", "#ff5a4a", 12, false);
    c.drawImage(sm, cx - 6, 18);
    R(c, w - 2, 23, 4, 2, N.d5);
    // magnifier
    disc(c, 70, 10, 0, N.ink);
    put(X, cv);
    L(X + 28, 26, 40, "#ffd98a", 1);
    L(X + 44, 58, 36, "#e0b040", 0.6);
    L(X + cx, 76, 18, "#ff4a3a", 0.9, 0.06);
    L(X + 40, 2, 40, "#ffd98a", 0.6, 0, 0.3);
  }

  // ---- coin parking -------------------------------------------------------
  {
    const X = 1226, w = 110, h = 96;
    const [cv, c] = mk(w, h);
    // sign tower
    R(c, 6, 0, 26, 34, "#f7c21e");
    R(c, 6, 0, 26, 1, "#fff07a");
    const [pp, pc] = mk(3, 5);
    text(pc, "P", 0, 0, "#1b1746");
    c.drawImage(pp, 0, 0, 3, 5, 10, 4, 12, 20);
    R(c, 6, 26, 26, 8, "#1b1746");
    const ku = glyphs("空", N.green, 8, false);
    c.drawImage(ku, 9, 26);
    text(c, "24H", 19, 28, "#f7c21e");
    R(c, 17, 34, 4, h - 34, "#3c3672");
    R(c, 17, 34, 1, h - 34, "#6a62b0");
    // fence
    for (let i = 36; i < w; i += 2) R(c, i, h - 26, 1, 26, "#2e2866");
    for (let y = h - 26; y < h; y += 4) R(c, 36, y, w - 36, 1, "#2e2866");
    R(c, 36, h - 27, w - 36, 1, "#5b5890");
    for (const px of [36, 72, w - 2]) R(c, px, h - 30, 2, 30, "#5b5890");
    // kei car
    R(c, 46, h - 20, 44, 14, "#d8e4f4");
    R(c, 50, h - 30, 34, 11, "#d8e4f4");
    R(c, 52, h - 28, 13, 8, "#1b2a56");
    R(c, 67, h - 28, 15, 8, "#1b2a56");
    R(c, 53, h - 27, 3, 2, "#7fd0ff");
    R(c, 46, h - 20, 44, 1, "#ffffff");
    R(c, 46, h - 9, 44, 3, "#8a9ab8");
    disc(c, 55, h - 5, 4, N.ink);
    disc(c, 81, h - 5, 4, N.ink);
    disc(c, 55, h - 5, 1, "#8a86c4");
    disc(c, 81, h - 5, 1, "#8a86c4");
    R(c, 88, h - 17, 2, 3, "#ff5a4a");
    R(c, 46, h - 17, 2, 3, "#fff3c9");
    // ticket machine
    R(c, 96, h - 30, 10, 30, "#5b5890");
    R(c, 97, h - 27, 8, 6, N.green);
    R(c, 98, h - 18, 6, 2, N.ink);
    put(X, cv);
    L(X + 19, 78, 30, "#f7c21e", 0.8);
    L(X + 101, 24, 14, N.green, 0.7);
  }

  // ---- departures board (commit timeline) ---------------------------------
  {
    const X = 1392, w = 88, h = 92;
    const [cv, c] = mk(w, h);
    R(c, 14, 70, 4, h - 70, "#3c3672");
    R(c, 70, 70, 4, h - 70, "#3c3672");
    R(c, 14, 70, 1, h - 70, "#6a62b0");
    R(c, 70, 70, 1, h - 70, "#6a62b0");
    R(c, 4, 0, 80, 72, "#272059");
    R(c, 4, 0, 80, 1, "#8a7ee0");
    R(c, 4, 0, 1, 72, "#5a4eae");
    R(c, 6, 2, 76, 68, "#07060f");
    R(c, 6, 2, 76, 9, "#f7c21e");
    text(c, "DEPARTURES", 9, 4, "#0b0a1f");
    text(c, "COMMITS", 52, 4, "#0b0a1f");
    out.marks.board = { x: X + 8, y: h - 12, w: 72, h: 58 };
    // planter
    R(c, 26, h - 8, 36, 8, "#3c3672");
    R(c, 26, h - 8, 36, 1, "#6a62b0");
    for (let i = 0; i < 12; i++) R(c, 27 + i * 3, h - 11 - (i % 3), 2, 3, ["#1f6b5a", "#2e8f6a", "#4fc08a"][i % 3]);
    put(X, cv);
    L(X + 44, 56, 46, "#ffb84a", 0.55);
    L(X + 44, 2, 40, "#ffb84a", 0.4, 0, 0.3);
  }

  // ---- airport terminal ----------------------------------------------------
  {
    const X = 1492, w = 148, h = 132;
    const [cv, c] = mk(w, h);
    // control tower behind
    R(c, 124, 0, 8, 40, "#272059");
    R(c, 118, 0, 20, 12, "#352b72");
    R(c, 119, 3, 18, 5, "#9fe8ff");
    R(c, 118, 0, 20, 1, "#6a58b8");
    const roof = (i: number) => 30 - Math.round(Math.sin((i / w) * Math.PI) * 9);
    for (let i = 0; i < w; i++) {
      const y = roof(i);
      R(c, i, y + 7, 1, h - y - 7, "#1d3a66");
    }
    fadeV(c, 0, 30, w, 66, "#7fd0ff", 0.05, 0.75);
    R(c, 0, 96, w, h - 96, "#bfeaff");
    fadeV(c, 0, 96, w, h - 96, "#ffffff", 0.1, 0.7);
    for (let i = 0; i < w; i += 16) R(c, i, 28, 1, h - 28, "#141136");
    for (let y = 52; y < h; y += 22) R(c, 0, y, w, 1, "#141136");
    for (let i = 0; i < w; i++) {
      const y = roof(i);
      R(c, i, 0, 1, y, "rgba(0,0,0,0)");
      R(c, i, y, 1, 6, "#3a2f7c");
      R(c, i, y, 1, 1, "#8a7ee0");
      R(c, i, y + 6, 1, 1, N.ink);
    }
    c.clearRect(0, 0, 118, 21);
    for (let i = 0; i < 118; i++) c.clearRect(i, 0, 1, roof(i));
    // people inside
    for (const [px, ph] of [[10, 16], [22, 14], [112, 16], [136, 15]] as const) {
      R(c, px, h - ph, 5, ph, "#1d2a56");
      R(c, px + 1, h - ph - 4, 3, 4, "#1d2a56");
    }
    R(c, 28, h - 6, 5, 6, N.pink);
    for (const cx of [0, w - 8]) {
      R(c, cx, 28, 8, h - 28, "#272059");
      R(c, cx, 28, 2, h - 28, "#4a3c92");
    }
    // sign
    R(c, 12, 40, 84, 20, "#0b0a1f");
    R(c, 12, 40, 84, 1, "#6a58b8");
    const ap = glyphs("空港", "#fff3c9", 16, false);
    c.drawImage(ap, 14, 42);
    text(c, "TOKYO", 50, 44, "#ffd98a");
    text(c, "INTL AIR", 50, 52, "#7fd0ff");
    // gate door
    R(c, 42, 80, 44, h - 80, "#ffffff");
    fadeH(c, 42, 80, 22, h - 80, "#bfeaff", 0.7, 0);
    fadeH(c, 64, 80, 22, h - 80, "#bfeaff", 0, 0.7);
    R(c, 63, 80, 2, h - 80, "#e8f8ff");
    R(c, 40, 78, 48, 2, "#272059");
    R(c, 40, 78, 2, h - 78, "#272059");
    R(c, 86, 78, 2, h - 78, "#272059");
    R(c, 38, 63, 52, 14, "#f7c21e");
    text(c, "GATE 28", 42, 65, "#0b0a1f");
    text(c, "> PILANI", 42, 71, "#0b0a1f");
    out.marks.gate = { x: X + 64, y: 0 };
    // luggage cart
    R(c, 100, h - 12, 18, 2, "#8a86c4");
    R(c, 102, h - 22, 8, 10, "#e2413f");
    R(c, 111, h - 18, 6, 6, "#2f7fe0");
    R(c, 118, h - 22, 1, 12, "#8a86c4");
    disc(c, 103, h - 2, 1, N.ink);
    disc(c, 115, h - 2, 1, N.ink);
    put(X, cv);
    L(X + 74, 30, 90, "#bfeaff", 0.8);
    L(X + 64, 26, 50, "#ffffff", 1);
    L(X + 74, 2, 90, "#bfeaff", 0.7, 0, 0.25);
    L(X + 128, 130, 8, "#ff4a4a", 1, 0.9);
  }

  // ---- street furniture ---------------------------------------------------
  for (const x of [100, 320, 506, 800, 1070, 1210, 1340]) {
    put(x, streetLamp(66), { front: x % 3 === 0 });
    out.lamps.push({ x: x + 17, y: 57 });
    L(x + 17, 56, 16, "#fff3c9", 1);
    L(x + 17, 1, 34, "#ffe6a8", 0.55, 0, 0.3);
  }
  for (const x of [512, 1078]) put(x + 18, pole(112));
  {
    // bus stop
    const [cv, c] = mk(38, 34);
    R(c, 4, 0, 2, 34, "#8a86c4");
    disc(c, 5, 5, 5, "#2f7fe0");
    disc(c, 5, 5, 3, "#eef6ff");
    R(c, 1, 12, 9, 12, "#eef6ff");
    for (let i = 0; i < 4; i++) R(c, 2, 14 + i * 2, 7, 1, "#5b5890");
    R(c, 14, 22, 22, 2, "#6b3d44");
    R(c, 15, 24, 2, 10, "#3c3672");
    R(c, 33, 24, 2, 10, "#3c3672");
    R(c, 14, 14, 22, 2, "#6b3d44");
    put(808, cv);
    // cones
    const [k, kc] = mk(7, 9);
    R(kc, 3, 0, 1, 2, "#ff7a3a");
    R(kc, 2, 2, 3, 3, "#ff7a3a");
    R(kc, 2, 4, 3, 1, "#eef6ff");
    R(kc, 1, 5, 5, 3, "#ff7a3a");
    R(kc, 0, 8, 7, 1, "#c8502a");
    put(1088, k, { front: true });
    put(1100, k, { front: true });
    // pedestrian signal
    const [sg, s] = mk(12, 58);
    R(s, 5, 14, 2, 44, "#3c3672");
    R(s, 1, 0, 10, 16, "#1a1640");
    R(s, 3, 2, 6, 5, "#3a1418");
    R(s, 3, 9, 6, 5, N.green);
    R(s, 5, 10, 2, 3, "#0b3a22");
    put(1200, sg);
    L(1206, 48, 12, N.green, 0.8);
  }

  // =========== parallax strips ==============================================
  // back: low houses, the rail viaduct, poles and wires  (f = 0.6)
  const bw = 1640, bh = 150;
  const [back, b] = mk(bw, bh);
  {
    const r = rng(7);
    let x = -10;
    while (x < bw) {
      const w = r.int(26, 54), h = r.int(34, 64);
      const p = r.pick(["#191545", "#1d184c", "#161240"]);
      R(b, x, bh - h, w, h, p);
      if (r.chance(0.55)) {
        // pitched roof
        for (let i = 0; i < 8; i++) R(b, x - 2 + i, bh - h - i, w + 4 - i * 2, 1, "#231d58");
      } else {
        R(b, x, bh - h, w, 2, "#2c2566");
        if (r.chance(0.5)) R(b, x + r.int(2, w - 12), bh - h - 6, 9, 6, "#231d58");
      }
      for (let wy = bh - h + 6; wy < bh - 10; wy += 11)
        for (let wx = x + 4; wx < x + w - 6; wx += 9) {
          const k = r();
          R(b, wx, wy, 5, 5, k < 0.2 ? "#e8b860" : k < 0.3 ? "#6fb8e0" : "#120f38");
        }
      x += w + r.int(-2, 10);
    }
    // viaduct
    const vy = bh - 66;
    R(b, 0, vy, bw, 7, "#2c2566");
    R(b, 0, vy, bw, 1, "#5a4eae");
    R(b, 0, vy + 7, bw, 2, "#141136");
    for (let i = 0; i < bw; i += 5) R(b, i, vy - 4, 1, 4, "#3a2f7c");
    R(b, 0, vy - 5, bw, 1, "#4a3c92");
    for (let i = 20; i < bw; i += 70) {
      R(b, i, vy + 9, 7, 57, "#231d58");
      R(b, i, vy + 9, 1, 57, "#3a2f7c");
      // catenary mast
      R(b, i + 3, vy - 22, 1, 18, "#3a2f7c");
      R(b, i - 4, vy - 20, 16, 1, "#3a2f7c");
    }
    R(b, 0, vy - 17, bw, 1, "#2c2566");
    // poles + wires
    let px = 30;
    let prev = -40;
    while (px < bw + 60) {
      R(b, px, bh - 96, 2, 96, "#120f33");
      R(b, px - 6, bh - 92, 14, 1, "#120f33");
      R(b, px - 4, bh - 86, 10, 1, "#120f33");
      R(b, px + 2, bh - 82, 4, 7, "#120f33");
      for (const [dy, sag] of [[-92, 9], [-86, 11], [-80, 7]] as const)
        wire(b, prev, bh + dy, px, bh + dy, sag, "#120f33");
      prev = px;
      px += r.int(78, 120);
    }
    // a torii
    const tx = 560;
    R(b, tx, bh - 38, 3, 38, "#b8323c");
    R(b, tx + 20, bh - 38, 3, 38, "#b8323c");
    R(b, tx - 4, bh - 40, 31, 3, "#d8454a");
    R(b, tx - 2, bh - 32, 27, 2, "#b8323c");
    // trees
    for (const tx2 of [130, 610, 640, 1010, 1300]) {
      for (let i = 0; i < 26; i++) {
        const a = rnd(tx2 + i), d = rnd(tx2 * 3 + i);
        disc(b, tx2 + (a - 0.5) * 26, bh - 30 - d * 22, 4, i % 3 ? "#143848" : "#1a4a54");
      }
      R(b, tx2 - 1, bh - 28, 3, 28, "#120f33");
    }
  }

  // mid: the commit skyline — one building per month  (f = 0.34)
  const mw = 1240, mh = 300;
  const [mid, m] = mk(mw, mh);
  const midInfo: { x: number; w: number; h: number; i: number }[] = [];
  {
    const max = Math.max(1, ...months);
    const r = rng(21);
    let x = 48;
    months.forEach((v, i) => {
      const w = v === 0 ? 4 : v > 400 ? 14 : v > 100 ? 11 : 8;
      const h = v === 0 ? r.int(46, 60) : Math.round(72 + Math.sqrt(v / max) * 128);
      const p = ["#1c1750", "#201a58", "#1a154a"][i % 3];
      const top = mh - h;
      R(m, x, top, w, h, p);
      R(m, x, top, 1, h, "#2f2874");
      if (w > 4) R(m, x + w - 2, top, 2, h, "#15113e");
      R(m, x, top, w, 1, "#3a3186");
      const litP = v === 0 ? 0.08 : 0.16 + Math.min(0.5, v / 500);
      for (let wy = top + 4; wy < mh - 6; wy += 6)
        for (let wx = x + 2; wx < x + w - 3; wx += 3) {
          const k = r();
          if (k < litP) R(m, wx, wy, 2, 3, k < litP * 0.25 ? "#8fd8ff" : k < litP * 0.5 ? "#fff0c0" : "#f2b85a");
          else R(m, wx, wy, 2, 3, "#161243");
        }
      if (v > 400) {
        R(m, x + 2, top - 6, w - 4, 6, p);
        R(m, x + Math.floor(w / 2), top - 20, 1, 14, "#3a3186");
        R(m, x + 2, top - 7, w - 4, 1, N.cyan);
      } else if (r.chance(0.3) && v > 0) {
        R(m, x + 1, top - 4, 5, 4, "#231d58");
        R(m, x + 1, top - 4, 5, 1, "#3a3186");
      }
      if (i % 12 === 0) {
        // a year marker on the roof of each January
        const yr = String(2020 + Math.floor(i / 12)).slice(2);
        R(m, x - 1, top - 9, 9, 7, "#0e0b28");
        text(m, yr, x, top - 8, N.amber);
      }
      midInfo.push({ x, w, h, i });
      x += w + 1;
    });
    fadeV(m, 0, mh - 70, x + 10, 70, "#6a2a7a", 0, 0.35);
    // what comes next: cranes
    for (const cx of [x + 16, x + 58]) {
      R(m, cx, mh - 150, 2, 150, "#2f2874");
      R(m, cx - 14, mh - 146, 44, 2, "#2f2874");
      line(m, cx + 1, mh - 160, cx + 28, mh - 146, "#2f2874");
      line(m, cx + 1, mh - 160, cx - 12, mh - 146, "#2f2874");
      R(m, cx, mh - 160, 2, 10, "#2f2874");
      R(m, cx + 22, mh - 144, 1, 20, "#2f2874");
      R(m, cx - 4, mh - 60, 20, 60, "#191545");
      for (let yy = mh - 56; yy < mh; yy += 8) R(m, cx - 4, yy, 20, 1, "#2f2874");
    }
    // a few rooftop kana billboards on taller months
    const kana = ["ホテル", "サウナ", "ビール", "カフェ"];
    const cols = [N.pink, N.cyan, N.amber, N.green];
    let k = 0;
    midInfo.forEach((bI, i) => {
      if (bI.w >= 11 && bI.h < 150 && k < 5 && i % 2 === 0) {
        const g = glyphs(kana[k % 4], cols[k % 4], 8, false);
        const top = mh - bI.h;
        R(m, bI.x - 2, top - 13, g.width + 4, 11, "#0e0b28");
        m.drawImage(g, bI.x, top - 12);
        R(m, bI.x + 2, top - 2, 1, 2, "#3a3186");
        R(m, bI.x + g.width - 3, top - 2, 1, 2, "#3a3186");
        k++;
      }
    });
  }

  // far: hazy skyline with a lattice tower  (f = 0.12)
  const fw = 760, fh = 320;
  const [far, f] = mk(fw, fh);
  {
    const r = rng(3);
    let x = -6;
    while (x < fw) {
      const w = r.int(12, 34), h = r.int(50, 170) + (r.chance(0.12) ? 70 : 0);
      R(f, x, fh - h, w, h, "#181345");
      R(f, x, fh - h, 1, h, "#1f1952");
      if (r.chance(0.4)) R(f, x + 3, fh - h - r.int(3, 10), Math.max(2, w - 8), 12, "#181345");
      for (let wy = fh - h + 5; wy < fh - 8; wy += 7)
        for (let wx = x + 2; wx < x + w - 2; wx += 4)
          if (r.chance(0.14)) R(f, wx, wy, 1, 2, r.chance(0.3) ? "#9a7ad0" : "#c89a6a");
      x += w + r.int(0, 6);
    }
    fadeV(f, 0, fh - 90, fw, 90, "#7a2f7e", 0, 0.5);
    // tower
    const tx = 250, th = 230;
    for (let i = 0; i < th; i++) {
      const t = i / th;
      const half = Math.round(1 + Math.pow(t, 2.3) * 30);
      const y = fh - th + i;
      const band = Math.floor(i / 18) % 2 === 0;
      const col = band ? "#f0703a" : "#f2e6d8";
      R(f, tx - half, y, 2, 1, col);
      R(f, tx + half - 1, y, 2, 1, col);
      if (i % 9 === 0) R(f, tx - half, y, half * 2, 1, col);
      if (i % 9 === 4 && half > 3) {
        line(f, tx - half, y - 4, tx + half, y + 4, "#b8502a");
        line(f, tx + half, y - 4, tx - half, y + 4, "#b8502a");
      }
    }
    R(f, tx - 5, fh - th + 78, 11, 7, "#f2e6d8");
    R(f, tx - 8, fh - th + 134, 17, 8, "#f2e6d8");
    R(f, tx, fh - th - 34, 1, 34, "#f2e6d8");
    // needle tower
    const nx = 610;
    R(f, nx, fh - 280, 1, 60, "#3a3186");
    R(f, nx - 1, fh - 220, 3, 220, "#262060");
    R(f, nx - 4, fh - 196, 9, 8, "#3a3186");
    R(f, nx - 3, fh - 176, 7, 5, "#3a3186");
    R(f, nx - 4, fh - 194, 9, 1, "#8fd8ff");
  }

  return { ...out, far, mid, back, midInfo };
}

/** Clear vinyl umbrella, held by the player in the rain. */
export function umbrella(): Cv {
  const [cv, c] = mk(27, 16);
  for (let x = 0; x < 27; x++) {
    const d = (x - 13) / 13;
    const y = Math.round(9 * d * d);
    c.fillStyle = "rgba(190,235,255,0.26)";
    c.fillRect(x, y, 1, 10 - y);
    c.fillStyle = "#e8f8ff";
    c.fillRect(x, y, 1, 1);
  }
  for (const x of [5, 13, 21]) for (let y = 1; y < 9; y += 2) R(c, x, y + Math.round(((x - 13) / 13) ** 2 * 8), 1, 1, "rgba(255,255,255,0.55)");
  R(c, 0, 9, 27, 1, "rgba(232,248,255,0.8)");
  R(c, 13, 0, 1, 16, "#d8e8f8");
  return cv;
}

/** A cat that sits on things. */
export function cat(frame: number): Cv {
  const [cv, c] = mk(14, 11);
  const k = "#0e0c26";
  R(c, 3, 4, 8, 7, k);
  R(c, 8, 1, 5, 5, k);
  R(c, 8, 0, 1, 2, k);
  R(c, 12, 0, 1, 2, k);
  R(c, 10, 3, 1, 1, "#ffe26a");
  R(c, 12, 3, 1, 1, "#ffe26a");
  if (frame) {
    R(c, 1, 5, 2, 1, k);
    R(c, 0, 2, 1, 4, k);
  } else {
    R(c, 0, 9, 4, 1, k);
    R(c, 0, 8, 1, 1, k);
  }
  return cv;
}

export function trainCar(): Cv {
  const [cv, c] = mk(64, 15);
  R(c, 0, 1, 64, 13, "#c8d2ea");
  R(c, 0, 1, 64, 1, "#eef6ff");
  R(c, 0, 9, 64, 2, "#59c08a");
  R(c, 0, 13, 64, 2, "#2a2456");
  for (let i = 0; i < 5; i++) {
    R(c, 3 + i * 12, 3, 9, 5, i === 2 ? "#ffe8a8" : "#fff6d0");
    R(c, 5 + i * 12, 5, 2, 3, "#5b5890");
  }
  for (const x of [14, 38]) R(c, x, 3, 1, 10, "#8a96b8");
  R(c, 63, 1, 1, 13, "#2a2456");
  ellipse(c, 0, 0, 0, 0, "#000");
  return cv;
}
