"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";

interface Options {
  /** Selector of the column the note has to stay inside. Falls back to the window. */
  within: string;
  /** Widest the note may be, in px. */
  maxWidth: number;
}

/** True when something between the element and its column clips what overflows it. */
function clipped(el: HTMLElement, within: string) {
  const stop = el.closest(within);
  for (let up = el.parentElement; up && up !== stop; up = up.parentElement) {
    const style = getComputedStyle(up);
    if (style.overflowX !== "visible" || style.overflowY !== "visible") return true;
  }
  return false;
}

/**
 * Shared behaviour for the small notes that open beside the text: the source
 * receipt on a number (Fact) and the numbered notes in research entries.
 *
 * - Placement is clamped to the text column and flips below near the top of
 *   the window, so a note never runs off a narrow screen.
 * - Inside something that clips (a table that scrolls sideways) the note is
 *   placed against the window instead (`data-float`), so it is never cut
 *   off, and it follows the text while that is open and the page scrolls.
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
    if (clipped(el, within)) {
      el.dataset.float = "";
      el.style.setProperty("--tip-fx", `${Math.round(left)}px`);
      el.style.setProperty("--tip-ft", `${Math.round(at.top)}px`);
      el.style.setProperty("--tip-fb", `${Math.round(at.bottom)}px`);
    } else {
      delete el.dataset.float;
    }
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
    // A floating note is placed against the window, so it has to be moved when anything scrolls.
    const onScroll = () => {
      if (ref.current?.dataset.float !== undefined) place();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [armed, open, place]);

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
