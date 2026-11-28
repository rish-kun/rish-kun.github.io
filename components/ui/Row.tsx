import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { A } from "./Link";

/**
 * The one list component. Home, Projects, Research and About all use it.
 *
 *   <Rows>
 *     <Row href="/projects/x/" title="x" desc="…" meta="Rust · 2026"
 *          aside={<Evidence value="~10.9 ms" caption="to scan 100,000 × 768-d" />} />
 *   </Rows>
 *
 * Left cell = the measure (title, description, mono meta line, children).
 * Right cell = the aside (an <Evidence>, dates, or status). On small screens
 * the aside drops under the row.
 */
export function Rows({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rows", className)}>{children}</div>;
}

export type RowProps = {
  /** Makes the whole row a link. Omit for a static row. */
  href?: string;
  title: ReactNode;
  /** Quieter text after the title, e.g. the organisation. */
  sub?: ReactNode;
  desc?: ReactNode;
  /** Mono line under the description. */
  meta?: ReactNode;
  aside?: ReactNode;
  /** Extra measure content under the row (static rows only: bullets, prose). */
  children?: ReactNode;
};

export function Row({ href, title, sub, desc, meta, aside, children }: RowProps) {
  // Inside <a> everything must be phrasing content, so link rows use spans.
  const Box = href ? "span" : "div";
  const body = (
    <>
      <Box className="row-main">
        <Box className="row-title">
          {title}
          {sub ? <small>{sub}</small> : null}
          {/* nbsp glues the arrow to the last word so it never wraps alone */}
          {href ? (
            <>
              {"\u00A0"}
              <span className="go" aria-hidden="true">→</span>
            </>
          ) : null}
        </Box>
        {desc ? <Box className="row-desc">{desc}</Box> : null}
        {children}
        {meta ? <Box className="row-meta mono">{meta}</Box> : null}
      </Box>
      {aside ? <Box className="row-aside">{aside}</Box> : null}
    </>
  );
  return href ? (
    <A href={href} className="row">{body}</A>
  ) : (
    <div className="row">{body}</div>
  );
}

/**
 * One sourced number and what it measures. If there is no number, pass
 * value="—": the dash is the honest answer and keeps the column intact.
 */
export function Evidence({ value, caption }: { value: string; caption: string }) {
  return (
    <>
      <span className="ev-value">{value}</span>
      <span className="ev-caption">{caption}</span>
    </>
  );
}

/** Mono text for the aside: dates, “Private”, a year. */
export function RowNote({ children }: { children: ReactNode }) {
  return <span className="mono">{children}</span>;
}

/** Filled = reports measured results. Hollow = in progress / nothing claimed. */
export function StatusDot({ filled }: { filled: boolean }) {
  return <i className={cn("dot", !filled && "hollow")} aria-hidden="true" />;
}
