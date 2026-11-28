import * as THREE from "three";
import { Kit, mulberry } from "./kit";
import { ISLES, TRACK, WATER_Y, edgeR, inside, type Isle } from "./map";

const TAU = Math.PI * 2;
const HALF = Math.PI / 2;

export const P = {
  grass: 0x93cc6c,
  grass2: 0x74b85e,
  grassDark: 0x4e9a58,
  leaf: 0x4fa35c,
  leafHi: 0x9ad672,
  pine: 0x2c7a62,
  pineHi: 0x58ab7c,
  rock: 0xd2a67e,
  rock2: 0xa97f6c,
  rock3: 0x775a7e,
  rockDark: 0x4c3e68,
  sand: 0xf6dba0,
  sand2: 0xe3b068,
  sandDark: 0xc98f52,
  dust: 0xe8d29c,
  cream: 0xfbf0dc,
  white: 0xffffff,
  wood: 0x9c6c47,
  woodDark: 0x6a4631,
  vermilion: 0xe5432d,
  red: 0xd6483a,
  terracotta: 0xcf6a48,
  brick: 0xc9785a,
  teal: 0x2f8f8a,
  tealDark: 0x1f6670,
  navy: 0x2f3b63,
  slate: 0x4a5578,
  plum: 0x5b4673,
  pink: 0xf9a9c4,
  pink2: 0xf47fa8,
  blossom: 0xffd3e0,
  stone: 0xc4bcae,
  stoneDark: 0x8d8a92,
  gravel: 0xb9a78d,
  steel: 0x687089,
  gold: 0xf2b441,
  amber: 0xffc266,
  ink: 0x2a2433,
  water: 0x6cc6dc,
  glass: 0x27324f,
  neonPink: 0xff4fa0,
  neonCyan: 0x41e6ff,
  neonYellow: 0xffe14d,
  neonGreen: 0x6dff9a,
};

const LIT = [0xffd27a, 0xffbe5c, 0xffe3a6, 0xffa873];
const UP = [0, 1, 0];

const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
function mixHex(a: number, b: number, t: number): number {
  return _c1.set(a).lerp(_c2.set(b), t).getHex();
}
function smooth(e0: number, e1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
function hash2(i: number, j: number): number {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function vnoise(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fz = z - zi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fz * fz * (3 - 2 * fz);
  const a = hash2(xi, zi);
  const b = hash2(xi + 1, zi);
  const c = hash2(xi, zi + 1);
  const d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

type Top = (lx: number, lz: number, f: number) => { h: number; c: number };

function island(k: Kit, isle: Isle, top: Top, o: { lip?: number; rock?: number[] } = {}) {
  const NS = isle.r > 6 ? 44 : 26;
  const NR = Math.max(3, Math.round(isle.r * 0.7));
  const rnd = mulberry(isle.seed * 97 + 3);
  const D = isle.r * 0.95 + 2;
  const lip = o.lip ?? P.grassDark;
  const rock = o.rock ?? [P.rock, P.rock2, P.rock3, P.rockDark];

  const tv = (i: number, j: number) => {
    const f = i / NR;
    const th = ((j % NS) / NS) * TAU;
    const r = edgeR(isle, th) * f;
    const lx = Math.cos(th) * r;
    const lz = Math.sin(th) * r;
    return [isle.x + lx, isle.y + top(lx, lz, f).h, isle.z + lz];
  };
  const tc = (a: number[], b: number[], c: number[]) => {
    const cx = (a[0] + b[0] + c[0]) / 3 - isle.x;
    const cz = (a[2] + b[2] + c[2]) / 3 - isle.z;
    const f = Math.hypot(cx, cz) / edgeR(isle, Math.atan2(cz, cx));
    return top(cx, cz, f).c;
  };
  for (let i = 0; i < NR; i++) {
    for (let j = 0; j < NS; j++) {
      const a = tv(i, j);
      const b = tv(i, j + 1);
      const c = tv(i + 1, j);
      const d = tv(i + 1, j + 1);
      if (i === 0) k.tri(a, c, d, tc(a, c, d), 0.012, UP);
      else {
        k.tri(a, c, b, tc(a, c, b), 0.02, UP);
        k.tri(b, c, d, tc(b, c, d), 0.02, UP);
      }
    }
  }

  const levels = [
    { f: 1, y: 0, c: lip },
    { f: 1.04, y: -0.32, c: lip },
    { f: 0.97, y: -1.0, c: mixHex(lip, rock[0], 0.4) },
    { f: 0.9, y: -2.1, c: rock[0] },
    { f: 0.75, y: -0.36 * D, c: rock[1] },
    { f: 0.54, y: -0.6 * D, c: rock[1] },
    { f: 0.3, y: -0.82 * D, c: rock[2] },
  ];
  const ring = levels.map((lv, li) =>
    Array.from({ length: NS }, (_, j) => {
      const th = (j / NS) * TAU;
      let f = lv.f;
      let y = lv.y;
      if (li >= 3) {
        f *= 1 + (rnd() - 0.5) * 0.22;
        y += (rnd() - 0.5) * 0.1 * D;
      }
      const r = edgeR(isle, th) * f;
      const lx = Math.cos(th) * r;
      const lz = Math.sin(th) * r;
      return [isle.x + lx, isle.y + (li === 0 ? top(lx, lz, 1).h : y), isle.z + lz];
    }),
  );
  for (let li = 0; li < levels.length - 1; li++) {
    for (let j = 0; j < NS; j++) {
      const a = ring[li][j];
      const b = ring[li][(j + 1) % NS];
      const c = ring[li + 1][j];
      const d = ring[li + 1][(j + 1) % NS];
      const out = [a[0] - isle.x, -isle.r * 0.15, a[2] - isle.z];
      const col = mixHex(levels[li].c, levels[li + 1].c, 0.5);
      k.tri(a, c, b, col, li < 2 ? 0.04 : 0.1, out);
      k.tri(b, c, d, col, li < 2 ? 0.04 : 0.1, out);
    }
  }
  const apex = [isle.x + (rnd() - 0.5) * isle.r * 0.2, isle.y - D, isle.z + (rnd() - 0.5) * isle.r * 0.2];
  const last = ring[ring.length - 1];
  for (let j = 0; j < NS; j++) {
    const a = last[j];
    const b = last[(j + 1) % NS];
    k.tri(a, apex, b, rock[3], 0.1, [a[0] - isle.x, -isle.r, a[2] - isle.z]);
  }
  // loose rocks drifting under the rim
  const n = Math.round(isle.r * 0.6);
  for (let i = 0; i < n; i++) {
    const th = rnd() * TAU;
    const r = edgeR(isle, th) * (0.75 + rnd() * 0.5);
    k.ball(0.25 + rnd() * 0.55, isle.x + Math.cos(th) * r, isle.y - 2.5 - rnd() * D * 0.6, isle.z + Math.sin(th) * r, rock[1], {
      top: rock[0],
      detail: 0,
      sy: 0.7 + rnd() * 0.6,
      ry: rnd() * 3,
    });
  }
}

/* ---------- small props ---------- */

function treeRound(k: Kit, x: number, y: number, z: number, s = 1, lo = P.leaf, hi = P.leafHi) {
  k.cyl(0.12 * s, 0.08 * s, 0.95 * s, 6, x, y, z, P.woodDark, { top: P.wood });
  k.ball(0.78 * s, x, y + 1.3 * s, z, lo, { top: hi, sy: 0.9, ry: k.rand() * 3 });
  k.ball(0.52 * s, x + 0.42 * s, y + 1.02 * s, z + 0.2 * s, lo, { top: hi, ry: k.rand() * 3 });
  k.ball(0.46 * s, x - 0.36 * s, y + 1.08 * s, z - 0.26 * s, lo, { top: hi, ry: k.rand() * 3 });
}
function pine(k: Kit, x: number, y: number, z: number, s = 1) {
  k.cyl(0.1 * s, 0.07 * s, 0.6 * s, 6, x, y, z, P.woodDark);
  k.cone(0.72 * s, 1.0 * s, 7, x, y + 0.4 * s, z, P.pine, { top: P.pineHi, ry: k.rand() * 3 });
  k.cone(0.56 * s, 0.9 * s, 7, x, y + 0.98 * s, z, P.pine, { top: P.pineHi, ry: k.rand() * 3 });
  k.cone(0.38 * s, 0.8 * s, 7, x, y + 1.52 * s, z, P.pine, { top: P.pineHi, ry: k.rand() * 3 });
}
function bush(k: Kit, x: number, y: number, z: number, s = 1, c = P.leaf, hi = P.leafHi) {
  k.ball(0.38 * s, x, y + 0.2 * s, z, c, { top: hi, sy: 0.75, ry: k.rand() * 3 });
}
function rockProp(k: Kit, x: number, y: number, z: number, s = 1) {
  k.ball(0.4 * s, x, y + 0.12 * s, z, P.stoneDark, { top: P.stone, detail: 0, sy: 0.7, ry: k.rand() * 3 });
}
function person(k: Kit, x: number, z: number, c: number) {
  k.cyl(0.08, 0.05, 0.27, 6, x, 0, z, c);
  k.ball(0.075, x, 0.35, z, 0xe9bd98, { detail: 0, ao: 1 });
}
function fence(k: Kit, x1: number, z1: number, x2: number, z2: number, c = P.wood, h = 0.5) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const n = Math.max(1, Math.round(len / 0.7));
  const ry = Math.atan2(x2 - x1, z2 - z1);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    k.box(0.08, h, 0.08, x1 + (x2 - x1) * t, 0, z1 + (z2 - z1) * t, c);
  }
  const mx = (x1 + x2) / 2;
  const mz = (z1 + z2) / 2;
  k.box(0.04, 0.05, len, mx, h * 0.82, mz, c, { ry });
  k.box(0.04, 0.05, len, mx, h * 0.42, mz, c, { ry });
}
function path(k: Kit, x1: number, z1: number, x2: number, z2: number, w = 0.7, c = P.dust) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  k.box(w, 0.04, len, (x1 + x2) / 2, 0, (z1 + z2) / 2, c, { ry: Math.atan2(x2 - x1, z2 - z1), ao: 1, jit: 0.02 });
}
function lamp(k: Kit, x: number, z: number, c = P.amber) {
  k.box(0.06, 1.2, 0.06, x, 0, z, P.ink);
  k.ball(0.11, x, 1.28, z, c, { L: "glow", detail: 0 });
  k.spark(x, 1.28, z, c, 1.6, 0.05);
}
function lanterns(k: Kit, a: number[], b: number[], n: number, cols: number[], sag = 0.35) {
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1);
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
    const z = a[2] + (b[2] - a[2]) * t;
    const c = cols[i % cols.length];
    k.ball(0.11, x, y, z, c, { L: "glow", detail: 0, sy: 1.2 });
    k.spark(x, y, z, c, 1.0, 0.1);
  }
}
/** window grid on a w x d box centred on the local origin */
function windows(
  k: Kit,
  w: number,
  d: number,
  y0: number,
  rows: number,
  colsW: number,
  colsD: number,
  o: { ww?: number; wh?: number; gap?: number; lit?: number; faces?: string } = {},
) {
  const ww = o.ww ?? 0.26;
  const wh = o.wh ?? 0.34;
  const gap = o.gap ?? 0.6;
  const litP = o.lit ?? 0.6;
  const faces = o.faces ?? "fblr";
  for (const face of faces) {
    const along = face === "f" || face === "b" ? w : d;
    const cols = face === "f" || face === "b" ? colsW : colsD;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = ((c + 0.5) / cols - 0.5) * along * 0.86;
        const y = y0 + r * gap;
        const lit = k.rand() < litP;
        const col = lit ? LIT[Math.floor(k.rand() * LIT.length)] : P.glass;
        const opt = { L: "glow" as const, keep: lit ? 0 : 1 };
        let px = u;
        let pz = d / 2 + 0.012;
        if (face === "b") pz = -pz;
        if (face === "r" || face === "l") {
          px = (w / 2 + 0.012) * (face === "r" ? 1 : -1);
          pz = u;
          k.box(0.05, wh, ww, px, y, pz, col, opt);
        } else k.box(ww, wh, 0.05, px, y, pz, col, opt);
        if (lit && k.rand() < 0.2) k.spark(px, y + wh / 2, pz, col, 1.3, 0);
      }
    }
  }
}
/** little house at the local origin, door on +z */
function house(k: Kit, w: number, h: number, d: number, wall: number, roof: number, roofH = 0.7) {
  k.box(w, h, d, 0, 0, 0, wall, { top: mixHex(wall, 0xffffff, 0.25) });
  k.gable(d + 0.3, roofH, w + 0.34, 0, h, 0, roof, { ry: HALF, top: mixHex(roof, 0xffffff, 0.18) });
  k.box(0.3, 0.56, 0.06, 0, 0, d / 2 + 0.01, P.woodDark);
  windows(k, w, d, h * 0.42, 1, 2, 1, { lit: 0.8, faces: "fblr", ww: 0.26, wh: 0.3 });
}
function torii(k: Kit) {
  const v = P.vermilion;
  for (const s of [-1, 1]) {
    k.cyl(0.26, 0.24, 0.22, 8, s * 1.2, 0, 0, P.ink);
    k.cyl(0.17, 0.14, 3.05, 8, s * 1.2, 0.2, 0, v, { top: 0xf2603f, rz: s * 0.035 });
  }
  k.box(2.9, 0.17, 0.2, 0, 2.38, 0, v);
  k.box(0.16, 0.52, 0.16, 0, 2.55, 0, v);
  k.box(3.4, 0.24, 0.38, 0, 3.12, 0, v, { top: 0xf2603f });
  k.box(3.7, 0.12, 0.46, 0, 3.36, 0, P.ink);
}
function camel(k: Kit) {
  const c = 0xc99358;
  k.box(0.9, 0.42, 0.36, 0, 0.55, 0, c, { top: 0xdcaa70 });
  k.ball(0.25, -0.05, 1.02, 0, c, { top: 0xdcaa70 });
  k.box(0.16, 0.62, 0.16, 0.5, 0.72, 0, c, { rz: -0.45 });
  k.box(0.3, 0.16, 0.17, 0.86, 1.26, 0, c);
  for (const [x, z] of [[-0.34, 0.12], [-0.34, -0.12], [0.34, 0.12], [0.34, -0.12]]) k.box(0.09, 0.56, 0.09, x, 0, z, 0xb07e48);
  k.box(0.42, 0.06, 0.4, -0.05, 0.97, 0, P.red);
}

/* ---------- moving parts, built at their own origin ---------- */

function trainParts(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const wheel = (k: Kit, z: number) => {
    for (const s of [-1, 1]) k.cyl(0.17, 0.17, 0.08, 10, s * 0.4 + (s > 0 ? 0.08 : 0), 0.17, z, P.ink, { rz: HALF });
  };
  {
    const k = new Kit(31);
    k.box(0.84, 0.3, 1.7, 0, 0.14, 0, P.ink);
    k.cyl(0.33, 0.33, 0.95, 12, 0, 0.72, -0.12, P.teal, { rx: HALF, top: 0x4fb5a8 });
    k.box(0.82, 0.78, 0.66, 0, 0.42, -0.5, P.tealDark, { top: P.teal });
    k.box(0.94, 0.08, 0.8, 0, 1.2, -0.5, P.cream);
    k.cyl(0.1, 0.15, 0.36, 8, 0, 1.0, 0.5, P.ink);
    k.box(0.5, 0.06, 0.16, 0, 0.42, 0.9, P.vermilion);
    k.ball(0.1, 0, 0.72, 0.86, P.amber, { L: "glow", detail: 0 });
    for (const z of [-0.55, 0, 0.55]) wheel(k, z);
    out.push(k.geometry("solid"));
  }
  const cars = [P.cream, P.vermilion, P.cream];
  cars.forEach((c, i) => {
    const k = new Kit(40 + i);
    k.box(0.8, 0.22, 1.42, 0, 0.14, 0, P.ink);
    k.box(0.8, 0.62, 1.36, 0, 0.36, 0, c, { top: mixHex(c, 0xffffff, 0.25) });
    k.box(0.9, 0.09, 1.46, 0, 0.98, 0, P.tealDark);
    for (const s of [-1, 1]) for (const z of [-0.4, 0, 0.4]) k.box(0.04, 0.24, 0.26, s * 0.4, 0.6, z, P.glass);
    for (const z of [-0.45, 0.45]) wheel(k, z);
    out.push(k.geometry("solid"));
  });
  return out;
}

function balloonPart(): THREE.BufferGeometry {
  const k = new Kit(77);
  const prof = [
    [0.02, 2.05], [1.0, 1.8], [1.72, 1.15], [1.98, 0.2], [1.72, -0.75], [1.1, -1.55], [0.5, -2.05], [0.42, -2.25],
  ];
  const SEG = 12;
  for (let s = 0; s < SEG; s++) {
    const a0 = (s / SEG) * TAU;
    const a1 = ((s + 1) / SEG) * TAU;
    const col = s % 2 ? P.cream : P.vermilion;
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i];
      const [r1, y1] = prof[i + 1];
      const A = [Math.cos(a0) * r0, y0, Math.sin(a0) * r0];
      const B = [Math.cos(a1) * r0, y0, Math.sin(a1) * r0];
      const Cc = [Math.cos(a0) * r1, y1, Math.sin(a0) * r1];
      const Dd = [Math.cos(a1) * r1, y1, Math.sin(a1) * r1];
      const out = [Math.cos((a0 + a1) / 2), (y0 + y1) / 4, Math.sin((a0 + a1) / 2)];
      const shade = mixHex(col, 0x6a4a7a, smooth(0.5, -2.2, (y0 + y1) / 2) * 0.45);
      k.tri(A, Cc, B, shade, 0.03, out);
      k.tri(B, Cc, Dd, shade, 0.03, out);
    }
  }
  k.box(0.62, 0.5, 0.62, 0, -3.6, 0, P.wood, { top: 0xb98758 });
  k.box(0.7, 0.07, 0.7, 0, -3.12, 0, P.woodDark);
  for (const [x, z] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) k.box(0.025, 0.95, 0.025, x, -3.1, z, P.ink);
  k.box(0.03, 3.5, 0.03, 0, -7.1, 0, P.woodDark);
  return k.geometry("solid");
}

function ferrisPart(): { solid: THREE.BufferGeometry; glow: THREE.BufferGeometry } {
  const k = new Kit(55);
  const R = 2.35;
  for (const z of [-0.22, 0.22]) {
    k.torus(R, 0.05, 0, 0, z, P.cream);
    k.torus(R * 0.55, 0.035, 0, 0, z, P.cream);
  }
  const cols = [P.vermilion, P.gold, P.teal, P.pink2, 0x6f8fe0, P.cream, P.vermilion, P.gold, P.teal, P.pink2];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    k.box(0.05, R, 0.05, 0, 0, 0, P.cream, { rz: a, ao: 1 });
    const x = -Math.sin(a) * R;
    const y = Math.cos(a) * R;
    k.box(0.06, 0.06, 0.5, x, y - 0.03, 0, P.ink);
    k.ball(0.26, x, y, 0, cols[i], { top: mixHex(cols[i], 0xffffff, 0.35), sy: 0.9 });
    k.ball(0.07, x, y - 0.3, 0, P.amber, { L: "glow", detail: 0 });
  }
  k.cyl(0.2, 0.2, 0.7, 10, 0, 0, -0.35, P.gold, { rx: HALF });
  return { solid: k.geometry("solid"), glow: k.geometry("glow") };
}

function ringPart(): { solid: THREE.BufferGeometry; glow: THREE.BufferGeometry } {
  const k = new Kit(66);
  const cols = [0x5fe0d0, P.amber, P.pink2, 0x9fb6ff, P.cream];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const x = Math.cos(a) * 1.55;
    const z = Math.sin(a) * 1.55;
    k.box(0.42, 0.42, 0.42, x, -0.21 + (i % 2) * 0.25, z, cols[i], { top: mixHex(cols[i], 0xffffff, 0.3), ry: -a });
    k.box(0.2, 0.05, 0.2, x, 0.24 + (i % 2) * 0.25, z, P.white, { L: "glow", ry: -a });
  }
  k.torus(1.55, 0.025, 0, 0.05, 0, P.gold, { rx: HALF });
  return { solid: k.geometry("solid"), glow: k.geometry("glow") };
}

function cloudsPart(count: number): THREE.BufferGeometry {
  const k = new Kit(909);
  const puff = (cx: number, cy: number, cz: number, s: number) => {
    const n = 5 + Math.floor(k.rand() * 4);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5;
      const r = s * (0.55 + 0.5 * (1 - Math.abs(t) * 1.6) + k.rand() * 0.2);
      k.ball(Math.max(r, s * 0.3), cx + t * s * 3.4, cy + r * 0.45 + k.rand() * s * 0.2, cz + (k.rand() - 0.5) * s * 0.9, 0xffffff, {
        smooth: true,
        detail: 2,
        sy: 0.72,
        ao: 1,
        jit: 0,
      });
    }
  };
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + k.rand() * 0.5;
    const rad = 130 + k.rand() * 190;
    puff(Math.cos(a) * rad, 2 + k.rand() * 62, Math.sin(a) * rad, 7 + k.rand() * 11);
  }
  // low drifts between the islands and the sea
  const low = [[-58, -9, -22, 4], [52, -11, 30, 5], [-8, -12, 52, 4.5], [58, -8, -38, 4], [-52, -12, 44, 5], [4, -13, -36, 4]];
  for (const [x, y, z, s] of low) puff(x, y, z, s);
  return k.geometry("solid");
}

/* ---------- the world ---------- */

export type World = ReturnType<typeof buildWorld>;

export function buildWorld(lite = false) {
  const k = new Kit(2027);
  const I = ISLES;

  /* rail loop */
  const curve = new THREE.CatmullRomCurve3(
    TRACK.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    true,
    "centripetal",
  );
  curve.arcLengthDivisions = 1400;
  const N = 780;
  const pts = curve.getSpacedPoints(N);
  const railLen = curve.getLength();
  const seg = railLen / N;
  const isles = Object.values(I) as Isle[];
  const tan = (i: number) =>
    new THREE.Vector3().subVectors(pts[(i + 1) % N], pts[(i - 1 + N) % N]).setY(0).normalize();
  const nearTrack = (x: number, z: number, d: number) => {
    for (let i = 0; i < N; i += 2) if (Math.hypot(pts[i].x - x, pts[i].z - z) < d) return true;
    return false;
  };
  const nearest = (x: number, z: number) => {
    let best = 0;
    let bd = 1e9;
    for (let i = 0; i < N; i++) {
      const d = Math.hypot(pts[i].x - x, pts[i].z - z);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  for (let i = 0; i < N; i++) {
    const p = pts[i];
    const t = tan(i);
    const ry = Math.atan2(t.x, t.z);
    const sx = t.z;
    const sz = -t.x;
    const land = isles.some((s) => inside(s, p.x, p.z, 0.99));
    k.box(1.02, 0.06, 0.16, p.x, p.y + 0.05, p.z, P.woodDark, { ry, jit: 0.1 });
    for (const s of [-1, 1]) k.box(0.06, 0.07, seg * 1.08, p.x + sx * 0.3 * s, p.y + 0.1, p.z + sz * 0.3 * s, P.steel, { ry, jit: 0.02 });
    if (land) {
      k.box(1.34, 0.06, seg * 1.1, p.x, p.y, p.z, P.gravel, { ry, ao: 1, jit: 0.06 });
    } else {
      k.box(1.56, 0.14, seg * 1.1, p.x, p.y - 0.1, p.z, P.wood, { ry, jit: 0.09 });
      for (const s of [-1, 1]) {
        k.box(0.05, 0.05, seg * 1.08, p.x + sx * 0.74 * s, p.y + 0.5, p.z + sz * 0.74 * s, P.woodDark, { ry });
        if (i % 3 === 0) k.box(0.08, 0.56, 0.08, p.x + sx * 0.74 * s, p.y - 0.04, p.z + sz * 0.74 * s, P.woodDark);
      }
      if (i % 5 === 0) {
        k.box(1.5, 0.12, 0.12, p.x, p.y - 0.62, p.z, P.woodDark, { ry });
        for (const s of [-1, 1]) k.box(0.1, 0.55, 0.1, p.x + sx * 0.6 * s, p.y - 0.6, p.z + sz * 0.6 * s, P.woodDark);
      }
      if (i % 12 === 0) {
        const s = (i / 12) % 2 ? 1 : -1;
        k.box(0.05, 0.5, 0.05, p.x + sx * 0.74 * s, p.y + 0.5, p.z + sz * 0.74 * s, P.ink);
        k.ball(0.1, p.x + sx * 0.74 * s, p.y + 1.06, p.z + sz * 0.74 * s, P.amber, { L: "glow", detail: 0 });
        k.spark(p.x + sx * 0.74 * s, p.y + 1.06, p.z + sz * 0.74 * s, P.amber, 1.3, 0.04);
      }
    }
  }

  /* island bodies */
  const lawn = (a: number, b: number, s = 0.32) => (lx: number, lz: number) => mixHex(a, b, vnoise(lx * s + 9, lz * s + 4));

  const tokyoLawn = lawn(0x8cc977, 0x6db56a);
  island(k, I.tokyo, (lx, lz) => ({
    h: 0,
    c: lx > -5.4 && lx < 3.6 && lz > 0.3 && lz < 6 ? 0xcdc5b6 : tokyoLawn(lx, lz),
  }));

  const duneH = (lx: number, lz: number) => {
    const f = Math.hypot(lx, lz) / I.dunes.r;
    const a = smooth(0.92, 0.45, f) * smooth(3.4, 0.2, lz);
    return a * (1.5 * Math.sin(lx * 0.5 + lz * 0.22 + 0.6) ** 2 + 0.9 * Math.sin(lz * 0.55 - lx * 0.18 + 1.2) ** 2);
  };
  island(
    k,
    I.dunes,
    (lx, lz) => {
      const h = duneH(lx, lz);
      return { h, c: mixHex(P.sand2, P.sand, Math.min(1, h / 1.7 + vnoise(lx * 0.5, lz * 0.5) * 0.35)) };
    },
    { lip: P.sandDark, rock: [0xd9a56f, 0xb7805a, 0x8a5d62, 0x5a4264] },
  );

  const campusLawn = lawn(P.grass, P.grass2);
  island(k, I.campus, (lx, lz) => {
    const fest = ((lx - 3.5) / 6.6) ** 2 + ((lz - 7.4) / 4.3) ** 2 < 1;
    const plaza = Math.abs(lx) < 5.6 && lz > -1.6 && lz < 1.2;
    return { h: 0, c: fest ? 0xe4cc93 : plaza ? 0xd4ccbd : campusLawn(lx, lz) };
  });

  const lightLawn = lawn(0x86c27a, 0x5fa873, 0.45);
  island(k, I.light, (lx, lz) => ({
    h: 0,
    c: vnoise(lx * 0.6 + 3, lz * 0.6) > 0.68 ? P.stone : lightLawn(lx, lz),
  }));

  const postLawn = lawn(0x9bd070, 0x7dbf62);
  island(k, I.post, (lx, lz) => ({
    h: 0,
    c: Math.hypot(lx + 1.2, lz - 0.6) < 3.3 ? 0xddd0b8 : postLawn(lx, lz),
  }));

  const worksLawn = lawn(0xa6c86e, 0x86b25c);
  island(k, I.works, (lx, lz) => ({
    h: 0,
    c: Math.abs(lx + 3) < 3.5 && Math.abs(lz + 2.2) < 3.5 ? 0xd0c19f : worksLawn(lx, lz),
  }));

  const groveLawn = lawn(0x80c868, 0x5fb05c);
  island(k, I.grove, (lx, lz) => ({
    h: 0,
    c: lx > -5.4 && lx < 5.4 && lz > -6.6 && lz < 1.8 ? 0x86c96a : groveLawn(lx, lz),
  }));
  island(k, I.hush, (lx, lz) => ({ h: 0, c: mixHex(0x8fca78, 0x6fb46a, vnoise(lx, lz)) }));
  island(k, I.dock, (lx, lz) => ({ h: 0, c: mixHex(0x93cc6c, 0x74b85e, vnoise(lx, lz)) }));

  const far: [number, number, number, number][] = [
    [-98, 6, -66, 6], [74, 12, -98, 8], [124, 3, -22, 5], [-124, 9, 26, 7], [-58, 14, -128, 9], [108, 5, 72, 6], [12, 10, -150, 10],
  ];
  far.forEach(([x, y, z, r], i) => {
    const isle = { x, y, z, r, seed: 100 + i * 7 };
    island(k, isle, (lx, lz) => ({ h: 0, c: mixHex(0x8cc977, 0x6db56a, vnoise(lx * 0.4, lz * 0.4)) }));
    for (let j = 0; j < 3 + (i % 3); j++) {
      const a = k.rand() * TAU;
      const rr = k.rand() * r * 0.6;
      (j % 2 ? pine : treeRound)(k, x + Math.cos(a) * rr, y, z + Math.sin(a) * rr, 1.2 + k.rand());
    }
  });

  /* ============ Tokyo ============ */
  const T = I.tokyo;
  k.push(T.x, T.y, T.z);
  k.cone(4.3, 5.7, 9, -4.7, 0, -4.4, 0x5f7fb8, { top: 0x93acda });
  k.cone(1.8, 2.45, 9, -4.7, 3.4, -4.4, 0xeef3ff, { top: 0xffffff, ao: 0.96 });
  const towers: [number, number, number, number, number][] = [
    [-4.2, 1.6, 1.5, 3.2, 0x3f4a73], [-2.6, 1.6, 1.4, 4.5, P.plum], [-1.0, 1.6, 1.5, 2.8, 0xf2e6d0], [0.6, 1.6, 1.4, 3.9, 0x2f4858], [2.1, 1.6, 1.3, 2.6, 0x6a4a6a],
    [-4.0, 4.7, 1.6, 2.6, 0xe9dcc6], [-2.3, 4.7, 1.4, 3.6, 0x33416b], [-0.7, 4.7, 1.5, 2.4, 0x7a4d63], [0.9, 4.7, 1.5, 3.1, 0x3d5a6c], [2.3, 4.7, 1.1, 2.2, 0xf0e2cc],
  ];
  const neon = [P.neonPink, P.neonCyan, P.neonYellow, P.neonGreen, 0xff7a3c];
  towers.forEach(([x, z, w, h, c], i) => {
    const front = z > 3;
    k.push(x, 0, z);
    k.box(w, h, 1.5, 0, 0, 0, c, { top: mixHex(c, 0xffffff, 0.2) });
    k.box(w + 0.1, 0.1, 1.6, 0, h, 0, mixHex(c, 0x000000, 0.25));
    windows(k, w, 1.5, 0.75, Math.floor((h - 0.8) / 0.62), 3, 2, { faces: front ? "flr" : "blr", lit: 0.62, ww: 0.22, wh: 0.3, gap: 0.62 });
    // sign boards hanging over the alley
    const s = front ? -1 : 1;
    const nc = neon[i % neon.length];
    k.box(0.09, 1.1 + (i % 3) * 0.3, 0.36, w / 2 - 0.2, 1.05, s * 0.95, nc, { L: "glow" });
    k.spark(w / 2 - 0.2, 1.7, s * 0.95, nc, 2.2, 0.16);
    if (front) {
      const nc2 = neon[(i + 2) % neon.length];
      k.box(0.62, 0.32, 0.06, -0.1, 0.2, 0.79, nc2, { L: "glow" });
      k.spark(-0.1, 0.36, 0.86, nc2, 1.6, 0.14);
      k.box(0.34, 0.5, 0.05, 0.3, 0, 0.76, P.ink);
    }
    if (i % 2 === 0) k.cyl(0.26, 0.26, 0.45, 8, -0.25, h + 0.1, 0.2, P.stoneDark);
    else k.box(0.4, 0.22, 0.3, 0.2, h + 0.1, -0.3, P.stone);
    if (i === 1 || i === 6) {
      k.box(0.05, 1.1, 0.05, 0.3, h + 0.1, 0.3, P.ink);
      k.spark(0.3, h + 1.25, 0.3, 0xff4a4a, 1.2, 0.3);
    }
    k.pop();
  });
  lanterns(k, [3.05, 2.1, 1.7], [3.05, 2.1, 4.6], 5, [0xff5a3c, 0xffb347], 0.3);
  lanterns(k, [-5.0, 2.1, 1.7], [-5.0, 2.1, 4.6], 4, [0xff5a3c, 0xffb347], 0.3);
  for (const [x, z, c] of [[-3.3, 3.1, P.neonCyan], [-0.2, 3.2, P.cream], [1.6, 3.0, P.pink2], [3.9, 3.9, P.navy]] as const) person(k, x, z, c);
  // tower
  k.frus(1.7, 1.02, 1.7, 3.2, 0, -5.6, P.vermilion, { top: 0xf2603f });
  k.frus(1.02, 0.58, 1.6, 3.2, 1.7, -5.6, 0xf7efe4);
  k.box(0.95, 0.24, 0.95, 3.2, 3.3, -5.6, P.vermilion);
  k.frus(0.56, 0.2, 2.1, 3.2, 3.54, -5.6, P.vermilion, { top: 0xf7efe4 });
  k.box(0.06, 1.4, 0.06, 3.2, 5.64, -5.6, P.stone);
  k.spark(3.2, 7.1, -5.6, 0xff4a4a, 1.6, 0.35);
  k.spark(3.2, 3.5, -5.6, P.amber, 3.2, 0);
  // cherry tree
  k.cyl(0.3, 0.2, 1.4, 6, 4.0, 0, 0.9, 0x5a3a33, { rz: 0.1 });
  k.cyl(0.14, 0.09, 1.1, 5, 3.9, 1.2, 0.9, 0x5a3a33, { rz: 0.7 });
  k.cyl(0.14, 0.09, 1.1, 5, 3.9, 1.2, 0.9, 0x5a3a33, { rz: -0.6, ry: 0.8 });
  const blossom: [number, number, number, number][] = [
    [3.9, 2.9, 0.9, 1.35], [2.9, 2.5, 1.2, 0.95], [4.9, 2.5, 0.6, 1.0], [3.7, 2.4, 2.0, 0.9], [4.2, 2.5, -0.2, 0.95], [3.2, 3.3, 0.4, 0.8], [4.6, 3.3, 1.3, 0.8],
  ];
  for (const [x, y, z, r] of blossom) k.ball(r, x, y, z, P.pink2, { top: P.blossom, sy: 0.82, ry: k.rand() * 3 });
  const petals = k.w(3.9, 2.2, 0.9);
  // home
  k.push(-6.9, 0, 2.4, 0.5);
  k.box(1.8, 1.15, 1.45, 0, 0, 0, 0xf4e8d2);
  k.frus(2.5, 1.1, 0.62, 0, 1.15, 0, 0x2f5f73, { dz: 0.78, top: 0x4b8496 });
  k.box(0.3, 0.6, 0.06, 0.4, 0, 0.74, P.woodDark);
  windows(k, 1.8, 1.45, 0.42, 1, 2, 1, { lit: 1, faces: "fr" });
  k.spark(0, 0.7, 0.9, P.amber, 2.6, 0);
  k.pop();
  // stone lantern and a vending machine
  k.cyl(0.14, 0.1, 0.5, 6, -5.6, 0, 5.2, P.stoneDark);
  k.box(0.3, 0.26, 0.3, -5.6, 0.5, 5.2, P.amber, { L: "glow" });
  k.frus(0.5, 0.1, 0.22, -5.6, 0.76, 5.2, P.stoneDark);
  k.spark(-5.6, 0.63, 5.2, P.amber, 1.5, 0.05);
  k.box(0.42, 0.9, 0.36, 3.5, 0, 5.2, 0xf4f1ea);
  k.box(0.04, 0.5, 0.28, 3.73, 0.3, 5.2, P.neonCyan, { L: "glow" });
  k.spark(3.8, 0.55, 5.2, P.neonCyan, 1.4, 0.1);
  for (const [x, z, s] of [[-8.3, -1.2, 1.1], [-1.2, -6.8, 1.2], [0.4, -3.6, 0.9], [6.2, -4.2, 1.0], [-7.4, 5.6, 1.0], [-2.4, 7.6, 0.9], [0.8, 7.9, 0.8]]) pine(k, x, 0, z, s);
  for (const [x, z] of [[1.4, -6.6], [-0.8, -1.2], [5.6, -1.6], [-8.2, 0.8]]) bush(k, x, 0, z, 1.1);
  k.pop();
  {
    const i = nearest(-28.5, 1);
    const t = tan(i);
    k.push(pts[i].x, pts[i].y, pts[i].z, Math.atan2(t.x, t.z), 1.12);
    torii(k);
    k.pop();
  }

  /* ============ Rajasthan dunes ============ */
  const Dn = I.dunes;
  k.push(Dn.x, Dn.y, Dn.z);
  {
    const fy = duneH(-1.5, -3.6) - 0.35;
    k.push(-1.5, fy, -3.6);
    const ss = 0xe2a66c;
    const sh = 0xf2c48c;
    k.box(7.0, 0.7, 5.0, 0, -0.2, -0.4, P.sand2, { top: P.sand });
    k.box(5.0, 2.2, 1.5, 0, 0.5, 0.6, ss, { top: sh });
    for (let i = 0; i < 9; i++) k.box(0.3, 0.26, 0.3, -2.2 + i * 0.55, 2.7, 1.2, sh);
    k.box(1.0, 1.25, 0.1, 0, 0.5, 1.36, 0x5b3a2e);
    k.cyl(0.5, 0.5, 0.1, 14, 0, 1.75, 1.3, 0x5b3a2e, { rx: HALF });
    k.box(1.3, 0.5, 0.4, 0, 2.05, 1.5, sh);
    k.box(0.5, 0.32, 0.05, 0, 2.14, 1.72, LIT[0], { L: "glow", keep: 0 });
    k.dome(0.66, 0, 2.55, 1.5, 0xfbe8d2, { sy: 0.55 });
    for (const s of [-1, 1]) {
      k.cyl(0.82, 0.72, 2.9, 10, s * 2.75, 0.5, 0.9, ss, { top: sh });
      k.cyl(0.84, 0.84, 0.14, 10, s * 2.75, 3.4, 0.9, sh);
      for (const [x, z] of [[0.42, 0.42], [-0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]]) k.box(0.08, 0.55, 0.08, s * 2.75 + x, 3.54, 0.9 + z, 0xfbe8d2);
      k.dome(0.72, s * 2.75, 4.09, 0.9, 0xfbe8d2, { sy: 0.7 });
      k.ball(0.08, s * 2.75, 4.68, 0.9, P.gold, { detail: 0, ao: 1 });
      k.box(0.3, 0.44, 0.05, s * 2.75, 1.7, 1.72, LIT[1], { L: "glow", keep: 0 });
    }
    k.box(3.4, 3.0, 1.9, 0, 0.5, -1.4, 0xe8a07a, { top: 0xf4bd98 });
    windows(k, 3.4, 1.9, 1.6, 2, 4, 2, { faces: "lr", lit: 0.7 });
    for (let i = 0; i < 4; i++) k.box(0.3, 0.46, 0.05, -1.05 + i * 0.7, 2.7, -0.44, LIT[i % 4], { L: "glow", keep: 0 });
    k.dome(0.95, 0, 3.5, -1.4, 0xfbe8d2, { sy: 0.85 });
    k.ball(0.1, 0, 4.4, -1.4, P.gold, { detail: 0, ao: 1 });
    for (const s of [-1, 1]) k.dome(0.45, s * 1.25, 3.5, -1.4, 0xfbe8d2, { sy: 0.8 });
    k.box(0.05, 1.2, 0.05, 1.5, 3.5, -0.6, P.ink);
    k.box(0.55, 0.3, 0.03, 1.8, 4.36, -0.6, 0xff9a3c);
    k.spark(0, 1.2, 1.9, P.amber, 3.4, 0);
    k.pop();
  }
  {
    const y = duneH(5, -3.8);
    k.box(1.5, 0.22, 1.5, 5, y - 0.05, -3.8, P.sand);
    for (const [x, z] of [[0.55, 0.55], [-0.55, 0.55], [0.55, -0.55], [-0.55, -0.55]]) k.box(0.1, 0.9, 0.1, 5 + x, y + 0.17, -3.8 + z, 0xfbe8d2);
    k.box(1.5, 0.12, 1.5, 5, y + 1.07, -3.8, 0xf2c48c);
    k.dome(0.7, 5, y + 1.19, -3.8, 0xfbe8d2, { sy: 0.75 });
  }
  for (const [x, z, ry, s] of [[3.0, 1.0, -0.6, 1.25], [4.5, 0.2, -0.3, 1.0]]) {
    k.push(x, duneH(x, z), z, ry, s);
    camel(k);
    k.pop();
  }
  for (const [x, z, s] of [[-6.2, -1.5, 1.2], [6.6, -0.4, 1.0], [-4.6, -7.2, 1.1], [2.4, -7.6, 0.9], [-7.4, 2.4, 0.9]]) {
    const y = duneH(x, z);
    k.cyl(0.11 * s, 0.07 * s, 1.15 * s, 6, x, y, z, 0x7a5a40, { rz: 0.08 });
    k.ball(0.95 * s, x, y + 1.3 * s, z, 0x7f9c52, { top: 0xa9c06c, sy: 0.36, ry: k.rand() * 3 });
    k.ball(0.55 * s, x + 0.5 * s, y + 1.12 * s, z + 0.2, 0x7f9c52, { top: 0xa9c06c, sy: 0.4 });
  }
  for (let i = 0; i < 12; i++) {
    const a = k.rand() * TAU;
    const r = k.rand() * 7.6;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (nearTrack(Dn.x + x, Dn.z + z, 1.5) || Math.hypot(x + 1.5, z + 3.6) < 4.3) continue;
    k.ball(0.22, x, duneH(x, z) + 0.1, z, 0xb7b06a, { top: 0xd4cc82, detail: 0, sy: 0.7 });
  }
  k.pop();

  /* ============ Campus ============ */
  const Cp = I.campus;
  k.push(Cp.x, Cp.y, Cp.z);
  k.push(0, 0, -4.2);
  {
    const wall = 0xfaf0dc;
    const trim = P.terracotta;
    k.box(10.8, 0.25, 4.4, 0, 0, 0, P.stone);
    k.box(3.0, 0.13, 0.7, 0, 0, 2.4, P.stone);
    for (const s of [-1, 1]) {
      k.box(4.1, 2.3, 2.7, s * 3.2, 0.25, 0, wall, { top: 0xffffff });
      k.box(4.3, 0.2, 2.9, s * 3.2, 2.55, 0, trim);
      k.push(s * 3.2, 0, 0);
      windows(k, 4.1, 2.7, 0.75, 2, 6, 3, { faces: "fb" + (s > 0 ? "r" : "l"), lit: 0.55, gap: 0.85 });
      k.pop();
    }
    k.box(2.7, 3.0, 3.1, 0, 0.25, 0, wall, { top: 0xffffff });
    k.box(2.9, 0.2, 3.3, 0, 3.25, 0, trim);
    k.box(0.8, 1.3, 0.08, 0, 0.25, 1.56, P.woodDark);
    k.cyl(0.4, 0.4, 0.08, 12, 0, 1.55, 1.52, P.woodDark, { rx: HALF });
    for (let i = 0; i < 10; i++) {
      const x = -4.95 + i * 1.1;
      if (Math.abs(x) < 0.9) continue;
      k.cyl(0.12, 0.1, 2.1, 8, x, 0.25, 1.75, 0xfffaf0);
    }
    k.box(10.6, 0.22, 0.5, 0, 2.35, 1.75, 0xfffaf0);
    // clock tower
    k.box(1.55, 5.6, 1.55, 0, 3.45, 0, wall, { top: 0xffffff });
    k.box(1.85, 0.2, 1.85, 0, 9.05, 0, trim);
    for (let i = 0; i < 4; i++) {
      const a = i * HALF;
      const fx = Math.sin(a);
      const fz = Math.cos(a);
      k.cyl(0.52, 0.52, 0.07, 18, fx * 0.75, 8.0, fz * 0.75, 0xfff3d0, { L: "glow", rx: HALF, ry: a });
      k.box(0.05, 0.36, 0.03, fx * 0.83, 8.0, fz * 0.83, P.ink, { ry: a, rz: 0.5 });
      k.box(0.05, 0.26, 0.03, fx * 0.83, 8.0, fz * 0.83, P.ink, { ry: a, rz: -1.2 });
      k.box(0.2, 0.9, 0.06, fx * 0.79, 4.3, fz * 0.79, LIT[i], { L: "glow", keep: 0, ry: a });
      k.box(0.2, 0.9, 0.06, fx * 0.79, 5.9, fz * 0.79, LIT[(i + 1) % 4], { L: "glow", keep: 0, ry: a });
      k.box(0.34, 0.5, 0.06, fx * 0.66, 9.45, fz * 0.66, LIT[2], { L: "glow", keep: 0, ry: a });
    }
    k.box(1.25, 0.9, 1.25, 0, 9.25, 0, wall);
    k.box(1.5, 0.14, 1.5, 0, 10.15, 0, trim);
    k.dome(0.72, 0, 10.29, 0, 0xfffaf0, { sy: 1.05 });
    k.cyl(0.05, 0.02, 0.9, 6, 0, 11.0, 0, P.gold);
    k.ball(0.11, 0, 11.9, 0, P.gold, { detail: 0, ao: 1 });
    k.spark(0, 8.0, 0.9, 0xffe6ae, 4.2, 0.05);
    k.spark(0, 1.4, 2.3, P.amber, 4.0, 0);
  }
  k.pop();
  // Wall Street Club
  k.push(7.4, 0, 1.2, -0.25);
  k.box(2.6, 0.2, 2.0, 0, 0, 0, P.stone);
  k.box(2.1, 1.35, 1.4, 0, 0.2, -0.1, 0xf6efe2);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) k.cyl(0.09, 0.08, 1.35, 8, x, 0.2, 0.78, 0xffffff);
  k.box(2.4, 0.14, 1.9, 0, 1.55, 0, 0xffffff);
  k.gable(2.4, 0.55, 1.9, 0, 1.69, 0, 0xe9e0cf);
  k.box(0.06, 1.0, 0.06, 1.75, 0, 0.7, P.ink);
  k.box(1.1, 0.72, 0.07, 1.75, 0.95, 0.7, 0x1c2742);
  for (const [x, y, rz] of [[-0.3, 1.15, -0.7], [0, 1.3, 0.9], [0.3, 1.42, -0.8]]) k.box(0.05, 0.36, 0.04, 1.75 + x, y, 0.75, P.neonGreen, { L: "glow", rz });
  k.spark(1.75, 1.3, 0.8, P.neonGreen, 1.6, 0.08);
  windows(k, 2.1, 1.4, 0.6, 1, 3, 1, { faces: "lr", lit: 0.7 });
  k.pop();
  // hostel blocks
  const blocks: [number, number, number, number][] = [[-8.0, -0.7, 0.14, 5.2], [-8.3, 2.9, -0.08, 5.2], [-6.5, 6.0, 0.34, 4.2]];
  for (const [x, z, ry, w] of blocks) {
    k.push(x, 0, z, ry);
    k.box(w, 1.95, 1.5, 0, 0, 0, P.brick, { top: 0xdd9273 });
    k.box(w + 0.2, 0.14, 1.7, 0, 1.95, 0, 0xf6ead4);
    k.box(w + 0.1, 0.08, 1.6, 0, 0.95, 0, 0xf6ead4);
    k.box(0.36, 0.6, 0.06, 0, 0, 0.76, P.woodDark);
    windows(k, w, 1.5, 0.28, 2, Math.round(w * 1.7), 2, { lit: 0.66, ww: 0.24, wh: 0.36, gap: 0.98 });
    k.box(0.5, 0.3, 0.5, w / 2 - 0.6, 2.09, 0.2, P.stone);
    k.pop();
  }
  for (const [x, z] of [[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]]) k.box(0.07, 1.4, 0.07, -5.2 + x, 0, 1.3 + z, P.ink);
  k.cyl(0.62, 0.62, 0.75, 10, -5.2, 1.4, 1.3, 0xdfe6ea, { top: 0xffffff });
  k.cone(0.68, 0.3, 10, -5.2, 2.15, 1.3, P.terracotta);
  // festival ground
  {
    const fx = 3.5;
    const fz = 7.4;
    k.push(fx + 0.4, 0, fz - 2.9);
    k.box(4.3, 0.5, 2.2, 0, 0, 0, P.woodDark, { top: P.wood });
    k.box(4.3, 2.7, 0.2, 0, 0.5, -1.0, 0x4a2f6b, { top: 0x6b3f8c });
    const led = [P.neonPink, P.neonCyan, P.neonYellow, P.neonCyan, P.neonPink];
    led.forEach((c, i) => {
      k.box(0.3, 1.9, 0.05, -1.6 + i * 0.8, 0.95, -0.88, c, { L: "glow" });
    });
    for (const s of [-1, 1]) {
      k.box(0.18, 3.3, 0.18, s * 2.25, 0, 0.95, P.steel);
      k.box(0.5, 0.95, 0.5, s * 2.75, 0, 0.9, P.ink);
    }
    k.box(4.7, 0.18, 0.18, 0, 3.3, 0.95, P.steel);
    k.box(4.9, 0.1, 2.5, 0, 3.5, 0, 0x33284a, { rx: -0.1 });
    led.forEach((c, i) => k.spark(-1.8 + i * 0.9, 3.2, 0.95, c, 2.0, 0.12));
    for (const [x, c] of [[-0.9, P.cream], [0, P.vermilion], [0.9, P.neonCyan]] as const) {
      k.cyl(0.09, 0.06, 0.3, 6, x, 0.5, 0.1, c);
      k.ball(0.08, x, 0.89, 0.1, 0xe9bd98, { detail: 0, ao: 1 });
    }
    k.pop();
    const cloth = [0x3f6fb5, P.vermilion, P.cream, P.gold, P.teal, P.pink2, 0x6a4a8a, 0xffffff];
    for (let i = 0; i < 34; i++) {
      const x = fx + 0.4 + (k.rand() - 0.5) * 5.4;
      const z = fz - 1.2 + k.rand() * 2.6;
      person(k, x, z, cloth[i % cloth.length]);
    }
    const tents: [number, number, number, number][] = [
      [-1.9, 8.5, 0.55, P.vermilion], [0.7, 9.9, 0.25, P.teal], [3.5, 10.5, 0, P.gold], [6.3, 9.9, -0.25, P.pink2], [8.5, 8.4, -0.55, 0x4a7fd0],
    ];
    for (const [x, z, ry, c] of tents) {
      k.push(x, 0, z, ry + Math.PI);
      k.box(1.25, 0.72, 0.9, 0, 0, 0, 0xf6ead4);
      for (const [px, pz] of [[0.6, 0.55], [-0.6, 0.55], [0.6, -0.4], [-0.6, -0.4]]) k.box(0.05, 1.2, 0.05, px, 0, pz, P.woodDark);
      k.frus(1.75, 0.2, 0.62, 0, 1.2, 0.05, c, { top: 0xffffff, dz: 0.82 });
      k.box(0.7, 0.2, 0.05, 0, 0.82, 0.5, LIT[1], { L: "glow" });
      k.spark(0, 0.95, 0.7, P.amber, 1.8, 0.05);
      k.pop();
    }
    // entry gate with the QR check
    k.push(-3.2, 0, 6.4, 1.15);
    for (const s of [-1, 1]) k.box(0.3, 2.1, 0.3, s * 1.05, 0, 0, P.vermilion, { top: 0xf2603f });
    k.box(2.8, 0.5, 0.36, 0, 2.1, 0, P.gold, { top: 0xffd77a });
    k.box(0.56, 0.56, 0.06, -1.05, 0.9, 0.19, 0xffffff);
    for (const [x, y] of [[-0.16, 0.16], [0.16, 0.16], [-0.16, -0.16], [0.02, -0.02], [0.17, -0.17]]) k.box(0.13, 0.13, 0.03, -1.05 + x, 1.11 + y, 0.22, P.ink);
    k.box(0.12, 0.12, 0.06, 1.05, 1.2, 0.19, P.neonGreen, { L: "glow" });
    k.spark(1.05, 1.26, 0.25, P.neonGreen, 1.3, 0.2);
    k.pop();
    // maypole and lantern strings
    const warm = [P.amber, 0xff8a4c, 0xff6f91, 0xfff0a8];
    k.box(0.1, 3.9, 0.1, fx, 0, fz + 0.5, P.woodDark);
    k.ball(0.14, fx, 4.0, fz + 0.5, P.gold, { detail: 0, ao: 1 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const px = fx + Math.cos(a) * 5.0;
      const pz = fz + 0.5 + Math.sin(a) * 2.7;
      k.box(0.08, 2.2, 0.08, px, 0, pz, P.woodDark);
      lanterns(k, [fx, 3.85, fz + 0.5], [px, 2.2, pz], 6, warm, 0.5);
    }
    // ferris wheel frame
    k.push(9.6, 0, 4.9, -0.35);
    for (const z of [-0.5, 0.5]) for (const s of [-1, 1]) k.box(0.14, 3.4, 0.14, s * 0.95, 0, z, 0xf6ead4, { rz: s * 0.3 });
    k.box(0.5, 0.2, 1.3, 0, 0, 0, P.stone);
    k.pop();
  }
  const ferris = { pos: k.w(9.6, 3.2, 4.9), ry: -0.35 };
  // pond and waterfall
  const pondA = Math.atan2(-4.2, 11.4);
  k.cyl(1.9, 1.9, 0.07, 14, 11.4, 0, -4.2, P.water, { ao: 1, jit: 0.03, top: 0x9fdcea });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    rockProp(k, 11.4 + Math.cos(a) * 2.0, 0, -4.2 + Math.sin(a) * 2.0, 0.5 + k.rand() * 0.4);
  }
  const edge = edgeR(Cp, pondA);
  const ex = Math.cos(pondA) * (edge + 0.2);
  const ez = Math.sin(pondA) * (edge + 0.2);
  path(k, 11.4, -4.2, ex, ez, 0.8, P.water);
  const falls = [{ pos: k.w(Math.cos(pondA) * (edge + 0.6), 0.05, Math.sin(pondA) * (edge + 0.6)), ry: -pondA + HALF, w: 0.95, h: Cp.y - WATER_Y }];
  path(k, 0, -1.6, 0, 3.4, 0.9);
  path(k, 0, 3.4, -3.0, 6.0, 0.8);
  path(k, 0, 1.2, 6.2, 1.8, 0.7);
  path(k, -0.4, 0.4, -5.2, 2.0, 0.7);
  for (const [x, z] of [[-0.9, 0.4], [0.9, 2.2], [-0.9, 3.6], [5.0, 2.5], [-3.6, 2.3]]) lamp(k, x, z);
  for (const [x, z, s] of [[-4.2, -7.6, 1.2], [5.4, -6.6, 1.3], [8.6, -6.0, 1.1], [12.2, 0.6, 1.2], [3.2, 2.8, 1.0], [-2.6, 2.8, 1.1], [-11.4, 0.8, 1.0], [-4.4, 9.6, 1.1], [11.6, 2.9, 0.9], [-7.2, -4.0, 1.2], [7.6, -2.4, 1.0]]) {
    if (!nearTrack(Cp.x + x, Cp.z + z, 1.6)) treeRound(k, x, 0, z, s);
  }
  for (const [x, z, c] of [[-1.5, 1.8, P.cream], [1.2, 0.2, P.teal], [4.2, 1.2, P.vermilion], [-4.6, 3.6, P.gold], [-6.2, 1.6, 0x4a7fd0], [0.5, 4.6, P.pink2]] as const) person(k, x, z, c);
  k.pop();

  /* ============ Lighthouse library ============ */
  const Lt = I.light;
  k.push(Lt.x, Lt.y, Lt.z);
  const lc = [0, -0.8];
  k.push(lc[0], 0, lc[1]);
  k.ball(3.1, 0, 0.05, 0, P.stoneDark, { top: P.stone, sy: 0.3, detail: 1 });
  k.cyl(2.3, 2.2, 1.9, 18, 0, 0.5, 0, 0xfaf0dc, { top: 0xffffff });
  k.cyl(2.65, 1.5, 0.6, 18, 0, 2.4, 0, P.teal, { top: 0x4fb5a8 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.31;
    const x = Math.sin(a) * 2.27;
    const z = Math.cos(a) * 2.27;
    if (i === 0) k.box(0.5, 0.95, 0.08, x, 0.5, z, P.woodDark, { ry: a });
    else k.box(0.32, 0.8, 0.07, x, 1.0, z, LIT[i % 4], { L: "glow", keep: 0, ry: a });
  }
  k.cyl(1.36, 0.96, 6.6, 18, 0, 2.9, 0, 0xfaf4ea, { top: 0xffffff, ao: 0.9 });
  k.cyl(1.275, 1.22, 0.9, 18, 0, 4.5, 0, P.vermilion, { ao: 1 });
  k.cyl(1.11, 1.055, 0.9, 18, 0, 7.2, 0, P.vermilion, { ao: 1 });
  for (const [y, a] of [[3.6, 0.3], [5.8, -0.2], [8.4, 0.5]]) {
    const r = 1.36 - (0.4 * (y - 2.9)) / 6.6 + 0.01;
    k.box(0.2, 0.36, 0.06, Math.sin(a) * r, y, Math.cos(a) * r, LIT[0], { L: "glow", keep: 0, ry: a });
  }
  k.cyl(1.5, 1.5, 0.16, 16, 0, 9.5, 0, P.tealDark);
  k.torus(1.42, 0.03, 0, 10.02, 0, P.ink, { rx: HALF });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    k.box(0.04, 0.4, 0.04, Math.cos(a) * 1.42, 9.64, Math.sin(a) * 1.42, P.ink);
  }
  k.cyl(0.74, 0.74, 1.0, 10, 0, 9.66, 0, 0xfff1b8, { L: "glow" });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    k.box(0.06, 1.0, 0.06, Math.cos(a) * 0.76, 9.66, Math.sin(a) * 0.76, P.ink);
  }
  k.cone(1.0, 0.85, 10, 0, 10.66, 0, P.vermilion, { top: 0xf2603f });
  k.ball(0.1, 0, 11.56, 0, P.gold, { detail: 0, ao: 1 });
  k.spark(0, 10.16, 0, 0xfff1b8, 6.5, 0.4);
  // shelves of vectors
  const vcols = [0x5fe0d0, 0xffc45c, 0xff7fa6, 0x9fb6ff, 0xf7f3e3];
  const rows: [number, number, number][] = [[3.75, 188, 352], [5.05, 192, 348], [6.35, 204, 336]];
  for (const [r, a0, a1] of rows) {
    const stepA = (1.82 / r) * (180 / Math.PI);
    const n = Math.floor((a1 - a0) / stepA);
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + (a1 - a0) * (n ? i / n : 0.5)) * Math.PI) / 180;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      k.push(x, 0, z, Math.atan2(-x, -z));
      k.box(1.56, 1.95, 0.44, 0, 0, 0, 0x5a3d2e, { top: 0x7b5642 });
      k.box(1.76, 0.1, 0.64, 0, 1.95, 0, P.tealDark);
      for (const y of [0.2, 0.78, 1.36]) {
        k.box(1.44, 0.5, 0.05, 0, y - 0.03, 0.2, 0x33231d);
        for (let b = 0; b < 8; b++) {
          const hgt = 0.3 + k.rand() * 0.14;
          k.box(0.12, hgt, 0.1, -0.6 + b * 0.172, y, 0.25, vcols[Math.floor(k.rand() * vcols.length)], { L: "vec" });
        }
      }
      k.pop();
    }
  }
  k.box(0.9, 0.42, 0.5, 2.2, 0, 2.6, P.wood);
  lamp(k, 2.9, 2.5, 0xfff1b8);
  k.pop();
  const beam = k.w(lc[0], 10.16, lc[1]);
  const lightCenter = k.w(lc[0], 0, lc[1]);
  for (const [x, z, s] of [[-7.0, -1.0, 1.2], [7.2, -1.8, 1.1], [-5.4, 3.4, 0.9], [6.4, 2.2, 1.0], [0.6, -8.0, 1.0]]) {
    if (!nearTrack(Lt.x + x, Lt.z + z, 1.5)) pine(k, x, 0, z, s);
  }
  for (const [x, z, s] of [[-3.4, 3.6, 1.2], [4.6, 3.4, 0.9], [-7.4, 1.2, 1.4], [7.6, 0.4, 1.0]]) if (!nearTrack(Lt.x + x, Lt.z + z, 1.4)) rockProp(k, x, 0, z, s);
  k.pop();

  /* ============ Post office village ============ */
  const Po = I.post;
  k.push(Po.x, Po.y, Po.z);
  const poC = [-1.2, -1.0];
  k.push(poC[0], 0, poC[1], -0.35);
  k.box(3.3, 1.75, 2.2, 0, 0, 0, 0xfaf0dc, { top: 0xffffff });
  k.gable(2.6, 1.05, 3.7, 0, 1.75, 0, P.red, { ry: HALF, top: 0xec6a55 });
  k.box(2.3, 0.42, 0.08, 0, 1.22, 1.12, P.red);
  k.box(0.5, 0.3, 0.04, 0, 1.28, 1.17, 0xffffff);
  k.tri([-0.25, 1.58, 1.2], [0.25, 1.58, 1.2], [0, 1.4, 1.2], P.red, 0, [0, 0, 1]);
  k.box(0.46, 0.8, 0.07, 0, 0, 1.11, P.woodDark);
  k.box(0.4, 0.07, 0.05, 0, 0.92, 1.13, P.ink);
  for (const s of [-1, 1]) k.box(0.62, 0.52, 0.06, s * 1.05, 0.42, 1.11, LIT[2], { L: "glow", keep: 0 });
  windows(k, 3.3, 2.2, 0.5, 1, 3, 2, { faces: "blr", lit: 0.8 });
  k.box(0.05, 1.5, 0.05, 1.5, 2.2, 0.2, P.ink);
  k.box(0.6, 0.36, 0.03, 1.83, 3.3, 0.2, P.red);
  k.cyl(0.24, 0.24, 0.78, 10, 1.55, 0, 1.75, P.red, { top: 0xec6a55 });
  k.dome(0.26, 1.55, 0.78, 1.75, P.red, { sy: 0.55 });
  k.box(0.26, 0.05, 0.04, 1.55, 0.56, 1.99, P.ink);
  k.spark(0, 0.8, 1.5, P.amber, 3.6, 0);
  const office = k.w(0, 1.0, 1.25);
  k.pop();
  // the database behind the counter
  for (let i = 0; i < 3; i++) {
    k.cyl(1.0, 1.0, 0.5, 16, 2.1, 0.08 + i * 0.64, -3.9, 0x4f86c6, { top: 0x8fbdf0, ao: 0.9 });
    if (i < 2) k.cyl(0.9, 0.9, 0.14, 16, 2.1, 0.58 + i * 0.64, -3.9, 0x2c4f86);
  }
  // dashboard board
  k.push(2.7, 0, 3.0, -0.75);
  for (const s of [-1, 1]) k.box(0.08, 1.0, 0.08, s * 0.9, 0, 0, P.woodDark);
  k.box(2.3, 1.35, 0.1, 0, 0.9, 0, 0x1c2742);
  [0.4, 0.75, 0.55, 0.95, 0.7, 0.5, 0.85].forEach((h, i) => {
    k.box(0.2, h, 0.04, -0.84 + i * 0.28, 1.02, 0.07, i % 3 === 1 ? P.amber : 0x5fe0d0, { L: "glow" });
  });
  k.spark(0, 1.55, 0.2, 0x5fe0d0, 2.4, 0.08);
  k.pop();
  // the gate
  k.push(-4.4, 0, 3.3, 0.9);
  for (const s of [-1, 1]) k.box(0.22, 1.5, 0.22, s * 0.95, 0, 0, P.teal, { top: 0x4fb5a8 });
  k.box(2.3, 0.3, 0.26, 0, 1.5, 0, P.tealDark);
  for (let i = 0; i < 5; i++) k.box(0.34, 0.1, 0.1, -0.68 + i * 0.34, 0.85, 0.12, i % 2 ? 0xffffff : P.red);
  k.ball(0.1, 0.95, 1.92, 0, P.neonGreen, { L: "glow", detail: 0 });
  k.spark(0.95, 1.92, 0, P.neonGreen, 1.4, 0.25);
  k.pop();
  // release crates waiting for the train
  k.box(1.6, 0.25, 3.0, 4.4, 0, 1.2, P.stone);
  for (let i = 0; i < 4; i++) {
    const z = 0.15 + i * 0.7;
    k.box(0.52, 0.52, 0.52, 4.4, 0.25, z, P.wood, { top: 0xc08a5c, ry: (i % 2) * 0.2 });
    k.cyl(0.11, 0.11, 0.03, 8, 4.4, 0.77, z, P.red);
    k.box(0.2, 0.012, 0.3, 4.52, 0.78, z, 0xffffff);
  }
  const wallsC = [0xf7e3c4, 0xf2c9b8, 0xcfe3d6, 0xf6edd8, 0xe9d3e6, 0xd6e6f2];
  const roofsC = [P.terracotta, P.teal, 0x5b6fa8, 0xd98a3a, P.plum, P.tealDark];
  const envelopes: { from: THREE.Vector3; to: THREE.Vector3 }[] = [];
  [100, 135, 170, 205, 240, 275].forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    const r = 6.4 - (i % 2) * 0.3;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    k.push(x, 0, z, Math.atan2(poC[0] - x, poC[1] - z));
    house(k, 1.5, 1.05 + (i % 3) * 0.14, 1.3, wallsC[i], roofsC[i]);
    k.box(0.06, 0.5, 0.06, 0.72, 0, 1.0, P.woodDark);
    k.box(0.24, 0.15, 0.16, 0.72, 0.5, 1.0, P.red);
    k.spark(0, 0.6, 0.8, P.amber, 2.2, 0);
    envelopes.push({ from: k.w(0.72, 0.7, 1.0), to: office });
    k.pop();
  });
  for (const [x, z, s] of [[-7.6, -4.6, 1.1], [-8.0, 3.4, 1.0], [-3.0, -7.4, 1.2], [-4.0, 7.2, 1.0], [0.8, 5.2, 0.9], [-4.2, -3.0, 0.8]]) {
    if (!nearTrack(Po.x + x, Po.z + z, 1.6)) treeRound(k, x, 0, z, s);
  }
  for (const [x, z, c] of [[-0.6, 1.9, P.teal], [-2.2, 0.9, P.cream], [1.6, 1.2, P.vermilion], [-4.4, 0.4, P.gold]] as const) person(k, x, z, c);
  lamp(k, -0.2, 3.2);
  lamp(k, -3.2, -0.4);
  k.pop();

  /* ============ Workshop island ============ */
  let stationU = 0;
  const Wk = I.works;
  k.push(Wk.x, Wk.y, Wk.z);
  const hc = [-3.0, -2.2];
  k.push(hc[0], 0, hc[1]);
  {
    const o = 3.2;
    const n = 2.0;
    fence(k, -o, -o, o, -o, P.wood, 0.6);
    fence(k, o, -o, o, o, P.wood, 0.6);
    fence(k, -o, -o, -o, o, P.wood, 0.6);
    fence(k, -o, o, -0.9, o, P.wood, 0.6);
    fence(k, 0.9, o, o, o, P.wood, 0.6);
    for (const s of [-1, 1]) k.box(0.2, 1.2, 0.2, s * 0.9, 0, o, P.tealDark);
    k.box(1.7, 0.1, 0.1, 0, 0.8, o, P.gold);
    k.ball(0.1, 0.9, 1.3, o, P.amber, { L: "glow", detail: 0 });
    k.spark(0.9, 1.3, o, P.amber, 1.4, 0.2);
    fence(k, -n, -n, n, -n, 0xf6ead4, 0.45);
    fence(k, n, -n, n, n, 0xf6ead4, 0.45);
    fence(k, -n, -n, -n, n, 0xf6ead4, 0.45);
    fence(k, -n, n, -0.6, n, 0xf6ead4, 0.45);
    fence(k, 0.6, n, n, n, 0xf6ead4, 0.45);
    // kernel tower
    k.cyl(0.85, 0.8, 0.3, 8, 0, 0, 0, P.stone);
    k.cyl(0.66, 0.5, 3.0, 8, 0, 0.3, 0, P.tealDark, { top: P.teal });
    k.cyl(0.62, 0.62, 0.16, 8, 0, 3.3, 0, P.cream);
    k.cone(0.7, 0.75, 8, 0, 3.46, 0, P.vermilion, { top: 0xf2603f });
    for (let i = 0; i < 4; i++) {
      const a = i * HALF + 0.39;
      k.box(0.2, 0.36, 0.06, Math.sin(a) * 0.56, 1.4, Math.cos(a) * 0.56, LIT[i], { L: "glow", keep: 0, ry: a });
      k.box(0.2, 0.36, 0.06, Math.sin(a) * 0.52, 2.4, Math.cos(a) * 0.52, 0x5fe0d0, { L: "glow", ry: a });
    }
    k.spark(0, 2.5, 0, 0x5fe0d0, 3.4, 0.06);
    // worker pens
    for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.25]]) {
      k.box(0.95, 0.06, 0.95, x, 0, z, P.sand, { ao: 1 });
      for (const [dx, dz] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) k.box(dx ? 0.05 : 1.0, 0.26, dz ? 0.05 : 1.0, x + dx, 0, z + dz, P.woodDark);
      k.box(0.34, 0.34, 0.34, x, 0.06, z, 0xdfe6ea, { top: 0xffffff, ry: 0.4 });
      k.box(0.16, 0.07, 0.03, x + 0.07, 0.24, z + 0.17, 0x5fe0d0, { L: "glow", ry: 0.4 });
    }
    // host shed between the fences
    k.box(1.05, 0.85, 0.9, 2.62, 0, 2.5, 0xf6ead4);
    k.gable(1.25, 0.45, 1.1, 2.62, 0.85, 2.5, P.slate);
    k.box(0.28, 0.3, 0.05, 2.62, 0.35, 2.97, LIT[0], { L: "glow", keep: 0 });
  }
  const ring = k.w(0, 2.2, 0);
  k.pop();
  // DealProof customs house
  k.push(4.4, 0, -4.4, 0.45);
  k.box(3.2, 0.18, 2.5, 0, 0, 0, P.stone);
  k.box(2.6, 1.6, 1.9, 0, 0.18, -0.1, 0xece5d4, { top: 0xffffff });
  k.frus(3.1, 1.3, 0.85, 0, 1.78, -0.1, P.slate, { dz: 0.76, top: 0x6c79a0 });
  for (const s of [-1, 1]) k.cyl(0.1, 0.09, 1.6, 8, s * 0.55, 0.18, 0.98, 0xffffff);
  k.box(0.5, 0.9, 0.06, 0, 0.18, 0.86, P.woodDark);
  windows(k, 2.6, 1.9, 0.75, 1, 4, 2, { faces: "lrb", lit: 0.7 });
  for (const s of [-1, 1]) k.box(0.36, 0.44, 0.06, s * 0.95, 0.75, 0.86, LIT[1], { L: "glow", keep: 0 });
  // scales
  k.box(0.06, 0.6, 0.06, 0, 2.63, -0.1, P.gold);
  k.box(1.0, 0.05, 0.05, 0, 3.2, -0.1, P.gold);
  for (const s of [-1, 1]) {
    k.box(0.02, 0.3, 0.02, s * 0.46, 2.9, -0.1, P.gold);
    k.cyl(0.18, 0.12, 0.06, 8, s * 0.46, 2.86, -0.1, P.gold);
  }
  // barrier
  k.box(0.2, 0.9, 0.2, -1.4, 0, 2.3, P.ink);
  for (let i = 0; i < 6; i++) k.box(0.42, 0.1, 0.1, -1.1 + i * 0.42, 0.72, 2.3, i % 2 ? 0xffffff : P.red);
  k.ball(0.09, -1.4, 1.02, 2.3, 0xff5a4a, { L: "glow", detail: 0 });
  k.spark(-1.4, 1.02, 2.3, 0xff5a4a, 1.3, 0.25);
  // the four verdicts
  [0x57b97a, 0xd9534a, 0xe9b949, 0x9aa0a8].forEach((c, i) => {
    k.box(0.5, 0.5, 0.5, 2.0 + (i % 2) * 0.56, 0.18 + Math.floor(i / 2) * 0.52, 1.5, c, { top: mixHex(c, 0xffffff, 0.3) });
  });
  k.spark(0, 1.0, 1.4, P.amber, 2.8, 0);
  k.pop();
  // Openlane station, laid along the track
  {
    const i = nearest(Wk.x + 3.2, Wk.z + 6.6);
    stationU = i / N;
    const p = pts[i];
    const t = tan(i);
    const ry = Math.atan2(t.x, t.z);
    let sx = t.z;
    let sz = -t.x;
    if ((p.x + sx - Wk.x) ** 2 + (p.z + sz - Wk.z) ** 2 > (p.x - Wk.x) ** 2 + (p.z - Wk.z) ** 2) {
      sx = -sx;
      sz = -sz;
    }
    k.pop();
    // local frame: +z along the track, +x toward the island centre
    const inward = Math.atan2(sx, sz) - HALF;
    k.push(p.x, Wk.y, p.z, inward);
    void ry;
    k.box(0.9, 0.24, 5.2, 1.25, 0, 0, P.stone, { top: 0xddd5c6 });
    k.box(0.08, 0.02, 5.2, 0.86, 0.24, 0, P.gold, { ao: 1 });
    k.box(1.5, 1.45, 2.9, 2.6, 0, 0, 0xfaf0dc, { top: 0xffffff });
    k.gable(1.8, 0.6, 3.2, 2.6, 1.45, 0, P.teal, { top: 0x4fb5a8 });
    for (const z of [-2.2, -0.75, 0.75, 2.2]) k.box(0.07, 1.5, 0.07, 0.95, 0.24, z, P.ink);
    k.box(1.3, 0.08, 5.0, 1.35, 1.74, 0, P.tealDark, { rz: 0.06 });
    for (const z of [-0.9, 0, 0.9]) k.box(0.05, 0.4, 0.42, 1.84, 0.62, z, LIT[2], { L: "glow", keep: 0 });
    k.cyl(0.24, 0.24, 0.06, 14, 1.82, 1.15, 0, 0xfff3d0, { L: "glow", rz: HALF });
    // departure board
    k.box(0.07, 1.25, 1.1, 1.82, 0.5, 1.9, 0x1c2742);
    for (let r = 0; r < 4; r++) k.box(0.03, 0.06, 0.6 + ((r * 7) % 3) * 0.12, 1.77, 1.52 - r * 0.2, 1.85, r === 0 ? P.neonGreen : P.amber, { L: "glow" });
    k.spark(1.6, 1.3, 1.9, P.amber, 1.8, 0.08);
    for (const z of [-3.0, 3.0]) {
      k.box(0.07, 1.6, 0.07, -0.95, 0, z, P.ink);
      k.box(0.2, 0.5, 0.14, -0.95, 1.5, z, P.ink);
      k.ball(0.07, -0.95, 1.86, z + 0.08 * Math.sign(z), z > 0 ? P.neonGreen : 0xff5a4a, { L: "glow", detail: 0 });
      k.spark(-0.95, 1.86, z, z > 0 ? P.neonGreen : 0xff5a4a, 1.2, 0.12);
    }
    k.box(0.3, 0.2, 0.9, 1.5, 0.24, -1.6, P.wood);
    person(k, 1.2, 0.6, P.vermilion);
    person(k, 1.35, -0.7, 0x4a7fd0);
    k.spark(1.4, 1.2, 0, P.amber, 3.4, 0);
    k.pop();
    k.push(Wk.x, Wk.y, Wk.z);
  }
  for (const [x, z, s] of [[-7.8, 2.2, 1.2], [-1.4, 3.4, 1.0], [0.8, -7.4, 1.2], [7.2, -6.2, 1.0], [-5.4, 5.6, 1.1], [1.8, 0.6, 0.9], [6.0, 0.4, 1.0]]) {
    if (!nearTrack(Wk.x + x, Wk.z + z, 1.7)) pine(k, x, 0, z, s);
  }
  path(k, hc[0], hc[1] + 3.2, 0.6, 3.2, 0.7, 0xd5c7a6);
  lamp(k, 1.2, -1.2);
  k.pop();

  /* ============ Listening hut ============ */
  const Hs = I.hush;
  k.push(Hs.x, Hs.y, Hs.z, 0.3);
  k.push(-0.3, 0, -0.5);
  k.box(1.8, 1.1, 1.4, 0, 0, 0, 0xecdcc0, { top: 0xfaf0dc });
  k.gable(1.7, 0.8, 2.1, 0, 1.1, 0, P.tealDark, { ry: HALF, top: P.teal });
  k.box(0.3, 0.58, 0.06, -0.4, 0, 0.71, P.woodDark);
  k.box(0.46, 0.36, 0.06, 0.35, 0.42, 0.71, LIT[0], { L: "glow", keep: 0 });
  k.box(0.22, 0.5, 0.22, 0.55, 1.4, -0.2, P.brick);
  k.spark(0.35, 0.6, 0.9, P.amber, 2.6, 0);
  k.pop();
  k.box(0.07, 0.7, 0.07, 1.25, 0, 0.9, P.woodDark);
  k.cyl(0.07, 0.5, 0.95, 12, 1.25, 0.72, 0.9, P.gold, { rz: -0.9, top: 0xffd77a, ao: 0.7 });
  k.box(0.5, 0.06, 0.5, 1.25, 0.66, 0.9, P.woodDark);
  k.box(0.8, 0.07, 0.26, -0.9, 0.26, 1.5, P.wood);
  for (const s of [-1, 1]) k.box(0.07, 0.26, 0.22, -0.9 + s * 0.3, 0, 1.5, P.woodDark);
  pine(k, -2.0, 0, -0.4, 1.0);
  pine(k, 1.7, 0, -1.6, 0.8);
  bush(k, -1.6, 0, 1.4, 1);
  k.pop();

  /* ============ Balloon mooring ============ */
  const Dk = I.dock;
  k.push(Dk.x, Dk.y, Dk.z);
  k.cyl(0.14, 0.11, 0.5, 6, 0, 0, 0, P.woodDark);
  k.box(0.07, 1.5, 0.07, 0.95, 0, 0.5, P.woodDark);
  [[0.25, 1.25, 0.3, P.vermilion], [-0.2, 1.02, -0.5, P.teal], [0.22, 0.8, 0.9, P.gold]].forEach(([dx, y, ry, c]) => {
    k.box(0.72, 0.17, 0.04, 0.95 + dx, y, 0.5, c, { ry });
  });
  k.box(0.06, 0.55, 0.06, -0.9, 0, 0.6, P.woodDark);
  k.box(0.3, 0.2, 0.2, -0.9, 0.55, 0.6, P.red);
  bush(k, -0.4, 0, -1.1, 1.1);
  treeRound(k, 0.6, 0, -1.2, 0.8);
  k.pop();
  const balloon = new THREE.Vector3(Dk.x, Dk.y + 7.6, Dk.z);

  /* ============ Commit grove dressing (the trees themselves are instanced) ============ */
  const Gr = I.grove;
  k.push(Gr.x, Gr.y, Gr.z);
  k.box(1.2, 0.9, 1.0, 6.9, 0, -2.2, 0xf6ead4);
  k.gable(1.4, 0.5, 1.2, 6.9, 0.9, -2.2, P.terracotta);
  k.box(0.3, 0.26, 0.05, 6.9, 0.36, -1.69, LIT[0], { L: "glow", keep: 0 });
  k.box(0.06, 0.8, 0.06, 5.9, 0, 2.0, P.woodDark);
  k.box(0.9, 0.4, 0.05, 5.9, 0.6, 2.0, P.wood);
  for (let y = 0; y < 7; y++) k.box(0.1, 0.34, 0.1, -5.5, 0, -5.9 + y * 1.17, P.woodDark, { top: P.cream });
  fence(k, -5.3, 1.9, 5.3, 1.9, P.wood, 0.4);
  for (let i = 0; i < 16; i++) {
    const a = k.rand() * TAU;
    const r = 6.5 + k.rand() * 2.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (nearTrack(Gr.x + x, Gr.z + z, 1.5) || !inside(Gr, Gr.x + x, Gr.z + z, 0.88) || (Math.abs(x) < 5.9 && z > -7 && z < 2.4)) continue;
    bush(k, x, 0, z, 0.9 + k.rand() * 0.5);
  }
  k.pop();

  /* boats far below */
  for (const [x, z, ry] of [[-24, 13, 0.6], [22, 15, -0.4], [-2, 44, 1.2], [56, -4, 0.2]]) {
    k.push(x, WATER_Y, z, ry, 1.5);
    k.box(1.7, 0.34, 0.6, 0, -0.05, 0, P.wood, { top: 0xc08a5c });
    k.box(0.05, 1.7, 0.05, 0.1, 0.25, 0, P.woodDark);
    k.tri([0.16, 0.5, 0], [0.16, 1.9, 0], [-0.75, 0.5, 0], 0xfffaf0, 0.02, [0, 0, 1]);
    k.tri([0.16, 0.5, 0.001], [-0.75, 0.5, 0.001], [0.16, 1.9, 0.001], 0xfffaf0, 0.02, [0, 0, -1]);
    k.pop();
  }

  /* scattered green on the islands */
  const scatter = (isle: Isle, n: number, kind: (x: number, y: number, z: number) => void, keep: [number, number, number][]) => {
    for (let i = 0; i < n; i++) {
      const a = k.rand() * TAU;
      const r = Math.sqrt(k.rand()) * isle.r * 0.86;
      const x = isle.x + Math.cos(a) * r;
      const z = isle.z + Math.sin(a) * r;
      if (!inside(isle, x, z, 0.88) || nearTrack(x, z, 1.3)) continue;
      if (keep.some(([kx, kz, kr]) => Math.hypot(x - isle.x - kx, z - isle.z - kz) < kr)) continue;
      kind(x, isle.y, z);
    }
  };
  const flowers = [0xffffff, 0xffd86b, 0xff9ab8, 0xff7a5c];
  const flower = (x: number, y: number, z: number) => k.ball(0.065, x, y + 0.06, z, flowers[Math.floor(k.rand() * 4)], { ao: 1, detail: 0, jit: 0 });
  const tuft = (x: number, y: number, z: number) => bush(k, x, y, z, 0.5 + k.rand() * 0.5);
  if (!lite) {
    scatter(I.tokyo, 50, flower, [[-1, 3.2, 5.6], [-4.7, -4.4, 4.4], [3.2, -5.6, 1.4]]);
    scatter(I.campus, 110, flower, [[0, -4.2, 6], [3.5, 7.4, 7], [-7.6, 2.6, 4.6], [11.4, -4.2, 2.3], [7.4, 1.2, 2]]);
    scatter(I.post, 80, flower, [[-1.2, 0.2, 3.6], [2.1, -3.9, 1.3]]);
    scatter(I.light, 40, flower, [[0, -0.8, 6.9]]);
    scatter(I.works, 50, flower, [[-3, -2.2, 4.7], [4.4, -4.4, 2.6], [3.2, 5.4, 3.6]]);
    scatter(I.hush, 14, flower, [[0, -0.3, 1.5]]);
  }
  scatter(I.campus, 16, tuft, [[0, -4.2, 6.2], [3.5, 7.4, 7], [-7.6, 2.6, 4.8], [11.4, -4.2, 2.4], [7.4, 1.2, 2.2], [0, 2, 1.2]]);
  scatter(I.post, 12, tuft, [[-1.2, 0.2, 7.4], [2.1, -3.9, 1.5], [4.4, 1.2, 2]]);
  scatter(I.works, 12, tuft, [[-3, -2.2, 4.9], [4.4, -4.4, 2.8], [3.2, 5.4, 4]]);
  scatter(I.light, 8, tuft, [[0, -0.8, 7]]);

  return {
    solid: k.geometry("solid"),
    glow: k.geometry("glow"),
    vectors: k.geometry("vec"),
    sprites: k.spriteGeometry(),
    curve,
    railLen,
    stationU,
    train: trainParts(),
    balloon: { geo: balloonPart(), pos: balloon },
    ferris: { ...ferrisPart(), ...ferris },
    ring: { ...ringPart(), pos: ring },
    clouds: cloudsPart(lite ? 12 : 20),
    beam,
    lightCenter,
    petals,
    envelopes,
    falls,
    isleShadows: isles.map((s) => [s.x, s.z, s.r, s.y - WATER_Y]),
  };
}
