import type { ReactNode } from "react";
import { statusLabel, type ResearchStatus } from "@/content/research/types";
import { cx } from "./cx";

/** "Developer tool / Rust, Go / 2026" — small grey facts separated by slashes. */
export function MetaLine({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <p className={cx("meta", className)}>
      {items.filter(Boolean).map((item, i) => (
        <span key={i}>{item}</span>
      ))}
    </p>
  );
}

/** A run of tags separated by middle dots. Tags are plain text, never pills. */
export function Tags({ items, className, label = "Tags" }: { items: readonly string[]; className?: string; label?: string }) {
  return (
    <ul className={cx("tags", className)} aria-label={label}>
      {items.map((t) => (
        <li key={t} className="tag">
          {t}
        </li>
      ))}
    </ul>
  );
}

/**
 * Research status: filled dot = complete, half accent = working notes,
 * hollow accent = in progress.
 */
export function StatusMark({ status, className }: { status: ResearchStatus; className?: string }) {
  return (
    <span className={cx("status", className)} data-status={status}>
      {statusLabel[status]}
    </span>
  );
}

/** "Private" mark for work with no public link. */
export function PrivateMark({ className }: { className?: string }) {
  return <span className={cx("status", className)}>Private</span>;
}
