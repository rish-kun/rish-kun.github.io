import type { ReactNode } from "react";
import type { Hue } from "@/content/wiki";

interface Props {
  children: ReactNode;
  hue?: Hue;
  /** What the drawing shows, for screen readers. A cover is a figure, never decoration. */
  label: string;
  /** The visible caption in the corner: what it is drawn from. */
  note?: ReactNode;
}

/**
 * The band at the top of a page. Every cover is drawn in code from the
 * page's own material (commit counts, role dates, the project's parts),
 * and its caption says what it is.
 */
export function Cover({ children, hue = "grey", label, note }: Props) {
  return (
    <div className={`cover h-${hue}`}>
      <div className="cover-art" role="img" aria-label={label}>
        {/* Same box as the page grid below, so the drawing lines up with the column and clears the icon. */}
        <div className="cover-in">
          <div className="cover-box">{children}</div>
        </div>
      </div>
      {note && <p className="cover-note">{note}</p>}
    </div>
  );
}
