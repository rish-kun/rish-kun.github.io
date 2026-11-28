"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Frames the figure or table the address points at ("#table-2"), which is
 * where ⌘K lands when a number was searched for. CSS has :target for this,
 * but a navigation inside the site changes the address without setting it,
 * so the frame is driven from here; :target stays as the no-script fallback.
 * Renders nothing.
 */
export function Landed() {
  const pathname = usePathname();

  useEffect(() => {
    let last: string | null = null;
    const mark = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id === last) return;
      last = id;
      document.querySelectorAll("[data-landed]").forEach((el) => el.removeAttribute("data-landed"));
      const el = id ? document.getElementById(id) : null;
      if (el?.matches(".rs-fig")) el.setAttribute("data-landed", "");
    };
    mark();
    // A link or a ⌘K pick inside the site fires no hashchange, so look again after a click or a key.
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(mark, 200);
    };
    window.addEventListener("hashchange", mark);
    window.addEventListener("popstate", mark);
    document.addEventListener("click", later);
    document.addEventListener("keyup", later);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", mark);
      window.removeEventListener("popstate", mark);
      document.removeEventListener("click", later);
      document.removeEventListener("keyup", later);
    };
  }, [pathname]);

  return null;
}
