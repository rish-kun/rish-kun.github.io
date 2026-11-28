import type { ReactNode } from "react";
import { Anchor } from "@/components/ui";
import type { Inline as InlineText } from "@/content/research";

/* The inline convention is documented on the `Inline` type in content/research/types.ts. */
const TOKEN = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))|(\[@\d+\])|(\[\^\])/g;

export const noteId = (n: number) => `note-${n}`;
export const noteRefId = (n: number) => `note-ref-${n}`;
export const sourceId = (n: number) => `source-${n}`;

const codeClass = "rounded bg-wash px-1 py-0.5 font-mono text-[0.82em] text-ink";

/** Superscript reference to a numbered note. */
function NoteRef({ n }: { n: number }) {
  return (
    <sup className="num text-[0.68em] leading-none">
      <a
        id={noteRefId(n)}
        href={`#${noteId(n)}`}
        aria-label={`Note ${n}`}
        className="scroll-mt-24 px-px font-medium text-accent no-underline hover:underline"
      >
        {n}
      </a>
    </sup>
  );
}

/**
 * Renders inline text: code, strong, em, links, citations and the note
 * reference. `note` is the number of the note this text refers to; it is
 * placed at `[^]`, or at the end of the text if there is no marker.
 */
export function Inline({ text, note }: { text: InlineText; note?: number }) {
  const out: ReactNode[] = [];
  let last = 0;
  let placed = false;
  let key = 0;

  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const t = m[0];
    last = at + t.length;
    key += 1;

    if (m[1]) {
      out.push(
        <code key={key} className={codeClass}>
          {t.slice(1, -1)}
        </code>,
      );
    } else if (m[2]) {
      out.push(
        <strong key={key} className="font-semibold text-ink">
          {t.slice(2, -2)}
        </strong>,
      );
    } else if (m[3]) {
      out.push(<em key={key}>{t.slice(1, -1)}</em>);
    } else if (m[4]) {
      const split = t.lastIndexOf("](");
      out.push(
        <Anchor key={key} href={t.slice(split + 2, -1)} className="link">
          {t.slice(1, split)}
        </Anchor>,
      );
    } else if (m[5]) {
      const n = Number(t.slice(2, -1));
      /* A citation hugs the text before it. */
      const prev = out[out.length - 1];
      if (typeof prev === "string") out[out.length - 1] = prev.replace(/\s+$/, "");
      out.push(
        <a
          key={key}
          href={`#${sourceId(n)}`}
          aria-label={`Source ${n}`}
          className="num ml-1 whitespace-nowrap text-[0.76em] text-ink-3 no-underline transition-colors duration-fast ease-site hover:text-accent"
        >
          [{n}]
        </a>,
      );
    } else if (m[6]) {
      if (note !== undefined) {
        out.push(<NoteRef key={key} n={note} />);
        placed = true;
      }
    }
  }
  if (last < text.length) out.push(text.slice(last));
  if (note !== undefined && !placed) out.push(<NoteRef key="note" n={note} />);

  return <>{out}</>;
}
