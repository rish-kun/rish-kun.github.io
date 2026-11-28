"use client";

import { useEffect, useState } from "react";
import s from "./research.module.css";

export type ContentsItem = { id: string; label: string; n?: string };

/**
 * The contents list. In the margin from 760px (sticky, marks the section you
 * are reading); a closed disclosure above the text on phones.
 */
export function Contents({ items }: { items: ContentsItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => el !== null);
    if (heads.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // the last heading that has passed the top third of the window
      const line = window.innerHeight * 0.33;
      let current: string | null = null;
      for (const h of heads) {
        if (h.getBoundingClientRect().top <= line) current = h.id;
      }
      setActive(current);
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

  if (items.length === 0) return null;

  const list = (
    <ol className={s.toc}>
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>
            <span className={s.n} aria-hidden="true">
              {i.n ?? "–"}
            </span>
            {i.label}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={s.rail}>
      <nav aria-label="Contents" className={`${s.railInner} max-md:hidden`}>
        <p className={s.railTitle}>Contents</p>
        {list}
      </nav>
      <details className={`${s.tocFold} md:hidden`}>
        <summary>
          Contents
          <span>{items.length} sections</span>
        </summary>
        <nav aria-label="Contents">{list}</nav>
      </details>
    </div>
  );
}
