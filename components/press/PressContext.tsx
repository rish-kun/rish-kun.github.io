"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BOOKS } from "@/lib/books";

type Press = {
  displayed: string;
  setDisplayed: (slug: string) => void;
  reading: string | null;
  /** Open a chapter. If the book is on display, the stage plays the opening first. */
  read: (slug: string) => void;
  close: () => void;
  /** The stage registers a choreographer for opening a book before the reader appears. */
  registerOpener: (fn: ((slug: string) => Promise<void>) | null) => void;
  /** Set while the cover is swinging open (or closing). */
  opening: string | null;
  setOpening: (slug: string | null) => void;
};

const Ctx = createContext<Press | null>(null);

export function usePress() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePress outside PressProvider");
  return c;
}

const valid = (s: string | undefined | null) => !!s && BOOKS.some((b) => b.slug === s);

export function PressProvider({ children }: { children: ReactNode }) {
  const [displayed, setDisplayedState] = useState(BOOKS[0].slug);
  const [reading, setReading] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const opener = useRef<((slug: string) => Promise<void>) | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const readingRef = useRef<string | null>(null);
  readingRef.current = reading;

  const setDisplayed = useCallback((slug: string) => {
    if (valid(slug)) setDisplayedState(slug);
  }, []);

  const read = useCallback(async (slug: string) => {
    if (!valid(slug)) return;
    if (readingRef.current) {
      // Already reading: turn straight to the next volume.
      setOpening(null);
      setDisplayedState(slug);
      setReading(slug);
      history.replaceState(null, "", `#read/${slug}`);
      return;
    }
    returnFocus.current = (document.activeElement as HTMLElement) ?? null;
    if (opener.current) {
      try {
        await opener.current(slug);
      } catch {
        /* fall through to the reader */
      }
    }
    setReading(slug);
    if (location.hash !== `#read/${slug}`) history.replaceState(null, "", `#read/${slug}`);
  }, []);

  const close = useCallback(() => {
    setReading(null);
    if (location.hash.startsWith("#read/")) history.replaceState(null, "", location.pathname + location.search);
    // Let the cover close after the sheet has gone.
    window.setTimeout(() => setOpening(null), 120);
    const el = returnFocus.current;
    if (el && document.contains(el)) window.setTimeout(() => el.focus({ preventScroll: true }), 30);
  }, []);

  const registerOpener = useCallback((fn: ((slug: string) => Promise<void>) | null) => {
    opener.current = fn;
  }, []);

  // Deep links: #read/<slug> opens a chapter, #book/<slug> puts a volume on display.
  useEffect(() => {
    const apply = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const [kind, slug] = h.split("/");
      if (kind === "read" && valid(slug)) {
        setDisplayedState(slug);
        setReading(slug);
      } else if (kind === "book" && valid(slug)) {
        setDisplayedState(slug);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const value = useMemo(
    () => ({ displayed, setDisplayed, reading, read, close, registerOpener, opening, setOpening }),
    [displayed, setDisplayed, reading, read, close, registerOpener, opening],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
