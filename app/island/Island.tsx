"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { monthLabel, usePrefersReducedMotion, useTimeline, type TimelineMonth } from "@/lib/timeline";
import { GROVE_FOOT, GROVE_NOTE, ME, PLACES, type Place } from "./content";
import Fallback from "./Fallback";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const TOUR_MS = 14000;
const fmt = (n: number) => n.toLocaleString("en-US");
const pad = (n: number) => String(n).padStart(2, "0");
const external = (href: string) => /^https?:/.test(href);

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function Sun() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
      <circle cx="10" cy="10" r="3.6" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M10 1.6v2.2M10 16.2v2.2M1.6 10h2.2M16.2 10h2.2M4.1 4.1l1.5 1.5M14.4 14.4l1.5 1.5M4.1 15.9l1.5-1.5M14.4 5.6l1.5-1.5" />
      </g>
    </svg>
  );
}
function Moon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
      <path d="M15.6 12.6A6.6 6.6 0 0 1 7.4 4.4a6.6 6.6 0 1 0 8.2 8.2Z" fill="currentColor" />
    </svg>
  );
}

function Grove({
  months,
  full,
  setFull,
  month,
  setMonth,
}: {
  months: TimelineMonth[];
  full: boolean;
  setFull: (v: boolean) => void;
  month: number | null;
  setMonth: (i: number | null) => void;
}) {
  const max = Math.max(1, ...months.map((m) => m.total));
  const from = full ? months.findIndex((m) => m.total > 0) : Math.max(0, months.length - 8);
  const shown = months.map((m, i) => ({ m, i })).slice(Math.max(0, from)).reverse();
  const total = shown.reduce((a, s) => a + s.m.total, 0);
  const focus = month != null ? months[month] : null;
  return (
    <div className="isl-grove">
      <div className="isl-grove-head">
        <p>
          <b>{fmt(total)}</b> commits {full ? "since 2020" : "in the last 8 months"}
        </p>
        <button type="button" className="isl-chip" aria-pressed={full} onClick={() => setFull(!full)}>
          {full ? "Last 8 months" : "Grow the full history"}
        </button>
      </div>
      <div className="isl-focus" aria-live="polite">
        {focus ? (
          <>
            <p className="isl-focus-h">
              {monthLabel(focus.month, true)} <span>{fmt(focus.total)} commits</span>
            </p>
            <ul>
              {focus.groups.slice(0, 7).map((g) => (
                <li key={g.label}>
                  <span>{g.url ? <a href={g.url} target="_blank" rel="noreferrer">{g.label}</a> : g.label}</span>
                  <i>{fmt(g.commits)}</i>
                </li>
              ))}
              {focus.groups.length > 7 && <li className="more">and {focus.groups.length - 7} more</li>}
            </ul>
          </>
        ) : (
          <p className="isl-focus-empty">Point at a tree, or pick a month below, to see what I was working on.</p>
        )}
      </div>
      <ol className="isl-months">
        {shown.map(({ m, i }) => (
          <li key={m.month}>
            <button type="button" aria-pressed={month === i} onClick={() => setMonth(month === i ? null : i)} onMouseEnter={() => setMonth(i)}>
              <span>{monthLabel(m.month)}</span>
              <span className="bar">
                <i style={{ width: `${Math.max(m.total ? 2 : 0, Math.sqrt(m.total / max) * 100)}%` }} />
              </span>
              <span className="n">{fmt(m.total)}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="isl-fine">{GROVE_NOTE}</p>
      <p className="isl-fine">{GROVE_FOOT}</p>
    </div>
  );
}

function Card({
  place,
  index,
  auto,
  onClose,
  onGo,
  onPause,
  children,
}: {
  place: Place;
  index: number;
  auto: boolean;
  onClose: () => void;
  onGo: (d: number) => void;
  onPause: () => void;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
    ref.current?.focus({ preventScroll: true });
  }, [place.id]);
  const prev = PLACES[(index - 1 + PLACES.length) % PLACES.length];
  const next = PLACES[(index + 1) % PLACES.length];
  return (
    <aside ref={ref} className="isl-card" tabIndex={-1} aria-label={place.title} onPointerDown={onPause} onWheel={onPause}>
      {auto && <i key={place.id} className="isl-progress" style={{ animationDuration: `${TOUR_MS}ms` }} />}
      <div className="isl-card-top">
        <span className="isl-stamp">
          {pad(index + 1)}
          <small>/{PLACES.length}</small>
        </span>
        <span className="isl-kind">{place.kind}</span>
        <button type="button" className="isl-x" onClick={onClose} aria-label="Close and return to the overview">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
            <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div key={place.id} className="isl-card-body">
        <h2>
          {place.title}
          {place.sub && <em>{place.sub}</em>}
        </h2>
        {(place.year || place.flagship || place.priv) && (
          <p className="isl-meta">
            {[place.year, place.flagship ? "Start here" : null, place.priv ? "Private repository, so no link" : null].filter(Boolean).join(" · ")}
          </p>
        )}
        <p className="isl-lede">{place.lede}</p>
        {place.stats && (
          <dl className="isl-stats">
            {place.stats.map((s) => (
              <div key={s.l}>
                <dt>{s.v}</dt>
                <dd>{s.l}</dd>
              </div>
            ))}
          </dl>
        )}
        {place.spot && (
          <p className="isl-spot">
            <b>In the scene</b>
            {place.spot}
          </p>
        )}
        {place.body?.map((b) => <p key={b.slice(0, 24)}>{b}</p>)}
        {children}
        {place.steps && (
          <>
            <h3>{place.stepsTitle}</h3>
            <ol className="isl-steps">
              {place.steps.map((s) => (
                <li key={s.h}>
                  <b>{s.h}</b>
                  <span>{s.p}</span>
                </li>
              ))}
            </ol>
          </>
        )}
        {place.stack && (
          <ul className="isl-stack" aria-label="Stack">
            {place.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
        {place.links && (
          <p className="isl-links">
            {place.links.map((l) => (
              <a key={l.href} href={l.href} {...(external(l.href) ? { target: "_blank", rel: "noreferrer" } : {})}>
                {l.label}
                <span aria-hidden> ↗</span>
              </a>
            ))}
          </p>
        )}
      </div>
      <footer className="isl-card-foot">
        <button type="button" onClick={() => onGo(-1)}>
          <span aria-hidden>←</span> {prev.name}
        </button>
        <button type="button" className="next" onClick={() => onGo(1)}>
          {next.name} <span aria-hidden>→</span>
        </button>
      </footer>
    </aside>
  );
}

export default function Island() {
  const timeline = useTimeline();
  const reduced = usePrefersReducedMotion();
  const [night, setNight] = useState<boolean | null>(null);
  const [mount, setMount] = useState<"wait" | "go" | "nogl">("wait");
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [auto, setAuto] = useState(false);
  const [active, setActive] = useState(true);
  const [phone, setPhone] = useState(false);
  const [wide, setWide] = useState(true);
  const [vp, setVp] = useState({ w: 1280, h: 800 });
  const [full, setFull] = useState(false);
  const [month, setMonth] = useState<number | null>(null);
  const [places, setPlaces] = useState(false);
  const [touched, setTouched] = useState(false);
  const pins = useRef<Record<string, HTMLElement | null>>({});
  const tip = useRef<HTMLDivElement>(null);
  const userTheme = useRef(false);

  // first paint is plain HTML; the world loads once the browser is idle
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const forced = q.get("theme");
    if (forced === "night" || forced === "day") {
      userTheme.current = true;
      setNight(forced === "night");
    } else setNight(mq.matches);
    const onScheme = () => !userTheme.current && setNight(mq.matches);
    mq.addEventListener("change", onScheme);
    if (q.get("full")) setFull(true);
    const hash = decodeURIComponent(location.hash.slice(1));
    if (PLACES.some((p) => p.id === hash)) setSel(hash);

    const measure = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      setWide(window.innerWidth >= 900);
      setPhone(Math.min(window.innerWidth, window.innerHeight) < 720 && window.matchMedia("(pointer: coarse)").matches);
    };
    measure();
    window.addEventListener("resize", measure);
    const onVis = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVis);

    const start = () => setMount(hasWebGL() ? "go" : "nogl");
    const id = window.setTimeout(start, 60);
    return () => {
      mq.removeEventListener("change", onScheme);
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(id);
    };
  }, []);

  const index = sel ? PLACES.findIndex((p) => p.id === sel) : -1;
  const place = index >= 0 ? PLACES[index] : null;

  const select = useCallback((id: string | null) => {
    setSel(id);
    setPlaces(false);
    if (id !== "grove") setMonth(null);
    const url = id ? `#${id}` : location.pathname + location.search;
    history.replaceState(null, "", url);
  }, []);

  const go = useCallback(
    (d: number) => {
      const i = sel ? PLACES.findIndex((p) => p.id === sel) : d > 0 ? -1 : 0;
      select(PLACES[(i + d + PLACES.length) % PLACES.length].id);
    },
    [sel, select],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (places) setPlaces(false);
        else if (sel) {
          setAuto(false);
          select(null);
        }
      } else if (sel && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !(e.target as HTMLElement).closest("input,textarea")) {
        setAuto(false);
        go(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel, places, go, select]);

  // the guided tour moves on by itself until I'm interrupted
  useEffect(() => {
    if (!auto || !sel || !active) return;
    const id = window.setTimeout(() => go(1), TOUR_MS);
    return () => window.clearTimeout(id);
  }, [auto, sel, active, go]);

  const tour = () => {
    if (auto) {
      setAuto(false);
      return;
    }
    if (!reduced) setAuto(true);
    if (!sel) select(PLACES[0].id);
    else if (reduced) go(1);
  };

  const cardW = Math.min(440, vp.w * 0.38) + 16;
  const shiftX = place && wide ? cardW / 2 : 0;
  const shiftY = wide ? (place ? 0 : -vp.h * 0.07) : place ? vp.h * 0.25 : -vp.h * 0.03;

  const focusMonth = month != null ? timeline.months[month] : null;
  const pause = useCallback(() => setAuto(false), []);
  const onInteract = useCallback(() => {
    setTouched(true);
    setAuto(false);
  }, []);
  const onReady = useCallback(() => setReady(true), []);
  const theme = night == null ? undefined : night ? "night" : "day";
  const order = useMemo(() => PLACES.map((p, i) => ({ p, i })), []);

  return (
    <div className="isl" data-theme={theme} data-ready={ready} data-open={!!place} data-nogl={mount === "nogl"}>
      <a className="isl-skip" href="/plain/">
        Skip the 3D world and read the plain view
      </a>
      <Fallback />
      {mount === "go" && night != null && (
        <div className="isl-stage" role="img" aria-label="A 3D map of floating islands: Tokyo, the Rajasthan desert, a campus, and one landmark for each project. Every landmark is also listed under Places.">
          <Scene
            sel={sel}
            night={night}
            reduced={reduced}
            active={active}
            phone={phone}
            timeline={timeline}
            fullHistory={full}
            month={month}
            shiftX={shiftX}
            shiftY={shiftY}
            pins={pins}
            tip={tip}
            onSelect={select}
            onMonth={setMonth}
            onReady={onReady}
            onInteract={onInteract}
          />
        </div>
      )}

      <div className="isl-grade" aria-hidden />

      <nav className="isl-pins" aria-label="Landmarks">
        {order.map(({ p, i }) => (
          <button
            key={p.id}
            type="button"
            className="isl-pin"
            ref={(el) => {
              pins.current[p.id] = el;
            }}
            data-flag={p.flagship ? "1" : undefined}
            data-on={sel === p.id ? "1" : undefined}
            aria-current={sel === p.id ? "true" : undefined}
            onClick={() => {
              setAuto(false);
              select(p.id);
            }}
          >
            <span className="isl-pin-in">
              <i>{pad(i + 1)}</i>
              <span>{p.name}</span>
            </span>
          </button>
        ))}
      </nav>
      <div ref={tip} className="isl-tip" aria-hidden>
        {focusMonth && (
          <>
            {monthLabel(focusMonth.month, true)} <b>{fmt(focusMonth.total)}</b>
          </>
        )}
      </div>

      <header className="isl-hero">
        <p className="isl-eyebrow">BITS Pilani · CS ’28 · from Tokyo</p>
        <h1>{ME.name}</h1>
        <p className="isl-line">{ME.line}</p>
        <p className="isl-intro">
          These islands are my journey so far, from Tokyo to the Rajasthan desert. Every landmark is something I built. Drag
          to look around, tap a landmark, or let me show you.
        </p>
        <div className="isl-cta">
          <button type="button" className="isl-btn" onClick={tour}>
            Take the tour
          </button>
          <button type="button" className="isl-btn ghost" onClick={() => select("post")}>
            Jump to my best work
          </button>
        </div>
        {mount === "nogl" && (
          <p className="isl-nogl">
            The islands need WebGL, which this browser doesn&apos;t have. Everything is in the <a href="/plain/">plain view</a>.
          </p>
        )}
      </header>

      <nav className="isl-top" aria-label="Links">
        <a href="/plain/">Plain view</a>
        <a href={ME.resume}>Resume</a>
        <a href={ME.github} target="_blank" rel="noreferrer" className="hide-s">
          GitHub
        </a>
        <a href={ME.linkedin} target="_blank" rel="noreferrer" className="hide-s">
          LinkedIn
        </a>
        <a href={`mailto:${ME.email}`} className="hide-s">
          Email
        </a>
      </nav>

      <div className="isl-bar">
        <div className="isl-places-wrap">
          <button type="button" className="isl-tool" aria-expanded={places} aria-controls="isl-places" onClick={() => setPlaces(!places)}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            Places
          </button>
          {places && (
            <ol id="isl-places" className="isl-places">
              {order.map(({ p, i }) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={sel === p.id ? "true" : undefined}
                    onClick={() => {
                      setAuto(false);
                      select(p.id);
                    }}
                  >
                    <i>{pad(i + 1)}</i>
                    <span>{p.name}</span>
                    <em>{p.kind}</em>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
        <button type="button" className="isl-tool main" onClick={tour}>
          {auto ? "Pause the tour" : place ? "Continue the tour" : "Take the tour"}
        </button>
        <button
          type="button"
          className="isl-tool icon"
          onClick={() => {
            userTheme.current = true;
            setNight(!night);
          }}
          aria-label={night ? "Switch to day" : "Switch to night"}
        >
          {night ? <Sun /> : <Moon />}
        </button>
      </div>
      <p className="isl-hint" data-hide={touched || !!place}>
        drag to orbit · scroll or pinch to zoom · tap a landmark
      </p>
      <p className="isl-loading" role="status">
        {mount !== "nogl" && !ready ? "Raising the islands…" : ""}
      </p>

      {place && (
        <Card
          place={place}
          index={index}
          auto={auto}
          onClose={() => {
            setAuto(false);
            select(null);
          }}
          onGo={(d) => {
            setAuto(false);
            go(d);
          }}
          onPause={pause}
        >
          {place.id === "grove" && <Grove months={timeline.months} full={full} setFull={setFull} month={month} setMonth={setMonth} />}
        </Card>
      )}
    </div>
  );
}
