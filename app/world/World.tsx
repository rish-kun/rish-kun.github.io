"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import snapshot from "@/lib/timeline-snapshot.json";
import { Card } from "./Card";
import { ME, entry } from "./content";
import { STATIONS, TOKYO, RAJ, type ZoneId } from "./types";
import type { Engine } from "./engine";

const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const ZONE: Record<ZoneId, { where: string; sky: string }> = {
  tokyo: { where: "東京 · Tokyo", sky: "night, rain" },
  campus: { where: "BITS Pilani, Rajasthan", sky: "clear" },
  desert: { where: "The Thar, past the campus wall", sky: "dusk" },
};

/** world x → position along the journey strip, 0..100 */
function stripPos(x: number) {
  if (x < 1800) return ((x - TOKYO.start) / (TOKYO.end - TOKYO.start)) * 38;
  return 44 + ((x - RAJ.start) / (RAJ.end - RAJ.start)) * 56;
}

export default function World() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eng = useRef<Engine | null>(null);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [zone, setZone] = useState<ZoneId>("tokyo");
  const [x, setX] = useState(70);
  const [flight, setFlight] = useState<0 | 1 | -1>(0);
  const [moved, setMoved] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const [bare, setBare] = useState(false);
  const lookRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let dead = false;
    const canvas = canvasRef.current!;
    const q = new URLSearchParams(window.location.search);
    const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(red);
    setBare(q.has("bare"));
    const font = getComputedStyle(document.documentElement).getPropertyValue("--f-dot").trim() || "monospace";
    const months = (snapshot as { months: { month: string; total: number }[] }).months;
    const kana = "ただいまらーめん麺たばこ〒郵便局カラオケ喫茶酒鑑定済空港ホテルサウナビールカフェ";
    const fontsReady = Promise.race([
      document.fonts.load(`16px ${font}`, kana).catch(() => null),
      new Promise((r) => setTimeout(r, 1800)),
    ]);
    Promise.all([import("./engine"), fontsReady]).then(([m]) => {
      if (dead) return;
      const e = m.createEngine(canvas, {
        months: months.map((mo) => mo.total),
        monthLabels: months.map((mo) => MON[Number(mo.month.slice(5)) - 1]),
        reduced: red,
        signFont: font,
        ev: {
          onNear: setNear,
          onOpen: (id) => setOpen(id),
          onZone: setZone,
          onProgress: setX,
          onFlight: setFlight,
          onMoved: () => setMoved(true),
        },
      });
      eng.current = e;
      setReady(true);
      // deep links: ?at=cache (&open) jumps straight to a place
      const at = q.get("at");
      if (at && STATIONS.some((s) => s.id === at)) {
        e.teleport(at);
        e.setStarted(true);
        setStarted(true);
        setMoved(true);
        if (q.has("open")) setOpen(at);
        if (q.has("warm")) e.stepFor(Number(q.get("warm")) || 3);
      }
      if (q.has("fly")) {
        e.setStarted(true);
        setStarted(true);
        e.fly(1, Number(q.get("fly")) || 3);
      }
    });
    return () => {
      dead = true;
      eng.current?.destroy();
      eng.current = null;
    };
  }, []);

  useEffect(() => {
    eng.current?.setLocked(open !== null);
    if (open) setSeen((s) => (s.includes(open) ? s : [...s, open]));
  }, [open]);

  const begin = useCallback((tour: boolean) => {
    setStarted(true);
    eng.current?.setStarted(true);
    if (tour) {
      setMoved(true);
      eng.current?.walkTo("home", true, true);
    }
    canvasRef.current?.focus();
  }, []);

  const go = useCallback((id: string) => {
    setOpen(null);
    setMoved(true);
    setStarted(true);
    const e = eng.current;
    if (!e) return;
    e.setStarted(true);
    e.setLocked(false);
    e.walkTo(id, true, true);
  }, []);

  const close = useCallback(() => {
    setOpen(null);
    window.setTimeout(() => (lookRef.current ?? canvasRef.current)?.focus(), 0);
  }, []);

  const tourNext = useCallback(() => {
    const id = eng.current?.nextStation();
    const unseen = STATIONS.find((s) => !seen.includes(s.id));
    go(unseen?.id ?? id ?? "home");
  }, [go, seen]);

  const nearE = near ? entry(near) : null;

  return (
    <div className={`px-root zone-${zone}${ready ? " is-ready" : ""}${bare ? " is-bare" : ""}${open ? " has-card" : ""}`}>
      {/* designed still, shown until the world has drawn its first frame */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="px-still" src="/world-still.png" alt="" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="px-canvas"
        tabIndex={-1}
        role="img"
        aria-label="A pixel-art street in Tokyo at night that leads, by plane, to the BITS Pilani campus and the Thar desert. A plain HTML version is linked from the top of the page."
      />

      <a className="px-skip" href="/plain/">
        Skip the world: plain view with projects, resume and contact
      </a>

      {/* ---------- title ---------- */}
      {!started && (
        <div className="px-title">
          <div className="px-title-in">
            <p className="px-eyebrow">東京 → Pilani · BITS Pilani · CS &apos;28</p>
            <h1>
              Rishit
              <br />
              Verma
            </h1>
            <p className="px-lede">{ME.line}</p>
            <p className="px-sub">
              This is a small world you can walk through, from the rainy Tokyo street I grew up on to the campus in
              Rajasthan where I study. The things I&apos;ve built are the places along the way.
            </p>
            <div className="px-cta">
              <button type="button" className="px-btn is-big" onClick={() => begin(false)}>
                <span aria-hidden="true">▶</span> Start walking
              </button>
              <button type="button" className="px-btn is-big is-ghost" onClick={() => begin(true)}>
                Take the tour
              </button>
            </div>
            <nav className="px-plainlinks" aria-label="Quick links">
              <a href="/plain/">Plain view</a>
              <a href={ME.resume}>Resume</a>
              <a href={ME.github}>GitHub</a>
              <a href={ME.linkedin}>LinkedIn</a>
              <a href={`mailto:${ME.email}`}>Email</a>
            </nav>
            <p className="px-keys" aria-hidden="true">
              <kbd>←</kbd>
              <kbd>→</kbd> walk · <kbd>↑</kbd> look · <kbd>Shift</kbd> run · or just tap
            </p>
          </div>
        </div>
      )}

      {/* ---------- HUD ---------- */}
      {started && (
        <>
          <header className="px-hud-top">
            <div className="px-where">
              <b>Rishit Verma</b>
              <span>
                {ZONE[zone].where} <i>· {ZONE[zone].sky}</i>
              </span>
            </div>
            <nav className="px-hud-btns" aria-label="Site">
              <button type="button" className="px-btn is-small" onClick={tourNext}>
                <span aria-hidden="true">▶</span> {seen.length ? "Next stop" : "Tour"}
              </button>
              <a className="px-btn is-small is-ghost" href="/plain/">
                Plain view
              </a>
              <a className="px-btn is-small is-ghost px-hide-s" href={ME.resume} target="_blank" rel="noreferrer">
                Resume
              </a>
            </nav>
          </header>

          {flight !== 0 && (
            <div className="px-flight" role="status">
              <b>{flight === 1 ? "東京 → Pilani" : "Pilani → 東京"}</b>
              <span>
                {flight === 1
                  ? "From the city I grew up in to the campus where I study."
                  : "Back to Tokyo. My family is still here."}
              </span>
            </div>
          )}

          {!moved && !open && (
            <div className="px-hint" aria-hidden="true">
              <kbd>←</kbd>
              <kbd>→</kbd> or <kbd>A</kbd>
              <kbd>D</kbd> to walk · <kbd>↑</kbd> to look · tap anywhere to walk there
            </div>
          )}

          {nearE && !open && flight === 0 && (
            <button ref={lookRef} type="button" className="px-look" onClick={() => setOpen(nearE.id)}>
              <span aria-hidden="true">▲</span> Look: {nearE.title}
            </button>
          )}

          <nav className="px-strip" aria-label="Places along the walk">
            <div className="px-strip-line" aria-hidden="true">
              <span className="px-strip-seg is-tokyo" />
              <span className="px-strip-air">✈</span>
              <span className="px-strip-seg is-raj" />
              <span className="px-me" style={{ left: `${stripPos(x)}%` }} />
            </div>
            <ol>
              {STATIONS.map((s) => (
                <li key={s.id} style={{ left: `${stripPos(s.x)}%` }}>
                  <button
                    type="button"
                    className={`px-pip${seen.includes(s.id) ? " is-seen" : ""}${near === s.id ? " is-near" : ""}`}
                    onClick={() => go(s.id)}
                    aria-label={`Walk to ${s.title} (${s.place})`}
                  >
                    <span className="px-tip">{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="px-strip-labels" aria-hidden="true">
              <span style={{ left: "0%" }}>Tokyo</span>
              <span style={{ left: "44%" }}>Pilani</span>
              <span style={{ left: "85%" }}>Thar</span>
            </div>
          </nav>
        </>
      )}

      {open && <Card id={open} onClose={close} onGo={go} reduced={reduced} />}

      <noscript>
        <div className="px-noscript">
          This world needs JavaScript. Everything in it is also on the <a href="/plain/">plain page</a>.
        </div>
      </noscript>
    </div>
  );
}
