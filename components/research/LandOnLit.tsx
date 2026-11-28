"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const HOLD = 2600;

/**
 * Lights the line a link landed on. ⌘K sends a number straight to its line
 * in an exhibit (`#lit-…`), but a client-side navigation does not set
 * `:target`, so the line would not light on its own. This opens the tab the
 * line is in, brings it into view and lights it for a moment, together
 * with every mark that points at it.
 */
export function LandOnLit() {
  const pathname = usePathname();

  useEffect(() => {
    let timer = 0;
    let lit: Element[] = [];
    let last = "";

    const clear = () => {
      window.clearTimeout(timer);
      lit.forEach((el) => el.removeAttribute("data-on"));
      lit = [];
    };

    const land = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (hash === last) return;
      last = hash;
      if (!hash.startsWith("lit-")) return;
      const line = document.getElementById(hash);
      if (!line) return;

      const panel = line.closest<HTMLElement>("[role='tabpanel'][hidden]");
      if (panel?.id) {
        document.querySelector<HTMLElement>(`[role='tab'][aria-controls="${CSS.escape(panel.id)}"]`)?.click();
      }
      requestAnimationFrame(() => {
        const r = line.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) line.scrollIntoView({ block: "center" });
        clear();
        const key = CSS.escape(hash.slice(4));
        lit = [...document.querySelectorAll(`[data-lit="${key}"], [data-mark="${key}"]`)];
        lit.forEach((el) => el.setAttribute("data-on", "true"));
        timer = window.setTimeout(clear, HOLD);
      });
    };

    // After the router has written the new address.
    const first = window.setTimeout(land, 0);
    window.addEventListener("hashchange", land);
    window.addEventListener("popstate", land);
    // Same-page navigations from ⌘K fire neither of those; the Navigation API reports them where it exists.
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    nav?.addEventListener("currententrychange", land);
    return () => {
      window.clearTimeout(first);
      clear();
      window.removeEventListener("hashchange", land);
      window.removeEventListener("popstate", land);
      nav?.removeEventListener("currententrychange", land);
    };
  }, [pathname]);

  return null;
}
