import type { ReactNode } from "react";

/**
 * A number in the prose, marked like a highlighter, that points at the line
 * it comes from in the pane (an element with the matching `lit` id).
 *
 * It is a plain link, so it works with no script: following it jumps to the
 * line and the line lights up (`:target`). With script (components/ui/
 * LitLines.tsx) hovering or focusing either side lights the other, and a
 * tap scrolls only if the line is off screen.
 *
 * The source itself is printed in the exhibit's footer. Use <Fact> instead
 * when there is no exhibit line to point at.
 */
export function Mark({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a className="mark" href={`#lit-${to}`} data-mark={to}>
      {children}
    </a>
  );
}
