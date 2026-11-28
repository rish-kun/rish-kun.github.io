import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/components/ui";
import s from "./stage.module.css";

/**
 * A sunk band holding one recreated interface. On wide screens the points
 * sit beside the interface as chips joined to it by hairlines (see Callout);
 * below 1120px the same points are listed under it.
 */
export function Stage({
  children,
  points,
  compact,
  className,
}: {
  children: ReactNode;
  /** The same texts the interface's callouts show, in reading order. */
  points?: readonly string[];
  /** Smaller padding and no points: for the projects index. */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cx(s.stage, compact && s.compact, className)}>
      <div className={s.inner}>{children}</div>
      {!compact && points && points.length > 0 ? (
        <ul className={s.points} aria-label="What to notice">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * A chip joined to the row it sits in. Put it inside a `position: relative`
 * row that spans the full width of the interface. `reach` is the length of
 * the hairline in px; vary it so the chips do not stack in a column.
 */
export function Callout({
  children,
  side,
  reach = 56,
  show = true,
}: {
  children: ReactNode;
  side: "left" | "right";
  reach?: number;
  show?: boolean;
}) {
  if (!show) return null;
  return (
    <span className={cx(s.callout, side === "left" ? s.left : s.right)} style={{ "--reach": `${reach}px` } as CSSProperties}>
      <span className={s.chip}>{children}</span>
      <span className={s.wire} aria-hidden="true" />
      <span className={s.end} aria-hidden="true" />
    </span>
  );
}
