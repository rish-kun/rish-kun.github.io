import type { ReactNode } from "react";

/** Properties strip under a document title: up to four label/value cells. */
export function Properties({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="props">
      {items.map((p) => (
        <div key={p.label}>
          <dt>{p.label}</dt>
          <dd>{p.value}</dd>
        </div>
      ))}
    </dl>
  );
}
