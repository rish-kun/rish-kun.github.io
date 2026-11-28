"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion, useTimeline } from "@/lib/timeline";
import BoardContent, { REGIONS, WORLD, type Rect } from "./Content";

type Cam = { x: number; y: number; k: number };

const K_MIN = 0.07;
const K_MAX = 3;

type Stop = { title: string; text: string; rect: Rect; narrow?: Rect };

const STOPS: Stop[] = [
  {
    title: "Hi, I'm Rishit",
    text: "This board is my portfolio. Drag it around, pinch or ⌘-scroll to zoom, or let me walk you through it.",
    rect: REGIONS.hello,
    narrow: { x: -30, y: -70, w: 700, h: 760 },
  },
  {
    title: "claude-tracker",
    text: "The project I'd show you first: who on a team is using the Claude plan, in one diagram.",
    rect: REGIONS.tracker,
    narrow: { x: 1320, y: -400, w: 720, h: 700 },
  },
  {
    title: "The line nothing crosses",
    text: "Zoom in and the notes appear. Only counts leave the laptop; prompts, responses and files never do.",
    rect: { x: 1660, y: -210, w: 820, h: 500 },
    narrow: { x: 1690, y: -180, w: 520, h: 540 },
  },
  {
    title: "semantic-cache",
    text: "A C++20 cache in front of an LLM API. 100,000 vectors scanned in about 11 ms, 2.99× the scalar loop.",
    rect: { x: 1320, y: 1030, w: 1460, h: 420 },
    narrow: { x: 1330, y: 1040, w: 740, h: 400 },
  },
  {
    title: "Everything else",
    text: "Fest backends that took ₹2 Cr+ in payments, campus systems, an agent harness, a Mac app. Each gets its own frame.",
    rect: REGIONS.more,
    narrow: { x: -70, y: 740, w: 800, h: 700 },
  },
  {
    title: "That's the board",
    text: "Wander wherever you like. If something here is useful to you, write to me.",
    rect: WORLD,
  },
];

function fit(rect: Rect, vw: number, vh: number, pad: { t: number; r: number; b: number; l: number }): Cam {
  const w = Math.max(50, vw - pad.l - pad.r);
  const h = Math.max(50, vh - pad.t - pad.b);
  const k = Math.min(K_MAX, Math.max(K_MIN, Math.min(w / rect.w, h / rect.h)));
  return {
    k,
    x: pad.l + (w - rect.w * k) / 2 - rect.x * k,
    y: pad.t + (h - rect.h * k) / 2 - rect.y * k,
  };
}

export default function Board() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, k: 0.3 });
  const anim = useRef(0);
  const [lod, setLod] = useState(0);
  const [pct, setPct] = useState(30);
  const [stop, setStop] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const apply = useCallback(() => {
    const { x, y, k } = cam.current;
    const world = worldRef.current;
    const view = viewRef.current;
    if (!world || !view) return;
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    let g = 32 * k;
    while (g < 16) g *= 4;
    view.style.backgroundSize = `${g}px ${g}px`;
    view.style.backgroundPosition = `${x}px ${y}px`;
    const l = k < 0.4 ? 0 : k < 0.66 ? 1 : 2;
    setLod((p) => (p === l ? p : l));
    const pc = Math.round(k * 100);
    setPct((p) => (p === pc ? p : pc));
    const map = mapRef.current;
    if (map) {
      const s = map.clientWidth / WORLD.w;
      const vp = map.firstElementChild as HTMLElement;
      vp.style.left = `${((-x / k - WORLD.x) * s).toFixed(1)}px`;
      vp.style.top = `${((-y / k - WORLD.y) * s).toFixed(1)}px`;
      vp.style.width = `${((view.clientWidth / k) * s).toFixed(1)}px`;
      vp.style.height = `${((view.clientHeight / k) * s).toFixed(1)}px`;
    }
  }, []);

  const pads = useCallback((tour = false) => {
    const vw = viewRef.current?.clientWidth ?? 1280;
    const narrow = vw < 720;
    // leave room for the tour card: under the board on phones, beside it on desktop
    const pad = narrow
      ? { t: 64, r: 14, b: tour ? 230 : 96, l: 14 }
      : { t: 76, r: 48, b: 96, l: tour && vw > 1000 ? 380 : 48 };
    return { narrow, pad };
  }, []);

  const flyTo = useCallback(
    (target: Cam, ms = 1100) => {
      cancelAnimationFrame(anim.current);
      if (reducedRef.current || ms === 0) {
        cam.current = target;
        apply();
        return;
      }
      const view = viewRef.current!;
      const vw = view.clientWidth;
      const vh = view.clientHeight;
      const from = { ...cam.current };
      // interpolate the world point at the screen centre, and zoom geometrically
      const c0 = { x: (vw / 2 - from.x) / from.k, y: (vh / 2 - from.y) / from.k };
      const c1 = { x: (vw / 2 - target.x) / target.k, y: (vh / 2 - target.y) / target.k };
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const k = from.k * Math.pow(target.k / from.k, e);
        // move faster while zoomed out
        const m = target.k === from.k ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / target.k);
        const cx = c0.x + (c1.x - c0.x) * m;
        const cy = c0.y + (c1.y - c0.y) * m;
        cam.current = { k, x: vw / 2 - cx * k, y: vh / 2 - cy * k };
        apply();
        if (t < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [apply],
  );

  const goRect = useCallback(
    (rect: Rect, ms?: number, tour = false) => {
      const view = viewRef.current!;
      const { pad } = pads(tour);
      flyTo(fit(rect, view.clientWidth, view.clientHeight, pad), ms);
    },
    [flyTo, pads],
  );

  const goStop = useCallback(
    (i: number, ms?: number) => {
      const s = STOPS[i];
      setStop(i);
      setTouched(true);
      goRect(pads().narrow && s.narrow ? s.narrow : s.rect, ms, true);
    },
    [goRect, pads],
  );

  const zoomAt = useCallback(
    (sx: number, sy: number, factor: number, animate = false) => {
      const c = cam.current;
      const k = Math.min(K_MAX, Math.max(K_MIN, c.k * factor));
      const f = k / c.k;
      const target = { k, x: sx - (sx - c.x) * f, y: sy - (sy - c.y) * f };
      if (animate) flyTo(target, 320);
      else {
        cancelAnimationFrame(anim.current);
        cam.current = target;
        apply();
      }
    },
    [apply, flyTo],
  );

  // first view
  useEffect(() => {
    const view = viewRef.current!;
    const q = new URLSearchParams(window.location.search).get("stop");
    const { pad, narrow } = pads(q != null);
    if (q != null && STOPS[Number(q)]) {
      const s = STOPS[Number(q)];
      cam.current = fit(narrow && s.narrow ? s.narrow : s.rect, view.clientWidth, view.clientHeight, pad);
      apply();
      setStop(Number(q));
      setTouched(true);
      return;
    }
    cam.current = fit(WORLD, view.clientWidth, view.clientHeight, pad);
    apply();
    const hello = narrow ? STOPS[0].narrow! : STOPS[0].rect;
    const id = window.setTimeout(() => goRect(hello, 1500), 650);
    return () => window.clearTimeout(id);
  }, [apply, goRect, pads]);

  // pointer + wheel input
  useEffect(() => {
    const view = viewRef.current!;
    const pts = new Map<number, { x: number; y: number }>();
    let dragging = false;
    let moved = 0;
    let pinch = 0;

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      moved += Math.abs(dx) + Math.abs(dy);
      p.x = e.clientX;
      p.y = e.clientY;
      if (!dragging && moved > 5) {
        dragging = true;
        cancelAnimationFrame(anim.current);
        view.setPointerCapture(e.pointerId);
        view.classList.add("is-dragging");
        setTouched(true);
      }
      if (!dragging) return;
      if (pts.size === 1) {
        cam.current.x += dx;
        cam.current.y += dy;
        apply();
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const r = view.getBoundingClientRect();
        cam.current.x += dx / 2;
        cam.current.y += dy / 2;
        if (pinch > 0) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / pinch);
        pinch = d;
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
      if (pts.size === 0) {
        dragging = false;
        view.classList.remove("is-dragging");
      }
    };
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      e.preventDefault();
      setTouched(true);
      if (e.ctrlKey || e.metaKey) {
        const r = view.getBoundingClientRect();
        zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01));
      } else {
        cancelAnimationFrame(anim.current);
        cam.current.x -= e.deltaX;
        cam.current.y -= e.deltaY;
        apply();
      }
    };
    const dbl = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui], a, button")) return;
      const r = view.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, 1.9, true);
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
      const r = view.getBoundingClientRect();
      zoomAt(ge.clientX - r.left, ge.clientY - r.top, ge.scale / gk);
      gk = ge.scale;
    };
    const key = (e: KeyboardEvent) => {
      const vw = view.clientWidth;
      const vh = view.clientHeight;
      const pan = (dx: number, dy: number) => {
        flyTo({ ...cam.current, x: cam.current.x + dx, y: cam.current.y + dy }, 220);
      };
      if (e.key === "+" || e.key === "=") zoomAt(vw / 2, vh / 2, 1.5, true);
      else if (e.key === "-") zoomAt(vw / 2, vh / 2, 1 / 1.5, true);
      else if (e.key === "0") goRect(WORLD);
      else if (e.key === "ArrowLeft") pan(160, 0);
      else if (e.key === "ArrowRight") pan(-160, 0);
      else if (e.key === "ArrowUp") pan(0, 160);
      else if (e.key === "ArrowDown") pan(0, -160);
      else if (e.key === "Escape") setStop(null);
    };

    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", wheel, { passive: false });
    view.addEventListener("dblclick", dbl);
    view.addEventListener("gesturestart", gs);
    view.addEventListener("gesturechange", gc);
    window.addEventListener("keydown", key);
    const onResize = () => apply();
    window.addEventListener("resize", onResize);
    return () => {
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      view.removeEventListener("wheel", wheel);
      view.removeEventListener("dblclick", dbl);
      view.removeEventListener("gesturestart", gs);
      view.removeEventListener("gesturechange", gc);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(anim.current);
    };
  }, [apply, flyTo, goRect, zoomAt]);

  const centreZoom = (f: number) => {
    const v = viewRef.current!;
    zoomAt(v.clientWidth / 2, v.clientHeight / 2, f, true);
  };

  const s = stop != null ? STOPS[stop] : null;

  return (
    <div className="cv-view" ref={viewRef}>
      <div className="cv-world" ref={worldRef} data-lod={lod}>
        <BoardContent
          timeline={timeline}
          onFocus={(r) => {
            setTouched(true);
            // on a phone a whole frame is still too small to read: land on its top-left
            goRect(pads().narrow ? { x: r.x + 10, y: r.y + 10, w: Math.min(r.w, 740), h: Math.min(r.h, 700) } : r);
          }}
        />
      </div>

      <header className="cv-bar" data-ui>
        <a className="cv-brand" href="/">
          Rishit Verma
        </a>
        <nav>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="/resume.pdf">Resume</a>
          <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
        </nav>
      </header>

      {!touched && <p className="cv-hint">Drag to move · pinch or ⌘-scroll to zoom</p>}

      {s && (
        <div className="cv-tour" data-ui role="status">
          <p className="cv-tour-step">
            {stop! + 1} / {STOPS.length}
          </p>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          <div className="cv-tour-nav">
            <button type="button" onClick={() => goStop(Math.max(0, stop! - 1))} disabled={stop === 0}>
              Back
            </button>
            {stop! < STOPS.length - 1 ? (
              <button type="button" className="is-primary" onClick={() => goStop(stop! + 1)}>
                Next
              </button>
            ) : (
              <a className="is-primary" href="mailto:mail.rishit.verma@gmail.com">
                Email me
              </a>
            )}
            <button type="button" className="cv-tour-x" onClick={() => setStop(null)} aria-label="End the tour">
              End tour
            </button>
          </div>
        </div>
      )}

      <div className="cv-tools" data-ui>
        <button type="button" onClick={() => centreZoom(1 / 1.5)} aria-label="Zoom out">
          −
        </button>
        <span className="cv-pct" aria-live="off">
          {pct}%
        </span>
        <button type="button" onClick={() => centreZoom(1.5)} aria-label="Zoom in">
          +
        </button>
        <i />
        <button
          type="button"
          onClick={() => {
            setStop(null);
            setTouched(true);
            goRect(WORLD);
          }}
        >
          Fit to view
        </button>
        <i />
        <button type="button" className="is-primary" onClick={() => goStop(stop == null ? 0 : (stop + 1) % STOPS.length)}>
          {stop == null ? "Take the tour" : "Next stop"}
        </button>
      </div>

      <div
        className="cv-map"
        data-ui
        ref={mapRef}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const wx = WORLD.x + ((e.clientX - r.left) / r.width) * WORLD.w;
          const wy = WORLD.y + ((e.clientY - r.top) / r.height) * WORLD.h;
          const v = viewRef.current!;
          const k = cam.current.k;
          flyTo({ k, x: v.clientWidth / 2 - wx * k, y: v.clientHeight / 2 - wy * k }, 600);
        }}
        style={{ aspectRatio: `${WORLD.w} / ${WORLD.h}` }}
        aria-hidden
      >
        <span className="cv-map-vp" />
        {Object.entries(REGIONS).map(([name, r]) => (
          <span
            key={name}
            className={`cv-map-r r-${name}`}
            style={{
              left: `${((r.x - WORLD.x) / WORLD.w) * 100}%`,
              top: `${((r.y - WORLD.y) / WORLD.h) * 100}%`,
              width: `${(r.w / WORLD.w) * 100}%`,
              height: `${(r.h / WORLD.h) * 100}%`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
