import type { ReactNode } from "react";

interface PlateProps {
  /** "Fig. 1.1", "Plate 2". Printed before the caption. */
  label?: string;
  caption?: ReactNode;
  /** Names the drawing for screen readers. */
  alt: string;
  children: ReactNode;
  /** Run across the text column and the margin. */
  wide?: boolean;
}

/** A drawn figure in a ruled frame, with its caption underneath. */
export function Plate({ label, caption, alt, children, wide }: PlateProps) {
  return (
    <figure className={wide ? "plate wide" : "plate"} aria-label={alt}>
      <div className="plate-in">{children}</div>
      {(label || caption) && (
        <figcaption>
          {label && <b>{label}</b>} {caption}
        </figcaption>
      )}
    </figure>
  );
}
