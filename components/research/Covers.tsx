import { useId, type ReactNode } from "react";
import type { Hue } from "@/content/wiki";
import { Cover } from "@/components/ui/Cover";
import { Icon, type IconName } from "@/components/ui/Icon";

/*
 * Covers for research pages. Like every cover on the site they are drawn
 * in code from the page's own material, and the caption says what that is.
 * An entry picks one in content/research/<slug>/cover.tsx; an entry without
 * a cover file gets <FallbackCover>.
 */

function FigureLink({ figure }: { figure?: string }) {
  if (!figure) return null;
  return (
    <>
      {" "}
      · <a href={`#${figure}`}>{figure.replace("-", " ")}</a>
    </>
  );
}

export interface SweepCoverSeries {
  name: string;
  points: { threshold: number; hits: number; falseHits: number }[];
  /** The threshold that was frozen for this series. */
  frozen: number;
}

/**
 * A threshold sweep as small multiples, one per series: the filled area is
 * what is recovered, the line is false hits, and the tick is the frozen
 * threshold. No axes; the figure it points to has them.
 */
export function SweepCover({
  hue,
  series,
  yMax,
  figure,
}: {
  hue: Hue;
  series: SweepCoverSeries[];
  yMax: number;
  /** Id of the figure in the body that shows the same data with axes. */
  figure?: string;
}) {
  if (!series.length) return null;
  const lo = series[0].points[0].threshold;
  const hi = series[0].points[series[0].points.length - 1].threshold;
  return (
    <Cover
      hue={hue}
      label={`The calibration sweep for ${series.map((s) => s.name).join(", ")}. As the similarity threshold rises from ${lo.toFixed(
        2,
      )} to ${hi.toFixed(2)}, the paraphrases recovered and the false hits both fall towards zero.${
        figure ? ` ${figure.replace("-", " ").replace(/^f/, "F")} below has the axes and the numbers.` : ""
      }`}
      note={
        <>
          Calibration sweep, threshold {lo.toFixed(2)} to {hi.toFixed(2)}: paraphrases recovered (area) and false hits
          (line)
          <FigureLink figure={figure} />
        </>
      }
    >
      <div className="rs-cv-sweep" aria-hidden="true">
        {series.map((s) => {
          const last = s.points.length - 1;
          const line = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${i} ${yMax - p[key]}`).join("");
          const fx = s.points.findIndex((p) => p.threshold === s.frozen);
          return (
            <div key={s.name} className="rs-cv-plot">
              <svg viewBox={`0 0 ${last} ${yMax}`} preserveAspectRatio="none" focusable="false">
                <path className="cv-area" d={`${line("hits")}L${last} ${yMax}L0 ${yMax}Z`} />
                <path className="cv-hits" d={line("hits")} />
                <path className="cv-false" d={line("falseHits")} />
                {fx >= 0 && <path className="cv-frozen" d={`M${fx} 0V${yMax}`} />}
              </svg>
              <span>{s.name}</span>
            </div>
          );
        })}
      </div>
    </Cover>
  );
}

/**
 * A loop of named steps ending in a decision, as a row of pills. The last
 * step is the decision; each outcome hangs off it, solid when the change
 * is kept and dashed when it is dropped. A schematic: it shows no number.
 */
export function LoopCover({
  hue,
  steps,
  outcomes,
  what,
  figure,
}: {
  hue: Hue;
  steps: string[];
  outcomes: { label: string; kept: boolean }[];
  /** Names the drawing: "One iteration of the harness". */
  what: string;
  figure?: string;
}) {
  return (
    <Cover
      hue={hue}
      label={`${what}: ${steps.join(", then ")}. It ends in one of ${outcomes.length} outcomes: ${outcomes
        .map((o) => o.label.toLowerCase())
        .join(" or ")}.`}
      note={
        <>
          {what}
          <FigureLink figure={figure} />
        </>
      }
    >
      <div className="rs-cv-loop" aria-hidden="true">
        <ol>
          {steps.map((s, i) => (
            <li key={s} className={i === steps.length - 1 ? "gate" : undefined}>
              {s}
            </li>
          ))}
        </ol>
        <ul>
          {outcomes.map((o) => (
            <li key={o.label} className={o.kept ? "kept" : "dropped"}>
              {o.label}
            </li>
          ))}
        </ul>
      </div>
    </Cover>
  );
}

/** For an entry with no drawing of its own: its glyph on a dotted field in its hue. */
export function FallbackCover({ hue, icon, title }: { hue: Hue; icon: IconName; title: string }) {
  const uid = `rcv${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <Cover hue={hue} label={`The icon of “${title}” on a dotted field.`}>
      <span className={`cv-art h-${hue}`} aria-hidden="true">
        <svg viewBox="0 0 720 180" preserveAspectRatio="xMidYMid slice" focusable="false">
          <defs>
            <pattern id={uid} width="18" height="18" patternUnits="userSpaceOnUse">
              <circle className="c1" cx="9" cy="9" r="1.6" />
            </pattern>
          </defs>
          <rect className="c0" width="720" height="180" />
          <rect width="720" height="180" fill={`url(#${uid})`} />
        </svg>
        <span className="cv-glyph">
          <Icon name={icon} size={30} />
        </span>
      </span>
    </Cover>
  );
}

export interface ShelfSheet {
  title: string;
  hue: Hue;
  icon: IconName;
  /** One line is drawn per section; its length follows the heading's. */
  sections: string[];
}

/**
 * The Research index's cover: one sheet per entry, in the entry's hue with
 * its icon, and one line on the sheet for each of its sections. Both
 * counts are computed, so the cover grows with the index.
 */
export function ShelfCover({ sheets }: { sheets: ShelfSheet[] }): ReactNode {
  const longest = Math.max(1, ...sheets.flatMap((s) => s.sections.map((t) => t.length)));
  return (
    <Cover
      hue="grey"
      label={
        sheets.length
          ? `${sheets.length} ${sheets.length === 1 ? "sheet" : "sheets"}, one for each research entry: ${sheets
              .map((s) => `${s.title} (${s.sections.length} sections)`)
              .join("; ")}.`
          : "An empty sheet. No research entries are published yet."
      }
      note={sheets.length ? `One sheet per entry, one line per section: ${sheets.length}` : "No entries yet"}
    >
      <div className="rs-cv-shelf" aria-hidden="true">
        {sheets.length === 0 && <span className="rs-cv-sheet blank" />}
        {sheets.map((s) => (
          <span key={s.title} className={`rs-cv-sheet h-${s.hue}`} title={s.title}>
            <span className="ic">
              <Icon name={s.icon} size={12} />
            </span>
            {s.sections.map((t, i) => (
              <i key={i} style={{ width: `${Math.round(34 + (t.length / longest) * 66)}%` }} />
            ))}
          </span>
        ))}
      </div>
    </Cover>
  );
}
