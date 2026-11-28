import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Figure } from "@/content/types";

/** A list of hairline-separated rows. One row looks as finished as ten. */
export function RowList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul role="list" className={cx("[&>li:first-child]:border-t-0 [&>li:first-child]:pt-0", className)}>
      {children}
    </ul>
  );
}

type RowProps = {
  /** Left key column: a date, a number, a year. */
  k: ReactNode;
  children: ReactNode;
  /** `work` is the larger variant with more air. */
  size?: "list" | "work";
  /** Key column width in 9ths of the content area. */
  keyCols?: 1 | 2;
  className?: string;
};

/**
 * Key on the left, content on the right, hairline above. If the content
 * holds a link with class `stretch`, the whole row becomes its target.
 */
export function Row({ k, children, size = "list", keyCols = 2, className }: RowProps) {
  return (
    <li
      className={cx(
        "group/row relative border-t border-rule md:grid md:grid-cols-9 md:gap-x-6",
        size === "work" ? "py-8" : "py-6",
        className,
      )}
    >
      <div
        className={cx(
          "num mb-1 text-[13px] leading-5 text-ink-3 md:mb-0",
          size === "work" ? "md:leading-8" : "md:leading-7",
          keyCols === 1 ? "md:col-span-1" : "md:col-span-2",
        )}
      >
        {k}
      </div>
      <div className={cx("min-w-0", keyCols === 1 ? "md:col-span-8" : "md:col-span-7")}>{children}</div>
    </li>
  );
}

/** Wrapping meta line under a row: type, status, tags. */
export function MetaLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("t-small mt-3 flex flex-wrap gap-x-4 gap-y-1", className)}>{children}</div>
  );
}

/** Up to three headline numbers, each under its own rule. */
export function FigureStrip({ figures, className }: { figures: Figure[]; className?: string }) {
  return (
    <dl className={cx("grid gap-x-6 gap-y-3 sm:grid-cols-3", className)}>
      {figures.map((f) => (
        <div
          key={f.label}
          className="grid grid-cols-[92px_1fr] items-baseline gap-x-3 border-t border-rule-2 pt-3 sm:block"
        >
          <dt className="t-fig">
            {f.value}
            {f.unit ? (
              <span className="ml-[3px] font-sans text-[14px] font-normal leading-5 tracking-normal text-ink-2">
                {f.unit}
              </span>
            ) : null}
          </dt>
          <dd className="t-small sm:mt-0.5">{f.label}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Label/value list for facts: skills, project specs, entry metadata. */
export function MetaList({
  items,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cx("[&>div:first-child]:border-t-0 [&>div:first-child]:pt-0", className)}>
      {items.map((item) => (
        <div
          key={item.label}
          className="border-t border-rule py-4 md:grid md:grid-cols-9 md:gap-x-6"
        >
          <dt className="mb-1 text-[13px] leading-5 text-ink-3 md:col-span-2 md:mb-0 md:leading-[26px]">
            {item.label}
          </dt>
          <dd className="text-ink-2 md:col-span-7">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
