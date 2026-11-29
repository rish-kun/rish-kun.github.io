"use client";

import { useEffect, useRef } from "react";

/**
 * One box is active at a time, whichever way it was reached: the pointer
 * resting on it, keyboard focus, or a finger's first tap. The active box is
 * written to the drawing as `data-active="<id>"` and on the box as
 * `data-on`; the trace and readout CSS in <WorkMap> key off those alone once
 * this script has run (`data-js`). Without it the map falls back to plain
 * `:hover` / `:focus-visible` rules and the boxes are plain links.
 *
 * - Pointer: the readout stays while the pointer is on the box or on the
 *   readout itself, and for a short grace while it crosses the gap between
 *   them. Leaving both lets go (back to the focused box, if there is one).
 * - Keyboard: focus activates; Escape lets go until the next move.
 * - Touch: the first tap selects the box and shows an "Open" action inside
 *   it; a second tap on the same box opens its page; a tap elsewhere lets go.
 *   Mouse, pen, keyboard and assistive technology open the page in one step.
 */
export function MapActive() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const read = root.querySelector(".bp-read");
    root.setAttribute("data-js", "");

    let active: HTMLElement | null = null;
    let hovered: HTMLElement | null = null;
    let timer = 0;
    // The last pointer that went down, for browsers whose click event doesn't carry a pointer type.
    let finger = false;

    const nodeOf = (t: EventTarget | null) =>
      t instanceof Element && root.contains(t) ? t.closest<HTMLElement>(".bp-node") : null;
    const inRead = (t: EventTarget | null) => t instanceof Node && !!read?.contains(t);

    const set = (node: HTMLElement | null, touch = false) => {
      window.clearTimeout(timer);
      if (active && active !== node) {
        active.removeAttribute("data-on");
        active.removeAttribute("data-touch");
      }
      active = node;
      if (node) {
        node.setAttribute("data-on", "");
        node.toggleAttribute("data-touch", touch);
        root.setAttribute("data-active", node.dataset.n ?? "");
      } else {
        root.removeAttribute("data-active");
      }
    };
    // With the pointer gone, the readout goes back to the box holding keyboard focus, if any.
    const rest = () => {
      const f = document.activeElement;
      set(f instanceof HTMLElement && nodeOf(f) === f && f.matches(":focus-visible") ? f : null);
    };
    const later = (ms: number) => {
      window.clearTimeout(timer);
      if (active) timer = window.setTimeout(rest, ms);
    };

    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const node = nodeOf(e.target);
      if (node) {
        // Only a move onto a different box changes things, so a jitter inside one never undoes Escape or focus.
        if (node !== hovered) {
          hovered = node;
          set(node);
        } else {
          window.clearTimeout(timer);
        }
        return;
      }
      hovered = null;
      if (inRead(e.target) && active && !active.hasAttribute("data-touch")) window.clearTimeout(timer);
      else if (active && !active.hasAttribute("data-touch")) later(320);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hovered = null;
      if (active && !active.hasAttribute("data-touch")) later(160);
    };
    const onFocusIn = (e: FocusEvent) => {
      const node = nodeOf(e.target);
      if (node && node !== active) set(node);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (nodeOf(e.relatedTarget)) return;
      if (active && active === nodeOf(e.target) && !active.hasAttribute("data-touch")) set(hovered);
    };
    const onKey = (e: KeyboardEvent) => {
      finger = false;
      if (e.key === "Escape" && active && !e.defaultPrevented) set(null);
    };
    const onDown = (e: PointerEvent) => {
      finger = e.pointerType === "touch";
      if (finger && !nodeOf(e.target) && !inRead(e.target)) set(null);
    };
    const onClick = (e: MouseEvent) => {
      const node = nodeOf(e.target);
      if (!node) return;
      const type = (e as PointerEvent).pointerType;
      const byFinger = type ? type === "touch" : finger && e.detail > 0;
      if (!byFinger || node.hasAttribute("data-touch")) return;
      e.preventDefault();
      e.stopPropagation();
      set(node, true);
    };
    const onHide = () => set(null);

    root.addEventListener("pointerover", onOver);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("click", onClick, true);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    // Coming back with the browser's Back button, nothing is left selected.
    window.addEventListener("pagehide", onHide);
    return () => {
      window.clearTimeout(timer);
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("pagehide", onHide);
      root.removeAttribute("data-js");
      set(null);
    };
  }, []);

  return <span ref={ref} hidden />;
}
