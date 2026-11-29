"use client";

import { useEffect } from "react";

/**
 * The pointer's light. One passive listener for the whole document: when the
 * pointer is over a `[data-spot]` element (a card, the sidebar) it writes the
 * pointer's position inside that element to --mx/--my, at most once a frame,
 * and CSS draws a soft light there. Inside a `[data-spot-group]` every member
 * is updated, so the edge of a neighbouring card catches the light too.
 *
 * The same frame lights the paper at the top of the page: the pointer's
 * position inside `.mesh` goes to --mx/--my on it wherever the pointer is in
 * the window, so the light can reach the paper from the sidebar or from the
 * text below. Nothing is written once the paper has scrolled out of sight.
 *
 * Nothing runs for touch input or under prefers-reduced-motion; the elements
 * then keep their plain hover styles, and the paper its still light.
 * Renders nothing.
 *
 * It also lets a card's cover finish its one-shot: when a card is entered or
 * focused it is marked `data-playing` for as long as the longest one-shot
 * lasts, and kit-motion.css plays the cover while that mark is there, so
 * moving across the grid never snaps a drawing back to rest halfway.
 */
const ONE_SHOT_MS = 1200;
/** How far below the paper the torch can still reach it (its radius, --torch-r, with a little margin). */
const REACH = 320;
export function Pointer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    let over: Element | null = null;
    // The paper's bounds, kept current outside the pointer handler (scroll, resize, navigation),
    // so a move far from the paper schedules nothing.
    let paper: HTMLElement | null = null;
    let sheet: DOMRect | null = null;
    let lit = false;
    let measuring = 0;
    const measure = () => {
      measuring = 0;
      if (!paper?.isConnected) paper = document.querySelector<HTMLElement>(".mesh");
      sheet = paper ? paper.getBoundingClientRect() : null;
    };
    const remeasure = () => {
      if (!measuring) measuring = requestAnimationFrame(measure);
    };
    const reaches = () => !!sheet && sheet.bottom > 0 && y < sheet.bottom + REACH;

    const paint = () => {
      frame = 0;
      if (!paper?.isConnected) measure();
      if (paper && sheet && reaches()) {
        paper.style.setProperty("--mx", `${Math.round(x - sheet.left)}px`);
        paper.style.setProperty("--my", `${Math.round(y - sheet.top)}px`);
        paper.dataset.lit = "";
        lit = true;
      } else if (lit && paper) {
        // Out of reach: let the torch fade once, then stop writing.
        delete paper.dataset.lit;
        lit = false;
      }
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
      over = !el ? null : el.matches("[data-spot]") ? el : el.querySelector("[data-spot]");
      x = e.clientX;
      y = e.clientY;
      if (!paper?.isConnected) measure();
      // Only when a light can show: a hovered card or the sidebar, the paper within the torch's reach, or a torch to put out.
      if (!frame && (over || reaches() || lit)) frame = requestAnimationFrame(paint);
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
      window.removeEventListener("scroll", remeasure);
      window.removeEventListener("resize", remeasure);
      if (fine.matches && !calm.matches) {
        window.addEventListener("scroll", remeasure, { passive: true });
        window.addEventListener("resize", remeasure, { passive: true });
        measure();
      }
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
      window.removeEventListener("scroll", remeasure);
      window.removeEventListener("resize", remeasure);
      fine.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
      if (frame) cancelAnimationFrame(frame);
      if (measuring) cancelAnimationFrame(measuring);
    };
  }, []);

  return null;
}
