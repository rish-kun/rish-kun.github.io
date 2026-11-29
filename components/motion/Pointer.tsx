"use client";

import { useEffect } from "react";

/**
 * The pointer's light. One passive listener for the whole document: when the
 * pointer is over a `[data-spot]` element (a card, the sidebar) it writes the
 * pointer's position inside that element to --mx/--my, at most once a frame,
 * and CSS draws a soft light there. Inside a `[data-spot-group]` every member
 * is updated, so the edge of a neighbouring card catches the light too.
 *
 * The dot grid at the top of a page (`[data-spot-field]`, the Mesh) gets the
 * same two variables wherever the pointer is over the page's column, so the
 * dots nearest the pointer brighten. Nothing is written once the grid has
 * scrolled out of view.
 *
 * Nothing runs for touch input or under prefers-reduced-motion; the elements
 * then keep their plain hover styles. Renders nothing.
 *
 * It also lets a card's cover finish its one-shot: when a card is entered or
 * focused it is marked `data-playing` for as long as the longest one-shot
 * lasts, and kit-motion.css plays the cover while that mark is there, so
 * moving across the grid never snaps a drawing back to rest halfway.
 */
const ONE_SHOT_MS = 1200;
export function Pointer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let over: Element | null = null;
    let moved = false;
    let field: HTMLElement | null = null;
    let fx = 0;
    let fy = 0;

    const place = (el: HTMLElement, px: number, py: number) => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${Math.round(px - box.left)}px`);
      el.style.setProperty("--my", `${Math.round(py - box.top)}px`);
      el.dataset.lit = "";
    };

    const paint = () => {
      frame = 0;
      if (moved && over?.isConnected) {
        const group = over.closest("[data-spot-group]");
        const targets = group ? group.querySelectorAll<HTMLElement>("[data-spot]") : [over as HTMLElement];
        for (const el of targets) place(el, x, y);
      }
      moved = false;
      if (field?.isConnected) place(field, fx, fy);
      field = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const target = e.target as Element | null;
      const el = target?.closest?.("[data-spot], [data-spot-group]") ?? null;
      // The dot grid is the first 480px of the page; past that there is nothing to light.
      const dots =
        window.scrollY < 640 ? (target?.closest?.(".main")?.querySelector<HTMLElement>("[data-spot-field]") ?? null) : null;
      if (!el && !dots) return;
      if (el) {
        over = el.matches("[data-spot]") ? el : el.querySelector("[data-spot]");
        x = e.clientX;
        y = e.clientY;
        moved = true;
      }
      if (dots) {
        field = dots;
        fx = e.clientX;
        fy = e.clientY;
      }
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const playing = new Set<number>();
    const play = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(".kit-card");
      if (!card || card.dataset.playing !== undefined || !card.querySelector(".kit-cover")) return;
      card.dataset.playing = "";
      const t = window.setTimeout(() => {
        playing.delete(t);
        delete card.dataset.playing;
      }, ONE_SHOT_MS);
      playing.add(t);
    };

    const sync = () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", play);
      document.removeEventListener("focusin", play);
      if (fine.matches && !calm.matches) document.addEventListener("pointermove", onMove, { passive: true });
      if (!calm.matches) {
        document.addEventListener("pointerover", play, { passive: true });
        document.addEventListener("focusin", play);
      }
    };
    sync();
    fine.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", play);
      document.removeEventListener("focusin", play);
      for (const t of playing) window.clearTimeout(t);
      fine.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
