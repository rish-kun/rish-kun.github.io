import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

/** Long-form text at 16/27. Research extends this with figures, code and footnotes. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose ${className}`.trim()}>{children}</div>;
}

/** A callout block: an icon, an optional bold lead, and a sentence or two. */
export function Callout({ icon = "info", title, children }: { icon?: IconName; title?: string; children: ReactNode }) {
  return (
    <aside className="callout note">
      <Icon name={icon} />
      <p>
        {title && <b className="note-title">{title} </b>}
        {children}
      </p>
    </aside>
  );
}

/** The older name for a callout. Same block. */
export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return <Callout title={title}>{children}</Callout>;
}
