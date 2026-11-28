"use client";

import { useEffect, useState } from "react";

export interface TocItem {
  id: string;
  title: string;
  /** 2 for an H2 (default), 3 for an H3. */
  level?: 2 | 3;
}

/**
 * Which of these headings the reader is in. The sidebar uses it to mark
 * the current section under the current page.
 */
export function useActiveSection(ids: string[]): string | null {
  const key = ids.join("|");
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const list = key ? key.split("|") : [];
    const els = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) {
      setActive(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = 120;
      // Above the first heading (the page header), no section is current.
      let current: string | null = null;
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
  }, [key]);

  return active;
}

/**
 * "On this page" as a collapsible block, for widths where the sidebar (and
 * its section list) is in the drawer. Hidden from 1181px up.
 */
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
