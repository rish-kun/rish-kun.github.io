import type { ReactNode } from "react";
import { Marginal } from "./Marginal";

/**
 * A receipt: a number that carries its source. The number is marked in the
 * text and the source is printed in the margin beside it (or opens under
 * the line on a tap where there is no margin). Only wrap a value that has a
 * real source: a repo path, the resume, timeline.json.
 */
export function Fact({ source, children }: { source: string; children: ReactNode }) {
  return (
    <Marginal
      kind="src"
      slip={
        <>
          <b>{children}</b>
          {source}
        </>
      }
    >
      {children}
    </Marginal>
  );
}
