"use client";

import { commitWord, formatCount } from "@/lib/timeline";
import { useTimeline } from "./TimelineData";

/** A project's own colour and commit count, taken from the timeline data. */
export default function Lights({ label }: { label: string }) {
  const { slots, totals } = useTimeline();
  const slot = slots.get(label);
  const total = totals.get(label);
  if (!slot || !total) return null;
  return (
    <a className="lights" href="#timeline">
      <span className="dot" style={{ background: `var(--series-${slot})` }} aria-hidden="true" />
      {formatCount(total)} {commitWord(total)} on the timeline
    </a>
  );
}
