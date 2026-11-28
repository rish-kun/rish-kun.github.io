"use client";

import { useId, type ReactNode } from "react";
import { sourceLink } from "@/lib/sources";
import { useTip } from "./useTip";

/**
 * A number that carries its source. Hover, keyboard focus, a click or a tap
 * opens a small receipt saying where it comes from; a public source is
 * linked from there. Only wrap a value that has a real source (a repo path,
 * the resume, timeline.json).
 */
export function Fact({ source, children }: { source: string; children: ReactNode }) {
  const id = useId();
  const tip = useTip<HTMLSpanElement>({ within: ".page-body", maxWidth: 280 });
  const link = sourceLink(source);
  return (
    <span
      className="fact"
      ref={tip.ref}
      data-open={tip.open || undefined}
      data-dismissed={tip.dismissed || undefined}
      {...tip.handlers}
    >
      <button type="button" className="fact-v" aria-expanded={tip.open} aria-describedby={id} onClick={tip.toggle}>
        {children}
      </button>
      <span className="fact-tip" id={id}>
        <b>Source</b>
        {source}
        {link && (
          <a
            className="fact-go"
            href={link.href}
            {...(link.href.startsWith("http") || link.href.endsWith(".pdf")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {link.label} <span aria-hidden="true">{link.href.startsWith("/now") ? "→" : "↗"}</span>
          </a>
        )}
      </span>
    </span>
  );
}
