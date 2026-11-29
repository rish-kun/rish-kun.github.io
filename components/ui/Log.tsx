import type { ReactNode } from "react";

/** A dated stream: the Now changelog and the experience timeline. */
export function Log({ children, wide, label }: { children: ReactNode; wide?: boolean; label?: string }) {
  return (
    <ol className={wide ? "log log-wide" : "log"} aria-label={label}>
      {children}
    </ol>
  );
}

interface LogRowProps {
  when: string;
  /** Accent dot. Use it on one row: the newest. */
  live?: boolean;
  id?: string;
  children: ReactNode;
}

export function LogRow({ when, live, id, children }: LogRowProps) {
  return (
    <li id={id}>
      <span className={live ? "log-when live" : "log-when"}>{when}</span>
      <div>{children}</div>
    </li>
  );
}
