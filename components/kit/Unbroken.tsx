import { Fragment } from "react";
import "./kit.css";

/** A compound longer than this may need to break on a narrow card, so it is left alone. */
const MAX = 18;

/**
 * Keeps a short hyphenated compound on one line ("eligibility-aware",
 * "SHA-256", "768-d"). A browser treats the hyphen as a place to break, and
 * balanced or pretty wrapping likes to use it, which leaves half a word at
 * the end of a line. The words are untouched; only where they may wrap changes.
 */
export function Unbroken({ children }: { children: string }) {
  return children.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 && part.length <= MAX ? (
      <span key={i} className="kit-nb">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
