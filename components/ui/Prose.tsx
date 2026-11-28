import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/**
 * Running text: paragraph rhythm, inline links, lists, inline code.
 * `size="read"` is the long-form size for research entries and write-ups.
 */
export function Prose({
  children,
  size = "body",
  className,
}: {
  children: ReactNode;
  size?: "body" | "read";
  className?: string;
}) {
  return (
    <div
      className={cx(
        "max-w-measure text-ink-2 [text-wrap:pretty]",
        size === "read" ? "t-read max-w-prose text-ink" : "t-body",
        "[&>*+*]:mt-4 [&_strong]:font-semibold [&_strong]:text-ink",
        "[&_a]:text-ink [&_a]:underline [&_a]:decoration-rule-2 [&_a]:decoration-1 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a]:duration-fast hover:[&_a]:text-accent hover:[&_a]:decoration-accent",
        "[&_code]:rounded [&_code]:bg-wash [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.84em] [&_code]:text-ink-2",
        "[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-none [&_ul]:pl-0",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Dash-marked list used for role bullets and short points. */
export function DashList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul role="list" className={cx("space-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="relative pl-5 text-[15px] leading-6 text-ink-2 [text-wrap:pretty]">
          <span aria-hidden="true" className="absolute left-0 top-3 h-px w-2.5 bg-rule-2" />
          {item}
        </li>
      ))}
    </ul>
  );
}
