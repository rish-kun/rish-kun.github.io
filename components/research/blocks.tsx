import type { ReactNode } from "react";
import { cx } from "@/components/ui";
import type { ResearchSource } from "@/content/research/schema";

/**
 * The blocks a research body is written with, beyond plain p / h3 / ul / ol /
 * code (styled by `Prose`) and `Noted` (a paragraph with a sidenote).
 * Number figures and tables by hand: `n` is what the caption prints.
 */

type FigureProps = {
  /** Figure number, printed as "Fig. 1". */
  n: number;
  caption: ReactNode;
  /** From 1080px, let the figure run into the sidenote margin (columns 4–12). */
  wide?: boolean;
  /** Describes the figure for screen readers when its content is purely visual. */
  label?: string;
  children: ReactNode;
};

/** A framed panel with a numbered caption. Put any diagram or chart inside. */
export function Figure({ n, caption, wide, label, children }: FigureProps) {
  return (
    <figure className={cx("fig", wide && "fig--wide")} id={`fig-${n}`}>
      <div className="fig-panel" {...(label ? { role: "img", "aria-label": label } : {})}>
        {children}
      </div>
      <figcaption>
        <span className="fig-n">Fig. {n}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

export type Column = {
  label: string;
  /** Right-align and set in tabular mono. */
  numeric?: boolean;
};

type DataTableProps = {
  /** Table number, printed as "Table 1". */
  n: number;
  caption: ReactNode;
  columns: Column[];
  /** One array per row. The first cell is the row header. */
  rows: ReactNode[][];
  wide?: boolean;
};

/** A numbered table. Scrolls sideways inside its frame when it cannot fit. */
export function DataTable({ n, caption, columns, rows, wide }: DataTableProps) {
  return (
    <figure className={cx("fig fig--table", wide && "fig--wide")} id={`table-${n}`}>
      <div className="table-scroll" role="region" aria-label={`Table ${n}`} tabIndex={0}>
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.label} scope="col" className={c.numeric ? "num" : undefined}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className={columns[i]?.numeric ? "num" : undefined}>
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        <span className="fig-n">Table {n}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}

/** Marks a cell as the one the text is about. `tone` picks the end of the horizon. */
export function Mark({ tone = "warm", children }: { tone?: "warm" | "cool"; children: ReactNode }) {
  return <span className={cx("mark", `mark--${tone}`)}>{children}</span>;
}

type CodeProps = {
  /** Title bar: a file name or what the commands do. */
  title: string;
  /** Shown at the right of the title bar, e.g. "shell". */
  lang?: string;
  /** The code. Lines starting with # or // are set as comments. */
  children: string;
};

/** A code block with a title bar. No highlighting beyond quiet comments. */
export function Code({ title, lang, children }: CodeProps) {
  const lines = children.replace(/^\n+|\n+$/g, "").split("\n");
  return (
    <figure className="code">
      <figcaption>
        <span>{title}</span>
        {lang ? <span>{lang}</span> : null}
      </figcaption>
      <pre tabIndex={0}>
        <code>
          {lines.map((line, i) => (
            <span key={i} className={/^\s*(#|\/\/)/.test(line) ? "c" : undefined}>
              {line}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

/** One sentence pulled out of the text, set in the display serif. */
export function Pull({ children }: { children: ReactNode }) {
  return <p className="pull">{children}</p>;
}

/** A labelled box for the one thing a section establishes ("Result", "Not claimed"). */
export function Callout({
  label,
  tone = "warm",
  children,
}: {
  label: string;
  tone?: "warm" | "cool";
  children: ReactNode;
}) {
  return (
    <aside className={cx("callout", tone === "cool" && "callout--cool")}>
      <p className="callout-label">{label}</p>
      <div>{children}</div>
    </aside>
  );
}

/** A superscript reference to a numbered source at the end of the entry. */
export function Cite({ n }: { n: number }) {
  return (
    <sup className="cite">
      <a href={`#source-${n}`} aria-label={`Source ${n}`}>
        {n}
      </a>
    </sup>
  );
}

/** The numbered source list that ends an entry. */
export function Sources({ items }: { items: ResearchSource[] }) {
  return (
    <ol className="sources">
      {items.map((s, i) => (
        <li key={s.label} id={`source-${i + 1}`}>
          <span className="sources-n" aria-hidden="true">
            {i + 1}
          </span>
          <span>
            {s.href ? (
              <a href={s.href} rel="noreferrer">
                {s.label}
              </a>
            ) : (
              <strong>{s.label}</strong>
            )}
            {s.note ? <> {s.note}</> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
