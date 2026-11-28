"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SearchItem } from "@/lib/search/types";
import { CommandPalette } from "./CommandPalette";

const INDEX_URL = "/search-index.json";

interface PaletteContext {
  /** Open the palette, optionally with a query already typed. */
  open: (query?: string) => void;
  close: () => void;
  /** The index, once fetched. Null until then. */
  index: SearchItem[] | null;
  /** Fetch the index now (it otherwise loads when the browser is idle). */
  load: () => Promise<SearchItem[]>;
}

const Ctx = createContext<PaletteContext | null>(null);

/** Anything on the site can open ⌘K or read its index through this hook. */
export function usePalette(): PaletteContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePalette must be used inside <PaletteProvider>");
  return ctx;
}

const isTyping = (el: EventTarget | null) => {
  const t = el as HTMLElement | null;
  return !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
};

/**
 * Owns the palette: the keyboard shortcuts (⌘K, Ctrl+K, /), the lazily
 * fetched index, and the dialog itself. Mounted once in the root layout.
 */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const pending = useRef<Promise<SearchItem[]> | null>(null);

  const load = useCallback(() => {
    pending.current ??= fetch(INDEX_URL)
      .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : Promise.reject(new Error(String(r.status)))))
      .then((items) => {
        setIndex(items);
        return items;
      })
      .catch(() => {
        pending.current = null;
        return [];
      });
    return pending.current;
  }, []);

  const open = useCallback(
    (query?: string) => {
      setInitialQuery(typeof query === "string" ? query : "");
      setOpen(true);
      void load();
    },
    [load],
  );
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const id = idle(() => void load());
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setInitialQuery("");
        setOpen((v) => !v);
        void load();
      } else if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(e.target)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [load, open]);

  const value = useMemo(() => ({ open, close, index, load }), [open, close, index, load]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <CommandPalette open={isOpen} onClose={close} index={index} initialQuery={initialQuery} />
    </Ctx.Provider>
  );
}
