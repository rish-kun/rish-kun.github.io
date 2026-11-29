import { useId, type ReactNode } from "react";
import { lookOfResearch, hueClass, type Hue } from "@/lib/kit/looks";
import { cacheSweep, harnessLoop, shelfSheets } from "@/lib/kit/research";
import { Icon, type KitIconName } from "../Icon";
import { Cover } from "./Cover";

/*
 * Covers for research pages, ported from design/kb-wiki. Like the project
 * covers they are drawn in code from the entry's own material, in its hue.
 * <ResearchCover slug> picks the right one; the parts are exported so a
 * design can compose them differently.
 */

export interface SweepSeries {
  name: string;
  points: { threshold: number; hits: number; falseHits: number }[];
  /** The threshold that was frozen for this series. */
  frozen: number;
}

const fx2 = (n: number) => n.toFixed(2);

/** A model's family for a narrow plot label: "qwen3-embedding:0.6b" → "qwen3". The full id stays in the label and the article. */
const shortModel = (name: string) =>
  name
    .split(":")[0]
    .replace(/embedding|embed/g, "")
    .split("-")
    .find(Boolean) ?? name;

/**
 * A threshold sweep as small multiples, one per series: the filled area is
 * what is recovered, the line is false hits, the dashed tick is the frozen
 * threshold. No axes; the figure in the body has them.
 */
type Play = "hover" | "load";

export function SweepCover({
  hue,
  series,
  yMax,
  note,
  play,
  className,
}: {
  hue: Hue;
  series: SweepSeries[];
  yMax: number;
  note?: ReactNode;
  play?: Play;
  className?: string;
}) {
  if (!series.length) return null;
  const lo = series[0].points[0].threshold;
  const hi = series[0].points[series[0].points.length - 1].threshold;
  return (
    <Cover
      hue={hue}
      className={className}
      note={note}
      play={play}
      label={`The calibration sweep for ${series.map((s) => s.name).join(", ")}. As the similarity threshold rises from ${fx2(
        lo,
      )} to ${fx2(hi)}, the paraphrases recovered and the false hits both fall towards zero.`}
    >
      <div className="kit-cover-box kit-sweep">
        {series.map((s) => {
          const last = s.points.length - 1;
          const line = (key: "hits" | "falseHits") =>
            s.points.map((p, i) => `${i ? "L" : "M"}${i} ${yMax - p[key]}`).join("");
          const f = s.points.findIndex((p) => p.threshold === s.frozen);
          return (
            <div key={s.name} className="kit-sweep-plot">
              <svg viewBox={`0 0 ${last} ${yMax}`} preserveAspectRatio="none" focusable="false">
                <path className="area" d={`${line("hits")}L${last} ${yMax}L0 ${yMax}Z`} />
                <path className="hits" d={line("hits")} />
                <path className="false" d={line("falseHits")} />
                {f >= 0 && <path className="frozen" d={`M${f} 0V${yMax}`} />}
              </svg>
              <span>
                <span className="kit-sweep-full">{s.name}</span>
                <span className="kit-sweep-short">{shortModel(s.name)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </Cover>
  );
}

/**
 * A loop of named steps ending in a decision, as a row of pills. The last
 * step is the decision; each outcome hangs off it, solid when kept and
 * dashed when dropped. A schematic: it shows no number.
 */
export function LoopCover({
  hue,
  steps,
  outcomes,
  what,
  note,
  play,
  className,
}: {
  hue: Hue;
  steps: string[];
  outcomes: { label: string; kept: boolean }[];
  /** Names the drawing: "One iteration of the harness". */
  what: string;
  note?: ReactNode;
  play?: Play;
  className?: string;
}) {
  return (
    <Cover
      hue={hue}
      className={className}
      note={note}
      play={play}
      label={`${what}: ${steps.join(", then ")}. It ends in one of ${outcomes.length} outcomes: ${outcomes
        .map((o) => o.label.toLowerCase())
        .join(" or ")}.`}
    >
      <div className="kit-cover-box kit-loop">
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

export interface ShelfSheet {
  title: string;
  hue: Hue;
  icon: KitIconName;
  /** One line per section; its length follows the heading's. */
  sections: string[];
}

/**
 * The Research index cover: one sheet per entry, in the entry's hue with
 * its icon, one line per section. Both counts are computed, so the cover
 * grows with the index.
 */
export function ShelfCover({
  sheets,
  note,
  play,
  className,
}: {
  sheets: ShelfSheet[];
  note?: ReactNode;
  play?: Play;
  className?: string;
}) {
  const longest = Math.max(1, ...sheets.flatMap((s) => s.sections.map((t) => t.length)));
  return (
    <Cover
      hue="grey"
      className={className}
      note={note}
      play={play}
      label={
        sheets.length
          ? `${sheets.length} ${sheets.length === 1 ? "sheet" : "sheets"}, one for each research entry: ${sheets
              .map((s) => `${s.title} (${s.sections.length} sections)`)
              .join("; ")}.`
          : "An empty sheet. No research entries are published yet."
      }
    >
      <div className="kit-cover-box kit-shelf">
        {sheets.length === 0 && <span className="kit-sheet blank" />}
        {sheets.map((s) => (
          <span key={s.title} className={`kit-sheet ${hueClass(s.hue)}`}>
            <span className="kit-sheet-ic">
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

/** An entry with no drawing of its own: its glyph on a dotted field in its hue. */
export function FallbackCover({
  hue,
  icon,
  title,
  className,
}: {
  hue: Hue;
  icon: KitIconName;
  title?: string;
  className?: string;
}) {
  const uid = `krc${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <Cover hue={hue} className={className} label={title ? `The icon of “${title}” on a dotted field.` : undefined}>
      <svg className="kit-cv" viewBox="0 0 720 180" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <pattern id={uid} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle className="c1" cx="9" cy="9" r="1.6" />
          </pattern>
        </defs>
        <rect className="c0" width="720" height="180" />
        <rect width="720" height="180" fill={`url(#${uid})`} />
      </svg>
      <span className="kit-cv-glyph">
        <Icon name={icon} size={30} />
      </span>
    </Cover>
  );
}

/** The cover for a research entry, from its slug. */
export function ResearchCover({
  slug,
  title,
  play,
  className,
}: {
  slug: string;
  title?: string;
  /** Play the drawing on "hover", or once on "load". See Cover. */
  play?: Play;
  className?: string;
}) {
  const { hue, icon } = lookOfResearch(slug);
  if (slug === "evaluating-semantic-caching")
    return <SweepCover hue={hue} series={cacheSweep.series} yMax={cacheSweep.yMax} play={play} className={className} />;
  if (slug === "self-evolving-agent-harness")
    return (
      <LoopCover
        hue={hue}
        steps={harnessLoop.steps}
        outcomes={harnessLoop.outcomes}
        what={harnessLoop.what}
        play={play}
        className={className}
      />
    );
  return <FallbackCover hue={hue} icon={icon} title={title} className={className} />;
}

/** The Research index cover, from content/research. */
export function ResearchShelfCover({ play, className }: { play?: Play; className?: string }) {
  return <ShelfCover sheets={shelfSheets()} play={play} className={className} />;
}
