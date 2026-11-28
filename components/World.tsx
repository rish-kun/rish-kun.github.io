"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LINKS, STORIES, STORY_BY_ID } from "@/lib/stories";
import { useTimeline, usePrefersReducedMotion } from "@/lib/timeline";
import Fallback from "./Fallback";
import Panel from "./Panel";
import type { Input, Inset } from "./scene/Scene";

const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

const WINDOW = 8;

function useMedia(q: string) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

export default function World() {
  const timeline = useTimeline();
  const still = usePrefersReducedMotion();
  const systemDark = useMedia("(prefers-color-scheme: dark)");
  const phone = useMedia("(pointer: coarse), (max-width: 760px)");
  const narrow = useMedia("(max-width: 860px)");

  const [override, setOverride] = useState<null | boolean>(null);
  const night = override ?? systemDark;
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [mount, setMount] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const [vp, setVp] = useState({ w: 1280, h: 800 });

  const stage = useRef<HTMLElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const input = useRef<Input>({ az: 0, el: 0, px: 0, py: 0 }).current;
  const lastFocus = useRef<HTMLElement | null>(null);
  const live = useRef({ hover, active });
  live.current = { hover, active };

  // mood on <html>, so the page and the scene change together
  useEffect(() => {
    if (override === null) delete document.documentElement.dataset.mood;
    else document.documentElement.dataset.mood = override ? "night" : "dusk";
  }, [override]);

  // lazy-mount the scene after first paint, if WebGL exists
  useEffect(() => {
    let ok = false;
    try {
      const c = document.createElement("canvas");
      ok = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      ok = false;
    }
    setWebgl(ok);
    if (!ok) return;
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setMount(true), { timeout: 600 });
    else setTimeout(() => setMount(true), 120);
  }, []);

  useEffect(() => {
    const f = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  // pause when the tab is hidden or the room is scrolled away
  useEffect(() => {
    let hidden = document.hidden;
    let off = false;
    const sync = () => setPaused(hidden || off);
    const vis = () => ((hidden = document.hidden), sync());
    document.addEventListener("visibilitychange", vis);
    const io = new IntersectionObserver(([e]) => ((off = e.intersectionRatio < 0.12), sync()), { threshold: [0, 0.12, 0.5] });
    if (stage.current) io.observe(stage.current);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      io.disconnect();
    };
  }, []);

  // deep links: /#tracker opens that story, ?mood=night sets the light
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (STORY_BY_ID[id]) setActive(id);
    const m = new URLSearchParams(window.location.search).get("mood");
    if (m === "night" || m === "dusk") setOverride(m === "night");
  }, []);

  const pick = useCallback((id: string | null) => {
    setActive((cur) => {
      if (id && !cur) lastFocus.current = document.activeElement as HTMLElement | null;
      return id;
    });
    setHover(null);
    const url = id ? `#${id}` : window.location.pathname + window.location.search;
    window.history.replaceState(null, "", url);
    if (!id) requestAnimationFrame(() => lastFocus.current?.focus?.({ preventScroll: true }));
  }, []);

  const step = useCallback(
    (d: number) => {
      const i = STORIES.findIndex((s) => s.id === active);
      pick(STORIES[(i + d + STORIES.length) % STORIES.length].id);
    },
    [active, pick],
  );

  useEffect(() => {
    if (!active) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") pick(null);
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, pick, step]);

  // look around: horizontal drag orbits a little, the mouse adds parallax
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let drag: { x: number; y: number; az: number; el: number } | null = null;
    const down = (e: PointerEvent) => {
      if (!(e.target instanceof HTMLCanvasElement)) return;
      drag = { x: e.clientX, y: e.clientY, az: input.az, el: input.el };
    };
    const move = (e: PointerEvent) => {
      if (tip.current) tip.current.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 18}px)`;
      if (e.pointerType === "mouse" && !drag) {
        input.px = (e.clientX / window.innerWidth) * 2 - 1;
        input.py = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (!drag) return;
      input.az = Math.max(-27, Math.min(27, drag.az - (e.clientX - drag.x) * 0.16));
      input.el = Math.max(-9, Math.min(14, drag.el + (e.clientY - drag.y) * 0.1));
      if (still) setTick((t) => t + 1);
    };
    const up = (e: PointerEvent) => {
      // a clean click on empty space puts the thing back
      if (drag && e.type === "pointerup" && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5 && !live.current.hover && live.current.active) pick(null);
      drag = null;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [input, still, pick]);

  const months = useMemo(() => timeline.months.slice(-WINDOW).map((m) => m.total), [timeline]);
  const history = useMemo(() => timeline.months.map((m) => m.total), [timeline]);

  const inset: Inset = useMemo(
    () => (narrow ? { side: "bottom", size: Math.round(vp.h * 0.58) } : { side: "right", size: Math.min(470, Math.round(vp.w * 0.4)) + 28 }),
    [narrow, vp],
  );

  const hot = useMemo(() => ({ hover, active, setHover, pick: (id: string) => pick(id) }), [hover, active, pick]);
  const story = active ? STORY_BY_ID[active] : null;
  const hovered = hover ? STORY_BY_ID[hover] : null;

  return (
    <section
      ref={stage}
      id="top"
      className="stage"
      data-active={active ? "" : undefined}
      data-ready={ready ? "" : undefined}
      style={{ cursor: hover ? "pointer" : undefined }}
    >
      <div className="sky" aria-hidden="true" />

      <div className="fallback" aria-hidden={ready ? "true" : undefined}>
        <Fallback />
        {!webgl && <p className="fallback-note">Your browser can’t draw the 3D room, so here is a sketch of it. Everything still opens from the list.</p>}
      </div>

      {mount && webgl && (
        <div className="canvas">
          <Scene
            hot={hot}
            focus={story ? story.cam : null}
            input={input}
            inset={inset}
            night={night}
            still={still}
            paused={paused}
            phone={phone}
            months={months}
            history={history}
            tick={tick}
            onReady={() => setReady(true)}
          />
        </div>
      )}

      <header className="mast">
        <p className="kicker">My room at BITS Pilani · {night ? "after dark" : "at dusk"}</p>
        <h1>Rishit Verma</h1>
        <p className="tag">I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
        <p className="invite">Everything in this room is something I made or something I care about. Pick anything up.</p>
      </header>

      <nav className="links" aria-label="Elsewhere">
        <a href={LINKS.resume}>Resume</a>
        <a href={LINKS.github}>GitHub</a>
        <a href={LINKS.linkedin}>LinkedIn</a>
        <a href={`mailto:${LINKS.email}`}>Email</a>
        <a href="#plain" className="plain-link">
          Plain view
        </a>
      </nav>

      <button type="button" className="mood" onClick={() => setOverride(!night)} aria-label={night ? "Switch the room to dusk" : "Switch the room to night"}>
        <span aria-hidden="true" className="mood-dot" />
        {night ? "Dusk" : "Night"}
      </button>

      <nav className="legend" aria-label="Things in the room">
        <p className="legend-h">In the room</p>
        <ol>
          {STORIES.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => pick(s.id)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(s.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(s.id)}
                onBlur={() => setHover(null)}
                data-on={hover === s.id || active === s.id ? "" : undefined}
              >
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="o">{s.object}</span>
                <span className="t">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <p className="hint" aria-hidden="true">
        {phone ? "Tap anything · swipe sideways to look around" : "Click anything · drag to look around"}
      </p>

      <div ref={tip} className="tip" data-show={hovered && !active && !phone ? "" : undefined} aria-hidden="true">
        {hovered && (
          <>
            <b>{hovered.object}</b>
            <span>{hovered.title}</span>
          </>
        )}
      </div>

      {story && (
        <Panel
          key={story.id}
          story={story}
          index={STORIES.findIndex((s) => s.id === story.id)}
          count={STORIES.length}
          timeline={timeline}
          onClose={() => pick(null)}
          onStep={step}
        />
      )}
    </section>
  );
}
