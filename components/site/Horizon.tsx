import { cx } from "@/components/ui";

type Props = {
  /** Add the warm and cool glow around the line (footer). The home opening draws its own sky. */
  glow?: boolean;
  /** Draw from the centre outwards on load. */
  draw?: boolean;
  className?: string;
};

/**
 * The site's one signature: a line of light, warm at the Pilani end and cool
 * at the Tokyo end. Pure CSS (styles/site.css), decorative, hidden from
 * assistive tech.
 */
export function Horizon({ glow, draw, className }: Props) {
  return (
    <div
      className={cx("horizon", glow && "horizon--glow", draw && "horizon--draw", className)}
      aria-hidden="true"
    />
  );
}
