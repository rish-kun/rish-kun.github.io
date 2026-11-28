import type { ReactNode } from "react";
import type { ResearchEntry } from "@/content/research/schema";
import { Copy, ExBody, Exhibit, SectionHeader, SmartLink, Split } from "@/components/ui";

/*
 * The kit for research entries. An entry is a stack of rows like every
 * other page: what I say on paper, and the artefact that backs it in the
 * pane. A body file (content/research/<slug>/body.tsx) is written with
 * these and the exhibit parts in ./Exhibits, so every entry reads like the
 * same document. See CONTENT.md.
 */

function Anchor({ id, title }: { id: string; title: string }) {
  return (
    <a className="anc" href={`#${id}`} aria-label={`Link to ${title}`}>
      #
    </a>
  );
}

interface RowProps {
  /** The section this row opens. Leave out for a row that continues the section above. */
  id?: string;
  /** The exhibits that back this row. Each needs a source. */
  pane?: ReactNode;
  /** Names the exhibits for screen readers, e.g. "the held-out results". */
  paneLabel?: string;
  /** Don't pin the exhibits while reading. Use when they are taller than a screen. */
  staticPane?: boolean;
  children: ReactNode;
}

/**
 * `Row` and `S` for one entry. Headings take their text from `sections` in
 * the entry's meta.ts, so the page, the sidebar and ⌘K can never disagree.
 * An id that is not listed there fails the build.
 */
export function entryKit(entry: Pick<ResearchEntry, "slug" | "sections">) {
  const titleOf = (id: string) => {
    const section = entry.sections?.find((s) => s.id === id);
    if (!section) throw new Error(`research/${entry.slug}: section "${id}" is not listed in meta.ts`);
    return section.title;
  };

  /** A second section inside a row, for one that has no exhibit of its own. */
  function S({ id }: { id: string }) {
    const title = titleOf(id);
    return (
      <h2 id={id}>
        {title}
        <Anchor id={id} title={title} />
      </h2>
    );
  }

  /** One row: a section's text on paper, its exhibits in the pane. */
  function Row({ id, pane, paneLabel, staticPane, children }: RowProps) {
    return (
      <Split
        as={id ? "section" : "div"}
        labelledBy={id}
        paneLabel={paneLabel}
        pane={pane}
        tight={!id}
        staticPane={staticPane}
      >
        {id && <SectionHeader id={id} title={titleOf(id)} />}
        <div className="prose rs">{children}</div>
      </Split>
    );
  }

  return { Row, S };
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

/**
 * The caption of a numbered exhibit, set in the text beside it: "Table 2."
 * and what it shows. The exhibit carries the same label in its header, so
 * the two find each other on a phone, where the exhibit follows the text.
 */
export function Caption({ kind = "Figure", n, children }: { kind?: "Figure" | "Table"; n: number; children: ReactNode }) {
  return (
    <p className="rs-cap">
      <b>
        {kind} {n}.
      </b>{" "}
      {children}
    </p>
  );
}

interface FigureProps {
  /** "Figure" for a drawing or chart, "Table" for a table. Numbered separately. */
  kind?: "Figure" | "Table";
  n: number;
  caption: ReactNode;
  children: ReactNode;
}

/**
 * A numbered figure or table that sits in the text, for something that
 * reads as part of the argument (an example, not evidence). Evidence goes
 * in the pane as an exhibit. Linkable as #figure-1 / #table-1.
 */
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
 * A code block in the text, for something the reader is meant to run.
 * Wraps instead of scrolling, so nothing is cut off on a phone.
 */
export function Code({ label, children, shell }: CodeProps) {
  const lines = children.replace(/^\n+|\s+$/g, "").split("\n");
  const commands = lines.filter((l) => l.startsWith("$ ")).map((l) => l.slice(2));
  const copy = shell && commands.length ? commands.join("\n") : lines.join("\n");
  return (
    <div className="rs-code">
      <div className="rs-code-h">
        <span>{label}</span>
        <Copy text={copy} className="rs-copy" />
      </div>
      <pre aria-label={`${label} code`}>
        <code>
          {lines.map((line, i) => {
            const tone = !shell ? undefined : line.startsWith("#") ? "c" : line.startsWith("$ ") ? undefined : "o";
            return (
              <span key={i} className={tone ? `ln ${tone}` : "ln"}>
                {shell && line.startsWith("$ ") ? (
                  <>
                    <span className="p">$ </span>
                    {line.slice(2)}
                  </>
                ) : (
                  line || " "
                )}
                {"\n"}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

/**
 * "[2]" in the text, pointing at source 2 in the Sources exhibit. Hovering
 * it lights that source; following it scrolls there only if it is off
 * screen. Without script it is a plain link.
 */
export function Cite({ n }: { n: number }) {
  return (
    <a className="rs-cite" href={`#lit-src-${n}`} data-mark={`src-${n}`} aria-label={`Source ${n}`}>
      [{n}]
    </a>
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

interface EndProps {
  /** The same array the body's <NoteRef>s read from. */
  notes: ReactNode[];
  sources: Source[];
  /** A plain line under the sources, e.g. why there is no link. */
  sourcesNote?: ReactNode;
  /** What closes the page under the notes: links and previous / next. */
  tail?: ReactNode;
}

/**
 * The last row of an entry: the numbered notes on paper, and every source
 * the entry rests on as the final exhibit. On wide screens the closing
 * links sit under the notes; where the exhibit follows the text instead,
 * they move below it, so previous / next stay the last thing on the page.
 */
export function EndMatter({ notes, sources, sourcesNote, tail }: EndProps) {
  if (!sources.length) throw new Error("A research entry needs at least one source.");
  return (
    <>
      <Split
        labelledBy="notes"
        paneLabel="the sources of this entry"
        pane={
          <Exhibit
            id="sources"
            title="sources"
            note={`${sources.length} ${sources.length === 1 ? "source" : "sources"}`}
            footnote={sourcesNote}
          >
            <ExBody flush>
              <ol className="rx-src" aria-label="Sources">
                {sources.map((s, i) => (
                  <li key={s.title} id={`lit-src-${i + 1}`} data-lit={`src-${i + 1}`}>
                    <span className="n" aria-hidden="true">
                      [{i + 1}]
                    </span>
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
            </ExBody>
          </Exhibit>
        }
      >
        <SectionHeader id="notes" title="Notes" />
        {notes.length ? (
          <ol className="rs-end">
            {notes.map((note, i) => (
              <li key={i} id={`note-${i + 1}`}>
                {note}
                <a className="rs-back" href={`#note-ref-${i + 1}`} aria-label={`Back to where note ${i + 1} is cited`}>
                  ↩
                </a>
              </li>
            ))}
          </ol>
        ) : (
          <p className="sec-note">No notes on this entry.</p>
        )}
        {tail && <div className="rs-tail rs-tail-wide">{tail}</div>}
      </Split>
      {tail && (
        <Split as="div" tight className="rs-tail-narrow">
          <div className="rs-tail">{tail}</div>
        </Split>
      )}
    </>
  );
}
