import type { ReactNode } from "react";

/** Long-form text at 16/27. Research extends this with figures, code and footnotes. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose ${className}`.trim()}>{children}</div>;
}

/** An aside on a quiet panel. Its title takes the hue of the project or entry around it. */
export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="note">
      {title && <b className="note-title">{title}</b>}
      <p>{children}</p>
    </aside>
  );
}
