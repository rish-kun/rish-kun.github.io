import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/**
 * The project diagram: a vertical flow drawn with the site's own parts.
 * A hairline spine with a dot per stage on the measure, and what leaves the
 * flow at that stage (a return, a measured cost) on the aside's edge. It is
 * real text in an ordered list, so it reflows at 360px, follows the theme and
 * reads in order to a screen reader.
 *
 *   <Flow label="Request path" caption="…">
 *     <FlowZone first>On the machine</FlowZone>
 *     <FlowStep name="cctrack" kind="Rust CLI" out={<FlowOut value="…" caption="…" />}>…</FlowStep>
 *     <FlowBoundary label="network" above={…} below={…} />
 *     <FlowStep last …>…</FlowStep>
 *   </Flow>
 */
export function Flow({ label, caption, children }: { label: string; caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="c-wide">
      <ol aria-label={label}>{children}</ol>
      <figcaption className="mt-4 max-w-measure text-pretty text-small text-ink-3">{caption}</figcaption>
    </figure>
  );
}

const row =
  "relative pl-7 lg:grid lg:grid-cols-[minmax(0,var(--measure))_var(--aside)] lg:items-baseline lg:justify-between lg:gap-x-[var(--gap)]";

/** The line that joins this stage to the next one. */
function Spine({ from = "dot" }: { from?: "dot" | "top" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute -bottom-[9px] left-[3px] w-px bg-rule-2", from === "dot" ? "top-[9px]" : "top-0")}
    />
  );
}

type StepProps = {
  name: string;
  /** Mono note after the name: the language, the kind of thing. */
  kind?: string;
  /** Hollow dot: the flow only passes through here. */
  passing?: boolean;
  /** Last stage: no line below it. */
  last?: boolean;
  /** What leaves the flow here, placed on the aside's edge. */
  out?: ReactNode;
  children: ReactNode;
};

export function FlowStep({ name, kind, passing, last, out, children }: StepProps) {
  return (
    <li className={cn(row, !last && "pb-6")}>
      {last ? null : <Spine />}
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-0 top-[9px] size-[7px] rounded-full",
          passing ? "bg-bg shadow-[inset_0_0_0_1px_var(--ink-3)]" : "bg-ink",
        )}
      />
      <div>
        <p className="font-medium">
          {name}
          {kind ? <span className="mono ml-2 font-normal text-ink-3">{kind}</span> : null}
        </p>
        <p className="text-pretty text-ink-2">{children}</p>
      </div>
      {out ? <div className="mt-1.5 text-ink-3 lg:mt-0">{out}</div> : null}
    </li>
  );
}

/**
 * Aside content for a stage. `exit` marks a point where the request returns:
 * it gets an arrow and a tick that reaches back across the gap.
 */
export function FlowOut({ value, caption, exit }: { value: string; caption: string; exit?: boolean }) {
  return (
    <p className="relative">
      {exit ? (
        <span aria-hidden="true" className="absolute right-full top-3 mr-2 hidden h-px w-6 bg-rule-2 lg:block" />
      ) : null}
      {exit ? (
        <span className="text-body font-medium text-ink lg:block">
          <span aria-hidden="true" className="mr-1.5 font-mono text-mono font-normal text-ink-3">
            →
          </span>
          {value}
        </span>
      ) : (
        <span className="ev-value">{value}</span>
      )}
      <span className="ev-caption">
        {exit ? " " : null}
        {caption}
      </span>
    </p>
  );
}

/** A mono zone label on the spine: “On the machine”, “Server”. */
export function FlowZone({ first, children }: { first?: boolean; children: ReactNode }) {
  return (
    <li className="mono relative pb-3 pl-7 text-ink-3">
      <Spine from={first ? "dot" : "top"} />
      {children}
    </li>
  );
}

/**
 * A boundary the flow crosses, drawn as a dashed rule across the full width.
 * `above` stays on the near side, `below` is what crosses.
 */
export function FlowBoundary({
  label,
  above,
  below,
  out,
}: {
  label: string;
  above: ReactNode;
  below: ReactNode;
  out?: ReactNode;
}) {
  return (
    <li className="relative pb-6">
      <Spine from="top" />
      <div className={cn(row, "pb-3")}>
        <p className="text-pretty text-ink-2">{above}</p>
        {out ? <div className="mt-1.5 text-ink-3 lg:mt-0">{out}</div> : null}
      </div>
      <p className="mono relative flex items-center gap-3 text-ink-3">
        <span aria-hidden="true" className="h-px w-4 border-t border-dashed border-ink-3" />
        <span className="bg-bg">{label}</span>
        <span aria-hidden="true" className="h-px flex-1 border-t border-dashed border-ink-3" />
      </p>
      <div className={cn(row, "pt-3")}>
        <p className="text-pretty text-ink-2">{below}</p>
      </div>
    </li>
  );
}
