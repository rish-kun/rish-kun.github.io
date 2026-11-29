"use client";

import { useEffect } from "react";

/**
 * The pointer's light. One passive listener for the whole document: when the
 * pointer is over a `[data-spot]` element (a card, the sidebar) it writes the
 * pointer's position inside that element to --mx/--my, at most once a frame,
 * and CSS draws a soft light there. Inside a `[data-spot-group]` every member
 * is updated, so the edge of a neighbouring card catches the light too.
 *
 * Nothing runs for touch input or under prefers-reduced-motion; the elements
 * then keep their plain hover styles. Renders nothing.
 */
export function Pointer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let over: Element | null = null;

    const paint = () => {
      frame = 0;
      if (!over?.isConnected) return;
      const group = over.closest("[data-spot-group]");
      const targets = group ? group.querySelectorAll<HTMLElement>("[data-spot]") : [over as HTMLElement];
      for (const el of targets) {
        const box = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${Math.round(x - box.left)}px`);
        el.style.setProperty("--my", `${Math.round(y - box.top)}px`);
        el.dataset.lit = "";
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const el = (e.target as Element | null)?.closest?.("[data-spot], [data-spot-group]") ?? null;
      if (!el) return;
      over = el.matches("[data-spot]") ? el : el.querySelector("[data-spot]");
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const sync = () => {
      document.removeEventListener("pointermove", onMove);
      if (fine.matches && !calm.matches) document.addEventListener("pointermove", onMove, { passive: true });
    };
    sync();
    fine.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      document.removeEventListener("pointermove", onMove);
      fine.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
