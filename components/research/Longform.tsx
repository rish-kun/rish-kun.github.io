import type { ReactNode } from "react";
import type { ResearchEntry } from "@/content/research/schema";
import { SmartLink } from "@/components/ui";
import { CopyButton } from "./CopyButton";

/*
 * The long-form kit for research entries. A body file
 * (content/research/<slug>/body.tsx) is written with these and nothing
 * else, so every entry reads like the same document. See CONTENT.md.
 *
 * Section numbers (2.1.4) are printed by the shell from the page's address
 * and the order of the H2s, so nothing here knows a number.
 */

/** Wraps an entry body. Extends the shared `.prose` base. */
export function Article({ children }: { children: ReactNode }) {
  return <article className="prose rs">{children}</article>;
}

function Anchor({ id, title }: { id: string; title: string }) {
  return (
    <a className="anc" href={`#${id}`} aria-label={`Link to ${title}`}>
      #
    </a>
  );
}

/**
 * Section headings that take their text from `sections` in the entry's
 * meta.ts, so the page, the contents and ⌘K can never disagree. An id
 * that is not listed there fails the build.
 */
export function sectionHeadings(entry: Pick<ResearchEntry, "slug" | "sections">) {
  return function Section({ id }: { id: string }) {
    const section = entry.sections?.find((s) => s.id === id);
    if (!section) {
      throw new Error(`research/${entry.slug}: section "${id}" is not listed in meta.ts`);
    }
    return (
      <h2 id={id}>
        {section.title}
        <Anchor id={id} title={section.title} />
      </h2>
    );
  };
}

/** A sub-heading inside a section. */
export function H3({ id, children }: { id: string; children: string }) {
  return (
    <h3 id={id}>
      {children}
      <Anchor id={id} title={children} />
    </h3>
  );
}

interface FigureProps {
  /** "Figure" for a drawing or chart, "Table" for a table. Numbered separately. */
  kind?: "Figure" | "Table";
  n: number;
  caption: ReactNode;
  children: ReactNode;
  /** Run across the text column and the margin. For a table or chart with many columns. */
  wide?: boolean;
}

/**
 * A numbered figure or table with its caption. Linkable as #figure-1 /
 * #table-1. A drawing's caption is printed in the margin beside it on a
 * wide screen; a table's caption, and every caption where the margin
 * folds, sits underneath.
 */
export function Figure({ kind = "Figure", n, caption, children, wide }: FigureProps) {
  const table = kind === "Table";
  const cls = ["rs-fig", !table && !wide && "rs-fig-m", wide && "wide"].filter(Boolean).join(" ");
  return (
    <figure className={cls} id={`${kind.toLowerCase()}-${n}`}>
      <figcaption>
        <b>{table ? `Table ${n}` : `Fig. ${n}`}</b> {caption}
      </figcaption>
      <div className="rs-fig-b">{children}</div>
    </figure>
  );
}

/** The ruled frame a chart or diagram sits in: the handbook's plate. Tables don't need one. */
export function Panel({ children }: { children: ReactNode }) {
  return <div className="plate-in rs-panel">{children}</div>;
}

/** "Show the numbers" under a chart: the data as a table, closed by default. */
export function DataDetails({ summary = "Show the numbers", children }: { summary?: string; children: ReactNode }) {
  return (
    <details className="rs-data">
      <summary>{summary}</summary>
      {children}
    </details>
  );
}

interface CodeProps {
  /** Shown in the header: a language ("shell") or a file path. */
  label: string;
  /**
   * The text. With `shell`, lines starting with "$ " are commands, lines
   * starting with "#" are comments, and anything else is output; Copy takes
   * the commands only.
   */
  children: string;
  shell?: boolean;
}

/** A code block with a label and a Copy button. Scrolls sideways; never wraps. */
export function Code({ label, children, shell }: CodeProps) {
  const lines = children.replace(/^\n+|\s+$/g, "").split("\n");
  const commands = lines.filter((l) => l.startsWith("$ ")).map((l) => l.slice(2));
  const copy = shell && commands.length ? commands.join("\n") : lines.join("\n");
  return (
    <div className="rs-code">
      <div className="rs-code-h">
        <span>{label}</span>
        <CopyButton text={copy} />
      </div>
      <pre tabIndex={0} aria-label={`${label} code`}>
        <code>
          {lines.map((line, i) => {
            const nl = i < lines.length - 1 ? "\n" : "";
            if (!shell) return line + nl;
            if (line.startsWith("#")) {
              return (
                <span key={i} className="c">
                  {line + nl}
                </span>
              );
            }
            if (line.startsWith("$ ")) {
              return (
                <span key={i}>
                  <span className="p">$ </span>
                  {line.slice(2) + nl}
                </span>
              );
            }
            return (
              <span key={i} className="o">
                {line + nl}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

/** "[2]" in the text, pointing at source 2 in the Sources list. */
export function Cite({ n }: { n: number }) {
  return (
    <a className="rs-cite" href={`#source-${n}`} aria-label={`Source ${n}`}>
      [{n}]
    </a>
  );
}

/**
 * The numbered notes, as the last section but one. Each is also printed in
 * the margin beside its marker (<NoteRef>); this list is the same notes in
 * one place, each with a link back to where it is cited.
 */
export function Notes({ items }: { items: ReactNode[] }) {
  if (!items.length) return null;
  return (
    <section className="rs-end" aria-labelledby="notes">
      <h2 id="notes">
        Notes
        <Anchor id="notes" title="Notes" />
      </h2>
      <ol className="rs-list">
        {items.map((note, i) => (
          <li key={i} id={`note-${i + 1}`}>
            <span>
              {note}{" "}
              <a className="rs-back" href={`#note-ref-${i + 1}`} aria-label={`Back to where note ${i + 1} is cited`}>
                ↩
              </a>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export interface Source {
  /** What it is: a file path, a document name. */
  title: string;
  /** What I took from it. */
  detail?: ReactNode;
  /** Leave out for a private source; it is then listed without a link. */
  href?: string;
}

/** Where every fact in the entry comes from. The last section. */
export function Sources({ items }: { items: Source[] }) {
  if (!items.length) return null;
  return (
    <section className="rs-end" aria-labelledby="sources">
      <h2 id="sources">
        Sources
        <Anchor id="sources" title="Sources" />
      </h2>
      <ol className="rs-list rs-src">
        {items.map((s, i) => (
          <li key={s.title} id={`source-${i + 1}`}>
            <span>
              {s.href ? (
                <SmartLink href={s.href}>
                  <b>{s.title}</b>
                  <span aria-hidden="true"> ↗</span>
                </SmartLink>
              ) : (
                <b>{s.title}</b>
              )}
              {s.detail && <small>{s.detail}</small>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
