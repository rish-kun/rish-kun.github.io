import type { ReactNode } from "react";
import { findNumber } from "@/lib/numbers";
import { sourceLink } from "@/lib/sources";
import { FactPopover } from "./FactPopover";

interface Props {
  /** Where the number comes from: "<repo or document> · <path or section>". */
  source: string;
  children: ReactNode;
  /** The page this receipt sits on, to pick the right row when a figure appears on several. */
  page?: string;
}

/**
 * A number that carries its source: a receipt. Tap, click, hover or focus
 * it to see where it comes from, open the source when it is public, and
 * jump to its row in the Numbers database. Only wrap a value that has a
 * real source (a repo path, the resume, timeline.json).
 */
export function Fact({ source, children, page }: Props) {
  const row = typeof children === "string" ? findNumber(children, source, page) : undefined;
  return (
    <FactPopover source={source} link={sourceLink(source)} row={row ? `/numbers/#${row.id}` : undefined}>
      {children}
    </FactPopover>
  );
}
