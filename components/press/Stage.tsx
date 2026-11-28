"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { BOOKS, EDITIONS, bySlug, editionRange, fmt, thickness, type Book } from "@/lib/books";
import { poseTransform, shading, type Pose } from "@/lib/light";
import { BookObject } from "./Book";
import { usePress } from "./PressContext";

type Layout = {
  w: number;
  h: number;
  s: number;
  narrow: boolean;
  slots: Record<string, Pose>;
  display: (b: Book) => Pose;
  open: (b: Book) => Pose;
  shelf: { x0: number; x1: number; y: number; depth: number };
  caption: { x: number; y: number; w: number };
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function computeLayout(w: number): Layout {
  const narrow = w < 760;
  const spineMm = BOOKS.reduce((a, b) => a + thickness(b), 0) + 1.5 * (BOOKS.length - 1);
  const s = narrow ? clamp((w - 8) / spineMm, 0.8, 1.28) : clamp(w / 740, 1.2, 1.62);
  const gap = Math.max(2, s * 1.5);
  const widths = BOOKS.map((b) => thickness(b) * s);
  const total = widths.reduce((a, c) => a + c, 0) + gap * (BOOKS.length - 1);
  const maxH = Math.max(...BOOKS.map((b) => b.trim.h)) * s;
  const maxW = Math.max(...BOOKS.map((b) => b.trim.w)) * s;

  let h: number;
  let base: number;
  let left: number;
  let display: (b: Book) => Pose;
  let open: (b: Book) => Pose;
  if (!narrow) {
    h = Math.round(maxH + 92);
    base = h - 52;
    left = Math.round(Math.max(8, w * 0.015));
    const dx = Math.round(w * 0.535);
    display = (b) => ({ x: dx, y: base - (b.trim.h * s) / 2 - 1, z: 190, ry: 27, rx: 0 });
    open = (b) => ({ x: dx + b.trim.w * s * 0.16, y: base - (b.trim.h * s) / 2 - 1, z: 230, ry: 6, rx: 0 });
  } else {
    const dispTop = 10;
    const dispBase = dispTop + maxH * 0.94;
    base = dispBase + 54 + maxH;
    h = Math.round(base + 66);
    left = Math.round((w - total) / 2);
    const dx = Math.round(w / 2 + 6);
    display = (b) => ({ x: dx, y: dispBase - (b.trim.h * s) / 2, z: 90, ry: 26, rx: 0 });
    open = (b) => ({ x: dx + b.trim.w * s * 0.36, y: dispBase - (b.trim.h * s) / 2, z: 110, ry: 4, rx: 0 });
  }
  const slots: Record<string, Pose> = {};
  let cx = left;
  BOOKS.forEach((b, i) => {
    slots[b.slug] = { x: cx + widths[i] / 2, y: base - (b.trim.h * s) / 2, z: 0, ry: 90, rx: 0 };
    cx += widths[i] + gap;
  });
  return {
    w,
    h,
    s,
    narrow,
    slots,
    display,
    open,
    shelf: { x0: left - 12 * s, x1: left + total + 12 * s, y: base, depth: maxW + 10 * s },
    caption: narrow ? { x: 0, y: base + 18, w } : { x: left, y: base + 18, w: total },
  };
}

const samePose = (a: Pose, b: Pose) =>
  Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.z - b.z) < 0.5 && Math.abs(a.ry - b.ry) < 0.1;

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

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

export default function Stage() {
  const { displayed, setDisplayed, read, registerOpener, opening, setOpening } = usePress();
  const sceneRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const els = useRef<Record<string, HTMLButtonElement | null>>({});
  const tilts = useRef<Record<string, HTMLDivElement | null>>({});
  const prevPose = useRef<Record<string, Pose>>({});
  const prevW = useRef(0);
  const introDone = useRef(false);
  const displayedRef = useRef(displayed);
  displayedRef.current = displayed;

  useLayoutEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    setW(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);

  const L = useMemo(() => (w ? computeLayout(w) : null), [w]);

  const poses = useMemo(() => {
    if (!L) return null;
    const out: Record<string, Pose> = {};
    for (const b of BOOKS) {
      out[b.slug] = b.slug === displayed ? (opening === b.slug ? L.open(b) : L.display(b)) : L.slots[b.slug];
    }
    return out;
  }, [L, displayed, opening]);

  // Choreography: fetch from the shelf, return to the shelf, open, close.
  useLayoutEffect(() => {
    if (!poses || !L) return;
    const resized = prevW.current !== L.w;
    prevW.current = L.w;
    for (const b of BOOKS) {
      const el = els.current[b.slug];
      const next = poses[b.slug];
      const prev = prevPose.current[b.slug];
      prevPose.current[b.slug] = next;
      if (!el || !prev || resized || reduced || samePose(prev, next)) continue;
      const slot = L.slots[b.slug];
      const pull = b.trim.w * L.s * 0.92;
      const fromShelf = Math.abs(prev.ry - 90) < 0.1;
      const toShelf = Math.abs(next.ry - 90) < 0.1;
      let frames: Keyframe[];
      let duration = 1050;
      if (fromShelf && !toShelf) {
        frames = [
          { transform: poseTransform(prev) },
          { transform: poseTransform({ ...slot, y: slot.y - 4 * L.s, z: pull }), offset: 0.34, easing: "cubic-bezier(.4,0,.2,1)" },
          { transform: poseTransform(next) },
        ];
        frames[0].easing = "cubic-bezier(.3,0,.3,1)";
        duration = 1150;
      } else if (!fromShelf && toShelf) {
        frames = [
          { transform: poseTransform(prev), easing: "cubic-bezier(.45,0,.25,1)" },
          { transform: poseTransform({ ...slot, z: pull }), offset: 0.64, easing: "cubic-bezier(.3,0,.2,1)" },
          { transform: poseTransform(next) },
        ];
        duration = 1050;
      } else {
        frames = [{ transform: poseTransform(prev) }, { transform: poseTransform(next) }];
        duration = 900;
      }
      el.animate(frames, { duration, easing: fromShelf || toShelf ? "linear" : "cubic-bezier(.65,0,.35,1)" });
    }
  }, [poses, L, reduced]);

  // A quiet arrival on first paint.
  useEffect(() => {
    if (!L || introDone.current) return;
    introDone.current = true;
    if (reduced) return;
    BOOKS.forEach((b, i) => {
      const el = els.current[b.slug];
      if (!el) return;
      const p = b.slug === displayed ? L.display(b) : L.slots[b.slug];
      const from = b.slug === displayed ? { ...p, ry: 62, z: p.z - 40 } : { ...p, y: p.y + 10 * L.s, z: -30 };
      el.animate([{ transform: poseTransform(from) }, { transform: poseTransform(p) }], {
        duration: b.slug === displayed ? 1600 : 900,
        delay: b.slug === displayed ? 120 : 60 + i * 45,
        easing: "cubic-bezier(.16,1,.3,1)",
        fill: "backwards",
      });
    });
  }, [L, reduced, displayed]);

  // Opening a book that is on display: swing the board, then let the reader in.
  useEffect(() => {
    registerOpener(async (slug: string) => {
      const scene = sceneRef.current;
      if (!scene || reduced) return;
      const r = scene.getBoundingClientRect();
      const visible = r.bottom > 80 && r.top < window.innerHeight - 80;
      if (!visible) {
        setDisplayed(slug);
        return;
      }
      if (slug !== displayedRef.current) {
        setDisplayed(slug);
        await wait(1150);
      }
      setOpening(slug);
      await wait(950);
    });
    return () => registerOpener(null);
  }, [registerOpener, reduced, setDisplayed, setOpening]);

  // Pointer parallax for the book on display.
  const raf = useRef(0);
  const onMove = useCallback(
    (e: React.PointerEvent) => {
      if (reduced || e.pointerType !== "mouse" || !L || opening) return;
      const scene = sceneRef.current;
      const b = bySlug(displayedRef.current);
      const tilt = tilts.current[displayedRef.current];
      if (!scene || !b || !tilt) return;
      const rect = scene.getBoundingClientRect();
      const p = L.display(b);
      const nx = clamp((e.clientX - rect.left - p.x) / (rect.width * 0.35), -1, 1);
      const ny = clamp((e.clientY - rect.top - p.y) / (rect.height * 0.6), -1, 1);
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const ty = nx * 13;
        const tx = -ny * 7;
        tilt.style.transform = `rotateY(${ty.toFixed(2)}deg) rotateX(${tx.toFixed(2)}deg)`;
        const obj = tilt.parentElement;
        if (obj) for (const [k, v] of Object.entries(shading(p.ry + ty, tx))) obj.style.setProperty(k, v);
      });
    },
    [L, reduced, opening],
  );
  const onLeave = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const slug = displayedRef.current;
    const tilt = tilts.current[slug];
    const b = bySlug(slug);
    if (!tilt || !b || !L) return;
    tilt.style.transform = "";
    const obj = tilt.parentElement;
    const p = L.display(b);
    if (obj) for (const [k, v] of Object.entries(shading(p.ry, p.rx))) obj.style.setProperty(k, v);
  }, [L]);

  // Reset any tilt when the displayed book changes or opens.
  useEffect(() => {
    for (const [slug, t] of Object.entries(tilts.current)) {
      if (t && (slug !== displayed || opening)) t.style.transform = "";
    }
  }, [displayed, opening]);

  const onShelfKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    const order = BOOKS.map((b) => b.slug);
    const cur = order.indexOf((document.activeElement as HTMLElement)?.dataset?.slug ?? "");
    if (cur < 0) return;
    e.preventDefault();
    let i = cur;
    if (e.key === "ArrowLeft") i = (cur - 1 + order.length) % order.length;
    if (e.key === "ArrowRight") i = (cur + 1) % order.length;
    if (e.key === "Home") i = 0;
    if (e.key === "End") i = order.length - 1;
    els.current[order[i]]?.focus();
  };

  const book = bySlug(displayed)!;
  const idx = BOOKS.findIndex((b) => b.slug === displayed);
  const step = (d: number) => setDisplayed(BOOKS[(idx + d + BOOKS.length) % BOOKS.length].slug);
  const captionBook = hover ? bySlug(hover) : null;

  return (
    <div className="stage" data-narrow={L?.narrow || undefined}>
      <div
        ref={sceneRef}
        className="scene"
        data-ready={L ? "" : undefined}
        style={{ height: L?.h ?? undefined, ["--s" as string]: L?.s ?? 1.5 } as CSSProperties}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div className="world" onKeyDown={onShelfKey} role="group" aria-label="The shelf: eight volumes. Use arrow keys to move between them.">
          {L && (
            <>
              <div
                className="ledge"
                aria-hidden="true"
                style={{
                  left: L.shelf.x0,
                  width: L.shelf.x1 - L.shelf.x0,
                  top: L.shelf.y,
                  ["--depth" as string]: `${L.shelf.depth}px`,
                } as CSSProperties}
              >
                <span className="ledge-top" />
                <span className="ledge-front" />
              </div>
            </>
          )}
          {BOOKS.map((b) => {
            const p = poses?.[b.slug] ?? { x: 0, y: 0, z: 0, ry: 90, rx: 0 };
            const onDisplay = b.slug === displayed;
            const e = EDITIONS[b.slug];
            return (
              <button
                key={b.slug}
                ref={(el) => {
                  els.current[b.slug] = el;
                }}
                type="button"
                className="bk"
                data-slug={b.slug}
                data-shelved={onDisplay ? undefined : ""}
                style={{ transform: poseTransform(p) }}
                aria-label={
                  onDisplay
                    ? `Open Volume ${b.roman}, ${b.title}, and read the chapter`
                    : `Volume ${b.roman}: ${b.title}. ${b.subtitle}. ${fmt(e.commits)} commits. Take it off the shelf`
                }
                onClick={() => (onDisplay ? read(b.slug) : setDisplayed(b.slug))}
                onPointerEnter={() => !onDisplay && setHover(b.slug)}
                onPointerLeave={() => setHover((h) => (h === b.slug ? null : h))}
                onFocus={() => !onDisplay && setHover(b.slug)}
                onBlur={() => setHover((h) => (h === b.slug ? null : h))}
              >
                <BookObject
                  b={b}
                  open={opening === b.slug}
                  shade={shading(p.ry, p.rx)}
                  tiltRef={(el) => {
                    tilts.current[b.slug] = el;
                  }}
                />
              </button>
            );
          })}
        </div>
        {L && (
          <p className="shelf-caption" style={{ left: L.caption.x, top: L.caption.y, width: Math.max(L.caption.w, 260) }} >
            {captionBook ? (
              <>
                <span className="sc-vol">Vol. {captionBook.roman}</span> {captionBook.title}
                <span className="sc-meta"> · {fmt(EDITIONS[captionBook.slug].commits)} commits</span>
              </>
            ) : (
              <>
                <span className="sc-vol">Eight volumes.</span> Spine thickness is the square root of commits.
              </>
            )}
          </p>
        )}
      </div>

      <aside className="label" aria-label="On display" data-dim={opening ? "" : undefined}>
        <p className="sr-only" aria-live="polite">{`On display: Volume ${book.roman}, ${book.title}. ${book.subtitle}.`}</p>
        <div className="label-inner" key={displayed}>
          <p className="label-kicker">
            <span>Volume {book.roman}</span>
            <span aria-hidden="true">·</span>
            <span>{book.flagship ? "Start here" : book.isPrivate ? "Private edition" : "On display"}</span>
          </p>
          <h2 className="label-title" style={{ fontFamily: book.face }} data-slug={book.slug}>
            {book.title}
          </h2>
          <p className="label-sub">{book.subtitle}</p>
          <p className="label-blurb">{book.blurb}</p>
          <dl className="label-specs">
            {book.specs.slice(0, 3).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="label-actions">
            <button type="button" className="btn btn-primary" onClick={() => read(book.slug)}>
              Open the book
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {book.links[0] && (
              <a className="btn btn-quiet" href={book.links[0].href} target="_blank" rel="noreferrer">
                {book.links[0].label}
                <span className="sr-only"> (opens GitHub in a new tab)</span>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5.5 10.5 10.5 5.5M6 5.5h4.5V10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            )}
          </div>
          <p className="label-edition">
            {editionRange(EDITIONS[book.slug])} · {fmt(EDITIONS[book.slug].commits)} commits · set in {book.faceName}
          </p>
        </div>
        <div className="label-nav">
          <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous volume">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="label-count">
            <span className="tnum">{idx + 1}</span> of 8
          </span>
          <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next volume">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </aside>
    </div>
  );
}
