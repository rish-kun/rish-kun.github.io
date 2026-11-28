import type { ReactNode } from "react";

interface SplitProps {
  /** What I say. Sits on paper, capped at the reading measure. */
  children: ReactNode;
  /** What backs it: one or more <Exhibit>s. Sits on the pane and stays in view while the row is on screen. */
  pane?: ReactNode;
  /** Id of the heading that names this row, for the landmark. */
  labelledBy?: string;
  /** Names the exhibit column for screen readers, e.g. "claude-tracker". */
  paneLabel?: string;
  /** Less padding, for a row that continues the one above (a role in a list, a project in a set). */
  tight?: boolean;
  /** Don't pin the exhibits while reading. Use when they are taller than a screen. */
  staticPane?: boolean;
  /** Renders a <div> instead of a <section>, for the page header row. */
  as?: "section" | "div" | "header";
  className?: string;
}

/**
 * The page is a stack of these: `prose | exhibit`. Under 941px the exhibit
 * follows its prose as a full-width ink band, so the pairing survives on a
 * phone without any script.
 */
export function Split({ children, pane, labelledBy, paneLabel, tight, staticPane, as = "section", className }: SplitProps) {
  const Tag = as;
  return (
    <Tag
      className={className ? `split ${className}` : "split"}
      data-tight={tight || undefined}
      aria-labelledby={as === "section" ? labelledBy : undefined}
    >
      <div className="split-prose">{children}</div>
      <aside className="split-pane pane" aria-label={paneLabel ? `Evidence: ${paneLabel}` : "Evidence"}>
        {pane && (
          <div className="pane-inner" data-static={staticPane || undefined}>
            {pane}
          </div>
        )}
      </aside>
    </Tag>
  );
}
