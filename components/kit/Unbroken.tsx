import { Fragment } from "react";
import "./kit.css";

/** A compound longer than this may need to break on a narrow card, so it is left alone. */
const MAX = 18;

/** A hyphenated compound, or a measurement: a number and the unit after it ("26.1 GiB/s", "~10.9 ms", "90–100 ms"). */
const KEEP = /(\S+-\S+|[~≈]?\d[\d.,–]*[×+]?\s(?:ms|µs|s|GiB\/s)(?![\w/]))/;

/**
 * Keeps a short hyphenated compound on one line ("eligibility-aware",
 * "SHA-256", "768-d"), and a number with its unit. A browser treats the
 * hyphen and the space as places to break, and balanced or pretty wrapping
 * likes to use them, which leaves half a word, or a unit without its number,
 * at the end of a line. The words are untouched; only where they may wrap changes.
 */
export function Unbroken({ children }: { children: string }) {
  return children.split(KEEP).map((part, i) =>
    i % 2 && part.length <= MAX ? (
      <span key={i} className="kit-nb">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
