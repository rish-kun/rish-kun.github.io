"use client";

import { useEffect, useRef } from "react";
import LazyScene from "./LazyScene";
import type { Drive } from "./three/Crystal";

export type Chapter = {
  kicker: string;
  title: string;
  body: React.ReactNode;
  aside?: React.ReactNode;
};

export type Callout = {
  id: string;
  label: string;
  sub?: string;
  /** chapters this callout shows in */
  show: number[];
  side?: "l" | "r";
};

/**
 * Apple-style scroll choreography. A sticky studio scene sits behind a column
 * of chapters; scroll position becomes a continuous `f` (−1 → n−1) that the 3D
 * object reads every frame. Copy stays in normal document flow, so it reads
 * top-to-bottom without the scene too.
 */
export default function Stage({
  kind,
  label,
  chapters,
  callouts,
  fallback,
  hud,
}: {
  kind: "cache" | "tracker";
  label: string;
  chapters: Chapter[];
  callouts: Callout[];
  fallback: React.ReactNode;
  hud?: (f: number, el: HTMLDivElement) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const hudEl = useRef<HTMLDivElement>(null);
  const drive = useRef<Drive>({ f: -1 });
  const n = chapters.length;

  useEffect(() => {
    const el = stage.current;
    const st = sticky.current;
    if (!el || !st) return;
    let raf = 0;
    let lastCh = -2;
    let lastSettled: boolean | null = null;
    const callEls = Array.from(st.querySelectorAll<HTMLElement>("[data-callout]"));
    const tickEls = Array.from(st.querySelectorAll<HTMLElement>("[data-tick]"));
    const chEls = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"));

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const f = Math.max(-1, Math.min(n - 1, -r.top / vh));
      drive.current.f = f;
      const ch = Math.max(0, Math.min(n - 1, Math.round(f)));
      const settled = Math.abs(f - Math.round(f)) < 0.3 && f > -0.3;
      if (ch !== lastCh || settled !== lastSettled) {
        lastCh = ch;
        lastSettled = settled;
        st.dataset.ch = String(ch);
        for (const c of callEls) {
          const on = settled && (c.dataset.show ?? "").split(" ").includes(String(ch));
          c.toggleAttribute("data-on", on);
        }
        tickEls.forEach((t, i) => t.toggleAttribute("data-on", i === ch));
        chEls.forEach((c, i) => c.toggleAttribute("data-on", i === ch));
      }
      if (hud && hudEl.current) hud(f, hudEl.current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [n, hud]);

  return (
    <div className="stage" ref={stage} style={{ ["--n" as string]: n }} data-kind={kind}>
      <div className="stage-sticky" ref={sticky}>
        <LazyScene kind={kind} drive={drive} calloutRoot={sticky} fallback={fallback} className="stage-scene" />
        <div className="callouts" aria-hidden>
          {callouts.map((c) => (
            <div key={c.id} className="callout" data-callout={c.id} data-show={c.show.join(" ")} data-side={c.side ?? "r"}>
              <span className="callout-in">
                <i className="callout-dot" />
                <i className="callout-leader" />
                <span className="callout-label">
                  {c.label}
                  {c.sub && <small>{c.sub}</small>}
                </span>
              </span>
            </div>
          ))}
        </div>
        {hud && <div className="hud" ref={hudEl} aria-hidden />}
        <div className="ticks" aria-hidden>
          {chapters.map((c, i) => (
            <i key={i} data-tick={i} />
          ))}
        </div>
      </div>
      <ol className="chapters" aria-label={label}>
        {chapters.map((c, i) => (
          <li key={i} className="chapter" data-chapter={i}>
            <div className="chapter-card">
              <p className="chapter-kicker">{c.kicker}</p>
              <h3 className="chapter-title">{c.title}</h3>
              <div className="chapter-body">{c.body}</div>
              {c.aside && <div className="chapter-aside">{c.aside}</div>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
