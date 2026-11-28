"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isTyping, keysEnabled } from "@/lib/keys";
import type { SearchItem } from "@/lib/search/types";

const INDEX_URL = "/search-index.json";

// The dialog and the matching code load on first use, not with every page.
const CommandPalette = dynamic(() => import("./CommandPalette").then((m) => m.CommandPalette), { ssr: false });

interface PaletteContext {
  /** Open the palette, optionally with a query already typed. */
  open: (query?: string) => void;
  close: () => void;
  /** The index, once fetched. Null until then. */
  index: SearchItem[] | null;
  /** Fetch the index now (it otherwise loads when the browser is idle). */
  load: () => Promise<SearchItem[]>;
  /** Call on hover or focus of anything that opens the palette, so it is ready by the click. */
  warm: () => void;
}

const Ctx = createContext<PaletteContext | null>(null);

/** Anything on the site can open ⌘K or read its index through this hook. */
export function usePalette(): PaletteContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePalette must be used inside <PaletteProvider>");
  return ctx;
}

/**
 * Owns the palette: the keyboard shortcuts (⌘K, Ctrl+K, and "/" unless
 * single-key shortcuts are off), the lazily fetched index, and the dialog.
 * Mounted once in the root layout.
 */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [initialQuery, setInitialQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const pending = useRef<Promise<SearchItem[]> | null>(null);

  const load = useCallback(() => {
    pending.current ??= fetch(INDEX_URL)
      .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : Promise.reject(new Error(String(r.status)))))
      .then((items) => {
        setIndex(items);
        setFailed(false);
        return items;
      })
      .catch(() => {
        pending.current = null;
        setFailed(true);
        return [];
      });
    return pending.current;
  }, []);

  const warm = useCallback(() => {
    setMounted(true);
    void load();
  }, [load]);

  const open = useCallback(
    (query?: string) => {
      setInitialQuery(typeof query === "string" ? query : "");
      setMounted(true);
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
        setMounted(true);
        setOpen((v) => !v);
        void load();
      } else if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        keysEnabled() &&
        !isTyping(e.target) &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [load, open]);

  const value = useMemo(() => ({ open, close, index, load, warm }), [open, close, index, load, warm]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {mounted && (
        <CommandPalette
          open={isOpen}
          onClose={close}
          index={index}
          failed={failed}
          retry={load}
          initialQuery={initialQuery}
        />
      )}
    </Ctx.Provider>
  );
}
