"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SearchItem } from "@/lib/search/types";

const INDEX_URL = "/search-index.json";

/** The dialog and the matching code load on first open or first sign of intent, not with the page. */
const loadPanel = () => import("./CommandPalette");
const CommandPalette = dynamic(() => loadPanel().then((m) => m.CommandPalette), { ssr: false });

export type IndexStatus = "idle" | "loading" | "ready" | "error";

interface PaletteContext {
  /** Open the palette, optionally with a query already typed. */
  open: (query?: string) => void;
  close: () => void;
  /** The index, once fetched. Null until then. */
  index: SearchItem[] | null;
  /** Where the index fetch stands, so a failure can be shown and retried. */
  status: IndexStatus;
  /** Fetch the index now (it otherwise loads when the browser is idle). Resolves to [] on failure. */
  load: () => Promise<SearchItem[]>;
  /** Warm up the dialog code and the index: call on hover or focus of a search control. */
  preload: () => void;
}

const Ctx = createContext<PaletteContext | null>(null);

/** Anything on the site can open ⌘K or read its index through this hook. */
export function usePalette(): PaletteContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePalette must be used inside <PaletteProvider>");
  return ctx;
}

/**
 * Owns the palette: the keyboard shortcut (⌘K or Ctrl+K), the lazily
 * fetched index, and the lazily loaded dialog. Mounted once in the root
 * layout. There is no single-key shortcut, so it cannot fire while someone
 * is dictating or typing.
 */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [initialQuery, setInitialQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [status, setStatus] = useState<IndexStatus>("idle");
  const pending = useRef<Promise<SearchItem[]> | null>(null);

  const load = useCallback(() => {
    if (!pending.current) {
      setStatus((s) => (s === "ready" ? s : "loading"));
      pending.current = fetch(INDEX_URL)
        .then((r) => (r.ok ? (r.json() as Promise<SearchItem[]>) : Promise.reject(new Error(String(r.status)))))
        .then((items) => {
          setIndex(items);
          setStatus("ready");
          return items;
        })
        .catch(() => {
          pending.current = null;
          setStatus("error");
          return [];
        });
    }
    return pending.current;
  }, []);

  const preload = useCallback(() => {
    void loadPanel();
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [load]);

  const value = useMemo(
    () => ({ open, close, index, status, load, preload }),
    [open, close, index, status, load, preload],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {mounted && (
        <CommandPalette
          open={isOpen}
          onClose={close}
          index={index}
          status={status}
          onRetry={load}
          initialQuery={initialQuery}
        />
      )}
    </Ctx.Provider>
  );
}
