import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui";

type Props = {
  /** Which end of the horizon lights the frame. */
  tone: "warm" | "cool";
  className?: string;
  children: ReactNode;
};

/** The 2.39:1 frame every still sits in. */
export function Still({ tone, className, children }: Props) {
  return (
    <div className={cx("still", className)} style={{ "--key": `var(--${tone})` } as CSSProperties}>
      {children}
    </div>
  );
}
