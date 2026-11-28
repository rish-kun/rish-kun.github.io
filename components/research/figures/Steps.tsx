import type { ReactNode } from "react";

/**
 * A numbered sequence on one hairline: a row at ≥640px, a column below.
 * For loops and pipelines of three to five steps.
 */
export function Steps({ items }: { items: { title: string; text: ReactNode }[] }) {
  return (
    <ol className="grid gap-y-4 sm:grid-flow-col sm:auto-cols-fr sm:gap-x-6">
      {items.map((item, i) => (
        <li key={item.title} className="border-t border-rule-2 pt-3">
          <span className="flex items-baseline justify-between font-mono text-mono text-ink-3" aria-hidden="true">
            <span>{i + 1}</span>
            {i < items.length - 1 ? <span className="hidden sm:inline">→</span> : <span className="hidden sm:inline">↺</span>}
          </span>
          <span className="mt-1 block text-body font-medium text-ink">{item.title}</span>
          <span className="mt-1 block text-pretty text-small text-ink-2">{item.text}</span>
        </li>
      ))}
    </ol>
  );
}
