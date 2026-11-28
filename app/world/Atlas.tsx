"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion, useTimeline } from "@/lib/timeline";
import { Defs, Stack } from "./Paint";
import { Backdrop, H, W, westHorizon } from "./scenes/backdrop";
import { TOKYO, TokyoArt, TokyoNotes, Train } from "./scenes/tokyo";
import { STOPS, SCENES, type Rect } from "./stops";
import Rest, { RestNotes } from "./scenes/rest";
import "./atlas.css";

type Cam = { x: number; y: number; k: number };

const WORLD: Rect = { x: 0, y: 0, w: W, h: H };
const K_MIN = 0.045;
const K_MAX = 2.6;

function fit(rect: Rect, vw: number, vh: number, pad: { t: number; r: number; b: number; l: number }): Cam {
  const w = Math.max(50, vw - pad.l - pad.r);
  const h = Math.max(50, vh - pad.t - pad.b);
  const k = Math.min(K_MAX, Math.max(K_MIN, Math.min(w / rect.w, h / rect.h)));
  return { k, x: pad.l + (w - rect.w * k) / 2 - rect.x * k, y: pad.t + (h - rect.h * k) / 2 - rect.y * k };
}

export default function Atlas() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, k: 0.18 });
  const anim = useRef(0);
  const lastK = useRef(0);
  const settle = useRef(0);
  const framed = useRef<{ rect: Rect; tour: boolean } | null>(null);
  const culls = useRef<{ el: HTMLElement | SVGElement; r: Rect; on: boolean }[]>([]);
  const [lod, setLod] = useState(0);
  const [pct, setPct] = useState(18);
  const [stop, setStop] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [lite, setLite] = useState(false);
  const [full, setFull] = useState(false);
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  const apply = useCallback(() => {
    const { x, y, k } = cam.current;
    const world = worldRef.current;
    const view = viewRef.current;
    if (!world || !view) return;
    // While the zoom is changing, scale the painting as a bitmap; repaint it sharp once, when it comes to rest.
    if (k !== lastK.current) {
      lastK.current = k;
      if (!settle.current) world.style.willChange = "transform";
      window.clearTimeout(settle.current);
      settle.current = window.setTimeout(() => {
        settle.current = 0;
        world.style.willChange = "";
      }, 180);
    }
    world.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
    if (grainRef.current) grainRef.current.style.backgroundPosition = `${x.toFixed(0)}px ${y.toFixed(0)}px`;
    const l = k < 0.22 ? 0 : k < 0.56 ? 1 : 2;
    setLod((p) => (p === l ? p : l));
    const pc = Math.round(k * 100);
    setPct((p) => (p === pc ? p : pc));
    // only paint the scenes that are near the window
    const vw = view.clientWidth;
    const vh = view.clientHeight;
    const m = 300;
    const x0 = (-x - m) / k;
    const y0 = (-y - m) / k;
    const x1 = (vw - x + m) / k;
    const y1 = (vh - y + m) / k;
    for (const c of culls.current) {
      const on = c.r.x < x1 && c.r.x + c.r.w > x0 && c.r.y < y1 && c.r.y + c.r.h > y0;
      if (on !== c.on) {
        c.on = on;
        (c.el as HTMLElement).style.display = on ? "" : "none";
      }
    }
    const map = mapRef.current;
    if (map) {
      const s = map.clientWidth / W;
      const vp = map.lastElementChild as HTMLElement;
      vp.style.left = `${((-x / k) * s).toFixed(1)}px`;
      vp.style.top = `${((-y / k) * s).toFixed(1)}px`;
      vp.style.width = `${((vw / k) * s).toFixed(1)}px`;
      vp.style.height = `${((vh / k) * s).toFixed(1)}px`;
    }
  }, []);

  const pads = useCallback((tour = false) => {
    const vw = viewRef.current?.clientWidth ?? 1280;
    const narrow = vw < 720;
    const pad = narrow ? { t: 58, r: 8, b: tour ? 236 : 92, l: 8 } : { t: 70, r: 40, b: 92, l: tour && vw > 1000 ? 372 : 40 };
    return { narrow, pad };
  }, []);

  const flyTo = useCallback(
    (target: Cam, ms = 1300) => {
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
      const c0 = { x: (vw / 2 - from.x) / from.k, y: (vh / 2 - from.y) / from.k };
      const c1 = { x: (vw / 2 - target.x) / target.k, y: (vh / 2 - target.y) / target.k };
      // a long hop pulls back first, like lifting your eyes off the page to find the next place
      const dist = Math.hypot(c1.x - c0.x, c1.y - c0.y);
      const lift = Math.min(1, dist / (vw / Math.min(from.k, target.k)) / 2.2);
      const dur = ms * (1 + lift * 0.7);
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const k = from.k * Math.pow(target.k / from.k, e) * (1 - 0.45 * lift * Math.sin(Math.PI * e));
        const cx = c0.x + (c1.x - c0.x) * e;
        const cy = c0.y + (c1.y - c0.y) * e;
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
      framed.current = { rect, tour };
      flyTo(fit(rect, view.clientWidth, view.clientHeight, pads(tour).pad), ms);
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
    const world = worldRef.current!;
    const q = new URLSearchParams(window.location.search);
    const ua = navigator.userAgent;
    const safari = /Safari\//.test(ua) && !/Chrom(e|ium)\//.test(ua);
    const isLite = q.has("full") ? false : q.has("lite") || safari || window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 760;
    setLite(isLite);
    culls.current = [...world.querySelectorAll<HTMLElement>("[data-b]")].map((el) => {
      const [x, y, w, h] = el.dataset.b!.split(",").map(Number);
      return { el, r: { x, y, w, h }, on: true };
    });
    document.documentElement.dataset.atlas = "ready";
    const sq = q.get("stop");
    const { pad, narrow } = pads(sq != null);
    if (sq != null && STOPS[Number(sq)]) {
      const s = STOPS[Number(sq)];
      framed.current = { rect: narrow && s.narrow ? s.narrow : s.rect, tour: true };
      cam.current = fit(framed.current.rect, view.clientWidth, view.clientHeight, pad);
      apply();
      setStop(Number(sq));
      setTouched(true);
      return;
    }
    if (q.has("at")) {
      const [x, y, w, h] = q.get("at")!.split(",").map(Number);
      framed.current = { rect: { x, y, w, h }, tour: false };
      cam.current = fit({ x, y, w, h }, view.clientWidth, view.clientHeight, pad);
      apply();
      setTouched(true);
      return;
    }
    const hello = narrow ? STOPS[0].narrow! : STOPS[0].rect;
    if (narrow) {
      framed.current = { rect: hello, tour: false };
      cam.current = fit(hello, view.clientWidth, view.clientHeight, pad);
      apply();
      return;
    }
    framed.current = { rect: WORLD, tour: false };
    cam.current = fit(WORLD, view.clientWidth, view.clientHeight, pad);
    apply();
    const id = window.setTimeout(() => goRect(hello, 2200), 1500);
    const cancel = () => window.clearTimeout(id);
    view.addEventListener("pointerdown", cancel, { once: true });
    view.addEventListener("wheel", cancel, { once: true });
    return cancel;
  }, [apply, goRect, pads]);

  // pointer + wheel input
  useEffect(() => {
    const view = viewRef.current!;
    const pts = new Map<number, { x: number; y: number }>();
    let dragging = false;
    let moved = 0;
    let pinch = 0;
    let vx = 0;
    let vy = 0;
    let lastT = 0;

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = 0;
      vx = vy = 0;
      cancelAnimationFrame(anim.current);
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
        framed.current = null;
        view.setPointerCapture(e.pointerId);
        view.classList.add("is-dragging");
        setTouched(true);
      }
      if (!dragging) return;
      if (pts.size === 1) {
        cam.current.x += dx;
        cam.current.y += dy;
        const now = performance.now();
        const dt = Math.max(1, now - lastT);
        lastT = now;
        vx = vx * 0.6 + (dx / dt) * 0.4;
        vy = vy * 0.6 + (dy / dt) * 0.4;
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
      const had = pts.size;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
      if (pts.size === 0) {
        view.classList.remove("is-dragging");
        // let the sheet glide a little after a flick
        if (dragging && had === 1 && !reducedRef.current && performance.now() - lastT < 60 && Math.hypot(vx, vy) > 0.25) {
          let last = performance.now();
          const glide = (now: number) => {
            const dt = now - last;
            last = now;
            cam.current.x += vx * dt;
            cam.current.y += vy * dt;
            const decay = Math.pow(0.994, dt);
            vx *= decay;
            vy *= decay;
            apply();
            if (Math.hypot(vx, vy) > 0.02) anim.current = requestAnimationFrame(glide);
          };
          anim.current = requestAnimationFrame(glide);
        }
        dragging = false;
      }
    };
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-ui]")) return;
      e.preventDefault();
      setTouched(true);
      framed.current = null;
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
      const pan = (dx: number, dy: number) => flyTo({ ...cam.current, x: cam.current.x + dx, y: cam.current.y + dy }, 220);
      if (e.key === "+" || e.key === "=") zoomAt(vw / 2, vh / 2, 1.5, true);
      else if (e.key === "-") zoomAt(vw / 2, vh / 2, 1 / 1.5, true);
      else if (e.key === "0") goRect(WORLD);
      else if (e.key === "ArrowLeft") pan(180, 0);
      else if (e.key === "ArrowRight") pan(-180, 0);
      else if (e.key === "ArrowUp") pan(0, 180);
      else if (e.key === "ArrowDown") pan(0, -180);
      else if (e.key === "Escape") setStop(null);
    };

    // tabbing to a link on the map brings that part of the map to you
    const focusin = (e: FocusEvent) => {
      view.scrollTop = 0;
      view.scrollLeft = 0;
      const el = (e.target as HTMLElement).closest<HTMLElement>(".notes section > *");
      if (!el || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const r = { x: el.offsetLeft - 260, y: el.offsetTop - 220, w: Math.max(el.offsetWidth, 500) + 520, h: Math.max(el.offsetHeight, 300) + 440 };
      goRect(r, 500);
    };
    const hidden = () => view.toggleAttribute("data-asleep", document.hidden);
    view.addEventListener("focusin", focusin);
    document.addEventListener("visibilitychange", hidden);
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", wheel, { passive: false });
    view.addEventListener("dblclick", dbl);
    view.addEventListener("gesturestart", gs);
    view.addEventListener("gesturechange", gc);
    window.addEventListener("keydown", key);
    const onResize = () => {
      const f = framed.current;
      if (f) {
        cancelAnimationFrame(anim.current);
        cam.current = fit(f.rect, view.clientWidth, view.clientHeight, pads(f.tour).pad);
      }
      apply();
    };
    window.addEventListener("resize", onResize);
    return () => {
      view.removeEventListener("focusin", focusin);
      document.removeEventListener("visibilitychange", hidden);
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
  }, [apply, flyTo, goRect, pads, zoomAt]);

  const centreZoom = (f: number) => {
    const v = viewRef.current!;
    zoomAt(v.clientWidth / 2, v.clientHeight / 2, f, true);
  };
  const focus = useCallback(
    (r: Rect) => {
      setTouched(true);
      setStop(null);
      goRect(r);
    },
    [goRect],
  );

  const s = stop != null ? STOPS[stop] : null;
  const b = (r: Rect) => `${r.x},${r.y},${r.w},${r.h}`;

  return (
    <div className="atlas" ref={viewRef} data-lite={lite ? "" : undefined} data-touched={touched ? "" : undefined}>
      <div className="world" ref={worldRef} data-lod={lod} style={{ width: W, height: H }}>
        <svg className="art" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
          <Defs />
          <Backdrop />
          <Stack parts={[westHorizon()]} far />
          <g data-b={b(TOKYO)}>
            <TokyoArt />
          </g>
          <Rest timeline={timeline} full={full} />
        </svg>
        <div className="notes">
          <section data-b={b(TOKYO)} aria-label="Tokyo">
            <TokyoNotes />
            <Train />
          </section>
          <RestNotes timeline={timeline} full={full} setFull={setFull} onFocus={focus} />
        </div>
      </div>
      <div className="grain" ref={grainRef} aria-hidden />

      <header className="bar" data-ui>
        <a className="brand" href="/">
          Rishit Verma
        </a>
        <nav aria-label="Links">
          <a href="/plain/">Plain view</a>
          <a href="https://github.com/rish-kun">GitHub</a>
          <a href="/resume.pdf">Resume</a>
          <a href="mailto:mail.rishit.verma@gmail.com">Email</a>
        </nav>
      </header>

      {!touched && (
        <p className="hint">
          Drag to wander · <span className="hint-fine">pinch or ⌘-scroll</span>
          <span className="hint-coarse">pinch</span> to look closer
        </p>
      )}

      {s && (
        <div className="tour" data-ui role="status">
          <p className="tour-step">
            stop {stop! + 1} of {STOPS.length}
          </p>
          <h2>{s.title}</h2>
          <p>{s.text}</p>
          <div className="tour-nav">
            <button type="button" onClick={() => goStop(Math.max(0, stop! - 1))} disabled={stop === 0}>
              Back
            </button>
            {stop! < STOPS.length - 1 ? (
              <button type="button" className="is-primary" onClick={() => goStop(stop! + 1)}>
                Next
              </button>
            ) : (
              <a className="is-primary" href="mailto:mail.rishit.verma@gmail.com">
                Write to me
              </a>
            )}
            <button type="button" className="tour-x" onClick={() => setStop(null)}>
              End tour
            </button>
          </div>
        </div>
      )}

      <div className="tools" data-ui>
        <button type="button" onClick={() => centreZoom(1 / 1.5)} aria-label="Zoom out">
          −
        </button>
        <span className="pct">{pct}%</span>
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
          Whole map
        </button>
        <i />
        <button type="button" className="is-primary" onClick={() => goStop(stop == null ? 0 : (stop + 1) % STOPS.length)}>
          {stop == null ? "Take the tour" : "Next stop"}
        </button>
      </div>

      <div
        className="mini"
        data-ui
        ref={mapRef}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const wx = ((e.clientX - r.left) / r.width) * W;
          const wy = ((e.clientY - r.top) / r.height) * H;
          const v = viewRef.current!;
          const k = Math.max(cam.current.k, 0.3);
          setTouched(true);
          flyTo({ k, x: v.clientWidth / 2 - wx * k, y: v.clientHeight / 2 - wy * k }, 700);
        }}
        style={{ aspectRatio: `${W} / ${H}` }}
        aria-hidden
      >
        {SCENES.map((sc) => (
          <span key={sc.name} className="mini-dot" style={{ left: `${((sc.rect.x + sc.rect.w / 2) / W) * 100}%`, top: `${((sc.rect.y + sc.rect.h / 2) / H) * 100}%`, background: sc.color }} />
        ))}
        <span className="mini-vp" />
      </div>
    </div>
  );
}
