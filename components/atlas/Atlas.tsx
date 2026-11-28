"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ORDER, ROOM, ROOMS, SHEET, STOPS, type Rect, type RoomId } from "@/lib/plan";
import { commitsFor, fmt, useTimeline } from "@/lib/timeline";
import {
  K_MAX,
  K_MIN,
  bound,
  clamp,
  easeInOut,
  easeOut,
  fit,
  fromView,
  smooth,
  toView,
  zoomPath,
  type Cam,
  type Pad,
} from "./camera";
import { drawPlan, readPalette, roomAt, type Palette } from "./draw";
import { Cover, RoomBody } from "./Rooms";

/* LOD thresholds (zoom k): point → plan → room */
const LOD_PLAN = 0.16;
const LOD_ROOM = 0.56;

type Flight =
  | { kind: "path"; at: (t: number) => [number, number, number]; t0: number; dur: number; vw: number; vh: number; to: Cam }
  | { kind: "tween"; from: Cam; to: Cam; t0: number; dur: number };

type Engine = {
  flyRect: (r: Rect, opts?: { walk?: boolean; dur?: number }) => void;
  flyRoom: (id: RoomId, opts?: { walk?: boolean }) => void;
  zoomBy: (f: number) => void;
  fitAll: () => void;
  nudge: (dx: number, dy: number) => void;
  centerOn: (wx: number, wy: number, animate: boolean) => void;
  redraw: () => void;
};

const NARROW = 720;

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

export default function Atlas() {
  const timeline = useTimeline();
  const reduced = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const scaleRef = useRef<HTMLSpanElement>(null);
  const scaleBarRef = useRef<HTMLSpanElement>(null);
  const keyVpRef = useRef<SVGRectElement>(null);
  const keyRef = useRef<SVGSVGElement>(null);
  const eng = useRef<Engine | null>(null);

  const [hover, setHover] = useState<RoomId | null>(null);
  const [active, setActive] = useState<RoomId | null>(null);
  const [walk, setWalk] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [help, setHelp] = useState(false);
  const [sheet, setSheet] = useState<RoomId | "index" | null>(null);
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");

  // values the engine reads without re-subscribing
  const live = useRef({ hover, active, walk, reduced, sheet, timeline });
  live.current = { hover, active, walk, reduced, sheet, timeline };

  const dims = useMemo<[number, number, string][]>(
    () => [
      [0, 480, `${fmt(timeline.total)} commits since ${timeline.months[0]?.month.slice(0, 4)}`],
      [480, 1440, `claude-tracker · ${commitsFor(timeline, "claude-tracker")} commits · 2026`],
      [1440, 2400, `semantic-cache · ${commitsFor(timeline, "semantic-cache")} commits · 2026`],
    ],
    [timeline],
  );
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  /* ───────────────────────── engine ───────────────────────── */
  useEffect(() => {
    const stage = stageRef.current!;
    const canvas = canvasRef.current!;
    const world = worldRef.current!;
    const ctx = canvas.getContext("2d")!;
    let vw = stage.clientWidth;
    let vh = stage.clientHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let pal: Palette = readPalette(document.documentElement);

    let cam: Cam = { x: 0, y: 0, k: 0.3 };
    let vel = { x: 0, y: 0 };
    let zoomT: { lk: number; v: number; sx: number; sy: number; w: number } | null = null;
    let flight: Flight | null = null;
    let dragging = false;
    let lastWheel = 0;
    let raf = 0;
    let last = 0;
    let intro = live.current.reduced ? 1 : 0;
    let introT0 = 0;
    let lod = -1;
    let moving = false;
    let settleTimer = 0;
    let hoverLocal: RoomId | null = null;

    const narrow = () => vw < NARROW;
    const pad = (walking = false): Pad => {
      if (narrow()) return { t: 44, r: 16, b: walking ? 232 : 104, l: 16 };
      return { t: 52, r: 52, b: walking ? 244 : 76, l: 52 };
    };
    // fitting a room: keep clear of the key plan in the corner
    const roomPad = (walking = false): Pad => (narrow() || walking ? pad(walking) : { ...pad(), b: 150 });

    const sizeCanvas = () => {
      vw = stage.clientWidth;
      vh = stage.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
    };
    sizeCanvas();

    const setK = (k: number, sx: number, sy: number) => {
      const wx = (sx - cam.x) / cam.k;
      const wy = (sy - cam.y) / cam.k;
      cam = { k, x: sx - wx * k, y: sy - wy * k };
    };

    const startMoving = () => {
      if (!moving) {
        moving = true;
        world.classList.add("is-moving");
      }
      window.clearTimeout(settleTimer);
    };
    const settle = () => {
      window.clearTimeout(settleTimer);
      // let text re-rasterize at its final scale once the camera is still
      settleTimer = window.setTimeout(() => {
        moving = false;
        world.classList.remove("is-moving");
      }, 140);
    };

    let lastActive: RoomId | null = null;
    const render = () => {
      const { k } = cam;
      world.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${k})`;
      const l = k < LOD_PLAN ? 0 : k < LOD_ROOM ? 1 : 2;
      if (l !== lod) {
        lod = l;
        world.dataset.lod = String(l);
        stage.dataset.lod = String(l);
      }
      drawPlan(ctx, {
        cam,
        w: vw,
        h: vh,
        dpr,
        pal,
        intro: easeOut(intro),
        hover: hoverLocal ?? live.current.hover,
        active: live.current.walk != null ? STOPS[live.current.walk].room : null,
        dims: { top: dimsRef.current },
      });

      // tags: from a point at the room's centre to its corner as the room opens up
      const t = smooth(0.1, 0.17, k);
      const fade = 1 - smooth(LOD_ROOM - 0.1, LOD_ROOM, k);
      const ia = smooth(0.35, 0.85, intro);
      ROOMS.forEach((r, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const cx = (r.rect.x + r.rect.w / 2) * k + cam.x;
        const cy = (r.rect.y + r.rect.h / 2) * k + cam.y;
        const ox = r.rect.x * k + cam.x + 14;
        const oy = r.rect.y * k + cam.y + 12;
        // as a point, the name sits centred under the dot; as a room, in its corner
        const half = t < 0.5 ? el.offsetWidth / 2 : 0;
        const px0 = cx - half;
        const py0 = cy + 8;
        const x = px0 + (ox - px0) * t;
        const y = py0 + (oy - py0) * t;
        // far away only the rooms worth starting with keep their names
        const key = !!r.flagship;
        const o = fade * ia * (key ? 1 : t);
        const off = x > vw + 40 || y > vh + 40 || x < -300 || y < -60;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.opacity = off ? "0" : o.toFixed(3);
        el.style.visibility = o < 0.01 || off ? "hidden" : "visible";
        const room = r.rect.w * k;
        el.style.maxWidth = t > 0.5 ? `${Math.max(56, room - 24)}px` : "";
        el.dataset.point = t < 0.5 ? "1" : "0";
        el.dataset.compact = t > 0.5 && room < 170 ? "1" : "0";
      });

      // scale readout + bar
      if (scaleRef.current) {
        scaleRef.current.textContent = k >= 1 ? `${k.toFixed(1)} : 1` : `1 : ${(1 / k).toFixed(1)}`;
      }
      if (scaleBarRef.current) {
        const steps = [24, 48, 120, 240, 480, 960, 1920];
        const step = steps.find((s) => s * k >= 56) ?? 1920;
        scaleBarRef.current.style.width = `${Math.round(step * k)}px`;
      }
      // key plan viewport
      const vp = keyVpRef.current;
      if (vp) {
        vp.setAttribute("x", String(-cam.x / k));
        vp.setAttribute("y", String(-cam.y / k));
        vp.setAttribute("width", String(vw / k));
        vp.setAttribute("height", String(vh / k));
      }
      // the room you're standing in
      let best: RoomId | null = null;
      if (k >= 0.4) {
        let bestA = 0;
        const x0 = -cam.x / k;
        const y0 = -cam.y / k;
        const x1 = x0 + vw / k;
        const y1 = y0 + vh / k;
        for (const r of ROOMS) {
          const ix = Math.max(0, Math.min(x1, r.rect.x + r.rect.w) - Math.max(x0, r.rect.x));
          const iy = Math.max(0, Math.min(y1, r.rect.y + r.rect.h) - Math.max(y0, r.rect.y));
          const a = (ix * iy) / Math.min(r.rect.w * r.rect.h, (vw / k) * (vh / k));
          if (a > bestA && a > 0.45) {
            bestA = a;
            best = r.id;
          }
        }
      }
      if (best !== lastActive) {
        lastActive = best;
        setActive(best);
      }
    };

    const kick = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      const now = performance.now();
      raf = 0;
      const dt = last ? Math.min(34, now - last) : 16;
      last = now;
      let busy = false;

      if (intro < 1) {
        if (!introT0) introT0 = now;
        intro = Math.min(1, (now - introT0) / 1700);
        busy = true;
      }

      if (flight) {
        const f = flight;
        const t = clamp((now - f.t0) / f.dur, 0, 1);
        if (f.kind === "path") {
          cam = fromView(f.at(easeInOut(t)), f.vw, f.vh);
          if (t >= 1) cam = f.to;
        } else {
          const e = easeOut(t);
          const k = f.from.k * Math.pow(f.to.k / f.from.k, e);
          // interpolate the centre in world space so the move reads as one gesture
          const c0x = (vw / 2 - f.from.x) / f.from.k;
          const c0y = (vh / 2 - f.from.y) / f.from.k;
          const c1x = (vw / 2 - f.to.x) / f.to.k;
          const c1y = (vh / 2 - f.to.y) / f.to.k;
          const cx = c0x + (c1x - c0x) * e;
          const cy = c0y + (c1y - c0y) * e;
          cam = { k, x: vw / 2 - cx * k, y: vh / 2 - cy * k };
        }
        if (t >= 1) flight = null;
        busy = true;
      } else {
        if (zoomT) {
          const z = zoomT;
          const lk = Math.log(cam.k);
          const s = dt / 1000;
          // critically damped spring on log-zoom, anchored under the cursor
          z.v += (z.w * z.w * (z.lk - lk) - 2 * z.w * z.v) * s;
          let nl = lk + z.v * s;
          if (Math.abs(z.lk - nl) < 0.0006 && Math.abs(z.v) < 0.02) {
            nl = z.lk;
            zoomT = null;
          }
          setK(Math.exp(nl), z.sx, z.sy);
          busy = true;
        }
        if (!dragging && (vel.x || vel.y)) {
          cam.x += vel.x * dt;
          cam.y += vel.y * dt;
          const f = Math.pow(0.9962, dt);
          vel.x *= f;
          vel.y *= f;
          if (Math.hypot(vel.x, vel.y) < 0.012) vel = { x: 0, y: 0 };
          busy = true;
        }
        if (!dragging && now - lastWheel > 160) {
          const b = bound(cam, vw, vh, SHEET);
          const dx = b.x - cam.x;
          const dy = b.y - cam.y;
          if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
            const a = 1 - Math.exp(-dt / 120);
            cam.x += dx * a;
            cam.y += dy * a;
            if (dx * vel.x < 0) vel.x *= 0.6;
            if (dy * vel.y < 0) vel.y *= 0.6;
            busy = true;
          } else if (dx || dy) {
            cam.x = b.x;
            cam.y = b.y;
          }
        } else if (!dragging) busy = true;
      }

      render();
      if (busy) {
        startMoving();
        kick();
      } else settle();
    };

    const stopMotion = () => {
      flight = null;
      vel = { x: 0, y: 0 };
    };

    const flyTo = (to: Cam, opts: { dur?: number; tween?: boolean } = {}) => {
      stopMotion();
      zoomT = null;
      if (live.current.reduced) {
        cam = to;
        render();
        settle();
        return;
      }
      if (opts.tween) {
        flight = { kind: "tween", from: { ...cam }, to, t0: performance.now(), dur: opts.dur ?? 280 };
      } else {
        const p = zoomPath(toView(cam, vw, vh), toView(to, vw, vh));
        const dur = opts.dur ?? clamp(p.S * 420, 520, 1500);
        flight = { kind: "path", at: p.at, t0: performance.now(), dur, vw, vh, to };
      }
      startMoving();
      kick();
    };

    const fitAllCam = () =>
      narrow()
        ? fit({ x: -48, y: -120, w: 1560, h: 1990 }, vw, vh, pad())
        : fit(SHEET, vw, vh, { ...pad(), b: 150 });

    const zoomSpring = (sx: number, sy: number, f: number, w: number) => {
      flight = null;
      if (live.current.reduced) {
        setK(clamp(cam.k * f, K_MIN, K_MAX), sx, sy);
        render();
        settle();
        return;
      }
      if (!zoomT) zoomT = { lk: Math.log(cam.k), v: 0, sx, sy, w };
      zoomT.lk = clamp(zoomT.lk + Math.log(f), Math.log(K_MIN), Math.log(K_MAX));
      zoomT.sx = sx;
      zoomT.sy = sy;
      zoomT.w = w;
      kick();
    };

    eng.current = {
      flyRect: (r, o = {}) => {
        flyTo(fit(r, vw, vh, roomPad(o.walk), 1.25), { dur: o.dur });
      },
      flyRoom: (id, o = {}) => {
        flyTo(fit(ROOM[id].rect, vw, vh, roomPad(o.walk), 1.25));
      },
      zoomBy: (f) => zoomSpring(vw / 2, vh / 2, f, 16),
      fitAll: () => flyTo(fitAllCam()),
      nudge: (dx, dy) => flyTo({ ...cam, x: cam.x + dx, y: cam.y + dy }, { tween: true, dur: 320 }),
      centerOn: (wx, wy, animate) => {
        const to = { k: cam.k, x: vw / 2 - wx * cam.k, y: vh / 2 - wy * cam.k };
        if (animate) flyTo(to, { tween: true, dur: 420 });
        else {
          stopMotion();
          cam = to;
          kick();
        }
      },
      redraw: () => kick(),
    };

    // ── first view
    const hash = window.location.hash.slice(1) as RoomId;
    if (hash && ROOM[hash]) {
      cam = fit(ROOM[hash].rect, vw, vh, roomPad(), 1.25);
      intro = 1;
    } else {
      const target = fitAllCam();
      if (live.current.reduced) cam = target;
      else {
        // begin a touch further out and settle in while the plan plots itself
        const c = { k: target.k * 0.9, x: 0, y: 0 };
        const cx = (vw / 2 - target.x) / target.k;
        const cy = (vh / 2 - target.y) / target.k;
        c.x = vw / 2 - cx * c.k;
        c.y = vh / 2 - cy * c.k;
        cam = c;
        flight = { kind: "tween", from: c, to: target, t0: performance.now() + 120, dur: 1900 };
      }
    }
    render();
    kick();

    // ── input
    const pts = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let samples: { t: number; x: number; y: number }[] = [];
    let pinch: { d: number; mx: number; my: number; raw: number } | null = null;
    let suppressClick = false;
    let lastTap = { t: 0, x: 0, y: 0 };
    const rel = (e: { clientX: number; clientY: number }) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const isUI = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("[data-ui]");
    const touch = () => setTouched(true);

    const panBy = (dx: number, dy: number) => {
      // resist past the edge of the sheet
      const b = bound(cam, vw, vh, SHEET);
      const ox = cam.x - b.x;
      const oy = cam.y - b.y;
      if (ox * dx > 0) dx *= 0.3 / (1 + Math.abs(ox) / 120);
      if (oy * dy > 0) dy *= 0.3 / (1 + Math.abs(oy) / 120);
      cam.x += dx;
      cam.y += dy;
    };

    const down = (e: PointerEvent) => {
      if (isUI(e.target)) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const p = rel(e);
      pts.set(e.pointerId, p);
      stopMotion();
      if (pts.size === 1) {
        moved = 0;
        dragging = false;
        samples = [{ t: e.timeStamp, ...p }];
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, raw: cam.k };
        dragging = true;
        zoomT = null;
        for (const id of pts.keys()) {
          try {
            stage.setPointerCapture(id);
          } catch {}
        }
      }
    };

    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      const q = rel(e);
      if (!p) {
        if (e.pointerType === "mouse" && !isUI(e.target)) {
          const id = roomAt((q.x - cam.x) / cam.k, (q.y - cam.y) / cam.k);
          if (id !== hoverLocal) {
            hoverLocal = id;
            setHover(id);
            kick();
          }
          stage.dataset.pointable = id && cam.k < LOD_ROOM ? "1" : "0";
        }
        return;
      }
      if (pts.size === 1) {
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        moved += Math.abs(dx) + Math.abs(dy);
        p.x = q.x;
        p.y = q.y;
        if (!dragging && moved > 4) {
          dragging = true;
          touch();
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {}
          stage.classList.add("is-grabbing");
        }
        if (dragging) {
          panBy(dx, dy);
          samples.push({ t: e.timeStamp, ...q });
          while (samples.length > 2 && e.timeStamp - samples[0].t > 90) samples.shift();
          startMoving();
          render();
        }
      } else if (pts.size === 2 && pinch) {
        p.x = q.x;
        p.y = q.y;
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        moved += 10;
        touch();
        pinch.raw *= d / pinch.d;
        // rubber-band past the zoom limits
        let k = pinch.raw;
        if (k > K_MAX) k = K_MAX * Math.pow(k / K_MAX, 0.3);
        if (k < K_MIN) k = K_MIN * Math.pow(k / K_MIN, 0.3);
        setK(k, pinch.mx, pinch.my);
        cam.x += mx - pinch.mx;
        cam.y += my - pinch.my;
        pinch.d = d;
        pinch.mx = mx;
        pinch.my = my;
        startMoving();
        render();
      }
    };

    const up = (e: PointerEvent) => {
      const had = pts.has(e.pointerId);
      if (!had) return;
      const wasPinch = pts.size === 2;
      pts.delete(e.pointerId);
      if (wasPinch && pinch) {
        const mx = pinch.mx;
        const my = pinch.my;
        pinch = null;
        if (cam.k > K_MAX || cam.k < K_MIN) {
          zoomT = { lk: Math.log(clamp(cam.k, K_MIN, K_MAX)), v: 0, sx: mx, sy: my, w: 20 };
        }
        // carry on panning with the finger that's left
        const rest = [...pts.values()][0];
        if (rest) samples = [{ t: e.timeStamp, ...rest }];
        kick();
        return;
      }
      if (pts.size === 0) {
        if (dragging) {
          suppressClick = true;
          const s0 = samples[0];
          const s1 = samples[samples.length - 1];
          if (s0 && s1 && s1.t > s0.t && e.timeStamp - s1.t < 60 && !live.current.reduced) {
            const dt = s1.t - s0.t;
            const cap = 4.5;
            vel = { x: clamp((s1.x - s0.x) / dt, -cap, cap), y: clamp((s1.y - s0.y) / dt, -cap, cap) };
          }
          dragging = false;
          stage.classList.remove("is-grabbing");
          kick();
        } else if (e.pointerType !== "mouse" && moved < 8) {
          // double-tap to zoom in
          const q = rel(e);
          if (e.timeStamp - lastTap.t < 300 && Math.hypot(q.x - lastTap.x, q.y - lastTap.y) < 30) {
            zoomSpring(q.x, q.y, 2, 16);
            suppressClick = true;
            lastTap.t = 0;
          } else lastTap = { t: e.timeStamp, x: q.x, y: q.y };
        }
      }
    };

    const click = (e: MouseEvent) => {
      if (suppressClick) {
        suppressClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const t = e.target as HTMLElement;
      if (isUI(t) || t.closest("a, button, input, label, .tag")) return;
      const q = rel(e);
      const id = roomAt((q.x - cam.x) / cam.k, (q.y - cam.y) / cam.k);
      if (!id) return;
      touch();
      if (cam.k < LOD_ROOM || narrow()) {
        eng.current?.flyRoom(id);
        if (narrow()) window.setTimeout(() => setSheet(id), live.current.reduced ? 0 : 650);
      }
    };

    const dbl = (e: MouseEvent) => {
      if (isUI(e.target) || (e.target as HTMLElement).closest("a, button, input")) return;
      const q = rel(e);
      zoomSpring(q.x, q.y, e.shiftKey ? 0.5 : 2, 16);
    };

    const wheel = (e: WheelEvent) => {
      if (isUI(e.target)) return;
      e.preventDefault();
      touch();
      stopMotion();
      lastWheel = performance.now();
      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dx *= 16;
        dy *= 16;
      } else if (e.deltaMode === 2) {
        dx *= vw;
        dy *= vh;
      }
      const q = rel(e);
      if (e.ctrlKey || e.metaKey) {
        zoomSpring(q.x, q.y, Math.exp(-clamp(dy, -50, 50) * 0.011), 38);
      } else {
        if (e.shiftKey && !dx) {
          dx = dy;
          dy = 0;
        }
        panBy(-dx, -dy);
        startMoving();
        render();
        kick();
      }
    };

    // Safari trackpad pinch
    let gk = 1;
    const gs = (e: Event) => {
      e.preventDefault();
      gk = 1;
    };
    const gc = (e: Event) => {
      e.preventDefault();
      const ge = e as Event & { scale: number; clientX: number; clientY: number };
      const q = rel(ge);
      setK(clamp(cam.k * (ge.scale / gk), K_MIN, K_MAX), q.x, q.y);
      gk = ge.scale;
      touch();
      startMoving();
      render();
      kick();
    };

    const leave = () => {
      if (hoverLocal) {
        hoverLocal = null;
        setHover(null);
        kick();
      }
    };

    // keyboard focus inside a room: bring that room into view
    const focusin = (e: FocusEvent) => {
      const sec = (e.target as HTMLElement).closest?.("[data-room]") as HTMLElement | null;
      if (!sec) return;
      const id = sec.dataset.room as RoomId;
      const r = ROOM[id].rect;
      const x0 = -cam.x / cam.k;
      const y0 = -cam.y / cam.k;
      const inView =
        cam.k >= LOD_ROOM &&
        r.x >= x0 - 1 &&
        r.y >= y0 - 1 &&
        r.x + r.w <= x0 + vw / cam.k + 1 &&
        r.y + r.h <= y0 + vh / cam.k + 1;
      // the browser may have scrolled the stage to reveal the element; undo that
      stage.scrollTop = 0;
      stage.scrollLeft = 0;
      if (!inView) eng.current?.flyRoom(id);
    };

    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("click", click, true);
    stage.addEventListener("dblclick", dbl);
    stage.addEventListener("wheel", wheel, { passive: false });
    stage.addEventListener("gesturestart", gs);
    stage.addEventListener("gesturechange", gc);
    stage.addEventListener("focusin", focusin);

    const ro = new ResizeObserver(() => {
      const cx = (vw / 2 - cam.x) / cam.k;
      const cy = (vh / 2 - cam.y) / cam.k;
      sizeCanvas();
      cam = { k: cam.k, x: vw / 2 - cx * cam.k, y: vh / 2 - cy * cam.k };
      render();
    });
    ro.observe(stage);

    const repaint = () => {
      pal = readPalette(document.documentElement);
      kick();
    };
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", repaint);
    const mo = new MutationObserver(repaint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // fonts arrive after first paint; redraw canvas text with them
    document.fonts?.ready.then(repaint);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
      stage.removeEventListener("pointercancel", up);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("click", click, true);
      stage.removeEventListener("dblclick", dbl);
      stage.removeEventListener("wheel", wheel);
      stage.removeEventListener("gesturestart", gs);
      stage.removeEventListener("gesturechange", gc);
      stage.removeEventListener("focusin", focusin);
      ro.disconnect();
      mq.removeEventListener("change", repaint);
      mo.disconnect();
      eng.current = null;
    };
  }, []);

  // repaint the canvas when highlight state or data changes
  useEffect(() => {
    eng.current?.redraw();
  }, [hover, walk, dims]);

  /* ───────────────────────── walk ───────────────────────── */
  const goStop = useCallback((i: number) => {
    const s = STOPS[i];
    setWalk(i);
    setTouched(true);
    setSheet(null);
    const r = s.rect ?? ROOM[s.room].rect;
    eng.current?.flyRect(r, { walk: true });
  }, []);
  const endWalk = useCallback(() => {
    setWalk(null);
  }, []);

  // deep link: #walk or #walk-3 opens the walk at that stop
  useEffect(() => {
    const m = /^#walk(?:-(\d+))?$/.exec(window.location.hash);
    if (!m) return;
    const i = clamp(Number(m[1] ?? 1) - 1, 0, STOPS.length - 1);
    const id = window.setTimeout(() => goStop(i), 60);
    return () => window.clearTimeout(id);
  }, [goStop]);

  const flyRoom = useCallback((id: RoomId) => {
    setTouched(true);
    setWalk(null);
    eng.current?.flyRoom(id);
  }, []);

  /* ───────────────────────── keyboard ───────────────────────── */
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const E = eng.current;
      if (!E) return;
      const w = live.current.walk;
      const k = e.key;
      if (k === "Escape") {
        if (live.current.sheet) setSheet(null);
        else if (help) setHelp(false);
        else if (w != null) endWalk();
        return;
      }
      if (live.current.sheet) return;
      if (w != null && (k === "ArrowRight" || (k === " " && !t.closest("button, a")))) {
        e.preventDefault();
        if (w < STOPS.length - 1) goStop(w + 1);
        return;
      }
      if (w != null && k === "ArrowLeft") {
        e.preventDefault();
        if (w > 0) goStop(w - 1);
        return;
      }
      const step = e.shiftKey ? 360 : 140;
      if (k === "ArrowLeft") E.nudge(step, 0);
      else if (k === "ArrowRight") E.nudge(-step, 0);
      else if (k === "ArrowUp") E.nudge(0, step);
      else if (k === "ArrowDown") E.nudge(0, -step);
      else if (k === "+" || k === "=") E.zoomBy(1.6);
      else if (k === "-" || k === "_") E.zoomBy(1 / 1.6);
      else if (k === "0") E.fitAll();
      else if (/^[1-9]$/.test(k)) flyRoom(ORDER[Number(k)]);
      else if (k === "h" || k === "H") flyRoom("hello");
      else if (k === "w" || k === "W") (w == null ? goStop(0) : endWalk());
      else if (k === "?") setHelp((v) => !v);
      else return;
      e.preventDefault();
      setTouched(true);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [goStop, endWalk, flyRoom, help]);

  /* ───────────────────────── theme ───────────────────────── */
  useEffect(() => {
    try {
      const s = localStorage.getItem("theme");
      if (s === "light" || s === "dark") setTheme(s);
    } catch {}
  }, []);
  const cycleTheme = () => {
    const next: typeof theme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    setTheme(next);
    if (next === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {}
  };

  /* ───────────────────────── key plan ───────────────────────── */
  useEffect(() => {
    const svg = keyRef.current;
    if (!svg) return;
    let drag = false;
    const toWorld = (e: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      return {
        x: SHEET.x + ((e.clientX - r.left) / r.width) * SHEET.w,
        y: SHEET.y + ((e.clientY - r.top) / r.height) * SHEET.h,
      };
    };
    const down = (e: PointerEvent) => {
      drag = true;
      svg.setPointerCapture(e.pointerId);
      const p = toWorld(e);
      eng.current?.centerOn(p.x, p.y, true);
      setTouched(true);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const p = toWorld(e);
      eng.current?.centerOn(p.x, p.y, false);
    };
    const up = () => (drag = false);
    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    return () => {
      svg.removeEventListener("pointerdown", down);
      svg.removeEventListener("pointermove", move);
      svg.removeEventListener("pointerup", up);
      svg.removeEventListener("pointercancel", up);
    };
  }, []);

  const stop = walk != null ? STOPS[walk] : null;
  const sheetRoom = sheet && sheet !== "index" ? ROOM[sheet] : null;

  return (
    <div className="atlas" data-walk={walk != null ? "1" : "0"}>
      <a className="skip" href="/plain/">
        Skip to the plain version
      </a>

      {/* ── the title block ── */}
      <aside className="strip" aria-label="About this drawing">
        <div className="tb-row tb-top">
          <span>Sheet A-01</span>
          <span>Selected work, 2020–2026</span>
          <ThemeButton theme={theme} onClick={cycleTheme} />
        </div>
        <div className="tb-id">
          <h1>Rishit Verma</h1>
          <p className="tb-pos">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
          <p className="tb-sub">Right now I’m exploring agentic engineering and MLOps.</p>
        </div>
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={() => (walk == null ? goStop(0) : endWalk())}>
            {walk == null ? "Walk me through it" : "End the walk"}
            <kbd>W</kbd>
          </button>
          <a className="btn-quiet" href="/plain/">
            Plain version
          </a>
        </div>
        <nav className="tb-schedule" aria-label="Rooms">
          <h2>Schedule of rooms</h2>
          <ol>
            {ORDER.map((id) => {
              const r = ROOM[id];
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`${active === id ? "is-active" : ""} ${hover === id ? "is-hover" : ""}`}
                    aria-current={active === id ? "location" : undefined}
                    onClick={() => flyRoom(id)}
                    onMouseEnter={() => setHover(id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(id)}
                    onBlur={() => setHover(null)}
                  >
                    <span className="s-no">{r.no}</span>
                    <span className="s-name">{r.name}</span>
                    <span className="s-meta">{r.meta}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <dl className="tb-cells">
          <div>
            <dt>Drawn at</dt>
            <dd>BITS Pilani, from Tokyo</dd>
          </div>
          <div>
            <dt>Commits</dt>
            <dd>{fmt(timeline.total)}</dd>
          </div>
          <div>
            <dt>North</dt>
            <dd className="north" aria-label="North arrow">
              <svg viewBox="0 0 20 20" aria-hidden>
                <circle cx="10" cy="10" r="8.5" />
                <path d="M10 3.5 13 14 10 12 7 14z" />
              </svg>
            </dd>
          </div>
        </dl>
        <ul className="tb-links">
          <li><a href="/resume.pdf">Résumé</a></li>
          <li><a href="https://github.com/rish-kun" target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href="https://linkedin.com/in/rish-kun" target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href="mailto:mail.rishit.verma@gmail.com">Email</a></li>
        </ul>
      </aside>

      <main
        className="stage"
        ref={stageRef}
        aria-label="Floor plan of my work. Drag to move, ⌘ or Ctrl plus scroll to zoom, or press W for a guided walk."
      >
        <canvas ref={canvasRef} className="plan" aria-hidden />
        <div className="world" ref={worldRef} data-lod="1">
          {ROOMS.map((r) => (
            <section
              key={r.id}
              className={`room room-${r.id}`}
              data-room={r.id}
              aria-labelledby={`h-${r.id}`}
              style={{ left: r.rect.x, top: r.rect.y, width: r.rect.w, height: r.rect.h }}
            >
              <Cover room={r} timeline={timeline} />
              <div className="body">
                <RoomBody room={r} timeline={timeline} />
              </div>
            </section>
          ))}
        </div>

        <div className="tags" aria-hidden>
          {ROOMS.map((r, i) => (
            <button
              key={r.id}
              type="button"
              tabIndex={-1}
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
              className={`tag ${r.flagship ? "is-flag" : ""} ${hover === r.id ? "is-hover" : ""}`}
              onClick={() => {
                flyRoom(r.id);
                if ((stageRef.current?.clientWidth ?? 1000) < NARROW) window.setTimeout(() => setSheet(r.id), reduced ? 0 : 650);
              }}
              onMouseEnter={() => setHover(r.id)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="tag-no">{r.no}</span>
              <span className="tag-txt">
                <span className="tag-name">{r.name}</span>
                <span className="tag-meta">{r.meta}</span>
              </span>
            </button>
          ))}
        </div>

        {!touched && (
          <p className="hint" data-ui>
            <span className="hint-wide">Drag to move · ⌘ + scroll or pinch to zoom · </span>
            <span className="hint-narrow">Drag · pinch · tap a room · </span>
            <button type="button" onClick={() => goStop(0)}>
              take the walk
            </button>
          </p>
        )}

        <div className="tools" data-ui>
          <div className="scale" aria-hidden>
            <span className="scale-bar" ref={scaleBarRef} />
            <span className="scale-txt" ref={scaleRef}>
              1 : 3.0
            </span>
          </div>
          <div className="zoom">
            <button type="button" onClick={() => eng.current?.zoomBy(1 / 1.6)} aria-label="Zoom out">
              <svg viewBox="0 0 12 12" aria-hidden><path d="M2 6h8" /></svg>
            </button>
            <button type="button" onClick={() => eng.current?.zoomBy(1.6)} aria-label="Zoom in">
              <svg viewBox="0 0 12 12" aria-hidden><path d="M2 6h8M6 2v8" /></svg>
            </button>
            <button type="button" onClick={() => eng.current?.fitAll()} aria-label="Show the whole plan">
              <svg viewBox="0 0 12 12" aria-hidden><path d="M1.5 4.5v-3h3M7.5 1.5h3v3M10.5 7.5v3h-3M4.5 10.5h-3v-3" /></svg>
            </button>
            <button type="button" onClick={() => setHelp((v) => !v)} aria-label="Keyboard shortcuts" aria-expanded={help}>
              <svg viewBox="0 0 12 12" aria-hidden><path d="M4.4 4.3a1.7 1.7 0 1 1 2.4 1.5c-.5.3-.8.6-.8 1.2v.4M6 9.3v.2" /></svg>
            </button>
          </div>
        </div>

        {help && (
          <div className="help" data-ui role="dialog" aria-label="Keyboard shortcuts">
            <dl>
              <div><dt><kbd>W</kbd></dt><dd>Guided walk</dd></div>
              <div><dt><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd></dt><dd>Move (walk: previous / next)</dd></div>
              <div><dt><kbd>+</kbd><kbd>−</kbd></dt><dd>Zoom</dd></div>
              <div><dt><kbd>0</kbd></dt><dd>Whole plan</dd></div>
              <div><dt><kbd>H</kbd> <kbd>1</kbd>–<kbd>9</kbd></dt><dd>Go to a room</dd></div>
              <div><dt>Double-click</dt><dd>Zoom in (⇧ out)</dd></div>
              <div><dt><kbd>Esc</kbd></dt><dd>Close</dd></div>
            </dl>
          </div>
        )}

        <div className="keyplan" data-ui>
          <span className="keyplan-label">Key plan</span>
          <svg ref={keyRef} viewBox={`${SHEET.x} ${SHEET.y} ${SHEET.w} ${SHEET.h}`} aria-label="Key plan: click or drag to move the view" role="img">
            {ROOMS.map((r) => (
              <rect
                key={r.id}
                x={r.rect.x}
                y={r.rect.y}
                width={r.rect.w}
                height={r.rect.h}
                className={`kp-room ${active === r.id || hover === r.id ? "on" : ""} ${r.flagship ? "flag" : ""}`}
              />
            ))}
            <rect ref={keyVpRef} className="kp-vp" x="0" y="0" width="100" height="100" />
          </svg>
        </div>

        {stop && walk != null && (
          <div className="walk" data-ui role="region" aria-label="Guided walk" aria-live="polite">
            <div className="walk-progress" aria-hidden>
              {STOPS.map((_, i) => (
                <i key={i} className={i <= walk ? "on" : ""} />
              ))}
            </div>
            <p className="walk-step">
              {String(walk + 1).padStart(2, "0")} / {String(STOPS.length).padStart(2, "0")} · Room {ROOM[stop.room].no}
            </p>
            <h2>{stop.title}</h2>
            <p className="walk-text">{stop.text}</p>
            <div className="walk-nav">
              <button type="button" onClick={() => goStop(walk - 1)} disabled={walk === 0}>
                Back
              </button>
              {walk < STOPS.length - 1 ? (
                <button type="button" className="primary" onClick={() => goStop(walk + 1)} autoFocus>
                  Next <span aria-hidden>→</span>
                </button>
              ) : (
                <a className="primary" href="mailto:mail.rishit.verma@gmail.com">
                  Email me
                </a>
              )}
              <button type="button" className="read" onClick={() => setSheet(stop.room)}>
                Read this room
              </button>
              <button type="button" className="end" onClick={endWalk}>
                End walk
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ── phone: a compact title block along the bottom ── */}
      <div className="bar" data-ui>
        <div className="bar-id">
          <p className="bar-name">Rishit Verma</p>
          <p className="bar-pos">Backends, infrastructure, AI agents</p>
        </div>
        <button type="button" className="bar-btn" onClick={() => setSheet("index")}>
          Rooms
        </button>
        <button type="button" className="bar-btn primary" onClick={() => (walk == null ? goStop(0) : endWalk())}>
          {walk == null ? "Walk" : "End"}
        </button>
      </div>

      {sheet && (
        <div className="sheet-wrap" data-ui onClick={(e) => e.target === e.currentTarget && setSheet(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={sheetRoom ? sheetRoom.name : "Rooms"}>
            <div className="sheet-head">
              <span className="sheet-grab" aria-hidden />
              <button type="button" className="sheet-x" onClick={() => setSheet(null)} autoFocus>
                Close
              </button>
            </div>
            {sheetRoom ? (
              <div className={`sheet-body room-${sheetRoom.id}`}>
                <RoomBody room={sheetRoom} timeline={timeline} />
              </div>
            ) : (
              <div className="sheet-body">
                <p className="tb-pos">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
                <p className="tb-sub">Right now I’m exploring agentic engineering and MLOps.</p>
                <ol className="sheet-index">
                  {ORDER.map((id) => (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => {
                          flyRoom(id);
                          setSheet(id);
                        }}
                      >
                        <span className="s-no">{ROOM[id].no}</span>
                        <span className="s-name">{ROOM[id].name}</span>
                        <span className="s-meta">{ROOM[id].meta}</span>
                      </button>
                    </li>
                  ))}
                </ol>
                <ul className="tb-links">
                  <li><a href="/resume.pdf">Résumé</a></li>
                  <li><a href="https://github.com/rish-kun">GitHub</a></li>
                  <li><a href="https://linkedin.com/in/rish-kun">LinkedIn</a></li>
                  <li><a href="mailto:mail.rishit.verma@gmail.com">Email</a></li>
                  <li><a href="/plain/">Plain version</a></li>
                  <li>
                    <ThemeButton theme={theme} onClick={cycleTheme} />
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ThemeButton({ theme, onClick }: { theme: string; onClick: () => void }) {
  const label = theme === "system" ? "Theme: system" : theme === "dark" ? "Theme: dark" : "Theme: light";
  return (
    <button type="button" className="theme" onClick={onClick} aria-label={`${label}. Change theme`} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden>
        <circle cx="8" cy="8" r="6" />
        <path d="M8 2a6 6 0 0 1 0 12z" className="fill" />
      </svg>
      <span>{theme === "system" ? "Auto" : theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}

