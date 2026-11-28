"use client";

import { useEffect } from "react";

const esc = (s: string) => CSS.escape(s);

function setOn(key: string, on: boolean) {
  document.querySelectorAll(`[data-lit="${esc(key)}"], [data-mark="${esc(key)}"]`).forEach((el) => {
    if (on) el.setAttribute("data-on", "true");
    else el.removeAttribute("data-on");
  });
}

const keyOf = (t: EventTarget | null) => {
  const el = (t as Element | null)?.closest?.("[data-mark], [data-lit]") as HTMLElement | null;
  return el ? (el.dataset.mark ?? el.dataset.lit ?? null) : null;
};

/**
 * Wires every <Mark> to its lit line, once, for the whole site. Hover or
 * focus on either side lights both. Activating a mark opens the tab its
 * line is in, scrolls only when the line is out of view, and flashes it,
 * so the pairing also works by touch.
 */
export function LitLines() {
  useEffect(() => {
    let flash = 0;
    let flashed: string | null = null;

    const over = (e: Event) => {
      const key = keyOf(e.target);
      if (key) setOn(key, true);
    };
    const out = (e: Event) => {
      const key = keyOf(e.target);
      if (key && key !== flashed) setOn(key, false);
    };
    const click = (e: MouseEvent) => {
      const mark = (e.target as Element | null)?.closest?.("a[data-mark]") as HTMLAnchorElement | null;
      if (!mark || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const key = mark.dataset.mark!;
      const line = document.getElementById(`lit-${key}`);
      if (!line) return;
      e.preventDefault();

      // A line inside a closed tab: open that tab first.
      const panel = line.closest<HTMLElement>("[role='tabpanel'][hidden]");
      if (panel?.id) document.querySelector<HTMLElement>(`[role='tab'][aria-controls="${esc(panel.id)}"]`)?.click();

      requestAnimationFrame(() => {
        const r = line.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (r.top < top || r.bottom > window.innerHeight) {
          const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          line.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
        }
        if (flashed && flashed !== key) setOn(flashed, false);
        window.clearTimeout(flash);
        flashed = key;
        setOn(key, true);
        flash = window.setTimeout(() => {
          setOn(key, false);
          flashed = null;
        }, 2200);
      });
    };

    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", over);
    document.addEventListener("focusout", out);
    document.addEventListener("click", click);
    return () => {
      window.clearTimeout(flash);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", over);
      document.removeEventListener("focusout", out);
      document.removeEventListener("click", click);
    };
  }, []);

  return null;
}
