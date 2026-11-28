import type { ReactNode } from "react";
import { cn } from "@/lib/format";

/**
 * Prose base. `long` switches to the 16/27 long-form size used on research
 * entries; `quiet` sets paragraphs in ink-2 (About, intros).
 * Styles: p, h2, h3, strong, code, pre, blockquote, ul.dashes.
 */
export function Prose({
  children,
  long,
  quiet,
  className,
}: {
  children: ReactNode;
  long?: boolean;
  quiet?: boolean;
  className?: string;
}) {
  return <div className={cn("prose-base", long && "prose-long", quiet && "is-quiet", className)}>{children}</div>;
}

/**
 * A paragraph with a sidenote.
 *
 *   <Noted n={1} note={<>CoSTAA is the Committee of …</>}>
 *     This year I’m also a CoSTAAn<NoteRef n={1} /> for APOGEE ’27.
 *   </Noted>
 *
 * The note is rendered AFTER the paragraph in the DOM. On the grid it hangs in
 * the aside beside the paragraph's first line; below 1024px it follows the
 * paragraph with a hairline. It is never placed mid-paragraph.
 * Must sit inside the measure (its right edge is where the aside begins).
 */
export function Noted({ n, note, children }: { n: number | string; note: ReactNode; children: ReactNode }) {
  return (
    <div className="noted">
      <p>{children}</p>
      <small className="sidenote" role="note" id={`note-${n}`}>
        <span className="sidenote-n" aria-hidden="true">{n}</span>
        <span className="vh">Note {n}: </span>
        {note}
      </small>
    </div>
  );
}

/** The superscript marker inside the paragraph that a <Noted> note belongs to. */
export function NoteRef({ n }: { n: number | string }) {
  return (
    <a href={`#note-${n}`} className="note-ref" aria-label={`Note ${n}`}>
      {n}
    </a>
  );
}
