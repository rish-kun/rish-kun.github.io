import { useId, type ReactNode } from "react";

/**
 * A number that carries its source. Hover or focus shows where it comes
 * from. Only wrap a value that has a real source (a repo path, the resume,
 * timeline.json).
 */
export function Fact({ source, children }: { source: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className="fact" tabIndex={0} aria-describedby={id}>
      {children}
      <span className="fact-tip" role="tooltip" id={id}>
        <b>Source</b>
        {source}
      </span>
    </span>
  );
}
