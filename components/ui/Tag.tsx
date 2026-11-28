import type { ReactNode } from "react";
import { cx } from "./cx";

export function Tag({ children }: { children: ReactNode }) {
  return <span className="tag">{children}</span>;
}

/** A wrapping list of tags. */
export function Tags({ items, className }: { items: readonly string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cx("tags", className)} aria-label="Tags">
      {items.map((t) => (
        <li key={t} className="tag">
          {t}
        </li>
      ))}
    </ul>
  );
}

type StatusProps = { tone?: "warm" | "cool" | "neutral"; children: ReactNode };

/** A status with a dot. Warm and cool are the two ends of the horizon. */
export function Status({ tone = "neutral", children }: StatusProps) {
  return <span className={cx("status", tone !== "neutral" && `status--${tone}`)}>{children}</span>;
}
