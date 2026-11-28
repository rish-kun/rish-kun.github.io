"use client";

import { usePathname } from "next/navigation";
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { rescan } from "@/lib/sections";

interface Props {
  /** Path → number, from lib/handbook.ts. */
  pages: Record<string, { no: string; title: string }>;
  children: ReactNode;
}

/**
 * <main>, carrying the page's address. Section headings, the page kicker
 * and the chapter numeral all print their number from `--no`, so no page
 * has to know its own number. A page with no address (the 404) gets none.
 */
export function Main({ pages, children }: Props) {
  const raw = usePathname() || "/";
  const pathname = raw.endsWith("/") ? raw : `${raw}/`;
  const no = pages[pathname]?.no;

  // The headings on screen change with the route; tell the contents.
  useEffect(() => {
    const id = requestAnimationFrame(rescan);
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  // Clicking a receipt in a strip lights its source, and the other way round.
  useEffect(() => {
    let lit: Element[] = [];
    const clear = () => {
      lit.forEach((el) => el.classList.remove("hot"));
      lit = [];
    };
    const onOver = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.("[data-rk]");
      const key = el?.getAttribute("data-rk");
      if (!key) return clear();
      if (lit[0]?.getAttribute("data-rk") === key) return;
      clear();
      lit = Array.from(document.querySelectorAll(`[data-rk="${CSS.escape(key)}"]`));
      lit.forEach((n) => n.classList.add("hot"));
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onOver);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onOver);
    };
  }, []);

  return (
    <main id="content" data-no={no} style={no ? ({ "--no": `"${no}"` } as CSSProperties) : undefined}>
      {children}
    </main>
  );
}
