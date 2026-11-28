import type { ReactNode } from "react";
import { getTerm } from "@/content/glossary";
import { MarginNote } from "./Margin";
import { Marginal } from "./Marginal";

/**
 * A term of art, defined in the margin where it first appears. The
 * definition comes from content/glossary.ts (Appendix A); an id that is not
 * listed there fails the build. Mark a term once per page, at first use.
 */
export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const term = getTerm(id);
  if (!term) throw new Error(`<Term id="${id}">: no such term in content/glossary.ts`);
  return (
    <Marginal
      kind="def"
      slip={
        <>
          <b>{term.term}</b>
          {term.definition}
        </>
      }
    >
      {children ?? term.term}
    </Marginal>
  );
}

/** The same definition as a block for the margin, for a term that appears in a table or a strip. */
export function TermNote({ id }: { id: string }) {
  const term = getTerm(id);
  if (!term) throw new Error(`<TermNote id="${id}">: no such term in content/glossary.ts`);
  return (
    <MarginNote kind="def">
      <b className="mn-w">{term.term}</b>
      {term.definition}
    </MarginNote>
  );
}
