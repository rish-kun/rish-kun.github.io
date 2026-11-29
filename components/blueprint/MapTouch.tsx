"use client";

import { useEffect, useRef } from "react";

/**
 * Touch has no hover, so on the full drawing a tap would open a box's page
 * before its wires or its readout were ever seen. A finger's first tap on a
 * box selects it (`data-on`: the same trace and readout a pointer gets by
 * hovering, plus an arrow in the box); a second tap on the same box opens
 * it, and a tap anywhere else lets go.
 *
 * A mouse, a pen, the keyboard and assistive technology are untouched: one
 * activation opens the page. Without this script the boxes are plain links.
 */
export function MapTouch() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    // The last pointer that went down, for browsers whose click event doesn't carry a pointer type.
    let finger = false;

    const clear = () => root.querySelectorAll("[data-on]").forEach((n) => n.removeAttribute("data-on"));
    const nodeOf = (t: EventTarget | null) => (t instanceof Element ? t.closest(".bp-node") : null);

    const onDown = (e: PointerEvent) => {
      finger = e.pointerType === "touch";
      if (!nodeOf(e.target)) clear();
    };
    const onKey = () => {
      finger = false;
    };
    // A mouse arriving on a touch laptop takes over: hover does the tracing from here.
    const onOver = (e: PointerEvent) => {
      if (e.pointerType === "mouse") clear();
    };
    const onClick = (e: MouseEvent) => {
      const node = nodeOf(e.target);
      if (!node) return;
      const type = (e as PointerEvent).pointerType;
      const byFinger = type ? type === "touch" : finger && e.detail > 0;
      if (!byFinger || node.hasAttribute("data-on")) return;
      e.preventDefault();
      e.stopPropagation();
      clear();
      node.setAttribute("data-on", "");
    };

    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    root.addEventListener("pointerover", onOver);
    root.addEventListener("click", onClick, true);
    // Coming back with the browser's Back button, nothing is left selected.
    window.addEventListener("pagehide", clear);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
      root.removeEventListener("pointerover", onOver);
      root.removeEventListener("click", onClick, true);
      window.removeEventListener("pagehide", clear);
    };
  }, []);

  return <span ref={ref} hidden />;
}
