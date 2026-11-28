"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/format";
import type { TocItem } from "./longform";

/**
 * “On this page”, sticky in the margin at ≥1024px. The current section is
 * marked once the page has scrolled; without JS it is a plain list of links.
 */
export function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const heads = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (heads.length === 0) return;

    let frame = 0;
    const read = () => {
      frame = 0;
      let current: string | null = null;
      for (const el of heads) {
        if (el.getBoundingClientRect().top <= 140) current = el.id;
      }
      // At the very bottom the last section may never reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = heads[heads.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="mono sticky top-8">
      <p className="mb-2 text-ink-3">On this page</p>
      <ol>
        {items.map((item) => {
          const on = active === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? "location" : undefined}
                className={cn(
                  "block py-0.5 transition-colors duration-150 ease-site hover:text-ink",
                  on ? "text-ink" : "text-ink-3",
                )}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The same list for small screens: closed by default, above the first paragraph. */
export function TocDisclosure({ items }: { items: TocItem[] }) {
  return (
    <details className="group mb-8 border-y border-rule lg:hidden">
      <summary className="mono flex cursor-pointer list-none justify-between py-3 text-ink-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-ink">On this page</span> · {items.length} sections
        </span>
        <span aria-hidden="true" className="transition-transform duration-200 ease-site group-open:rotate-45">
          +
        </span>
      </summary>
      <nav aria-label="On this page">
        <ol className="mono pb-3">
          {items.map((item, i) => (
            <li key={item.id}>
              <a href={`#${item.id}`} className="flex gap-3 py-1.5 text-ink-2 hover:text-ink">
                <span className="w-4 text-ink-3" aria-hidden="true">
                  {i + 1}
                </span>
                {item.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}
