import * as THREE from "three";

export type Fonts = { display: string; body: string; mono: string };

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** tiny deterministic rng */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
}

/** Soft radial glow, white to transparent. */
export function glowTex() {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,.55)");
  g.addColorStop(0.6, "rgba(255,255,255,.14)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return tex(c);
}

/** Linear alpha ramp used for fake ambient occlusion along seams. */
export function rampTex() {
  const [c, x] = canvas(4, 64);
  const g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.55, "rgba(255,255,255,.22)");
  g.addColorStop(1, "rgba(255,255,255,1)");
  x.fillStyle = g;
  x.fillRect(0, 0, 4, 64);
  return tex(c);
}

/** Warm terrazzo-ish hostel tiles. */
export function floorTex() {
  const [c, x] = canvas(512, 512);
  const r = rng(7);
  const n = 4;
  const s = 512 / n;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const warm = (i + j) % 2 === 0;
      x.fillStyle = warm ? "#e6c7a4" : "#dcb992";
      x.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 46; k++) {
        const cols = ["#f4e2c8", "#c99a74", "#b98562", "#efd3b3", "#a9b8a4"];
        x.fillStyle = cols[Math.floor(r() * cols.length)];
        x.globalAlpha = 0.35 + r() * 0.4;
        const px = i * s + r() * s;
        const py = j * s + r() * s;
        x.beginPath();
        x.ellipse(px, py, 1.5 + r() * 3.5, 1 + r() * 2.5, r() * 3, 0, 7);
        x.fill();
      }
      x.globalAlpha = 1;
    }
  x.strokeStyle = "rgba(120,80,60,.28)";
  x.lineWidth = 3;
  for (let i = 0; i <= n; i++) {
    x.beginPath();
    x.moveTo(i * s, 0);
    x.lineTo(i * s, 512);
    x.moveTo(0, i * s);
    x.lineTo(512, i * s);
    x.stroke();
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

/** A dhurrie rug: indigo field, saffron and cream geometry. */
export function rugTex() {
  const [c, x] = canvas(640, 448);
  x.fillStyle = "#34408a";
  x.fillRect(0, 0, 640, 448);
  x.fillStyle = "#f6e6c9";
  x.fillRect(0, 0, 640, 18);
  x.fillRect(0, 430, 640, 18);
  const band = (y: number, col: string, h: number) => {
    x.fillStyle = col;
    x.fillRect(0, y, 640, h);
  };
  band(34, "#f2a33a", 12);
  band(402, "#f2a33a", 12);
  band(60, "#e8604a", 6);
  band(382, "#e8604a", 6);
  // diamonds
  const dia = (cx: number, cy: number, w: number, h: number, col: string) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(cx, cy - h);
    x.lineTo(cx + w, cy);
    x.lineTo(cx, cy + h);
    x.lineTo(cx - w, cy);
    x.closePath();
    x.fill();
  };
  for (let i = 0; i < 5; i++) {
    const cx = 64 + i * 128;
    dia(cx, 224, 58, 112, "#f6e6c9");
    dia(cx, 224, 44, 86, "#e8604a");
    dia(cx, 224, 28, 56, "#f2a33a");
    dia(cx, 224, 12, 24, "#252b55");
  }
  for (let i = 0; i < 6; i++) {
    const cx = i * 128;
    dia(cx, 110, 18, 22, "#8fb39a");
    dia(cx, 338, 18, 22, "#8fb39a");
  }
  // weave
  x.globalAlpha = 0.07;
  x.fillStyle = "#000";
  for (let y = 0; y < 448; y += 4) x.fillRect(0, y, 640, 1);
  x.globalAlpha = 1;
  return tex(c);
}

/** Light falling through a four-pane window, soft-edged. */
export function windowLightTex() {
  const [c, x] = canvas(256, 256);
  x.clearRect(0, 0, 256, 256);
  x.shadowColor = "#fff";
  x.shadowBlur = 14;
  x.fillStyle = "#fff";
  const m = 26;
  const g = 12;
  const w = (256 - 2 * m - g) / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.fillRect(m + i * (w + g), m + j * (w + g), w, w);
  return tex(c);
}

/** Fest poster. */
export function posterTex(f: Fonts) {
  const [c, x] = canvas(600, 840);
  const paint = () => {
    const g = x.createLinearGradient(0, 0, 0, 840);
    g.addColorStop(0, "#252b55");
    g.addColorStop(0.62, "#3a2f6b");
    g.addColorStop(1, "#b0443f");
    x.fillStyle = g;
    x.fillRect(0, 0, 600, 840);
    // sun
    x.fillStyle = "#f2a33a";
    x.beginPath();
    x.arc(300, 470, 190, 0, 7);
    x.fill();
    x.fillStyle = "#e8604a";
    x.beginPath();
    x.arc(300, 470, 128, 0, 7);
    x.fill();
    // stage beams
    x.globalAlpha = 0.16;
    x.fillStyle = "#fff6dc";
    for (const a of [-0.5, -0.18, 0.18, 0.5]) {
      x.save();
      x.translate(300, 860);
      x.rotate(a);
      x.beginPath();
      x.moveTo(-14, 0);
      x.lineTo(-70, -700);
      x.lineTo(70, -700);
      x.lineTo(14, 0);
      x.fill();
      x.restore();
    }
    x.globalAlpha = 1;
    // crowd
    x.fillStyle = "#1d1a2b";
    const r = rng(11);
    for (let i = 0; i < 40; i++) {
      const cx = i * 16 + r() * 8;
      const cy = 760 + r() * 30;
      x.beginPath();
      x.arc(cx, cy, 13 + r() * 6, 0, 7);
      x.fill();
    }
    x.fillRect(0, 775, 600, 70);
    x.fillStyle = "#fbf3e4";
    x.textAlign = "center";
    x.font = `500 26px ${f.mono}`;
    x.fillText("BITS PILANI  ·  45TH EDITION", 300, 78);
    x.font = `800 118px ${f.display}`;
    x.fillText("APOGEE", 300, 205);
    x.fillStyle = "#f2a33a";
    x.font = `italic 700 86px ${f.display}`;
    x.fillText("’27", 300, 500);
    x.fillStyle = "#fbf3e4";
    x.font = `500 24px ${f.mono}`;
    x.fillText("OASIS  ·  APOGEE", 300, 700);
  };
  paint();
  const t = tex(c);
  return { t, repaint: () => (paint(), (t.needsUpdate = true)) };
}

/** Remembered Tokyo at night. Returns texture + a twinkle function. */
export function tokyoTex() {
  const [c, x] = canvas(768, 512);
  const r = rng(3);
  type Win = { x: number; y: number; w: number; h: number; col: string; on: boolean };
  const wins: Win[] = [];
  const far: [number, number, number][] = [];
  const near: [number, number, number][] = [];
  let px = -10;
  while (px < 780) {
    const w = 26 + r() * 46;
    far.push([px, w, 110 + r() * 150]);
    px += w + 2;
  }
  px = -20;
  while (px < 780) {
    const w = 44 + r() * 70;
    const h = 70 + r() * 150;
    near.push([px, w, h]);
    const cols = ["#ffd98a", "#ffd98a", "#ffe9b8", "#8fe3ff", "#ff9fc0"];
    for (let wx = px + 8; wx < px + w - 10; wx += 13)
      for (let wy = 512 - h + 12; wy < 500; wy += 16)
        if (r() < 0.62) wins.push({ x: wx, y: wy, w: 6, h: 8, col: cols[Math.floor(r() * cols.length)], on: r() < 0.7 });
    px += w + 4;
  }
  const stars: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) stars.push([r() * 768, r() * 240, r() * 1.4 + 0.3]);

  const paint = () => {
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#0d0b2b");
    g.addColorStop(0.45, "#2b1b5c");
    g.addColorStop(0.72, "#8a2f73");
    g.addColorStop(0.9, "#f0705a");
    g.addColorStop(1, "#ffb86b");
    x.fillStyle = g;
    x.fillRect(0, 0, 768, 512);
    x.fillStyle = "#fff";
    for (const [sx, sy, sr] of stars) {
      x.globalAlpha = 0.5;
      x.fillRect(sx, sy, sr, sr);
    }
    x.globalAlpha = 1;
    // moon
    x.fillStyle = "#fff1cf";
    x.beginPath();
    x.arc(640, 92, 34, 0, 7);
    x.fill();
    // far skyline
    x.fillStyle = "#3b2267";
    for (const [fx, fw, fh] of far) x.fillRect(fx, 512 - fh - 60, fw, fh + 60);
    // the tower
    const tx = 250;
    const base = 512;
    const top = 96;
    x.fillStyle = "#ff5a3c";
    x.beginPath();
    x.moveTo(tx - 6, top);
    x.lineTo(tx + 6, top);
    x.lineTo(tx + 26, 300);
    x.quadraticCurveTo(tx + 44, 420, tx + 84, base);
    x.lineTo(tx + 50, base);
    x.quadraticCurveTo(tx, 380, tx - 50, base);
    x.lineTo(tx - 84, base);
    x.quadraticCurveTo(tx - 44, 420, tx - 26, 300);
    x.closePath();
    x.fill();
    x.fillStyle = "#fff3e0";
    x.fillRect(tx - 30, 296, 60, 12);
    x.fillRect(tx - 16, 196, 32, 9);
    x.fillRect(tx - 2, 50, 4, 50);
    x.fillStyle = "#ffd98a";
    for (let i = 0; i < 9; i++) x.fillRect(tx - 3, 110 + i * 20, 6, 3);
    // near skyline
    x.fillStyle = "#17102f";
    for (const [nx, nw, nh] of near) x.fillRect(nx, 512 - nh, nw, nh);
    for (const w of wins) {
      if (!w.on) continue;
      x.fillStyle = w.col;
      x.fillRect(w.x, w.y, w.w, w.h);
    }
    // red aircraft lights
    x.fillStyle = "#ff4d4d";
    for (const [nx, nw, nh] of near) if (nh > 170) x.fillRect(nx + nw / 2 - 2, 512 - nh - 5, 4, 4);
  };
  paint();
  const t = tex(c);
  const twinkle = () => {
    for (let i = 0; i < 14; i++) {
      const w = wins[Math.floor(Math.random() * wins.length)];
      w.on = !w.on;
    }
    paint();
    t.needsUpdate = true;
  };
  return { t, twinkle };
}

/** The monitor: an illustrative team usage dashboard that keeps moving. */
export function dashTex(f: Fonts) {
  const W = 640;
  const H = 400;
  const [c, x] = canvas(W, H);
  const bars = [0.42, 0.66, 0.5, 0.82, 0.6, 0.93, 0.38, 0.7, 0.55, 0.88, 0.64, 0.47];
  const rows = [
    { n: "opus", v: 0.78, col: "#f2a33a" },
    { n: "sonnet", v: 0.52, col: "#7fd6c6" },
    { n: "haiku", v: 0.24, col: "#f0a7b4" },
  ];
  let count = 48213;
  let tick = 0;
  const paint = () => {
    x.fillStyle = "#12142a";
    x.fillRect(0, 0, W, H);
    // header
    x.fillStyle = "#1c1f3d";
    x.fillRect(0, 0, W, 54);
    x.fillStyle = "#f2a33a";
    rr(x, 20, 16, 22, 22, 6);
    x.fill();
    x.fillStyle = "#fbf3e4";
    x.textAlign = "left";
    x.font = `600 24px ${f.mono}`;
    x.fillText("cctrack", 54, 36);
    x.fillStyle = "#8c90b8";
    x.font = `400 18px ${f.mono}`;
    x.fillText("team · this week", 170, 35);
    x.fillStyle = tick % 2 ? "#6be39a" : "#2f7d52";
    x.beginPath();
    x.arc(W - 30, 28, 7, 0, 7);
    x.fill();
    x.fillStyle = "#8c90b8";
    x.textAlign = "right";
    x.fillText("live", W - 46, 35);
    // counter card
    x.fillStyle = "#1c1f3d";
    rr(x, 20, 72, 250, 130, 14);
    x.fill();
    x.textAlign = "left";
    x.fillStyle = "#8c90b8";
    x.font = `400 16px ${f.mono}`;
    x.fillText("TOKENS COUNTED", 38, 102);
    x.fillStyle = "#fbf3e4";
    x.font = `600 46px ${f.mono}`;
    x.fillText(count.toLocaleString("en-US"), 36, 156);
    x.fillStyle = "#6be39a";
    x.font = `400 15px ${f.mono}`;
    x.fillText("counts only · no prompts", 38, 186);
    // bars card
    x.fillStyle = "#1c1f3d";
    rr(x, 290, 72, 330, 130, 14);
    x.fill();
    const bw = 18;
    bars.forEach((b, i) => {
      const h = b * 92;
      x.fillStyle = i === bars.length - 1 ? "#f2a33a" : "#5a63c8";
      rr(x, 308 + i * 25.5, 186 - h, bw, h, 4);
      x.fill();
    });
    // model rows
    x.fillStyle = "#1c1f3d";
    rr(x, 20, 220, 600, 160, 14);
    x.fill();
    rows.forEach((r, i) => {
      const y = 262 + i * 42;
      x.fillStyle = "#c9cbe6";
      x.font = `400 19px ${f.mono}`;
      x.textAlign = "left";
      x.fillText(r.n, 40, y + 6);
      x.fillStyle = "#2a2e57";
      rr(x, 150, y - 10, 440, 18, 9);
      x.fill();
      x.fillStyle = r.col;
      rr(x, 150, y - 10, 440 * r.v, 18, 9);
      x.fill();
    });
  };
  paint();
  const t = tex(c);
  const step = () => {
    tick++;
    count += 180 + Math.floor(Math.random() * 900);
    bars[bars.length - 1] = Math.min(0.98, bars[bars.length - 1] + 0.012);
    if (bars[bars.length - 1] > 0.96) {
      bars.shift();
      bars.push(0.2 + Math.random() * 0.2);
    }
    rows.forEach((r) => (r.v = Math.max(0.12, Math.min(0.95, r.v + (Math.random() - 0.48) * 0.03))));
    paint();
    t.needsUpdate = true;
  };
  return { t, step, repaint: () => (paint(), (t.needsUpdate = true)) };
}

/** Top sheet of the DealProof stack: a claim ledger. */
export function paperTex(f: Fonts) {
  const [c, x] = canvas(360, 480);
  const paint = () => {
    x.fillStyle = "#fffaf0";
    x.fillRect(0, 0, 360, 480);
    x.fillStyle = "#1d1a2b";
    x.textAlign = "left";
    x.font = `700 30px ${f.display}`;
    x.fillText("Claim ledger", 28, 54);
    x.fillStyle = "#c9573c";
    x.fillRect(28, 68, 304, 3);
    const rows: [string, string][] = [
      ["supported", "#3f9a5b"],
      ["contradicted", "#d1493b"],
      ["cannot_verify", "#d39a2a"],
      ["supported", "#3f9a5b"],
      ["not_checked", "#8f93a6"],
      ["supported", "#3f9a5b"],
    ];
    rows.forEach(([label, col], i) => {
      const y = 106 + i * 54;
      x.fillStyle = "#d9d2c2";
      x.fillRect(28, y, 150, 9);
      x.fillRect(28, y + 17, 104, 9);
      x.fillStyle = col;
      rr(x, 196, y - 5, 138, 30, 15);
      x.fill();
      x.fillStyle = "#fff";
      x.font = `500 15px ${f.mono}`;
      x.textAlign = "center";
      x.fillText(label, 265, y + 15);
    });
    x.save();
    x.translate(250, 430);
    x.rotate(-0.18);
    x.strokeStyle = "#c9573c";
    x.lineWidth = 4;
    rr(x, -84, -24, 168, 44, 8);
    x.stroke();
    x.fillStyle = "#c9573c";
    x.font = `700 20px ${f.mono}`;
    x.fillText("APPROVED BY", 0, 6);
    x.restore();
  };
  paint();
  const t = tex(c);
  return { t, repaint: () => (paint(), (t.needsUpdate = true)) };
}

/** Cassette label. */
export function cassetteTex(f: Fonts) {
  const [c, x] = canvas(512, 320);
  const paint = () => {
    x.fillStyle = "#2e2b3a";
    x.fillRect(0, 0, 512, 320);
    x.fillStyle = "#fbf3e4";
    rr(x, 30, 26, 452, 200, 14);
    x.fill();
    x.fillStyle = "#e8604a";
    x.fillRect(30, 26, 452, 18);
    x.fillStyle = "#f2a33a";
    x.fillRect(30, 44, 452, 12);
    x.fillStyle = "#1d1a2b";
    x.textAlign = "left";
    x.font = `italic 700 44px ${f.display}`;
    x.fillText("hushnote", 52, 106);
    x.font = `500 17px ${f.mono}`;
    x.fillText("take 01 · 48 kHz mono", 54, 132);
    // window
    x.fillStyle = "#2e2b3a";
    rr(x, 126, 150, 260, 62, 31);
    x.fill();
    x.fillStyle = "#2e2b3a";
    x.font = `500 15px ${f.mono}`;
    x.textAlign = "center";
    x.fillStyle = "#8f93a6";
    x.fillText("A   ·   on-device   ·   cited", 256, 262);
  };
  paint();
  const t = tex(c);
  return { t, repaint: () => (paint(), (t.needsUpdate = true)) };
}

/** Corkboard for Openlane: listings, some eligible. */
export function corkTex(f: Fonts) {
  const [c, x] = canvas(640, 430);
  const paint = () => {
    x.fillStyle = "#d3a26f";
    x.fillRect(0, 0, 640, 430);
    const r = rng(21);
    for (let i = 0; i < 1400; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(120,78,44,.25)" : "rgba(255,226,180,.25)";
      x.fillRect(r() * 640, r() * 430, 2 + r() * 3, 2 + r() * 2);
    }
    const cards: [number, number, number, boolean][] = [
      [40, 40, -0.05, true],
      [190, 28, 0.04, false],
      [340, 46, -0.03, true],
      [490, 30, 0.06, false],
      [58, 228, 0.05, false],
      [208, 240, -0.04, true],
      [356, 226, 0.03, false],
      [498, 238, -0.06, true],
    ];
    // strings between eligible cards
    x.strokeStyle = "#c9573c";
    x.lineWidth = 3;
    x.beginPath();
    const el = cards.filter((k) => k[3]);
    el.forEach(([cx, cy], i) => (i ? x.lineTo(cx + 60, cy + 14) : x.moveTo(cx + 60, cy + 14)));
    x.stroke();
    for (const [cx, cy, a, ok] of cards) {
      x.save();
      x.translate(cx + 60, cy + 78);
      x.rotate(a);
      x.shadowColor = "rgba(60,30,10,.35)";
      x.shadowBlur = 10;
      x.shadowOffsetY = 4;
      x.fillStyle = ok ? "#fffaf0" : "#e9dfcc";
      x.fillRect(-60, -78, 120, 156);
      x.shadowColor = "transparent";
      x.fillStyle = ok ? "#3a4690" : "#b7ad9b";
      x.fillRect(-48, -46, 78, 10);
      x.fillStyle = ok ? "#c9c2b2" : "#d3c9b6";
      x.fillRect(-48, -24, 96, 7);
      x.fillRect(-48, -8, 84, 7);
      x.fillRect(-48, 8, 90, 7);
      x.fillStyle = ok ? "#3f9a5b" : "#b7ad9b";
      rr(x, -48, 34, 96, 26, 13);
      x.fill();
      x.fillStyle = "#fff";
      x.font = `500 13px ${f.mono}`;
      x.textAlign = "center";
      x.fillText(ok ? "eligible" : "not eligible", 0, 52);
      x.fillStyle = ok ? "#e8604a" : "#8f93a6";
      x.beginPath();
      x.arc(0, -64, 8, 0, 7);
      x.fill();
      x.restore();
    }
  };
  paint();
  const t = tex(c);
  return { t, repaint: () => (paint(), (t.needsUpdate = true)) };
}
