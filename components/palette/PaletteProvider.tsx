"use client";

import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { SearchItem } from "@/lib/search/types";

const INDEX_URL = "/search-index.json";

// The dialog and the matching code load the first time someone reaches for search, not with every page.
const CommandPalette = lazy(() => import("./CommandPalette").then((m) => ({ default: m.CommandPalette })));

export type IndexStatus = "idle" | "loading" | "ready" | "error";

interface PaletteContext {
  /** Open the palette, optionally with a query already typed. */
  open: (query?: string) => void;
  close: () => void;
  /** The index, once fetched. Null until then. */
  index: SearchItem[] | null;
  /** Fetch the index now. Resolves to an empty list if the request fails. */
  load: () => Promise<SearchItem[]>;
  /** Call on hover or focus of a search control: fetches the dialog code and the index ahead of the click. */
  warm: () => void;
}

const Ctx = createContext<PaletteContext | null>(null);

/** Anything on the site can open search or read its index through this hook. */
export function usePalette(): PaletteContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePalette must be used inside <PaletteProvider>");
  return ctx;
}

/**
 * Owns the palette: the keyboard shortcuts, the lazily fetched index, and
 * the dialog itself. Mounted once in the root layout.
 *
 * ⌘K and Ctrl+K work anywhere. "/" is a single-character shortcut, so it
 * only works while focus is in the sidebar or the top bar; elsewhere it
 * would fire for people who dictate text.
 */
export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [initialQuery, setInitialQuery] = useState("");
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [status, setStatus] = useState<IndexStatus>("idle");
  const pending = useRef<Promise<SearchItem[]> | null>(null);

  const load = useCallback(() => {
    if (pending.current) return pending.current;
    setStatus("loading");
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
    return pending.current;
  }, []);

  const warm = useCallback(() => {
    setWanted(true);
    void load();
  }, [load]);

  const open = useCallback(
    (query?: string) => {
      setInitialQuery(typeof query === "string" ? query : "");
      setOpen(true);
      warm();
    },
    [warm],
  );
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setInitialQuery("");
        setOpen((v) => !v);
        warm();
      } else if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        (e.target as HTMLElement | null)?.closest?.(".side, .bar")
      ) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [warm, open]);

  const value = useMemo(() => ({ open, close, index, load, warm }), [open, close, index, load, warm]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {wanted && (
        <Suspense fallback={null}>
          <CommandPalette
            open={isOpen}
            onClose={close}
            index={index}
            status={status}
            onRetry={load}
            initialQuery={initialQuery}
          />
        </Suspense>
      )}
    </Ctx.Provider>
  );
}
