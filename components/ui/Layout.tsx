import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "./cx";

type BoxProps<T extends ElementType> = { as?: T; className?: string; children?: ReactNode } & Omit<
  ComponentPropsWithoutRef<T>,
  "as" | "className" | "children"
>;

/** The page measure: 1200px with the side padding. */
export function Wrap<T extends ElementType = "div">({ as, className, children, ...rest }: BoxProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag className={cx("wrap", className)} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * The 12-column grid. Children place themselves with .col-label (1–3),
 * .col-main (4–10), .col-wide (4–12) or .col-end (11–12). Stacks under 860px.
 */
export function Grid<T extends ElementType = "div">({ as, className, children, ...rest }: BoxProps<T>) {
  const Tag: ElementType = as ?? "div";
  return (
    <Tag className={cx("grid12", className)} {...rest}>
      {children}
    </Tag>
  );
}
