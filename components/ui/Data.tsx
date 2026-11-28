import type { ReactNode } from "react";
import type { Stat } from "@/content/projects";
import { cx } from "./cx";

/** Serif numerals with a sans caption. Only for real, sourced numbers. */
export function Stats({ items, className }: { items: readonly Stat[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <dl className={cx("stats", className)}>
      {items.map((s) => (
        <div key={s.label} className="stat">
          <dt>{s.label}</dt>
          <dd>{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Label/value pairs stacked in the margin. */
export function Facts({ items, className }: { items: readonly { label: string; value: ReactNode }[]; className?: string }) {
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

/** A ruled definition table: term on the left, description on the right. */
export function DefTable({ items, className }: { items: readonly { term: string; desc: ReactNode }[]; className?: string }) {
  return (
    <dl className={cx("deftable", className)}>
      {items.map((d) => (
        <div key={d.term}>
          <dt>{d.term}</dt>
          <dd>{d.desc}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Figure frame. Children are drawn in HTML/CSS/SVG with the site's own type
 * and tokens, so they reflow and invert with the theme. `label` is "Fig. 1",
 * "Table 2", "Listing 1".
 */
export function Figure({
  label,
  caption,
  children,
  className,
  bare,
}: {
  label?: string;
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Skip the sunk background and rules (for tables). */
  bare?: boolean;
}) {
  return (
    <figure className={className}>
      <div className={bare ? undefined : "fig-body"}>{children}</div>
      {caption || label ? (
        <figcaption className="fig-caption">
          {label ? <b>{label}</b> : null}
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Long-form reading text. `sans` switches to the interface face for short copy. */
export function Prose({ children, className, sans }: { children: ReactNode; className?: string; sans?: boolean }) {
  return <div className={cx("prose", sans && "prose-sans", className)}>{children}</div>;
}
