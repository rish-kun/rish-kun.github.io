// The game loop: camera, parallax, weather, light, the walk and the flight.
import {
  Ctx, Cv, RGB, mk, R, hex, mix, css, lerp, clamp, bayer, BAYER, rnd, disc, ellipse, line, text, textW,
  glowSprite, coneSprite, setSignFont, dith, fadeV,
} from "./gfx";
import { buildTokyo, umbrella, cat, trainCar, N } from "./tokyo";
import { buildRaj, peacock, D } from "./raj";
import {
  STATIONS, TOKYO, RAJ, DESERT_X, DOOR_IN, DOOR_OUT, Light, Piece, Station, ZoneId,
} from "./types";

export type EngineEvents = {
  onNear: (id: string | null) => void;
  onOpen: (id: string) => void;
  onZone: (z: ZoneId) => void;
  onProgress: (x: number) => void;
  onFlight: (dir: 0 | 1 | -1) => void;
  onMoved: () => void;
};
export type Engine = ReturnType<typeof createEngine>;

const SKY: Record<string, string[]> = {
  night: ["#070616", "#0d0b26", "#151038", "#211550", "#3a1c62", "#5c2668"],
  predawn: ["#0d1030", "#1a1c52", "#3a2c72", "#7a4080", "#d0607a", "#f8a070"],
  morning: ["#3f76ba", "#5c94cc", "#86b6dc", "#b4d4e2", "#ecdcc0", "#f8caa0"],
  noon: ["#2c7ace", "#4594dc", "#68b0e6", "#92c9ec", "#bfdff0", "#e4eee0"],
  golden: ["#3a5aa6", "#6f74b6", "#b888aa", "#ee9c7c", "#f8be6c", "#fde090"],
  sunset: ["#272a68", "#553684", "#a2467e", "#e06460", "#f69a4e", "#fbd070"],
  dusk: ["#0c0f32", "#1a1850", "#382266", "#682c6c", "#a4465e", "#dc7448"],
};
type Key = { x: number; sky: string; tint: [number, number, number, number]; stars: number; night: number; sun: [number, number]; sunCol: string };
const RAJ_KEYS: Key[] = [
  { x: 2000, sky: "morning", tint: [255, 190, 140, 0.07], stars: 0, night: 0, sun: [0.2, 0.6], sunCol: "#fff0c0" },
  { x: 2600, sky: "noon", tint: [255, 255, 255, 0], stars: 0, night: 0, sun: [0.45, 0.16], sunCol: "#ffffff" },
  { x: 3350, sky: "noon", tint: [255, 240, 200, 0.03], stars: 0, night: 0, sun: [0.62, 0.22], sunCol: "#fffbe0" },
  { x: 3700, sky: "golden", tint: [255, 150, 60, 0.16], stars: 0, night: 0.15, sun: [0.7, 0.55], sunCol: "#ffe08a" },
  { x: 3980, sky: "sunset", tint: [236, 90, 70, 0.26], stars: 0.2, night: 0.55, sun: [0.74, 0.86], sunCol: "#ff9a5a" },
  { x: 4260, sky: "dusk", tint: [56, 34, 120, 0.46], stars: 0.85, night: 1, sun: [0.76, 1.12], sunCol: "#ff6a4a" },
];

type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; kind: string; col: string; seed: number };

function playerFrames(): { walk: Cv[]; idle: Cv[] } {
  const hair = "#1a1428", hairHi = "#4a3c7a", skin = "#e8b088", skinSh = "#c0805e";
  const jk = "#22b0a4", jkSh = "#15807e", jkHi = "#6ae0d0", pack = "#f7c21e", packSh = "#c8902a";
  const pant = "#2a2a5e", pantSh = "#1c1c46", shoe = "#f4f4ff";
  const outline = (src: Cv): Cv => {
    const [cv, c] = mk(18, 26);
    const [sil, sc] = mk(16, 24);
    sc.drawImage(src, 0, 0);
    sc.globalCompositeOperation = "source-atop";
    sc.fillStyle = "#120c26";
    sc.fillRect(0, 0, 16, 24);
    for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) c.drawImage(sil, dx, dy);
    c.drawImage(src, 1, 1);
    return cv;
  };
  const draw = (legs: [number, number, number, number], bob: number, arm: number): Cv => outline(draw0(legs, bob, arm));
  const draw0 = (legs: [number, number, number, number], bob: number, arm: number): Cv => {
    const [cv, c] = mk(16, 24);
    const b = bob;
    // legs: [frontFootX, frontLift, backFootX, backLift]
    const leg = (fx: number, lift: number, col: string) => {
      line(c, 8, 16 + b, fx, 21 - lift, col, 2);
      R(c, fx, 22 - lift, 3, 2, shoe);
      R(c, fx, 23 - lift, 3, 1, "#a8a8d0");
    };
    leg(legs[2], legs[3], pantSh);
    // backpack
    R(c, 2, 9 + b, 4, 7, pack);
    R(c, 2, 9 + b, 1, 7, packSh);
    R(c, 3, 8 + b, 2, 1, pack);
    leg(legs[0], legs[1], pant);
    // torso
    R(c, 5, 8 + b, 7, 9, jk);
    R(c, 10, 8 + b, 2, 9, jkSh);
    R(c, 5, 8 + b, 1, 8, jkHi);
    R(c, 5, 16 + b, 7, 1, jkSh);
    R(c, 6, 8 + b, 1, 6, packSh); // strap
    // arm
    line(c, 8, 10 + b, 8 + arm, 15 + b, jkSh, 2);
    R(c, 8 + arm, 15 + b, 2, 2, skin);
    // head
    R(c, 6, 7 + b, 4, 1, skinSh);
    R(c, 5, 2 + b, 7, 5, skin);
    R(c, 5, 6 + b, 7, 1, skinSh);
    R(c, 4, 0 + b, 8, 3, hair);
    R(c, 3, 1 + b, 3, 5, hair);
    R(c, 11, 2 + b, 1, 1, hair);
    R(c, 5, 0 + b, 4, 1, hairHi);
    R(c, 10, 4 + b, 1, 1, hair); // eye
    R(c, 6, 4 + b, 1, 2, skinSh); // ear
    return cv;
  };
  const walk = [
    draw([11, 0, 4, 0], 0, -2),
    draw([10, 0, 5, 1], -1, -1),
    draw([8, 0, 7, 2], -1, 0),
    draw([4, 0, 11, 0], 0, 2),
    draw([5, 1, 10, 0], -1, 1),
    draw([7, 2, 8, 0], -1, 0),
  ];
  const idle = [draw([9, 0, 6, 0], 0, 0), draw([9, 0, 6, 0], 1, 0)];
  return { walk, idle };
}

function cumulus(w: number, h: number, seed: number): Cv {
  const [cv, c] = mk(w, h);
  const blobs: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const t = rnd(seed + i);
    const x = 10 + t * (w - 20);
    const rr = 5 + rnd(seed * 3 + i) * (h * 0.36) * (1 - Math.abs(t - 0.5) * 1.2);
    blobs.push([x, h - 5 - rr * 0.7, Math.max(4, rr)]);
  }
  for (const [x, y, r] of blobs) disc(c, x, y + 2, r, "#b8b8e0");
  for (const [x, y, r] of blobs) disc(c, x, y, r, "#e8ecfa");
  for (const [x, y, r] of blobs) disc(c, x - 1, y - 2, r - 2, "#ffffff");
  c.clearRect(0, h - 4, w, 4);
  R(c, 12, h - 5, w - 24, 1, "#b8b8e0");
  return cv;
}

function plane(): Cv {
  const [cv, c] = mk(52, 20);
  ellipse(c, 26, 11, 21, 3, "#e8eefa");
  R(c, 6, 9, 38, 2, "#ffffff");
  R(c, 6, 12, 36, 2, "#aab4d0");
  R(c, 44, 10, 4, 2, "#1d2a56"); // cockpit
  for (let i = 0; i < 9; i++) R(c, 12 + i * 3, 10, 1, 1, "#ffd98a");
  // tail
  for (let i = 0; i < 8; i++) R(c, 3 + i, 9 - (7 - i), 3, 1, i < 3 ? "#e2413f" : "#e8eefa");
  R(c, 2, 9, 6, 2, "#aab4d0");
  // wing + engine
  for (let i = 0; i < 7; i++) R(c, 18 + i, 12 + i, 10 - i, 1, "#8a94b8");
  R(c, 27, 14, 5, 3, "#5a6488");
  return cv;
}

export function createEngine(
  canvas: HTMLCanvasElement,
  opts: { months: number[]; monthLabels: string[]; reduced: boolean; signFont: string; ev: EngineEvents },
) {
  const ctx = canvas.getContext("2d", { alpha: false })!;
  setSignFont(opts.signFont);
  const reduced = opts.reduced;

  // ---- build the world once -----------------------------------------------
  const tk = buildTokyo(opts.months);
  const rj = buildRaj();
  const pieces: Piece[] = [...tk.pieces, ...rj.pieces].sort((a, b) => a.x - b.x);
  const lights: Light[] = [...tk.lights, ...rj.lights];
  const emitters = [...tk.emitters, ...rj.emitters];
  const marks = { ...tk.marks, ...rj.marks };
  const pl = playerFrames();
  const umb = umbrella();
  const cats = [cat(0), cat(1)];
  const car = trainCar();
  const pea = [peacock(0), peacock(1)];
  const jet = plane();
  const clouds = [cumulus(70, 26, 1), cumulus(96, 34, 2), cumulus(54, 20, 3), cumulus(120, 38, 4), cumulus(80, 24, 5)];
  const glowCache = new Map<string, Cv>();
  const glow = (r: number, col: string, squash = 1) => {
    const k = r + col + squash;
    let g = glowCache.get(k);
    if (!g) glowCache.set(k, (g = glowSprite(r, col, 0.6, squash)));
    return g;
  };
  const cone = coneSprite(8, 58, 58, "#ffe6a8", 0.26);
  const sunGlow = glowSprite(46, "#fff0c0", 0.5);

  // dither patterns for fades and wet asphalt
  const pats: CanvasPattern[] = [];
  for (let k = 0; k <= 16; k++) {
    const [p, pc] = mk(4, 4);
    pc.fillStyle = "#0b0a1f";
    for (let i = 0; i < 16; i++) if (BAYER[i] < k) pc.fillRect(i & 3, i >> 2, 1, 1);
    pats.push(ctx.createPattern(p, "repeat")!);
  }

  // ground strips
  const GD = 150;
  const [tkWalk, tw] = mk(TOKYO.end, 15);
  {
    R(tw, 0, 0, TOKYO.end, 15, "#2b2560");
    R(tw, 0, 0, TOKYO.end, 1, "#4a3c92");
    for (let x = 0; x < TOKYO.end; x += 10) R(tw, x, 1, 1, 11, "#221c50");
    R(tw, 0, 6, TOKYO.end, 1, "#221c50");
    for (let x = 0; x < TOKYO.end; x += 2) {
      R(tw, x, 8, 1, 2, x % 10 === 0 ? "#8a742a" : "#b89a2a"); // tactile paving
    }
    for (let x = 0; x < TOKYO.end; x += 3) if (rnd(x) < 0.5) R(tw, x, 1 + Math.floor(rnd(x + 5) * 5), 1, 1, "#352b72");
    R(tw, 0, 12, TOKYO.end, 1, "#6a58b8");
    R(tw, 0, 13, TOKYO.end, 2, "#3a2f7c");
    for (let x = 0; x < TOKYO.end; x += 16) R(tw, x, 13, 1, 2, "#221c50");
  }
  const rjLen = RAJ.end - RAJ.start;
  const [rjGround, rg] = mk(rjLen, GD);
  {
    for (let i = 0; i < rjLen; i++) {
      const wx = RAJ.start + i;
      const k = clamp((wx - DESERT_X + 40) / 90 + (rnd(i) - 0.5) * 0.5, 0, 1); // 0 campus .. 1 desert
      const desert = k > 0.5;
      // path
      R(rg, i, 0, 1, 13, desert ? D.sand1 : "#e8c090");
      R(rg, i, 0, 1, 1, desert ? "#fdeec0" : "#f8dcb0");
      if (!desert) {
        if (i % 12 === 0) R(rg, i, 1, 1, 12, "#d0a070");
        if (i % 12 === 6) R(rg, i, 7, 1, 6, "#d0a070");
        R(rg, i, 6, 1, 1, "#d8aa7a");
        R(rg, i, 13, 1, 2, i % 6 ? "#b8744a" : "#9a5a3a");
        R(rg, i, 15, 1, GD - 15, D.g2);
        R(rg, i, 15, 1, 1, D.g1);
        if (rnd(i * 7) < 0.3) R(rg, i, 16 + Math.floor(rnd(i * 3) * 30), 1, 2, D.g3);
        if (rnd(i * 11) < 0.05) R(rg, i, 18 + Math.floor(rnd(i * 5) * 26), 2, 2, [D.gold2, D.pink, "#ffffff"][i % 3]);
        if (rnd(i * 13) < 0.12) R(rg, i, 16 + Math.floor(rnd(i * 17) * 40), 1, 3, D.g1);
      } else {
        R(rg, i, 13, 1, GD - 13, D.sand2);
        for (let y = 2; y < GD; y += 1) {
          const ripple = Math.sin(i / 9 + y * 0.9 + Math.sin(y / 5) * 2);
          if (ripple > 0.86) R(rg, i, y, 1, 1, D.sand3);
          else if (ripple < -0.93) R(rg, i, y, 1, 1, D.sand1);
        }
        if (rnd(i * 19) < 0.02) R(rg, i, 4 + Math.floor(rnd(i) * 40), 2, 1, D.sand4);
      }
    }
    // depth: darker toward the bottom
    fadeV(rg, 0, 46, DESERT_X - RAJ.start - 20, GD - 46, D.g4, 0, 0.9);
    fadeV(rg, DESERT_X - RAJ.start + 20, 50, RAJ.end - DESERT_X - 20, GD - 50, D.sand4, 0, 0.7);
    // road out to the highway at Openlane
    const rx = marks.road.x - RAJ.start;
    for (let y = 0; y < GD; y++) {
      const hw = 12 + y * 0.5;
      R(rg, rx - hw, y, hw * 2, 1, "#4a4458");
      R(rg, rx - hw, y, 1, 1, "#f4f0e0");
      R(rg, rx + hw - 1, y, 1, 1, "#f4f0e0");
      if (y % 12 < 7) R(rg, rx - 1 - y * 0.02, y, 2 + y * 0.04, 1, "#f7c21e");
    }
    // mown bands, darker clumps and flower beds so the lawn is not flat
    const lawn = DESERT_X - RAJ.start - 60;
    for (let y = 18; y < GD; y += 14) dith(rg, 0, y, lawn, 6, D.g3, 0.22);
    for (let k = 0; k < 90; k++) {
      const cx = rnd(k * 31) * lawn, cy = 22 + rnd(k * 17) * 60;
      ellipse(rg, cx, cy, 5 + rnd(k) * 10, 2 + rnd(k * 3) * 2, k % 3 ? D.g3 : D.g1);
    }
    for (let k = 0; k < 14; k++) {
      const cx = 60 + k * 118 + rnd(k * 7) * 40, cy = 26 + rnd(k * 5) * 18;
      ellipse(rg, cx, cy, 11, 4, D.g4);
      for (let i = 0; i < 12; i++) R(rg, cx - 9 + rnd(k * 9 + i) * 18, cy - 3 + rnd(k + i * 5) * 5, 2, 2, [D.gold2, D.pink, "#ffffff", "#ff7a3a"][(k + i) % 4]);
    }
  }
  // foreground silhouettes (f = 1.35)
  const FG = 1.35;
  const [tkFg, tf] = mk(Math.round(TOKYO.end * FG) + 700, 46);
  {
    const k = "#07061a";
    for (let i = 0; i < 9; i++) {
      const x = 330 + i * 290;
      R(tf, x, 6, 4, 40, k); // bollard-ish post
      R(tf, x - 2, 4, 8, 3, k);
      R(tf, x + 1, 9, 1, 30, "#1a1640");
    }
  }
  const [rjFg, rf] = mk(Math.round(rjLen * FG) + 700, 40);
  {
    const split = (DESERT_X - RAJ.start) * FG + 80;
    for (let x = 0; x < rjFg.width; x += 1) {
      const h = Math.floor(6 + rnd(x) * 12 + Math.sin(x / 31) * 6);
      if (x < split) {
        if (rnd(x * 3) < 0.55) R(rf, x, 40 - h, 1, h, rnd(x * 5) < 0.5 ? "#234a34" : "#2f6238");
        if (rnd(x * 9) < 0.03) R(rf, x - 1, 40 - h - 2, 3, 3, [D.gold2, D.pink, "#ffffff"][x % 3]);
      } else if (rnd(x * 3) < 0.1) {
        R(rf, x, 40 - h * 0.7, 1, h * 0.7, "#8a6a3a");
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = split + 120 + i * 210;
      ellipse(rf, x, 40, 14 + (i % 3) * 5, 7, "#7a4a3a");
      ellipse(rf, x - 3, 38, 8, 4, "#a8684a");
    }
  }
  // tokyo storm clouds
  const [storm, sc] = mk(512, 160);
  {
    const img = sc.createImageData(512, 160);
    const n = (x: number, y: number) =>
      Math.sin(x * 0.049 + Math.sin(y * 0.07) * 2) * 0.5 + Math.sin(x * 0.0123 * 4 + y * 0.11) * 0.3 +
      Math.sin((x + y * 2) * 0.0245 * 2) * 0.35 + Math.sin(x * 0.0982 + y * 0.31) * 0.12;
    const cols = [hex("#120e30"), hex("#1c1444"), hex("#33195a")];
    for (let y = 0; y < 160; y++)
      for (let x = 0; x < 512; x++) {
        const v = n(x, y) + (1 - y / 160) * 0.5 - 0.35 + (bayer(x, y) / 16 - 0.5) * 0.3;
        const i = (y * 512 + x) * 4;
        if (v < 0.1) continue;
        const c = cols[v > 0.75 ? 0 : v > 0.4 ? 1 : 2];
        img.data[i] = c[0];
        img.data[i + 1] = c[1];
        img.data[i + 2] = c[2];
        img.data[i + 3] = 255;
      }
    sc.putImageData(img, 0, 0);
  }

  // ---- state ----------------------------------------------------------------
  let W = 320, H = 240, G = 200, scale = 3;
  let [scene, sx] = mk(W, H);
  let [snap, snx] = mk(W, H);
  let [skyCv, skx] = mk(W, H);
  let skyKey = "";
  const P = { x: 70, dir: 1, moving: false, t: 0, run: false };
  let cam = 0;
  let time = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  let started = false;
  let locked = false; // a card is open
  let target: number | null = null;
  let targetStation: Station | null = null;
  let autoWalk = false;
  let near: Station | null = null;
  let zone: ZoneId = "tokyo";
  let fade = 0;
  let flight: { t: number; dir: 1 | -1; moved: boolean } | null = null;
  let arrive = 0;
  const keys = new Set<string>();
  const parts: Part[] = [];
  let rain: { x: number; y: number; v: number; near: boolean }[] = [];
  const splashes: { x: number; y: number; t: number }[] = [];
  let train = -1; // layer-x of the train head, or -1
  let trainWait = 4;
  let ledN = 18204;
  let progT = 0;
  const peaS = { x: 2610, dir: 1 };
  const birds = { x: -80, y: 0.2, t: 6 };
  const FLIGHT_T = reduced ? 1.4 : 6.4;

  const inTokyo = () => P.x < 1800;
  const seg = () => (inTokyo() ? TOKYO : RAJ);

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cw = window.innerWidth, ch = window.innerHeight;
    const dw = cw * dpr, dh = ch * dpr;
    let s = Math.max(Math.ceil(1.5 * dpr), Math.floor(Math.min(dw / 230, dh / 225)));
    s = Math.max(s, Math.ceil(dw / 560));
    scale = s / dpr;
    W = Math.ceil(cw / scale);
    H = Math.ceil(ch / scale);
    const depth = clamp(Math.round(H * 0.25), 54, 124);
    G = H - depth;
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
    ctx.imageSmoothingEnabled = false;
    [scene, sx] = mk(W, H);
    [snap, snx] = mk(W, H);
    [skyCv, skx] = mk(W, H);
    skyKey = "";
    rain = [];
    const n = Math.round((W * H) / 520);
    for (let i = 0; i < n; i++)
      rain.push({ x: rnd(i * 3) * (W + 80), y: rnd(i * 7) * H, v: 150 + rnd(i * 11) * 90, near: i % 3 === 0 });
    cam = clampCam(P.x - W / 2);
    if (!running) draw();
  }
  function clampCam(c: number) {
    const s = seg();
    return clamp(c, s.start, Math.max(s.start, s.end - W));
  }

  // ---- sky ------------------------------------------------------------------
  function env(): { cols: RGB[]; tint: [number, number, number, number]; stars: number; night: number; sun: [number, number] | null; sunCol: string } {
    if (flight && flight.moved) {
      const p = clamp((flight.t - 0.6) / (FLIGHT_T - 1.2), 0, 1);
      const q = flight.dir === 1 ? p : 1 - p;
      const a = q < 0.55 ? SKY.night : SKY.predawn, b = q < 0.55 ? SKY.predawn : SKY.morning;
      const t = q < 0.55 ? q / 0.55 : (q - 0.55) / 0.45;
      return {
        cols: a.map((c, i) => mix(hex(c), hex(b[i]), t)),
        tint: [40, 30, 110, 0.5 * (1 - q)], stars: 1 - q * 1.6, night: 1 - q, sun: null, sunCol: "#fff",
      };
    }
    if (inTokyo()) return { cols: SKY.night.map(hex), tint: [0, 0, 0, 0], stars: 0.5, night: 1, sun: null, sunCol: "#fff" };
    const x = cam + W / 2;
    let i = 0;
    while (i < RAJ_KEYS.length - 2 && x > RAJ_KEYS[i + 1].x) i++;
    const a = RAJ_KEYS[i], b = RAJ_KEYS[i + 1];
    let t = clamp((x - a.x) / (b.x - a.x), 0, 1);
    t = Math.round(t * 120) / 120;
    const A = SKY[a.sky], B = SKY[b.sky];
    return {
      cols: A.map((c, k) => mix(hex(c), hex(B[k]), t)),
      tint: [lerp(a.tint[0], b.tint[0], t), lerp(a.tint[1], b.tint[1], t), lerp(a.tint[2], b.tint[2], t), lerp(a.tint[3], b.tint[3], t)],
      stars: lerp(a.stars, b.stars, t), night: lerp(a.night, b.night, t),
      sun: [lerp(a.sun[0], b.sun[0], t), lerp(a.sun[1], b.sun[1], t)],
      sunCol: css(mix(hex(a.sunCol), hex(b.sunCol), t)),
    };
  }
  function paintSky(cols: RGB[], horizon: number) {
    const key = cols.map((c) => c.map((v) => v | 0).join()).join("|") + horizon;
    if (key === skyKey) return;
    skyKey = key;
    const img = skx.createImageData(W, H);
    const d = img.data;
    const n = cols.length - 1;
    for (let y = 0; y < H; y++) {
      const p = clamp(y / horizon, 0, 0.9999) * n;
      const i = Math.floor(p);
      const fr = p - i;
      const c0 = cols[i], c1 = cols[i + 1];
      for (let x = 0; x < W; x++) {
        const c = fr > (bayer(x, y) + 0.5) / 16 ? c1 : c0;
        const k = (y * W + x) * 4;
        d[k] = c[0];
        d[k + 1] = c[1];
        d[k + 2] = c[2];
        d[k + 3] = 255;
      }
    }
    skx.putImageData(img, 0, 0);
  }

  // ---- particles --------------------------------------------------------------
  function spawn(kind: string, x: number, y: number) {
    if (parts.length > 220) return;
    const s = Math.random() * 1000;
    if (kind === "steam") parts.push({ x, y, vx: 2 + Math.random() * 4, vy: 9 + Math.random() * 6, life: 0, max: 2.6, kind, col: "#d8d0f0", seed: s });
    else if (kind === "note") parts.push({ x: x + Math.random() * 20, y, vx: 3, vy: 8, life: 0, max: 3.4, kind, col: Math.random() < 0.5 ? "#ffd98a" : N.cyan, seed: s });
    else if (kind === "spark") for (let i = 0; i < 4; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 50, vy: 10 + Math.random() * 40, life: 0, max: 0.5, kind, col: Math.random() < 0.5 ? "#ffffff" : "#bfe8ff", seed: s });
    else if (kind === "fire") parts.push({ x: x + (Math.random() - 0.5) * 8, y, vx: (Math.random() - 0.5) * 4, vy: 14 + Math.random() * 12, life: 0, max: 0.7, kind, col: "", seed: s });
    else if (kind === "ember") parts.push({ x: x + (Math.random() - 0.5) * 6, y: y + 6, vx: 4 + Math.random() * 6, vy: 14 + Math.random() * 10, life: 0, max: 2.4, kind, col: "#ffb04a", seed: s });
    else if (kind === "leaf") parts.push({ x, y, vx: 6 + Math.random() * 8, vy: -(9 + Math.random() * 6), life: 0, max: 9, kind, col: Math.random() < 0.5 ? D.g2 : D.gold, seed: s });
    else if (kind === "mote") parts.push({ x, y, vx: 3 + Math.random() * 3, vy: (Math.random() - 0.5) * 3, life: 0, max: 6, kind, col: "#fff6d0", seed: s });
    else if (kind === "sand") parts.push({ x, y, vx: 60 + Math.random() * 50, vy: 0, life: 0, max: 1.6, kind, col: "#fbe6b8", seed: s });
    else if (kind === "drip") parts.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: 12 + Math.random() * 16, life: 0, max: 0.35, kind, col: "#cfe6ff", seed: s });
  }

  // ---- input ------------------------------------------------------------------
  function openNear() {
    if (near && !locked && !flight) {
      target = null;
      autoWalk = false;
      opts.ev.onOpen(near.id);
    }
  }
  function onKey(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const moveKeys = ["ArrowLeft", "ArrowRight", "a", "d"];
    const actKeys = ["ArrowUp", "w", "e", "Enter", " "];
    if (e.type === "keydown") {
      if (locked || !started) return;
      const tgt = e.target as HTMLElement | null;
      if (tgt && tgt !== document.body && /^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName) && (k === "Enter" || k === " ")) return;
      if (moveKeys.includes(k)) {
        keys.add(k);
        target = null;
        targetStation = null;
        autoWalk = false;
        opts.ev.onMoved();
        e.preventDefault();
      } else if (actKeys.includes(k)) {
        openNear();
        e.preventDefault();
      } else if (k === "Shift") keys.add(k);
    } else {
      keys.delete(k);
      if (k.length === 1) keys.delete(k.toUpperCase());
    }
  }
  function onPointer(e: PointerEvent) {
    if (locked || !started || flight) return;
    const r = canvas.getBoundingClientRect();
    const wx = cam + (e.clientX - r.left) / scale;
    const st = STATIONS.find((s) => Math.abs(s.x - wx) < 30 && zoneOf(s.x) === zoneOf(P.x) || (Math.abs(s.x - wx) < 30 && inTokyo() === s.x < 1800));
    opts.ev.onMoved();
    if (st) {
      if (near && near.id === st.id && Math.abs(P.x - st.x) < 14) openNear();
      else walkToStation(st, true);
    } else {
      const s = seg();
      target = clamp(wx, s.start + 14, s.end - 14);
      targetStation = null;
      autoWalk = false;
    }
  }
  function zoneOf(x: number): ZoneId {
    return x < 1800 ? "tokyo" : x < DESERT_X ? "campus" : "desert";
  }
  function walkToStation(st: Station, open: boolean, auto = false) {
    target = st.x;
    targetStation = open ? st : null;
    autoWalk = auto;
  }
  const blur = () => keys.clear();
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", blur);
  canvas.addEventListener("pointerdown", onPointer);

  // ---- update -----------------------------------------------------------------
  function startFlight(dir: 1 | -1) {
    if (flight) return;
    flight = { t: 0, dir, moved: false };
    keys.clear();
    opts.ev.onFlight(dir);
  }
  function update(dt: number) {
    time += dt;
    // flight
    if (flight) {
      flight.t += dt;
      if (!flight.moved) {
        fade = clamp(flight.t / 0.6, 0, 1);
        if (flight.t >= 0.6) {
          flight.moved = true;
          P.x = flight.dir === 1 ? DOOR_IN + 30 : DOOR_OUT - 30;
          P.dir = flight.dir;
          cam = clampCam(P.x - W / 2);
          parts.length = 0;
        }
      } else if (flight.t < 1.1) fade = 1 - clamp((flight.t - 0.6) / 0.5, 0, 1);
      else if (flight.t > FLIGHT_T - 0.5) fade = clamp((flight.t - (FLIGHT_T - 0.5)) / 0.5, 0, 1);
      else fade = 0;
      if (flight.t >= FLIGHT_T) {
        flight = null;
        arrive = 0.6;
        opts.ev.onFlight(0);
      }
    } else if (arrive > 0) {
      arrive -= dt;
      fade = clamp(arrive / 0.6, 0, 1);
    } else fade = 0;

    // movement
    let mv = 0;
    if (!flight && !locked && started) {
      if (keys.has("ArrowLeft") || keys.has("a")) mv -= 1;
      if (keys.has("ArrowRight") || keys.has("d")) mv += 1;
      if (mv === 0 && target !== null) {
        let goal = target;
        const tTokyo = target < 1800;
        if (tTokyo !== inTokyo()) goal = inTokyo() ? DOOR_OUT + 20 : DOOR_IN - 20;
        const dx = goal - P.x;
        if (Math.abs(dx) < 2) {
          const st = targetStation;
          target = null;
          targetStation = null;
          if (st) {
            near = st;
            opts.ev.onNear(st.id);
            opts.ev.onOpen(st.id);
          }
          autoWalk = false;
        } else mv = Math.sign(dx);
      }
    }
    P.run = keys.has("Shift") || autoWalk;
    P.moving = mv !== 0;
    if (mv) {
      P.dir = mv;
      const s = seg();
      P.x = clamp(P.x + mv * (P.run ? 128 : 74) * dt, s.start + 10, s.end - 10);
      P.t += dt * (P.run ? 1.5 : 1);
      if (inTokyo() && P.x >= DOOR_OUT - 1 && mv > 0) startFlight(1);
      else if (!inTokyo() && P.x <= DOOR_IN + 1 && mv < 0) startFlight(-1);
    } else P.t += dt;

    // camera
    const want = clampCam(P.x - W / 2 + P.dir * W * 0.08);
    cam = reduced ? want : lerp(cam, want, 1 - Math.pow(0.004, dt));
    if (Math.abs(cam - want) < 0.3) cam = want;

    // nearest station
    let n: Station | null = null;
    for (const s of STATIONS) if (Math.abs(s.x - P.x) < 26 && inTokyo() === s.x < 1800) n = s;
    if (n !== near) {
      near = n;
      opts.ev.onNear(n ? n.id : null);
    }
    const z = zoneOf(P.x);
    if (z !== zone) {
      zone = z;
      opts.ev.onZone(z);
    }
    progT -= dt;
    if (progT <= 0) {
      progT = 0.12;
      opts.ev.onProgress(P.x);
    }
    if (reduced) return;

    // weather + life
    const tokyo = inTokyo() && !(flight && flight.moved);
    if (tokyo) {
      for (const d of rain) {
        d.y += d.v * dt * (d.near ? 1.25 : 0.8);
        d.x -= d.v * dt * 0.28;
        if (d.y > H) {
          if (d.near && Math.random() < 0.5) splashes.push({ x: cam + d.x, y: G + 2 + Math.random() * (H - G - 3), t: 0 });
          d.y = -8;
          d.x = Math.random() * (W + 80);
        }
      }
      if (Math.random() < dt * 14) spawn("drip", P.x + (Math.random() - 0.5) * 22, 30);
      trainWait -= dt;
      if (train < 0 && trainWait <= 0) train = 0;
      if (train >= 0) {
        train += dt * 150;
        if (train > 2400) {
          train = -1;
          trainWait = 9 + Math.random() * 8;
        }
      }
      if (Math.random() < dt * 2.2) ledN += Math.floor(Math.random() * 900);
    } else if (!flight) {
      if (Math.random() < dt * 2.5) {
        const wx = cam + Math.random() * (W + 60) - 30;
        if (wx < DESERT_X - 40) spawn(Math.random() < 0.35 ? "leaf" : "mote", wx, 30 + Math.random() * 90);
        else spawn(Math.random() < 0.7 ? "sand" : "mote", cam - 10, 2 + Math.random() * 30);
      }
      peaS.x += peaS.dir * dt * 9;
      if (peaS.x > 2690) peaS.dir = -1;
      if (peaS.x < 2596) peaS.dir = 1;
      birds.x += dt * 26;
      if (birds.x > W + 120) {
        birds.t -= dt;
        if (birds.t < 0) {
          birds.x = -80;
          birds.y = 0.1 + Math.random() * 0.3;
          birds.t = 5 + Math.random() * 8;
        }
      }
    }
    for (const e of emitters) {
      if (e.x < cam - 40 || e.x > cam + W + 40) continue;
      const rate = e.kind === "fire" ? 26 : e.kind === "spark" ? 2.4 : e.kind === "note" ? 0.7 : 5;
      if (Math.random() < dt * rate) spawn(e.kind, e.x, e.y);
      if (e.kind === "fire" && Math.random() < dt * 3) spawn("ember", e.x, e.y);
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life > p.max) {
        parts.splice(i, 1);
        continue;
      }
      if (p.kind === "spark" || p.kind === "drip") p.vy -= 160 * dt;
      p.x += p.vx * dt + (p.kind === "leaf" ? Math.sin(p.life * 3 + p.seed) * 14 * dt : 0);
      p.y += p.vy * dt;
      if (p.kind === "leaf" && p.y < -4) p.life = p.max;
    }
    for (let i = splashes.length - 1; i >= 0; i--) {
      splashes[i].t += dt;
      if (splashes[i].t > 0.3) splashes.splice(i, 1);
    }
  }

  // ---- draw -------------------------------------------------------------------
  function strip(c: Ctx, cv: Cv, f: number, segStart: number, bottom: number) {
    c.drawImage(cv, -Math.round((cam - segStart) * f), bottom - cv.height);
  }
  function drawLights(nightAmt: number, tokyo: boolean) {
    ctx.globalCompositeOperation = "lighter";
    for (const l of lights) {
      const x = l.x - cam;
      if (x < -l.r || x > W + l.r) continue;
      let a = l.a ?? 1;
      if (!tokyo) a *= l.day ? 0.35 + nightAmt * 0.5 : nightAmt;
      if (a <= 0.02) continue;
      if (l.flicker && !reduced) {
        const n = Math.sin(time * 13 + l.x) * Math.sin(time * 7.3 + l.x * 2);
        a *= l.flicker > 0.6 ? (Math.sin(time * 3 + l.x) > 0.2 ? 1 : 0) : 1 - l.flicker * (0.5 + n * 0.5) * (n > 0.55 ? 4 : 1);
      }
      ctx.globalAlpha = clamp(a, 0, 1);
      const g = glow(l.r, l.col, l.squash ?? 1);
      ctx.drawImage(g, Math.round(x - l.r), Math.round(G - l.y - (g.height - 1) / 2));
    }
    if (tokyo) {
      ctx.globalAlpha = 1;
      for (const lp of tk.lamps) {
        const x = lp.x - cam;
        if (x < -40 || x > W + 40) continue;
        ctx.drawImage(cone, Math.round(x - 29), G - lp.y);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function drawPlayer(c: Ctx) {
    const f = P.moving ? pl.walk[Math.floor(Math.abs(P.t) * 9) % 6] : pl.idle[Math.floor(Math.abs(P.t) * 1.6) % 2];
    const px = Math.round(P.x - cam), py = G + 6;
    c.save();
    c.translate(px, 0);
    if (P.dir < 0) c.scale(-1, 1);
    c.drawImage(f, -9, py - 25);
    if (inTokyo()) {
      c.drawImage(umb, -11, py - 39);
      R(c, 2, py - 26, 1, 12, "#d8e8f8");
    }
    c.restore();
  }

  function drawMarkers(c: Ctx) {
    for (const s of STATIONS) {
      const x = Math.round(s.x - cam);
      if (x < -60 || x > W + 60) continue;
      if (inTokyo() !== s.x < 1800) continue;
      const isNear = near === s;
      const bob = reduced ? 0 : Math.round(Math.sin(time * 3 + s.x) * 2);
      const y = G - s.h - 8 + bob;
      if (isNear && !locked) {
        const label = s.title.toUpperCase();
        const w = textW(label) + 8;
        const lx = clamp(x - Math.floor(w / 2), 2, W - w - 2);
        R(c, lx - 1, y - 12, w + 2, 11, "#fff6d0");
        R(c, lx, y - 13, w, 13, "#fff6d0");
        R(c, lx, y - 11, w, 9, "#16122e");
        text(c, label, lx + 4, y - 9, "#fff6d0");
        R(c, x - 1, y, 3, 1, "#fff6d0");
        R(c, x, y + 1, 1, 1, "#fff6d0");
        // prompt
        const up = Math.floor(time * 2) % 2 === 0 || reduced;
        R(c, x - 4, y + 5, 9, 9, up ? "#ffd24a" : "#fff6d0");
        R(c, x - 3, y + 4, 7, 11, up ? "#ffd24a" : "#fff6d0");
        R(c, x, y + 7, 1, 5, "#16122e");
        R(c, x - 1, y + 8, 3, 1, "#16122e");
        R(c, x - 2, y + 9, 5, 1, "#16122e");
      } else {
        const col = "#ffd24a";
        R(c, x, y, 1, 7, col);
        R(c, x - 1, y + 1, 3, 5, col);
        R(c, x - 2, y + 2, 5, 3, col);
        R(c, x - 3, y + 3, 7, 1, col);
        R(c, x, y + 2, 1, 2, "#ffffff");
        R(c, x - 3, y + 3, 1, 1, "#16122e");
      }
    }
  }

  function drawParts(c: Ctx) {
    for (const p of parts) {
      const x = Math.round(p.x - cam), y = Math.round(G - p.y);
      const t = p.life / p.max;
      if (p.kind === "steam") {
        const s = 1 + Math.floor(t * 4);
        c.globalAlpha = (1 - t) * 0.5;
        R(c, x - s / 2, y - s / 2, s, s, p.col);
        R(c, x - s / 2 + 1, y - s / 2 - 1, Math.max(1, s - 2), 1, p.col);
      } else if (p.kind === "note") {
        c.globalAlpha = Math.min(1, (1 - t) * 2);
        const wob = Math.round(Math.sin(p.life * 3 + p.seed) * 2);
        R(c, x + wob, y, 1, 5, p.col);
        R(c, x + wob - 2, y + 4, 3, 2, p.col);
        R(c, x + wob + 1, y, 2, 1, p.col);
      } else if (p.kind === "fire") {
        const s = Math.max(1, Math.round(4 * (1 - t)));
        R(c, x - s / 2, y - s / 2, s, s + 1, t < 0.25 ? "#fff6c0" : t < 0.55 ? "#ffb03a" : "#e8502a");
      } else if (p.kind === "leaf") {
        c.globalAlpha = Math.min(1, (1 - t) * 3);
        R(c, x, y, 2, 1, p.col);
        if (Math.sin(p.life * 6 + p.seed) > 0) R(c, x + 1, y + 1, 1, 1, p.col);
      } else if (p.kind === "sand") {
        c.globalAlpha = Math.sin(t * Math.PI) * 0.6;
        R(c, x, y, 5, 1, p.col);
      } else if (p.kind === "mote") {
        c.globalAlpha = Math.sin(t * Math.PI) * 0.7;
        R(c, x, y, 1, 1, p.col);
      } else {
        c.globalAlpha = 1 - t;
        R(c, x, y, 1, 1, p.col);
      }
    }
    c.globalAlpha = 1;
  }

  function drawBoard(c: Ctx) {
    const b = marks.board;
    const x0 = Math.round(b.x - cam), y0 = G - b.y;
    if (x0 > W || x0 + 80 < 0) return;
    const n = 8;
    const ms = opts.months.slice(-n), ls = opts.monthLabels.slice(-n);
    const max = Math.max(1, ...ms);
    for (let i = 0; i < n; i++) {
      const y = y0 + i * 6;
      const flip = !reduced && Math.floor(time * 0.5) % 9 === i && (time * 0.5) % 1 < 0.25;
      text(c, flip ? "***" : ls[i], x0, y, i === n - 1 ? "#ffffff" : "#f7a83e");
      const w = Math.max(1, Math.round(Math.sqrt(ms[i] / max) * 36));
      R(c, x0 + 14, y, w, 5, i === n - 1 ? "#ffd24a" : "#c8742a");
      R(c, x0 + 14, y, w, 1, i === n - 1 ? "#fff6d0" : "#f7a83e");
      const s = String(ms[i]);
      text(c, s, x0 + 72 - textW(s), y, "#ffe2a8");
    }
  }

  function drawTokyoDetails(c: Ctx) {
    // LED counter on the post office: only numbers come out
    const led = marks.led;
    const lx = Math.round(led.x - cam);
    if (lx > -30 && lx < W) {
      text(c, String(ledN % 100000).padStart(5, "0"), lx + 1, G - led.y + 1, "#ffb03a");
      text(c, "TOKEN", lx + 1, G - led.y + 7, "#7a3a1a");
    }
    // claim lamps at the appraiser
    const lm = marks.lamps;
    const mx = Math.round(lm.x - cam);
    if (mx > -30 && mx < W) {
      const on = reduced ? 0 : Math.floor(time * 1.4) % 4;
      const cols = ["#59e08a", "#ff5a5a", "#ffd24a"];
      for (let i = 0; i < 3; i++) {
        R(c, mx + i * 7, G - lm.y, 4, 4, on === i ? cols[i] : "#2a2456");
        if (on === i) R(c, mx + i * 7 + 1, G - lm.y + 1, 1, 1, "#ffffff");
      }
    }
    drawBoard(c);
    // the cat by the vending corner
    const cx = Math.round(412 - cam);
    if (cx > -20 && cx < W) c.drawImage(cats[!reduced && time % 5 < 0.6 ? 1 : 0], cx - 2, G - 16 - 11);
    // gate glow pulse
    const g = marks.gate;
    const gx = Math.round(g.x - cam);
    if (gx > -40 && gx < W + 40 && !reduced) {
      c.globalAlpha = 0.1 + Math.sin(time * 2) * 0.08;
      R(c, gx - 22, G - 52, 44, 52, "#ffffff");
      c.globalAlpha = 1;
    }
  }

  function drawRajDetails(c: Ctx) {
    // clock: real local time
    const ck = marks.clock;
    const x = Math.round(ck.x - cam), y = G - ck.y;
    if (x > -20 && x < W + 20) {
      const d = new Date();
      const hh = ((d.getHours() % 12) + d.getMinutes() / 60) / 12, mm = d.getMinutes() / 60;
      line(c, x, y, x + Math.round(Math.sin(mm * 6.283) * 7), y - Math.round(Math.cos(mm * 6.283) * 7), D.ink);
      line(c, x, y, x + Math.round(Math.sin(hh * 6.283) * 4), y - Math.round(Math.cos(hh * 6.283) * 4), D.terra2);
      R(c, x, y, 1, 1, D.gold);
    }
    // stage beams
    const st = marks.stage;
    const sx0 = Math.round(st.x - cam);
    if (sx0 > -160 && sx0 < W + 20 && !reduced) {
      const cols = ["#ff5a5a", "#ffd24a", "#4ad0c8", "#ff7ac0", "#7a8cff", "#ffffff"];
      for (let i = 0; i < 6; i++) {
        if ((Math.floor(time * 1.5) + i) % 3 !== 0) continue;
        const bx = sx0 + i * 18 + 2, by = G - st.y;
        const sway = Math.sin(time * 0.9 + i) * 0.35;
        for (let k = 0; k < 44; k += 1) {
          const w = 1 + Math.floor(k / 5);
          const xx = Math.round(bx + sway * k - w / 2);
          c.globalAlpha = 0.22 * (1 - k / 44);
          R(c, xx, by + k, w, 1, cols[i]);
        }
      }
      c.globalAlpha = 1;
    }
    // kernel gauge
    const kn = marks.kernel;
    const kx = Math.round(kn.x - cam);
    if (kx > -20 && kx < W) {
      for (let i = 0; i < 6; i++) {
        const h = 1 + Math.floor((Math.sin(time * 2 + i * 1.7) * 0.5 + 0.5) * 6);
        R(c, kx + i * 2, G - kn.y + 7 - h, 1, h, "#59e08a");
      }
    }
    // peacock
    const px = Math.round(peaS.x - cam);
    if (px > -40 && px < W + 40) {
      const f = pea[reduced ? 0 : Math.floor(time * 3) % 2];
      c.save();
      c.translate(px, 0);
      if (peaS.dir < 0) c.scale(-1, 1);
      c.drawImage(f, -17, G + 3 - 20);
      c.restore();
    }
  }

  function drawFlight() {
    const f = flight!;
    const e = env();
    paintSky(e.cols, H * 0.92);
    ctx.drawImage(skyCv, 0, 0);
    const p = clamp((f.t - 0.6) / (FLIGHT_T - 1.2), 0, 1);
    if (e.stars > 0) {
      for (let i = 0; i < 90; i++) {
        const x = Math.floor((rnd(i * 5) * W - time * (3 + (i % 3)) * f.dir + W * 9) % W), y = Math.floor(rnd(i * 9) * H * 0.7);
        ctx.globalAlpha = clamp(e.stars * (0.4 + rnd(i) * 0.6), 0, 1);
        R(ctx, x, y, 1, 1, i % 7 ? "#c8c4f0" : "#ffffff");
      }
      ctx.globalAlpha = 1;
    }
    sx.clearRect(0, 0, W, H);
    for (let layer = 0; layer < 3; layer++) {
      const sp = [14, 34, 80][layer];
      for (let i = 0; i < 6; i++) {
        const cl = clouds[(i + layer) % clouds.length];
        const span = W + 260;
        let x = ((rnd(i * 3 + layer * 17) * span - time * sp * f.dir) % span + span) % span - 130;
        const y = H * [0.62, 0.74, 0.86][layer] + rnd(i * 11 + layer) * 30 - cl.height;
        const k = layer === 2 ? 2 : 1;
        sx.drawImage(cl, 0, 0, cl.width, cl.height, Math.round(x), Math.round(y), cl.width * k, cl.height * k);
        void x;
      }
    }
    sx.globalCompositeOperation = "source-atop";
    sx.fillStyle = css([e.tint[0], e.tint[1], e.tint[2]], clamp(e.tint[3] * 1.7, 0, 0.86));
    sx.fillRect(0, 0, W, H);
    const q = f.dir === 1 ? p : 1 - p;
    sx.fillStyle = `rgba(255,140,120,${clamp(0.4 - Math.abs(q - 0.6) * 1.2, 0, 0.4)})`;
    sx.fillRect(0, 0, W, H);
    sx.globalCompositeOperation = "source-over";
    ctx.drawImage(scene, 0, 0);
    // the jet
    const jx = Math.round(W * (f.dir === 1 ? 0.28 + p * 0.3 : 0.72 - p * 0.3)), jy = Math.round(H * 0.4 + Math.sin(time * 1.3) * 3);
    ctx.save();
    ctx.translate(jx, jy);
    if (f.dir < 0) ctx.scale(-1, 1);
    for (let i = 0; i < 70; i++) {
      ctx.globalAlpha = (1 - i / 70) * 0.5;
      if ((i + Math.floor(time * 30)) % 3) R(ctx, -22 - i * 2, 2 + Math.round(Math.sin(i / 6 + time) * 1), 2, 1 + (i > 20 ? 1 : 0), "#e8ecfa");
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(jet, -26, -10);
    if (Math.floor(time * 2) % 2 === 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(glow(10, "#ff4a4a"), -32, -18);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.restore();
  }

  function draw() {
    if (flight && flight.moved) {
      drawFlight();
    } else {
      const tokyo = inTokyo();
      const e = env();
      paintSky(e.cols, G);
      ctx.drawImage(skyCv, 0, 0);
      // stars
      if (e.stars > 0.02) {
        for (let i = 0; i < 70; i++) {
          const x = Math.floor(rnd(i * 5) * W), y = Math.floor(rnd(i * 9) * G * 0.75);
          const tw = reduced ? 1 : 0.6 + Math.sin(time * (1 + rnd(i) * 2) + i) * 0.4;
          ctx.globalAlpha = clamp(e.stars * tw, 0, 1);
          R(ctx, x, y, 1, 1, i % 7 ? "#c8c4f0" : "#ffffff");
        }
        ctx.globalAlpha = 1;
      }
      if (e.sun) {
        const sxp = Math.round(e.sun[0] * W), syp = Math.round(e.sun[1] * G);
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(sunGlow, sxp - 46, syp - 46);
        ctx.globalCompositeOperation = "source-over";
        disc(ctx, sxp, syp, 9, e.sunCol);
        disc(ctx, sxp - 1, syp - 1, 6, "#ffffff");
      }

      sx.clearRect(0, 0, W, H);
      if (tokyo) {
        const off = Math.round(time * 5 + cam * 0.05) % 512;
        sx.drawImage(storm, -off, 0);
        sx.drawImage(storm, 512 - off, 0);
        strip(sx, tk.far, 0.12, 0, G);
        // blinking roof beacons
        if (!reduced && Math.floor(time * 1.2) % 2 === 0) {
          for (let i = 0; i < 9; i++) R(sx, Math.round(40 + i * 83 - cam * 0.12), G - 150 - (i % 4) * 22, 1, 1, "#ff4a4a");
        }
        strip(sx, tk.mid, 0.34, 0, G);
        strip(sx, tk.back, 0.6, 0, G);
        if (train >= 0) {
          for (let k = 0; k < 5; k++) {
            const lx = train - 340 - k * 65 - cam * 0.6;
            if (lx > -70 && lx < W) sx.drawImage(car, Math.round(lx), G - 66 - 15);
          }
        }
        sx.drawImage(tkWalk, -Math.round(cam), G);
      } else {
        for (let i = 0; i < clouds.length; i++) {
          const cl = clouds[i];
          const span = W + 240;
          const x = (((rnd(i * 13) * span + time * (1.5 + i * 0.4) - cam * 0.04) % span) + span) % span - 120;
          sx.drawImage(cl, Math.round(x), Math.round(G * (0.08 + rnd(i * 7) * 0.38)));
        }
        // birds
        if (birds.x < W + 100 && !reduced) {
          for (let i = 0; i < 5; i++) {
            const bx = Math.round(birds.x - i * 9 - (i % 2) * 4), by = Math.round(G * birds.y + (i % 3) * 5 + Math.sin(time * 2 + i) * 2);
            const up = Math.floor(time * 5 + i) % 2;
            R(sx, bx, by, 1, 1, D.ink);
            R(sx, bx - 1, by - (up ? 1 : 0), 1, 1, D.ink);
            R(sx, bx + 1, by - (up ? 1 : 0), 1, 1, D.ink);
            R(sx, bx - 2, by - (up ? 2 : -1), 1, 1, D.ink);
            R(sx, bx + 2, by - (up ? 2 : -1), 1, 1, D.ink);
          }
        }
        strip(sx, rj.far, 0.1, RAJ.start, G);
        strip(sx, rj.mid, 0.3, RAJ.start, G);
        strip(sx, rj.back, 0.6, RAJ.start, G);
        // kites over campus
        for (const [kx, kh, kc] of [[2900, 150, D.pink], [3330, 170, D.gold]] as const) {
          const x = Math.round((kx - cam) * 0.8 + W * 0.1 + Math.sin(time * 0.7 + kx) * 6), y = Math.round(G - kh + Math.sin(time * 1.1 + kx) * 4);
          if (x < -20 || x > W + 20 || kx > cam + W + 300) continue;
          line(sx, x, y + 3, x - 26, y + 60, "rgba(60,40,70,0.5)");
          R(sx, x - 2, y, 5, 1, kc);
          R(sx, x - 1, y - 1, 3, 3, kc);
          R(sx, x, y - 2, 1, 5, kc);
          R(sx, x, y + 3, 1, 3, "#ffffff");
        }
        sx.drawImage(rjGround, -Math.round(cam - RAJ.start), G);
      }
      // main row
      for (const p of pieces) {
        if (p.front) continue;
        const x = Math.round(p.x - cam);
        if (x > W || x + p.cv.width < 0) continue;
        sx.drawImage(p.cv, x, G - p.cv.height);
      }
      if (tokyo) drawTokyoDetails(sx);
      else drawRajDetails(sx);
      drawPlayer(sx);
      for (const p of pieces) {
        if (!p.front) continue;
        const x = Math.round(p.x - cam);
        if (x > W || x + p.cv.width < 0) continue;
        sx.drawImage(p.cv, x, G + 9 - p.cv.height);
      }
      drawParts(sx);
      if (e.tint[3] > 0.005) {
        sx.globalCompositeOperation = "source-atop";
        sx.fillStyle = css([e.tint[0], e.tint[1], e.tint[2]], e.tint[3]);
        sx.fillRect(0, 0, W, H);
        sx.globalCompositeOperation = "source-over";
      }
      ctx.drawImage(scene, 0, 0);
      drawLights(e.night, tokyo);

      if (tokyo) {
        // wet road: mirror what stands above it
        const top = G + 15;
        snx.drawImage(canvas, 0, 0);
        R(ctx, 0, top, W, H - top, "#0d0b26");
        for (let y = top; y < H; y++) {
          const d = y - top;
          const sy = G - 1 - Math.floor(d * 0.95);
          if (sy < 0) break;
          const off = reduced ? 0 : Math.round(Math.sin(y * 0.9 + time * 2.4) * (1 + d * 0.05));
          ctx.globalAlpha = Math.max(0, 0.7 - d * 0.006);
          ctx.drawImage(snap, 0, sy, W, 1, off, y, W, 1);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = pats[2];
        ctx.fillRect(0, top, W, H - top);
        // lane dashes, crosswalk
        const ly = top + Math.round((H - top) * 0.55);
        for (let x = -((Math.round(cam)) % 32); x < W; x += 32) {
          ctx.globalAlpha = 0.5;
          R(ctx, x, ly, 16, 2, "#b8b4e0");
        }
        const zx = Math.round(1182 - cam);
        if (zx > -60 && zx < W) for (let i = 0; i < 5; i++) {
          ctx.globalAlpha = 0.45;
          R(ctx, zx + i * 8 - Math.floor((H - top) * 0.1), top + 1, 5, H - top, "#d8d4f0");
        }
        ctx.globalAlpha = 1;
        // the far kerb, darker toward the bottom edge
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = pats[3 + k * 2];
          ctx.fillRect(0, H - 16 + k * 4, W, 4);
        }
        for (const s of splashes) {
          const x = Math.round(s.x - cam), k = Math.floor(s.t / 0.1);
          ctx.globalAlpha = 0.7;
          if (k === 0) R(ctx, x, s.y, 1, 1, "#cfe0ff");
          else {
            R(ctx, x - k, s.y, 1, 1, "#9fb8f0");
            R(ctx, x + k, s.y, 1, 1, "#9fb8f0");
            R(ctx, x, s.y - 1, 1, 1, "#cfe0ff");
          }
        }
        ctx.globalAlpha = 1;
        ctx.drawImage(tkFg, -Math.round(cam * FG), H - 34);
        // rain
        for (const d of rain) {
          const x = Math.round(d.x), y = Math.round(d.y);
          let col = d.near ? "#9fb4f0" : "#5a5aa8";
          if (d.near) for (const lp of tk.lamps) {
            const lx = lp.x - cam;
            if (y > G - lp.y && y < G && Math.abs(x - lx) < (y - (G - lp.y)) * 0.5 + 4) col = "#fff0c8";
          }
          ctx.globalAlpha = d.near ? 0.75 : 0.5;
          const len = d.near ? 5 : 3;
          for (let i = 0; i < len; i++) R(ctx, x + Math.round(i * 0.3), y - i, 1, 1, col);
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.drawImage(rjFg, -Math.round((cam - RAJ.start) * FG), H - 30);
        if (e.tint[3] > 0.2) {
          ctx.globalAlpha = e.tint[3];
          ctx.fillStyle = css([e.tint[0], e.tint[1], e.tint[2]], 1);
          ctx.globalCompositeOperation = "multiply";
          ctx.fillRect(0, H - 30, W, 30);
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = 1;
        }
      }
      drawMarkers(ctx);
    }
    if (fade > 0) {
      ctx.fillStyle = pats[Math.round(clamp(fade, 0, 1) * 16)];
      ctx.fillRect(0, 0, W, H);
    }
  }

  function frame(now: number) {
    if (!running) return;
    const dt = clamp((now - last) / 1000 || 0.016, 0, 0.05);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("resize", resize);
  resize();
  start();

  return {
    setStarted(v: boolean) {
      started = v;
    },
    setLocked(v: boolean) {
      locked = v;
      if (v) keys.clear();
    },
    walkTo(id: string, open = true, auto = false) {
      const st = STATIONS.find((s) => s.id === id);
      if (st) walkToStation(st, open, auto);
    },
    /** Next stop to the right of where I am standing (or null at the end). */
    nextStation(afterId?: string): string | null {
      if (afterId) {
        const i = STATIONS.findIndex((s) => s.id === afterId);
        return STATIONS[i + 1]?.id ?? null;
      }
      return STATIONS.find((s) => s.x > P.x - 8)?.id ?? null;
    },
    teleport(id: string) {
      const st = STATIONS.find((s) => s.id === id);
      if (!st) return;
      P.x = st.x;
      cam = clampCam(P.x - W / 2);
      update(0.001);
      if (!running) draw();
    },
    stepFor(seconds: number) {
      for (let i = 0; i < seconds * 30; i++) update(1 / 30);
      draw();
    },
    fly(dir: 1 | -1, t: number) {
      startFlight(dir);
      for (let i = 0; i < t * 30; i++) update(1 / 30);
      draw();
    },
    destroy() {
      stop();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", blur);
      canvas.removeEventListener("pointerdown", onPointer);
    },
  };
}
