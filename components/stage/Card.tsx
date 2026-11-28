import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/components/ui";

type Chip = {
  text: string;
  /** Where the chip sits relative to its card; the connector line runs from it to the card edge. */
  at: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  tone?: "warm" | "cool";
};

type Props = {
  href: string;
  /** What the link is, for screen readers. The card body is an illustration and is hidden from them. */
  label: string;
  /** Mono title in the card's header, e.g. "cctrack · team usage". */
  title: string;
  /** Show the "sample data" badge. Required whenever any figure in the card is illustrative. */
  sample?: boolean;
  chip?: Chip;
  className?: string;
  children: ReactNode;
};

/**
 * A UI card on the home stage: a small, believable recreation of one
 * project's interface, linked to that project's page.
 */
export function StageCard({ href, label, title, sample, chip, className, children }: Props) {
  return (
    <Link href={href} className={cx("card", className)} aria-label={label}>
      {chip ? (
        <span className={cx("chip", `chip--${chip.at}`, chip.tone === "cool" && "chip--cool")} aria-hidden="true">
          {chip.text}
        </span>
      ) : null}
      <div aria-hidden="true">
        <div className="card-head">
          <span className="card-title">{title}</span>
          {sample ? <span className="card-sample">sample data</span> : null}
        </div>
        {children}
      </div>
    </Link>
  );
}
