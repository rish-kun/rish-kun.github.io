import {
  AXES_X,
  AXES_Y,
  BUILDING,
  ROOMS,
  ROUTE,
  doorGeom,
  type Room,
  type RoomId,
} from "@/lib/plan";
import { clamp, smooth, type Cam } from "./camera";

export type Palette = {
  ground: string;
  paper: string;
  ink: string;
  wall: string;
  grid: string;
  muted: string;
  faint: string;
  accent: string;
  accentSoft: string;
  mono: string;
};

export function readPalette(el: HTMLElement): Palette {
  const s = getComputedStyle(el);
  const v = (n: string) => s.getPropertyValue(n).trim();
  return {
    ground: v("--ground"),
    paper: v("--paper"),
    ink: v("--ink"),
    wall: v("--wall"),
    grid: v("--grid"),
    muted: v("--muted"),
    faint: v("--faint"),
    accent: v("--accent"),
    accentSoft: v("--accent-soft"),
    mono: v("--font-mono") || "ui-monospace, monospace",
  };
}

export type DrawState = {
  cam: Cam;
  w: number;
  h: number;
  dpr: number;
  pal: Palette;
  /** 0 → 1 while the plan is being plotted on first load. */
  intro: number;
  hover: RoomId | null;
  active: RoomId | null;
  dims: { top: [number, number, string][] };
};

const px = (v: number) => Math.round(v) + 0.5;
const DOOR_ROOMS = ROOMS;

function inRoom(x: number, y: number): boolean {
  return DOOR_ROOMS.some((r) => x > r.rect.x && x < r.rect.x + r.rect.w && y > r.rect.y && y < r.rect.y + r.rect.h);
}

/** Plot order: rooms nearest the entrance draw first. */
const ORDER = new Map(ROOMS.map((r) => [r.id, (r.rect.x + r.rect.w / 2 + (r.rect.y + r.rect.h / 2) * 0.6) / 3400]));

export function drawPlan(ctx: CanvasRenderingContext2D, s: DrawState) {
  const { cam, w, h, dpr, pal } = s;
  const { k } = cam;
  const X = (wx: number) => wx * k + cam.x;
  const Y = (wy: number) => wy * k + cam.y;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 0, w, h);

  // ── grid: three nested levels, each fading in as its pitch opens up
  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.grid;
  const levels: [number, number][] = [
    [24, 0.45],
    [120, 0.8],
    [480, 1],
  ];
  for (const [step, base] of levels) {
    const pitch = step * k;
    const a = smooth(5, 22, pitch) * base;
    if (a < 0.02) continue;
    ctx.globalAlpha = a;
    ctx.beginPath();
    const x0 = Math.floor(-cam.x / k / step) * step;
    for (let wx = x0; X(wx) <= w; wx += step) {
      const sx = px(X(wx));
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, h);
    }
    const y0 = Math.floor(-cam.y / k / step) * step;
    for (let wy = y0; Y(wy) <= h; wy += step) {
      const sy = px(Y(wy));
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ── structural axes: chain lines, drawn under the floors so they only read in corridors and outside
  const axA = smooth(0.09, 0.16, k) * smooth(0.3, 0.8, s.intro);
  if (axA > 0.01) {
    ctx.save();
    ctx.globalAlpha = axA * 0.55;
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1;
    ctx.setLineDash([14, 4, 2, 4]);
    ctx.beginPath();
    for (const a of AXES_X) {
      const sx = px(X(a.v));
      ctx.moveTo(sx, Math.max(30, Y(-150)));
      ctx.lineTo(sx, Y(1776 + 120));
    }
    for (const a of AXES_Y) {
      const sy = px(Y(a.v));
      ctx.moveTo(Math.max(30, X(-180)), sy);
      ctx.lineTo(X(2400 + 120), sy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  const intro = s.intro;
  const prog = (r: Room) => (intro >= 1 ? 1 : clamp(intro * 1.7 - (ORDER.get(r.id) ?? 0) * 0.7, 0, 1));
  const pointA = 1 - smooth(0.1, 0.17, k); // rooms collapse to points when far away
  const wallA = 0.22 + 0.78 * smooth(0.08, 0.16, k);

  // ── room floors
  for (const r of ROOMS) {
    const p = prog(r);
    if (p <= 0) continue;
    const { x, y, w: rw, h: rh } = r.rect;
    ctx.globalAlpha = Math.min(1, p * 1.4);
    ctx.fillStyle = pal.paper;
    ctx.fillRect(X(x), Y(y), rw * k, rh * k);
    if (s.hover === r.id || s.active === r.id) {
      ctx.fillStyle = pal.accentSoft;
      ctx.globalAlpha = Math.min(1, p) * (s.hover === r.id ? 1 : 0.6);
      ctx.fillRect(X(x), Y(y), rw * k, rh * k);
    }
  }
  ctx.globalAlpha = 1;

  // ── suggested route (dotted, under the walls)
  const routeA = smooth(0.12, 0.2, k) * (1 - smooth(1.1, 1.8, k)) * smooth(0.55, 0.95, intro);
  if (routeA > 0.01) {
    ctx.save();
    ctx.globalAlpha = routeA * 0.75;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.25;
    ctx.lineCap = "round";
    ctx.setLineDash([0.01, 6]);
    ctx.beginPath();
    ROUTE.forEach(([rx, ry], i) => (i ? ctx.lineTo(X(rx), Y(ry)) : ctx.moveTo(X(rx), Y(ry))));
    ctx.stroke();
    ctx.setLineDash([]);
    // arrowheads at the entrance and exit
    ctx.fillStyle = pal.accent;
    const arrow = (ax: number, ay: number, dir: 1 | -1) => {
      ctx.beginPath();
      ctx.moveTo(ax + 5 * dir, ay);
      ctx.lineTo(ax - 3 * dir, ay - 4);
      ctx.lineTo(ax - 3 * dir, ay + 4);
      ctx.closePath();
      ctx.fill();
    };
    arrow(X(-96), Y(744), 1);
    arrow(X(-168), Y(1272), -1);
    ctx.font = `500 10.5px ${pal.mono}`;
    ctx.fillStyle = pal.muted;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    if (k > 0.14) {
      ctx.fillText("Entrance", X(-168), Y(744) - 10);
      ctx.fillText("Exit", X(-168), Y(1272) - 10);
    }
    ctx.restore();
  }

  // ── walls
  ctx.strokeStyle = pal.wall;
  ctx.lineCap = "butt";
  for (const r of ROOMS) {
    const p = prog(r);
    if (p <= 0) continue;
    const { x, y, w: rw, h: rh } = r.rect;
    const sx = px(X(x));
    const sy = px(Y(y));
    const sw = Math.round(rw * k);
    const sh = Math.round(rh * k);
    ctx.globalAlpha = wallA;
    ctx.lineWidth = 1;
    if (p < 1) {
      const per = 2 * (sw + sh);
      ctx.setLineDash([per * p, per]);
    }
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.setLineDash([]);
  }

  // outer wall: heavier, with the two openings on the west side
  const B = BUILDING;
  const outer: [number, number, number, number][] = [
    [B.x, B.y + 720, B.x, B.y],
    [B.x, B.y, B.x + B.w, B.y],
    [B.x + B.w, B.y, B.x + B.w, B.y + B.h],
    [B.x + B.w, B.y + B.h, B.x, B.y + B.h],
    [B.x, B.y + B.h, B.x, B.y + 1296],
    [B.x, B.y + 1248, B.x, B.y + 768],
  ];
  ctx.globalAlpha = wallA;
  ctx.lineWidth = clamp(1.5 + k * 2.5, 1.5, 4);
  ctx.lineCap = "square";
  const op = intro >= 1 ? 1 : clamp((intro - 0.15) * 1.5, 0, 1);
  if (op > 0) {
    ctx.beginPath();
    for (const [x1, y1, x2, y2] of outer) {
      const ex = x1 + (x2 - x1) * op;
      const ey = y1 + (y2 - y1) * op;
      ctx.moveTo(X(x1), Y(y1));
      ctx.lineTo(X(ex), Y(ey));
    }
    ctx.stroke();
  }
  ctx.lineCap = "butt";

  // ── doors: a gap in the wall, a leaf at 90°, and its swing
  const doorA = smooth(0.13, 0.22, k) * smooth(0.6, 1, intro);
  if (doorA > 0.01) {
    for (const r of ROOMS) {
      for (const d of r.doors) {
        const g = doorGeom(r.rect, d);
        const horiz = d.side === "t" || d.side === "b";
        // what lies beyond the wall decides the colour of the gap
        const ox = horiz ? (g.x1 + g.x2) / 2 : g.x1 + (d.side === "l" ? -6 : 6);
        const oy = horiz ? g.y1 + (d.side === "t" ? -6 : 6) : (g.y1 + g.y2) / 2;
        ctx.globalAlpha = 1;
        ctx.fillStyle = inRoom(ox, oy) ? pal.paper : pal.ground;
        const t = 6;
        if (horiz) ctx.fillRect(X(g.x1) + 0.5, Y(g.y1) - t / 2, g.w * k - 1, t);
        else ctx.fillRect(X(g.x1) - t / 2, Y(g.y1) + 0.5, t, g.w * k - 1);
        // jambs
        ctx.globalAlpha = wallA * doorA;
        ctx.strokeStyle = pal.wall;
        ctx.lineWidth = 1;
        // leaf + swing
        const inX = d.side === "l" ? 1 : d.side === "r" ? -1 : 0;
        const inY = d.side === "t" ? 1 : d.side === "b" ? -1 : 0;
        const hingeEnd = d.hinge === "end";
        const hx = hingeEnd ? g.x2 : g.x1;
        const hy = hingeEnd ? g.y2 : g.y1;
        const ox2 = hingeEnd ? g.x1 : g.x2;
        const oy2 = hingeEnd ? g.y1 : g.y2;
        const lx = hx + inX * g.w;
        const ly = hy + inY * g.w;
        ctx.beginPath();
        ctx.moveTo(X(hx), Y(hy));
        ctx.lineTo(X(lx), Y(ly));
        ctx.stroke();
        ctx.globalAlpha = wallA * doorA * 0.45;
        ctx.lineWidth = 0.75;
        const a0 = Math.atan2(ly - hy, lx - hx);
        const a1 = Math.atan2(oy2 - hy, ox2 - hx);
        let da = a1 - a0;
        while (da > Math.PI) da -= 2 * Math.PI;
        while (da < -Math.PI) da += 2 * Math.PI;
        ctx.beginPath();
        ctx.arc(X(hx), Y(hy), g.w * k, a0, a1, da < 0);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;

  // ── dimension chain along the north wall
  const dimA = smooth(0.13, 0.22, k) * (1 - smooth(1.2, 2, k)) * smooth(0.5, 0.9, intro);
  if (dimA > 0.01) {
    ctx.save();
    ctx.globalAlpha = dimA;
    ctx.strokeStyle = pal.faint;
    ctx.fillStyle = pal.muted;
    ctx.lineWidth = 1;
    const dy = Y(-64);
    const ticks = [0, 480, 1440, 2400];
    ctx.beginPath();
    ctx.moveTo(X(-24), px(dy));
    ctx.lineTo(X(2424), px(dy));
    for (const tx of ticks) {
      const sx = px(X(tx));
      ctx.moveTo(sx, Y(-12));
      ctx.lineTo(sx, dy - 8);
      ctx.moveTo(sx - 4, dy + 4);
      ctx.lineTo(sx + 4, dy - 4);
    }
    ctx.stroke();
    ctx.font = `400 11px ${pal.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (const [a, b, label] of s.dims.top) {
      const cx = X((a + b) / 2);
      if ((b - a) * k > ctx.measureText(label).width + 24) ctx.fillText(label, cx, dy - 5);
    }
    // west side: what each floor holds
    const dx = X(-64);
    const rows: [number, number, string][] = [
      [0, 720, "Start here"],
      [768, 1248, "Also built"],
      [1296, 1776, "People, record, contact"],
    ];
    ctx.beginPath();
    for (const [a, b] of rows) {
      ctx.moveTo(px(dx), Y(a));
      ctx.lineTo(px(dx), Y(b));
      for (const ty of [a, b]) {
        const sy = px(Y(ty));
        ctx.moveTo(dx + 8, sy);
        ctx.lineTo(X(-12), sy);
        ctx.moveTo(dx - 4, sy + 4);
        ctx.lineTo(dx + 4, sy - 4);
      }
    }
    ctx.stroke();
    for (const [a, b, label] of rows) {
      if ((b - a) * k < ctx.measureText(label).width + 24) continue;
      ctx.save();
      ctx.translate(dx - 6, Y((a + b) / 2));
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(label, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  // ── points: each room as a single surveyed point when far away
  if (pointA > 0.01) {
    for (const r of ROOMS) {
      const cx = X(r.rect.x + r.rect.w / 2);
      const cy = Y(r.rect.y + r.rect.h / 2);
      ctx.globalAlpha = pointA;
      ctx.fillStyle = r.flagship ? pal.accent : pal.ink;
      ctx.beginPath();
      ctx.arc(cx, cy, r.flagship ? 3.5 : 2.75, 0, Math.PI * 2);
      ctx.fill();
      if (s.hover === r.id) {
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ── structural axis bubbles, pinned to the edges
  if (axA > 0.01) {
    ctx.save();
    ctx.globalAlpha = axA;
    ctx.font = `500 10px ${pal.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const bubble = (bx: number, by: number, label: string) => {
      ctx.fillStyle = pal.ground;
      ctx.beginPath();
      ctx.arc(bx, by, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.faint;
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.fillText(label, bx, by + 0.5);
    };
    for (const a of AXES_X) {
      const sx = X(a.v);
      if (sx > 40 && sx < w - 16) bubble(px(sx), 18, a.label);
    }
    for (const a of AXES_Y) {
      const sy = Y(a.v);
      if (sy > 40 && sy < h - 16) bubble(18, px(sy), a.label);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export function roomAt(wx: number, wy: number): RoomId | null {
  for (const r of ROOMS) {
    const { x, y, w, h } = r.rect;
    if (wx >= x && wx <= x + w && wy >= y && wy <= y + h) return r.id;
  }
  return null;
}
