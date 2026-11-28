import { Figure } from "@/components/ui";
import s from "./figures.module.css";

/**
 * semantic-cache: one nearest-neighbour scan of 100,000 × 768-d vectors,
 * scalar against NEON. Bars are drawn to scale (32,714 µs and 10,943 µs,
 * from the repository README).
 */
const SCALAR_US = 32714;
const NEON_US = 10943;
const ms = (us: number) => `${(us / 1000).toFixed(1)} ms`;

export function ScanFigure({ label = "Fig. 2", className }: { label?: string; className?: string }) {
  // leave room for the value label after the longest bar
  const scale = 64;
  return (
    <Figure
      className={className}
      label={label}
      caption="One scan of 100,000 × 768-d vectors, median CPU time on Apple Silicon. Bars to scale."
    >
      <dl className={s.scan}>
        <div className={s.scanRow}>
          <dt>Scalar</dt>
          <dd className={s.track}>
            <span className={s.bar} style={{ width: `${scale}%` }} aria-hidden="true" />
            <span className={s.val}>{ms(SCALAR_US)}</span>
          </dd>
        </div>
        <div className={s.scanRow}>
          <dt>NEON</dt>
          <dd className={s.track}>
            <span
              className={`${s.bar} ${s.hot}`}
              style={{ width: `${(scale * NEON_US) / SCALAR_US}%` }}
              aria-hidden="true"
            />
            <span className={s.val}>{ms(NEON_US)}</span>
          </dd>
        </div>
      </dl>
    </Figure>
  );
}
