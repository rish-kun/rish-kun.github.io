"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  title: string;
  /** 2 for an H2 (default), 3 for an H3. */
  level?: 2 | 3;
}

/** Scroll-spied table of contents for the right rail. */
export function OnThisPage({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 96;
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top - line <= 0) current = el.id;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? els[els.length - 1].id : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav aria-label="On this page">
      <h2>On this page</h2>
      <ol className="toc">
        {items.map((i) => (
          <li key={i.id} className={i.level === 3 ? "lvl-3" : undefined}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
              {i.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The same list as a collapsible block, shown under 1181px. */
export function TocMobile({ items }: { items: TocItem[] }) {
  return (
    <details className="toc-m">
      <summary>On this page</summary>
      <ol>
        {items.map((i) => (
          <li key={i.id} style={i.level === 3 ? { paddingLeft: 12 } : undefined}>
            <a className="lnk" href={`#${i.id}`}>
              {i.title}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
