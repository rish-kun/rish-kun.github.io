import type { ReactNode } from "react";
import { cx } from "./cx";

export type Fact = { label: string; value: ReactNode };

/** A horizontal strip of label/value pairs (year, role, stack, status). */
export function Facts({ items, className }: { items: Fact[]; className?: string }) {
  return (
    <dl className={cx("facts", className)}>
      {items.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Label in the rail, value in the main column, hairlines between. */
export function DefList({ items, className }: { items: Fact[]; className?: string }) {
  return (
    <dl className={cx("deflist", className)}>
      {items.map((f) => (
        <div key={f.label} className="grid12 reveal">
          <dt className="meta">{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "A · B · C" with quiet separators. Items never break inside; the line wraps between them. */
export function Dotted({ items }: { items: readonly string[] }) {
  return (
    <>
      {items.map((item, i) => (
        <span key={item}>
          <span style={{ whiteSpace: "nowrap" }}>{item}</span>
          {i < items.length - 1 ? (
            <>
              <span className="sep" aria-hidden="true">
                ·
              </span>{" "}
            </>
          ) : null}
        </span>
      ))}
    </>
  );
}
