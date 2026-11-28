"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion, useTimeline } from "@/lib/timeline";
import { R, WORLD, type Rect } from "./kit";
import Sheet from "./Sheet";

type Cam = { x: number; y: number; k: number };

const K_MIN = 0.05;
const K_MAX = 3;

type Stop = { title: string; text: string; rect: Rect; narrow?: Rect };

const off = (r: Rect, x: number, y: number, w: number, h: number): Rect => ({ x: r.x + x, y: r.y + y, w, h });

const STOPS: Stop[] = [
  {
    title: "Hi, I’m Rishit",
    text: "This sheet is my portfolio, printed in three inks. Drag it, pinch or ⌘-scroll to zoom, or let me walk you across it.",
    rect: R.hero,
    narrow: { x: 140, y: 140, w: 2300, h: 3000 },
  },
  {
    title: "claude-tracker",
    text: "The project I’d show you first: who on a team is using the Claude plan, as one print diagram.",
    rect: R.tracker,
    narrow: off(R.tracker, 500, 130, 1040, 1080),
  },
  {
    title: "The gate",
    text: "Only counts pass it. Prompts, responses and files stay inside the fort, on the laptop.",
    rect: off(R.tracker, 1320, 470, 960, 760),
    narrow: off(R.tracker, 1370, 480, 420, 640),
  },
  {
    title: "semantic-cache",
    text: "A C++20 cache in front of an LLM API, drawn as a route map. Every prompt boards on the left.",
    rect: R.cache,
    narrow: off(R.cache, 500, 140, 1000, 880),
  },
  {
    title: "The flat scan stop",
    text: "100,000 vectors of 768 dimensions in about 10.9 ms, 2.99× the scalar loop.",
    rect: off(R.cache, 1280, 330, 860, 560),
    narrow: off(R.cache, 1440, 470, 420, 400),
  },
  {
    title: "Also in print",
    text: "Fest backends that took ₹2 Cr+ in payments, campus systems, an agent harness, a Mac app. Six tickets.",
    rect: R.works,
    narrow: off(R.works, 40, 130, 520, 840),
  },
  {
    title: "Two homes",
    text: "Tokyo, where I grew up, and Pilani, where I study. The patterns on this sheet come from both.",
    rect: R.homes,
    narrow: off(R.homes, 30, 130, 1040, 900),
  },
  {
    title: "Tide table",
    text: "My commit history as waves: the last eight months up close, every month since 2020 behind them.",
    rect: off(R.tide, 2400, 0, 1620, 720),
    narrow: off(R.tide, 3180, 130, 820, 590),
  },
  {
    title: "That’s the sheet",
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

/** Paper grain and ink dropout: one small tile of specks, generated once. */
function grainTile(): string {
  const n = 240;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d");
  if (!g) return "";
  const img = g.createImageData(n, n);
  let s = 9;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0xffff;
  for (let i = 0; i < n * n; i++) {
    const r = rnd();
    const light = r > 0.9;
    // dark fibre specks, and paper showing through where ink didn't take
    img.data[i * 4] = light ? 246 : 20;
    img.data[i * 4 + 1] = light ? 239 : 30;
    img.data[i * 4 + 2] = light ? 222 : 60;
    img.data[i * 4 + 3] = light ? (r - 0.9) * 700 : Math.pow(r / 0.9, 6) * 120;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

export default function Poster() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, k: 0.2 });
  const anim = useRef(0);
  const lastK = useRef(0);
  const lastReg = useRef(0);
  const settle = useRef(0);
  const [pct, setPct] = useState(20);
  const [stop, setStop] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const apply = useCallback(() => {
    const { x, y, k } = cam.current;
    const world = worldRef.current;
    const view = viewRef.current;
    if (!world || !view) return;
    if (k !== lastK.current) {
      // while the scale is changing, let the GPU stretch the last raster; sharpen once it settles
      lastK.current = k;
      world.style.willChange = "transform";
      window.clearTimeout(settle.current);
      settle.current = window.setTimeout(() => {
        world.style.willChange = "";
        // misregistration stays a couple of screen pixels wide at any zoom
        const reg = Math.round((1.3 + 1.7 / k) * 2) / 2;
        if (reg !== lastReg.current) {
          lastReg.current = reg;
          world.style.setProperty("--reg", String(reg));
        }
      }, 220);
    }
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    let g = 100 * k;
    while (g < 22) g *= 5;
    view.style.backgroundSize = `${g}px ${g}px`;
    view.style.backgroundPosition = `${x}px ${y}px`;
    if (grainRef.current) grainRef.current.style.backgroundPosition = `${x}px ${y}px`;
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
    // leave room for the tour slip: under the sheet on phones, beside it on desktop
    const pad = narrow
      ? { t: 62, r: 12, b: tour ? 236 : 92, l: 12 }
      : { t: 76, r: 44, b: 92, l: tour && vw > 1000 ? 390 : 44 };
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

  // grain, and the first view
  useEffect(() => {
    const view = viewRef.current!;
    document.documentElement.dataset.view = "poster";
    const tile = grainTile();
    if (tile && grainRef.current) grainRef.current.style.backgroundImage = `url(${tile})`;
    const params = new URLSearchParams(window.location.search);
    const q = params.get("stop");
    const { pad, narrow } = pads(q != null);
    if (q != null && STOPS[Number(q)]) {
      const s = STOPS[Number(q)];
      cam.current = fit(narrow && s.narrow ? s.narrow : s.rect, view.clientWidth, view.clientHeight, pad);
      apply();
      setStop(Number(q));
      setTouched(true);
      return;
    }
    const hello = narrow ? STOPS[0].narrow! : STOPS[0].rect;
    if (params.get("still") != null) {
      cam.current = fit(hello, view.clientWidth, view.clientHeight, pad);
      apply();
      return;
    }
    cam.current = fit(WORLD, view.clientWidth, view.clientHeight, pad);
    apply();
    const id = window.setTimeout(() => goRect(hello, 1500), 1100);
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
        // a drag that ends on a link must not follow it
        if (dragging) {
          const stopClick = (ev: MouseEvent) => {
            ev.preventDefault();
            ev.stopPropagation();
          };
          view.addEventListener("click", stopClick, { capture: true, once: true });
          window.setTimeout(() => view.removeEventListener("click", stopClick, true), 0);
        }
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
      if (e.metaKey || e.ctrlKey || e.altKey) return;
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
    // tabbing to a link inside the sheet scrolls the clipped view; undo that and pan to it instead
    const focusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!worldRef.current?.contains(el)) return;
      view.scrollTop = 0;
      view.scrollLeft = 0;
      const r = el.getBoundingClientRect();
      const v = view.getBoundingClientRect();
      if (r.left < 20 || r.top < 70 || r.right > v.width - 20 || r.bottom > v.height - 90) {
        flyTo(
          {
            ...cam.current,
            x: cam.current.x + (v.width / 2 - (r.left + r.width / 2)),
            y: cam.current.y + (v.height / 2 - (r.top + r.height / 2)),
          },
          300,
        );
      }
    };

    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", wheel, { passive: false });
    view.addEventListener("dblclick", dbl);
    view.addEventListener("gesturestart", gs);
    view.addEventListener("gesturechange", gc);
    view.addEventListener("focusin", focusIn);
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
      view.removeEventListener("focusin", focusIn);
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
    <div className="rs-view" ref={viewRef}>
      <div className="rs-world" ref={worldRef}>
        <Sheet timeline={timeline} reduced={reduced} />
      </div>
      <div className="rs-grain" ref={grainRef} aria-hidden />

      <header className="rs-bar" data-ui>
        <a className="rs-brand" href="#plain">
          Skip to plain view
        </a>
        <nav aria-label="Links">
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="/resume.pdf">Resume</a>
          <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
        </nav>
      </header>

      {!touched && <p className="rs-hint">Drag to move · pinch or ⌘-scroll to zoom</p>}

      {s && (
        <div className="rs-tour" data-ui role="status">
          <p className="rs-tour-step">
            Stop {stop! + 1} of {STOPS.length}
          </p>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          <div className="rs-tour-nav">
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
            <button type="button" className="rs-tour-x" onClick={() => setStop(null)}>
              End tour
            </button>
          </div>
        </div>
      )}

      <div className="rs-tools" data-ui>
        <button type="button" onClick={() => centreZoom(1 / 1.5)} aria-label="Zoom out">
          −
        </button>
        <span className="rs-pct">{pct}%</span>
        <button type="button" onClick={() => centreZoom(1.5)} aria-label="Zoom in">
          +
        </button>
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
        <button type="button" className="is-primary" onClick={() => goStop(stop == null ? 0 : (stop + 1) % STOPS.length)}>
          {stop == null ? "Take the tour" : "Next stop"}
        </button>
      </div>

      <div
        className="rs-map"
        data-ui
        ref={mapRef}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const wx = WORLD.x + ((e.clientX - r.left) / r.width) * WORLD.w;
          const wy = WORLD.y + ((e.clientY - r.top) / r.height) * WORLD.h;
          const v = viewRef.current!;
          const k = Math.max(cam.current.k, 0.3);
          setTouched(true);
          flyTo({ k, x: v.clientWidth / 2 - wx * k, y: v.clientHeight / 2 - wy * k }, 700);
        }}
        style={{ aspectRatio: `${WORLD.w} / ${WORLD.h}` }}
        aria-hidden
      >
        <span className="rs-map-vp" />
        {Object.entries(R).map(([name, r]) => (
          <span
            key={name}
            className={`rs-map-r r-${name}`}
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
