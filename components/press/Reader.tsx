"use client";

import { useEffect, useRef, useState } from "react";
import { BOOKS, EDITIONS, bySlug, editionRange, fmt, monthLabel, printersKey } from "@/lib/books";
import { coverVars } from "./CoverArt";
import { CHAPTERS } from "./chapters";
import { PrintingRun } from "./Plates";
import { usePress } from "./PressContext";

export default function Reader() {
  const { reading, close, read } = usePress();
  const [shown, setShown] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  // Keep the last book mounted while the sheet slides away.
  useEffect(() => {
    if (reading) {
      setShown(reading);
      setLeaving(false);
    } else if (shown) {
      setLeaving(true);
      const t = window.setTimeout(() => {
        setShown(null);
        setLeaving(false);
      }, 320);
      return () => window.clearTimeout(t);
    }
  }, [reading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll lock, focus, Escape, and a simple focus trap.
  useEffect(() => {
    if (!reading) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key === "Tab" && sheet.current) {
        const f = sheet.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = prev;
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [reading, close]);

  // New chapter: back to the top of the sheet.
  useEffect(() => {
    if (reading && sheet.current) sheet.current.scrollTop = 0;
  }, [reading]);

  if (!shown) return null;
  const b = bySlug(shown)!;
  const e = EDITIONS[b.slug];
  const i = BOOKS.findIndex((x) => x.slug === b.slug);
  const next = BOOKS[(i + 1) % BOOKS.length];
  const Body = CHAPTERS[b.slug];

  return (
    <div className="reader" data-leaving={leaving || undefined} role="dialog" aria-modal="true" aria-labelledby="ch-title">
      <div className="reader-scrim" onClick={close} aria-hidden="true" />
      <div className="reader-sheet" ref={sheet} style={coverVars(b)}>
        <div className="reader-bar">
          <span className="rb-press">press.rishit</span>
          <span className="rb-head">
            Vol. {b.roman} <span aria-hidden="true">—</span> {b.title}
          </span>
          <button ref={closeBtn} type="button" className="rb-close" onClick={close}>
            Close <kbd>Esc</kbd>
          </button>
        </div>

        <article className="chapter" data-slug={b.slug}>
          <header className="ch-open">
            <span className="ch-num" style={{ fontFamily: b.face }}>
              {b.roman}
            </span>
            <h2 id="ch-title" className="ch-title" style={{ fontFamily: b.face }}>
              {b.title}
            </h2>
            <p className="ch-sub">{b.subtitle}</p>
            <p className="ch-meta">
              <span>{editionRange(e)}</span>
              <span>{fmt(e.commits)} commits</span>
              <span>{b.isPrivate ? "Private repository" : "Public on GitHub"}</span>
            </p>
          </header>

          <div className="ch-body">
            <Body />
          </div>

          <div className="ch-row">
            <div className="ch-end">
              <p className="ch-stack">
                <span className="ch-end-label">Bound in</span> {b.stack.join(" · ")}
              </p>
              {b.links.length > 0 && (
                <p className="ch-links">
                  {b.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M5.5 10.5 10.5 5.5M6 5.5h4.5V10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </p>
              )}
            </div>
          </div>

          <footer className="colophon">
            <p className="col-title">Colophon</p>
            <p>
              This volume is set in {b.faceName} for display and Newsreader for text. Its printing history is its commit history: first
              printed {monthLabel(e.first, true)}, last reprinted {monthLabel(e.last, true)}, {fmt(e.commits)} commits across {e.months}{" "}
              {e.months === 1 ? "month" : "months"} on the default branch.
            </p>
            <PrintingRun slug={b.slug} />
            <p className="col-key" aria-label={`Printer's key. The lowest number, ${Math.max(1, Math.min(10, e.months))}, is the printing.`}>
              {printersKey(e.months)}
            </p>
          </footer>

          <nav className="ch-next" aria-label="Next volume">
            <button type="button" onClick={() => read(next.slug)}>
              <span className="ch-next-k">Next volume</span>
              <span className="ch-next-t" style={{ fontFamily: next.face }}>
                {next.roman}. {next.title}
              </span>
              <span className="ch-next-s">{next.subtitle}</span>
            </button>
          </nav>
        </article>
      </div>
    </div>
  );
}
