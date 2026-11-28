import type { ReactNode } from "react";

/** Long-form text. Research extends this with figures, code and footnotes. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose ${className}`.trim()}>{children}</div>;
}

/** A ruled aside with its label hanging in a left column. */
export function Note({ title = "Note", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="note">
      <b className="note-title">{title}</b>
      <p>{children}</p>
    </aside>
  );
}
