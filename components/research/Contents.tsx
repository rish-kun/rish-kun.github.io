"use client";

import { useEffect, useState } from "react";

type Item = { id: string; title: string };

/**
 * The contents rail on wide screens. Works as plain anchor links without
 * JavaScript; with it, the section being read is marked.
 */
export function Contents({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const nodes = items.map((i) => document.getElementById(i.id)).filter((n): n is HTMLElement => n !== null);
    if (nodes.length === 0) return;
    const pick = () => {
      // The last section whose top has passed a line a third of the way down.
      const line = window.innerHeight * 0.33;
      let current: string | null = null;
      for (const n of nodes) {
        if (n.getBoundingClientRect().top <= line) current = n.id;
      }
      setActive(current);
    };
    pick();
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  return (
    <ol className="toc-list">
      {items.map((item, i) => (
        <li key={item.id}>
          <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            <span className="toc-n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
