"use client";

import { useEffect, useState } from "react";
import { Gloss } from "@/components/ui";
import { cx } from "@/lib/cx";

type Item = { id: string; text: string };

/**
 * Numbered list of an entry's sections. On wide screens it sits in the
 * margin and marks the section being read; on phones it folds into a
 * disclosure. Without JavaScript it is a plain list of links.
 */
export function Contents({ items, className }: { items: Item[]; className?: string }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const heads = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!heads.length) return;
    /* The current section is the last heading above a line 30% down the viewport. */
    const update = () => {
      const line = window.innerHeight * 0.3;
      let current: string | null = null;
      for (const h of heads) {
        if (h.getBoundingClientRect().top <= line) current = h.id;
      }
      setActive(current);
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  if (items.length < 2) return null;

  const list = (
    <ol role="list">
      {items.map((item, i) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className="group/toc grid grid-cols-[24px_1fr] py-1 text-[13px] leading-5 text-ink-2 transition-colors duration-fast ease-site hover:text-accent aria-[current]:text-ink max-md:py-1.5 max-md:text-[14px]"
          >
            <span className="num text-ink-3 transition-colors duration-fast ease-site group-hover/toc:text-accent group-aria-[current]/toc:text-ink">
              {i + 1}
            </span>
            <span className="[text-wrap:pretty]">{item.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={className}>
      <nav aria-labelledby="contents-label" className="max-md:hidden">
        <h2 id="contents-label" className="t-label mb-2">
          Contents
          <Gloss>目次</Gloss>
        </h2>
        {list}
      </nav>
      <details className="group/details border-y border-rule md:hidden">
        <summary
          className={cx(
            "t-label flex cursor-pointer list-none items-center justify-between py-3 [&::-webkit-details-marker]:hidden",
          )}
        >
          <span>
            Contents
            <Gloss>目次</Gloss>
          </span>
          <span className="num flex items-center gap-2 text-[13px] font-normal text-ink-3">
            {items.length} sections
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-move ease-site group-open/details:rotate-45"
            >
              +
            </span>
          </span>
        </summary>
        <nav aria-label="Contents" className="pb-3">
          {list}
        </nav>
      </details>
    </div>
  );
}
