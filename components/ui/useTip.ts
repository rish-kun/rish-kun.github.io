"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";

interface Options {
  /** Selector of the column the note has to stay inside. Falls back to the window. */
  within: string;
  /** Widest the note may be, in px. */
  maxWidth: number;
}

/**
 * Shared behaviour for the small notes that open beside the text: the source
 * receipt on a number (Fact) and the numbered notes in research entries.
 *
 * - Placement is clamped to the text column and flips below near the top of
 *   the window, so a note never runs off a narrow screen.
 * - A tap or click toggles it; a tap elsewhere closes it.
 * - Escape hides it wherever it came from (hover, focus or tap) and leaves
 *   focus where it was. It stays hidden until the pointer and focus have
 *   both left, or it is opened again.
 *
 * Showing on hover and keyboard focus is CSS, so that part needs no script.
 * Put `ref`, `handlers`, `data-open` and `data-dismissed` on the wrapper.
 */
export function useTip<T extends HTMLElement>({ within, maxWidth }: Options) {
  const ref = useRef<T>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [armed, setArmed] = useState(false);

  const place = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const view = document.documentElement.clientWidth;
    const col = el.closest(within)?.getBoundingClientRect();
    const min = Math.max(col?.left ?? 0, 8);
    const max = Math.min(col?.right ?? view, view - 8);
    const at = el.getBoundingClientRect();
    const width = Math.min(maxWidth, max - min);
    const left = Math.min(Math.max(at.left + at.width / 2 - width / 2, min), max - width);
    el.style.setProperty("--tip-x", `${Math.round(left - at.left)}px`);
    el.style.setProperty("--tip-w", `${Math.round(width)}px`);
    el.dataset.side = at.top < 220 ? "below" : "above";
  }, [within, maxWidth]);

  const settle = useCallback(() => {
    if (hovered.current || focused.current) return;
    setArmed(false);
    setDismissed(false);
  }, []);

  useEffect(() => {
    if (!armed && !open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Focus on the source link inside the note would vanish with it: hand it back to the trigger.
      const el = ref.current;
      const active = document.activeElement;
      if (el && active instanceof HTMLElement && el.contains(active) && active.tagName === "A") {
        el.querySelector<HTMLElement>("button")?.focus();
      }
      setOpen(false);
      setDismissed(true);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [armed, open]);

  const toggle = useCallback(() => {
    place();
    if (open) {
      setOpen(false);
      setDismissed(true);
    } else {
      setDismissed(false);
      setOpen(true);
    }
  }, [open, place]);

  const handlers = {
    onPointerEnter: () => {
      hovered.current = true;
      setArmed(true);
      place();
    },
    onPointerLeave: () => {
      hovered.current = false;
      settle();
    },
    onFocus: () => {
      focused.current = true;
      setArmed(true);
      place();
    },
    onBlur: (e: FocusEvent) => {
      if (ref.current?.contains(e.relatedTarget as Node | null)) return;
      focused.current = false;
      setOpen(false);
      settle();
    },
  };

  return { ref, open, dismissed, toggle, place, handlers };
}
