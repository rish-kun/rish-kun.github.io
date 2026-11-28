"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { receipt } from "@/lib/receipt";

/**
 * A number that carries its source. Pointing at it, focusing it or tapping
 * it prints the source in the status bar at the bottom of the window; a
 * click or tap keeps it there until Esc or a click elsewhere. Screen
 * readers get the source as the button's description.
 *
 * Only wrap a value that has a real source (a repo path, the resume,
 * timeline.json).
 */
export function Fact({ source, children }: { source: string; children: ReactNode }) {
  const id = useId();
  const value = useRef<HTMLSpanElement>(null);
  const [pinned, setPinned] = useState(false);

  const mine = () => ({ value: value.current?.textContent ?? "", source });

  useEffect(
    () => receipt.subscribe(() => setPinned(receipt.isPinned({ value: value.current?.textContent ?? "", source }))),
    [source],
  );

  return (
    <button
      type="button"
      className="fact"
      data-short={typeof children === "string" && children.trim().length <= 2 ? "" : undefined}
      aria-describedby={id}
      aria-pressed={pinned}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") receipt.peek(mine());
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") receipt.unpeek();
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) receipt.peek(mine());
      }}
      onBlur={() => receipt.unpeek()}
      onClick={() => receipt.toggle(mine())}
      onKeyDown={(e) => {
        // Esc puts the receipt away and leaves focus where it is.
        if (e.key === "Escape" && receipt.get()) {
          e.stopPropagation();
          receipt.clear();
        }
      }}
    >
      <span ref={value}>{children}</span>
      <span id={id} className="sr-only">
        Source: {source}
      </span>
    </button>
  );
}
