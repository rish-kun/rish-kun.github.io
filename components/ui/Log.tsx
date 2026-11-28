import type { ReactNode } from "react";

/** A dated list: the Now stream and the experience timeline. */
export function Log({ children, wide, label }: { children: ReactNode; wide?: boolean; label?: string }) {
  return (
    <ol className={wide ? "log log-wide" : "log"} aria-label={label}>
      {children}
    </ol>
  );
}

interface LogRowProps {
  when: string;
  /** Marks the newest row with a green "live" chip. Use it on one row. */
  live?: boolean;
  id?: string;
  children: ReactNode;
}

export function LogRow({ when, live, id, children }: LogRowProps) {
  return (
    <li id={id}>
      <span className="log-when">{live ? <span className="chip h-green mk-dot">{when}</span> : when}</span>
      <div>{children}</div>
    </li>
  );
}
