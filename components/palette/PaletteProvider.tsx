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

// The dialog and the matching code are a separate chunk, fetched on first intent (hover, focus, ⌘K), not on page load.
const loadPalette = () => import("./CommandPalette");
const CommandPalette = lazy(loadPalette);

export type IndexStatus = "idle" | "loading" | "ready" | "error";

interface PaletteContext {
  /** Open the palette, optionally with a query already typed. */
  open: (query?: string) => void;
  close: () => void;
  /** The index, once fetched. Null until then. */
  index: SearchItem[] | null;
  /** Where the index fetch stands, so the palette can say "loading" or offer a retry. */
  status: IndexStatus;
  /** Fetch the index now. Resolves to [] if the request fails; call again to retry. */
  load: () => Promise<SearchItem[]>;
  /** Call on hover or focus of anything that opens the palette: fetches its code and the index ahead of the click. */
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
 * Owns the palette: the keyboard shortcut (⌘K or Ctrl+K; there is no
 * single-key shortcut, so speech input and typing never trigger it), the
 * lazily fetched index, and the lazily loaded dialog. Mounted once in the
 * root layout.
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
    void loadPalette();
    void load();
  }, [load]);

  const open = useCallback(
    (query?: string) => {
      setInitialQuery(typeof query === "string" ? query : "");
      setWanted(true);
      setOpen(true);
      void load();
    },
    [load],
  );
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setInitialQuery("");
        setWanted(true);
        setOpen((v) => !v);
        void load();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [load]);

  const value = useMemo(() => ({ open, close, index, status, load, warm }), [open, close, index, status, load, warm]);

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
            retry={load}
            initialQuery={initialQuery}
          />
        </Suspense>
      )}
    </Ctx.Provider>
  );
}
