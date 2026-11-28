import type { ReactNode } from "react";
import type { Note } from "@/content/site";
import { A } from "./Link";
import { RichText } from "./RichText";
import { cx } from "./cx";

/**
 * Notes as evidence: a small numbered reference in the text, and a matching
 * numbered note in the margin that links to the source of the claim.
 * `prefix` keeps ids unique if a page has more than one set of notes.
 */
export function NoteRef({ n, prefix = "note" }: { n: number; prefix?: string }) {
  return (
    <a className="note-ref" href={`#${prefix}-${n}`} id={`${prefix}-ref-${n}`} aria-label={`Note ${n}`}>
      {n}
    </a>
  );
}

export function NoteList({
  notes,
  prefix = "note",
  aside,
  className,
  label = "Notes",
}: {
  notes: readonly Note[];
  prefix?: string;
  /** Set when the list sits in the margin column: adds the left rule on wide screens. */
  aside?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <ol className={cx("notes", aside && "notes-aside", className)} aria-label={label}>
      {notes.map((note, i) => (
        <NoteItem key={i} n={i + 1} prefix={prefix}>
          <RichText>{note.text}</RichText>
          {note.source ? (
            <>
              {" "}
              <A className="link" href={note.source.href}>
                {note.source.label}
              </A>
            </>
          ) : null}
        </NoteItem>
      ))}
    </ol>
  );
}

export function NoteItem({ n, prefix = "note", children }: { n: number; prefix?: string; children: ReactNode }) {
  return (
    <li className="note" id={`${prefix}-${n}`}>
      <span className="note-n" aria-hidden="true">
        {n}
      </span>
      <span>{children}</span>
    </li>
  );
}
