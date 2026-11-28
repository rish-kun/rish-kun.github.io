import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/format";

/**
 * The page frame. Every page is `.wrap` + `.grid3`:
 *   margin (152) · measure (≤600) · aside (208), 40px gaps, one column < 1024px.
 * Place children with the Margin / Measure / Aside / Wide cells.
 */

type CellProps = { children?: ReactNode; className?: string; style?: CSSProperties };

export function Margin({ children, className, style }: CellProps) {
  return <div className={cn("c-margin", className)} style={style}>{children}</div>;
}
export function Measure({ children, className, style }: CellProps) {
  return <div className={cn("c-measure", className)} style={style}>{children}</div>;
}
export function Aside({ children, className, style }: CellProps) {
  return <div className={cn("c-aside", className)} style={style}>{children}</div>;
}
/** Measure + aside: rows, tables and figures that need the full width. */
export function Wide({ children, className, style }: CellProps) {
  return <div className={cn("c-wide", className)} style={style}>{children}</div>;
}

/** Entrance order. `i` staggers the 6px rise; omit for no animation. */
export function enter(i?: number): { className: string; style?: CSSProperties } {
  return i === undefined ? { className: "" } : { className: "in", style: { "--i": i } as CSSProperties };
}

type SectionProps = {
  /** Section title, shown in the margin (above the content on small screens). */
  label: string;
  /** Mono line or link under the title: a date, a count, “All 8 projects →”. */
  sub?: ReactNode;
  id?: string;
  /** Entrance order. */
  i?: number;
  className?: string;
  children: ReactNode;
};

/**
 * A labelled section on the grid. Children must be grid cells
 * (<Measure>, <Wide>, <Aside>). The label's first baseline aligns with the
 * first baseline of the content beside it.
 */
export function Section({ label, sub, id, i, className, children }: SectionProps) {
  const headingId = `${id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-h`;
  const e = enter(i);
  return (
    <section id={id} aria-labelledby={headingId} className={cn("grid3 sec", e.className, className)} style={e.style}>
      <div className="c-margin label">
        <h2 id={headingId} className="label-title">{label}</h2>
        {sub ? <span className="label-sub mono">{sub}</span> : null}
      </div>
      {children}
    </section>
  );
}

type PageHeaderProps = {
  /** Margin content: a <BackLink>, or a short mono label. */
  margin?: ReactNode;
  /** The page's one display line. Wrap the quieter half in <Quiet>. */
  title: ReactNode;
  /** Paragraph(s) under the title. */
  children?: ReactNode;
  aside?: ReactNode;
};

/** The top block of every page: same position, same sizes, one display line. */
export function PageHeader({ margin, title, children, aside }: PageHeaderProps) {
  return (
    <header className="grid3 pt-16 lg:pt-24">
      <div className="c-margin mono in mb-3 text-ink-3 lg:mb-0">{margin}</div>
      <div className="c-measure">
        <h1 className="in text-balance text-display-sm font-medium lg:text-display">{title}</h1>
        {children ? (
          <div className="in mt-5 space-y-4 text-pretty text-ink-2" style={{ "--i": 1 } as CSSProperties}>
            {children}
          </div>
        ) : null}
      </div>
      {aside ? (
        <div className="c-aside in mt-6 lg:mt-2 lg:self-start" style={{ "--i": 2 } as CSSProperties}>
          {aside}
        </div>
      ) : null}
    </header>
  );
}

/** The quieter half of a two-tone display line or lead paragraph. */
export function Quiet({ children }: { children: ReactNode }) {
  return <span className="text-ink-3">{children}</span>;
}
