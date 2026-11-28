"use client";

import { useEffect } from "react";

/**
 * Lights the line a link landed on. A ⌘K result for a number links to
 * `#lit-<id>`; on a full page load the browser's `:target` already lights
 * that line, but a client-side navigation never sets `:target`, so this
 * does the same thing by hand: the line (and any mark that points at it)
 * is lit for a moment, the way the lead's LitLines does it on a click.
 */
export function HashLit() {
  useEffect(() => {
    let timer = 0;
    let key: string | null = null;

    const set = (k: string, on: boolean) => {
      document.querySelectorAll(`[data-lit="${CSS.escape(k)}"], [data-mark="${CSS.escape(k)}"]`).forEach((el) => {
        if (on) el.setAttribute("data-on", "true");
        else el.removeAttribute("data-on");
      });
    };

    const flash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash.startsWith("lit-")) return;
      const line = document.getElementById(hash);
      if (!line) return;
      // A line inside a closed tab: open that tab first.
      const panel = line.closest<HTMLElement>("[role='tabpanel'][hidden]");
      if (panel?.id) document.querySelector<HTMLElement>(`[role='tab'][aria-controls="${CSS.escape(panel.id)}"]`)?.click();
      window.clearTimeout(timer);
      if (key) set(key, false);
      key = hash.slice(4);
      set(key, true);
      timer = window.setTimeout(() => {
        if (key) set(key, false);
        key = null;
      }, 2600);
    };

    flash();
    window.addEventListener("hashchange", flash);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", flash);
    };
  }, []);

  return null;
}
