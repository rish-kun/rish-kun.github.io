import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export interface Property {
  label: string;
  value: ReactNode;
  /** Small glyph before the label. */
  icon?: IconName;
}

/**
 * The properties block under a page title: one label and value per row.
 * Every page starts with one, and it only holds facts the content states.
 */
export function Properties({ items, label = "Properties" }: { items: Property[]; label?: string }) {
  return (
    <dl className="props" aria-label={label}>
      {items.map((p) => (
        <div key={p.label}>
          <dt>
            {p.icon && <Icon name={p.icon} />}
            {p.label}
          </dt>
          <dd>{p.value}</dd>
        </div>
      ))}
    </dl>
  );
}
