import { useId, type ReactNode } from "react";
import type { ResearchEntry } from "@/content/research/schema";
import { CopyButton, SmartLink } from "@/components/ui";
import { hueClass, lookOfResearch } from "@/lib/kit/looks";
// The entry's hue comes from the kit's palettes (--k0…--k3), so the stylesheet that defines them loads with the article.
import "@/components/kit/kit.css";

/*
 * The long-form kit for research entries. A body file
 * (content/research/<slug>/body.tsx) is written with these and nothing
 * else, so every entry reads like the same document. See CONTENT.md.
 */

/**
 * Wraps an entry body. Extends the shared `.prose` base, and puts the
 * entry's hue (lib/kit/looks.ts) on the article, so every chart, diagram and
 * note inside draws in the same colour as the entry's cover.
 */
export function Article({ slug, children }: { slug: string; children: ReactNode }) {
  return <article className={`prose rs ${hueClass(lookOfResearch(slug).hue)}`}>{children}</article>;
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
 * meta.ts, so the page, "On this page" and ⌘K can never disagree. An id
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
}

/** A numbered figure or table with its caption. Linkable as #figure-1 / #table-1. */
export function Figure({ kind = "Figure", n, caption, children }: FigureProps) {
  return (
    <figure className="rs-fig" id={`${kind.toLowerCase()}-${n}`}>
      {children}
      <figcaption>
        <b>
          {kind} {n}.
        </b>{" "}
        {caption}
      </figcaption>
    </figure>
  );
}

/** The raised frame a chart or diagram sits in. Tables don't need one. */
export function Panel({ children }: { children: ReactNode }) {
  return <div className="rs-panel">{children}</div>;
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

/**
 * A code block with a label and the site's copy button. Scrolls sideways;
 * never wraps. If the clipboard refuses, the button selects the block so it
 * can be copied by hand.
 */
export function Code({ label, children, shell }: CodeProps) {
  const id = useId();
  const lines = children.replace(/^\n+|\s+$/g, "").split("\n");
  const commands = lines.filter((l) => l.startsWith("$ ")).map((l) => l.slice(2));
  const copy = shell && commands.length ? commands.join("\n") : lines.join("\n");
  return (
    <div className="rs-code">
      <div className="rs-code-h">
        <span>{label}</span>
        <CopyButton text={copy} label={shell && commands.length ? "Copy the commands" : `Copy the ${label} code`} selects={id} />
      </div>
      <pre id={id} tabIndex={0} aria-label={`${label} code`}>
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

/** The numbered notes at the foot of an entry, each with a link back to its marker. */
export function Notes({ items }: { items: ReactNode[] }) {
  if (!items.length) return null;
  return (
    <section className="rs-end" aria-labelledby="notes">
      <h2 id="notes">Notes</h2>
      <ol>
        {items.map((note, i) => (
          <li key={i} id={`note-${i + 1}`}>
            {note}
            <a className="rs-back" href={`#note-ref-${i + 1}`} aria-label={`Back to where note ${i + 1} is cited`}>
              ↩
            </a>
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

/** Where every fact in the entry comes from. */
export function Sources({ items }: { items: Source[] }) {
  if (!items.length) return null;
  return (
    <section className="rs-end" aria-labelledby="sources">
      <h2 id="sources">Sources</h2>
      <ol className="rs-src">
        {items.map((s, i) => (
          <li key={s.title} id={`source-${i + 1}`}>
            {s.href ? (
              <SmartLink href={s.href}>
                <b>{s.title}</b>
                <span aria-hidden="true"> ↗</span>
              </SmartLink>
            ) : (
              <b>{s.title}</b>
            )}
            {s.detail && <span>{s.detail}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
