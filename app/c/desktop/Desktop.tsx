"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bySlug, links, relTime } from "@/lib/site";
import { Glyph, type GlyphName } from "./glyphs";
import Wallpaper from "./Wallpaper";
import Terminal from "./apps/Terminal";
import Projects from "./apps/Projects";
import ProjectWindow from "./apps/ProjectWindow";
import Notes from "./apps/Notes";
import Music from "./apps/Music";
import Clock, { useNow, fmtTime } from "./apps/Clock";

export type OsApi = { open: (id: string) => void };

type Win = { id: string; x: number; y: number; w: number; h: number; z: number };

const APPS: { id: string; label: string; glyph: GlyphName; hue: string }[] = [
  { id: "terminal", label: "Terminal", glyph: "terminal", hue: "ink" },
  { id: "projects", label: "Projects", glyph: "folder", hue: "sun" },
  { id: "notes", label: "Notes", glyph: "note", hue: "sand" },
  { id: "music", label: "Now playing", glyph: "music", hue: "rose" },
  { id: "clock", label: "Clocks", glyph: "clock", hue: "indigo" },
];

const EXTERNAL: { id: string; label: string; glyph: GlyphName; hue: string; href: string }[] = [
  { id: "resume", label: "Resume", glyph: "doc", hue: "paper", href: links.resume },
  { id: "github", label: "GitHub", glyph: "github", hue: "ink", href: links.github },
  { id: "mail", label: "Mail", glyph: "mail", hue: "sky", href: links.mailto },
];

function titleOf(id: string) {
  if (id.startsWith("project:")) return `~/projects/${id.slice(8)}`;
  return (
    {
      terminal: "~ — zsh",
      projects: "~/projects",
      notes: "~/notes",
      music: "now playing",
      clock: "tokyo ⇄ pilani",
    } as Record<string, string>
  )[id];
}

function glyphOf(id: string): GlyphName {
  if (id.startsWith("project:")) return "file";
  return APPS.find((a) => a.id === id)?.glyph ?? "file";
}

function initialLayout(W: number, H: number): Omit<Win, "z">[] {
  const top = 56;
  const roomy = W >= 1120;
  const notesW = roomy ? Math.min(360, Math.round(W * 0.28)) : 300;
  const sideW = 250;
  const termX = 28 + notesW + 20;
  const termW = Math.min(620, W - termX - (roomy ? sideW + 48 : 28));
  const termH = Math.min(330, Math.round((H - 150) * 0.5));
  const projY = top + 28 + termH + 16;
  const out: Omit<Win, "z">[] = [
    { id: "notes", x: 28, y: top, w: notesW, h: Math.min(480, H - top - 110) },
    { id: "projects", x: termX, y: projY, w: termW, h: Math.max(190, Math.min(262, H - projY - 100)) },
    { id: "terminal", x: termX, y: top + 28, w: termW, h: termH },
  ];
  if (roomy) {
    out.push({ id: "clock", x: W - sideW - 28, y: top, w: sideW, h: 186 });
    out.push({ id: "music", x: W - sideW - 28, y: top + 202, w: sideW, h: 212 });
  }
  return out;
}

function sizeFor(id: string, W: number, H: number) {
  if (id.startsWith("project:")) return { w: Math.min(780, W - 40), h: Math.min(620, H - 130) };
  const s: Record<string, [number, number]> = {
    terminal: [600, 340],
    projects: [600, 300],
    notes: [360, 470],
    music: [250, 212],
    clock: [250, 186],
  };
  const [w, h] = s[id] ?? [480, 360];
  return { w: Math.min(w, W - 40), h: Math.min(h, H - 130) };
}

function useLastPush() {
  const [push, setPush] = useState<{ repo: string; at: string } | null>(null);
  useEffect(() => {
    let dead = false;
    fetch(links.events)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((evs: { type: string; repo: { name: string }; created_at: string }[]) => {
        const e = evs.find((x) => x.type === "PushEvent");
        if (e && !dead) setPush({ repo: e.repo.name.replace("rish-kun/", ""), at: e.created_at });
      })
      .catch(() => {});
    return () => {
      dead = true;
    };
  }, []);
  return push;
}

export default function Desktop() {
  const [mode, setMode] = useState<"desktop" | "mobile" | null>(null);
  const [wins, setWins] = useState<Win[]>([]);
  const [sheets, setSheets] = useState<string[]>([]);
  const z = useRef(10);
  const push = useLastPush();
  const now = useNow(mode !== null);

  useEffect(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const mobile = W < 760;
    setMode(mobile ? "mobile" : "desktop");
    const want = new URLSearchParams(window.location.search).get("open");
    const deep = want && bySlug(want) ? `project:${want}` : want && titleOf(want) ? want : null;
    if (mobile) {
      if (deep) setSheets(deep.startsWith("project:") ? ["projects", deep] : [deep]);
      return;
    }
    const base = initialLayout(W, H).map((w) => ({ ...w, z: ++z.current }));
    if (deep && !base.some((w) => w.id === deep)) {
      const s = sizeFor(deep, W, H);
      base.push({ id: deep, x: Math.round((W - s.w) / 2), y: 52, ...s, z: ++z.current });
    }
    setWins(base);
    const onResize = () => setMode(window.innerWidth < 760 ? "mobile" : "desktop");
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const focus = useCallback((id: string) => {
    setWins((ws) => {
      const top = Math.max(...ws.map((w) => w.z));
      const me = ws.find((w) => w.id === id);
      if (!me || me.z === top) return ws;
      return ws.map((w) => (w.id === id ? { ...w, z: ++z.current } : w));
    });
  }, []);

  const open = useCallback(
    (id: string) => {
      if (id === "resume") {
        window.open(links.resume, "_blank", "noopener");
        return;
      }
      if (window.innerWidth < 760) {
        setSheets((s) => (id.startsWith("project:") ? [...s.filter((x) => x !== id), id] : [id]));
        return;
      }
      setWins((ws) => {
        if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z: ++z.current } : w));
        const W = window.innerWidth;
        const H = window.innerHeight;
        const s = sizeFor(id, W, H);
        const n = ws.length % 5;
        const x = id.startsWith("project:") ? Math.round((W - s.w) / 2) + n * 14 : 80 + n * 36;
        const y = id.startsWith("project:") ? 50 + n * 10 : 90 + n * 28;
        return [...ws, { id, x: Math.min(x, W - s.w - 12), y, ...s, z: ++z.current }];
      });
    },
    [],
  );

  const close = useCallback((id: string) => setWins((ws) => ws.filter((w) => w.id !== id)), []);
  const move = useCallback(
    (id: string, x: number, y: number) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, x, y } : w))),
    [],
  );

  const api = useMemo<OsApi>(() => ({ open }), [open]);

  const render = (id: string, compact: boolean) => {
    if (id.startsWith("project:")) return <ProjectWindow slug={id.slice(8)} />;
    switch (id) {
      case "terminal":
        return <Terminal api={api} />;
      case "projects":
        return <Projects api={api} compact={compact} />;
      case "notes":
        return <Notes />;
      case "music":
        return <Music />;
      case "clock":
        return <Clock now={now} />;
    }
    return null;
  };

  const topZ = wins.length ? Math.max(...wins.map((w) => w.z)) : 0;

  return (
    <>
      <Wallpaper />
      <noscript>
        <p className="dk-noscript">
          I&apos;m Rishit. I build backends, the infrastructure they run on, and AI agents with guardrails and
          evals. <a href={links.resume}>Resume</a> · <a href={links.github}>GitHub</a>
        </p>
      </noscript>

      {mode === "desktop" && (
        <>
          <header className="dk-bar">
            <button className="dk-brand" onClick={() => open("notes")}>
              <span className="dk-sun" aria-hidden />
              rishit.os
            </button>
            <nav aria-label="Main">
              <button onClick={() => open("projects")}>Projects</button>
              <a href={links.resume} target="_blank" rel="noopener">
                Resume
              </a>
              <a href={links.mailto}>Contact</a>
            </nav>
            <div className="dk-bar-r">
              {push && (
                <a className="dk-push" href={`https://github.com/rish-kun/${push.repo}`} target="_blank" rel="noopener">
                  <i aria-hidden /> pushed to {push.repo} {relTime(push.at)}
                </a>
              )}
              {now && (
                <button className="dk-times" onClick={() => open("clock")} aria-label="Open clocks">
                  <span>
                    TYO <b>{fmtTime(now, "Asia/Tokyo")}</b>
                  </span>
                  <span>
                    PIL <b>{fmtTime(now, "Asia/Kolkata")}</b>
                  </span>
                </button>
              )}
            </div>
          </header>

          <div className="dk-icons">
            <a href={links.resume} target="_blank" rel="noopener" className="dk-icon">
              <span className="dk-tile" data-hue="paper">
                <Glyph name="doc" />
              </span>
              resume.pdf
            </a>
            <a href={links.mailto} className="dk-icon">
              <span className="dk-tile" data-hue="sky">
                <Glyph name="mail" />
              </span>
              say-hi.eml
            </a>
          </div>

          <main className="dk-stage">
            {wins.map((w, i) => (
              <WindowFrame
                key={w.id}
                win={w}
                order={i}
                active={w.z === topZ}
                title={titleOf(w.id)}
                glyph={glyphOf(w.id)}
                onFocus={focus}
                onClose={close}
                onMove={move}
              >
                {render(w.id, false)}
              </WindowFrame>
            ))}
          </main>

          <footer className="dk-dock" aria-label="Dock">
            {APPS.map((a) => (
              <button key={a.id} onClick={() => open(a.id)} className="dk-dock-item" data-on={wins.some((w) => w.id === a.id)}>
                <span className="dk-tile" data-hue={a.hue}>
                  <Glyph name={a.glyph} />
                </span>
                <span className="dk-tip">{a.label}</span>
              </button>
            ))}
            <span className="dk-dock-sep" aria-hidden />
            {EXTERNAL.map((a) => (
              <a
                key={a.id}
                href={a.href}
                className="dk-dock-item"
                {...(a.id === "mail" ? {} : { target: "_blank", rel: "noopener" })}
              >
                <span className="dk-tile" data-hue={a.hue}>
                  <Glyph name={a.glyph} />
                </span>
                <span className="dk-tip">{a.label}</span>
              </a>
            ))}
          </footer>
        </>
      )}

      {mode === "mobile" && (
        <div className="dk-phone">
          <div className="dk-status">
            <span>{now ? fmtTime(now, "Asia/Kolkata") : ""} Pilani</span>
            <span>rishit.os</span>
            <span>Tokyo {now ? fmtTime(now, "Asia/Tokyo") : ""}</span>
          </div>

          <section className="dk-hello">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/avatar.jpeg" alt="Rishit Verma" width={56} height={56} />
            <div>
              <h1>Hi, I&apos;m Rishit.</h1>
              <p>I build backends, the infrastructure they run on, and AI agents with guardrails and evals.</p>
            </div>
            <div className="dk-hello-cta">
              <button onClick={() => open("projects")}>Projects</button>
              <a href={links.resume} target="_blank" rel="noopener">
                Resume
              </a>
            </div>
          </section>

          <section className="dk-widget" onClick={() => open("terminal")} role="button" tabIndex={0}>
            <p className="dk-widget-h">zsh · tap to open</p>
            <pre>
              <b>~ %</b> cctrack sync{"\n"}cctrack: sent 48 entries (48 new, 0 already recorded)
            </pre>
          </section>

          <div className="dk-grid">
            {APPS.map((a) => (
              <button key={a.id} onClick={() => open(a.id)} className="dk-app">
                <span className="dk-tile" data-hue={a.hue}>
                  <Glyph name={a.glyph} />
                </span>
                {a.label}
              </button>
            ))}
            {EXTERNAL.map((a) => (
              <a key={a.id} href={a.href} className="dk-app" {...(a.id === "mail" ? {} : { target: "_blank", rel: "noopener" })}>
                <span className="dk-tile" data-hue={a.hue}>
                  <Glyph name={a.glyph} />
                </span>
                {a.label}
              </a>
            ))}
            {(
              [
                ["claude-tracker", "cctrack", "sun"],
                ["semantic-cache", "llmcache", "indigo"],
                ["fest-backend", "Fests", "rose"],
                ["dealproof", "DealProof", "sand"],
              ] as const
            ).map(([slug, label, hue]) => (
              <button key={slug} onClick={() => open(`project:${slug}`)} className="dk-app">
                <span className="dk-tile" data-hue={hue}>
                  <Glyph name="file" />
                </span>
                {label}
              </button>
            ))}
          </div>

          {push && (
            <p className="dk-phone-push">
              <i aria-hidden /> last push: {push.repo}, {relTime(push.at)}
            </p>
          )}

          {sheets.map((id, i) => (
            <div className="dk-sheet" key={id} style={{ zIndex: 50 + i }}>
              <div className="dk-sheet-bar">
                <button onClick={() => setSheets((s) => s.slice(0, -1))} aria-label="Back">
                  ← {i > 0 ? "Projects" : "Home"}
                </button>
                <span>{titleOf(id)}</span>
              </div>
              <div className="dk-sheet-body">{render(id, true)}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function WindowFrame({
  win,
  order,
  active,
  title,
  glyph,
  onFocus,
  onClose,
  onMove,
  children,
}: {
  win: Win;
  order: number;
  active: boolean;
  title: string;
  glyph: GlyphName;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  children: React.ReactNode;
}) {
  const el = useRef<HTMLElement>(null);
  const drag = useRef<{ dx: number; dy: number; x: number; y: number } | null>(null);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y, x: win.x, y: win.y };
    el.current?.classList.add("is-dragging");
  };
  const onDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !el.current) return;
    d.x = Math.min(window.innerWidth - 80, Math.max(80 - win.w, e.clientX - d.dx));
    d.y = Math.min(window.innerHeight - 120, Math.max(40, e.clientY - d.dy));
    el.current.style.transform = `translate3d(${d.x}px, ${d.y}px, 0)`;
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    el.current?.classList.remove("is-dragging");
    onMove(win.id, d.x, d.y);
  };

  return (
    <section
      ref={el}
      className="dk-win"
      data-active={active}
      data-app={win.id.split(":")[0]}
      aria-label={title}
      style={{
        transform: `translate3d(${win.x}px, ${win.y}px, 0)`,
        width: win.w,
        height: win.h,
        zIndex: win.z,
        ["--i" as string]: order,
      }}
      onPointerDownCapture={() => onFocus(win.id)}
    >
      <div className="dk-win-in">
        <div className="dk-win-bar" onPointerDown={onDown} onPointerMove={onDrag} onPointerUp={onUp} onPointerCancel={onUp}>
          <span className="dk-win-glyph">
            <Glyph name={glyph} />
          </span>
          <span className="dk-win-title">{title}</span>
          <button className="dk-win-x" onClick={() => onClose(win.id)} aria-label={`Close ${title}`}>
            <svg viewBox="0 0 10 10" aria-hidden>
              <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
            </svg>
          </button>
        </div>
        <div className="dk-win-body">{children}</div>
      </div>
    </section>
  );
}
