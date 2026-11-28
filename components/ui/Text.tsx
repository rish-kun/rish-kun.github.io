import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "./cx";

type MetaProps<T extends ElementType> = {
  as?: T;
  strong?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

/** Small mono metadata: dates, labels, counts. Sentence case, never uppercase. */
export function Meta<T extends ElementType = "span">({ as, strong, className, children, ...rest }: MetaProps<T>) {
  const Tag: ElementType = as ?? "span";
  return (
    <Tag className={cx("meta", strong && "meta--strong", className)} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Two-tone heading text: `lead` in the main colour, `rest` in the quiet one.
 * Use inside an h1/h2 that carries the `two-tone` class (SectionHeader and
 * PageHeader already do).
 */
export function TwoTone({ lead, rest }: { lead: string; rest?: string }) {
  return (
    <>
      {lead}
      {rest ? <span> {rest}</span> : null}
    </>
  );
}

type ArrowProps = { dir?: "right" | "out" | "down" };

/** A text arrow that nudges when its parent link is hovered. */
export function Arrow({ dir = "right" }: ArrowProps) {
  const glyph = dir === "out" ? "↗" : dir === "down" ? "↓" : "→";
  return (
    <span className={cx("arrow", dir !== "right" && `arrow--${dir}`)} aria-hidden="true">
      {glyph}
    </span>
  );
}
