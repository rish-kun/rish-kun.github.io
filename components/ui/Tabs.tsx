"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TabItem {
  /** Short mono label: a store size, a model name, a role. */
  label: string;
  content: ReactNode;
}

/**
 * Tabs for an exhibit body. Use them only where the artefact has real
 * variants (four store sizes, three models), never to look like an API
 * reference. Every panel is in the HTML, so search and "find in page" see
 * all of them; arrow keys move between tabs.
 */
export function Tabs({ items, label, initial = 0 }: { items: TabItem[]; label: string; initial?: number }) {
  const base = useId();
  const [active, setActive] = useState(initial);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = items.length - 1;
    let next = active;
    if (e.key === "ArrowRight") next = active >= last ? 0 : active + 1;
    else if (e.key === "ArrowLeft") next = active <= 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((t, i) => (
          <button
            key={t.label}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-p${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {items.map((t, i) => (
        <div
          key={t.label}
          className="tab-panel"
          role="tabpanel"
          id={`${base}-p${i}`}
          aria-labelledby={`${base}-t${i}`}
          hidden={i !== active}
        >
          {t.content}
        </div>
      ))}
    </>
  );
}
