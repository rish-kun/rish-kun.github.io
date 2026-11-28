import type { ReactNode } from "react";
import { cn } from "@/lib/format";

export type Boundary = {
  name: string;
  text: ReactNode;
  /** Draws a stack of outlines behind the box: one of these per task. */
  many?: boolean;
};

function Box({ name, text, dashed, many }: Boundary & { dashed?: boolean }) {
  return (
    <div className={cn("relative", many && "mb-2 mr-2")}>
      {many ? (
        <>
          <i className="absolute inset-0 translate-x-2 translate-y-2 rounded border border-dashed border-rule-2" aria-hidden="true" />
          <i className="absolute inset-0 translate-x-1 translate-y-1 rounded border border-dashed border-rule-2 bg-bg" aria-hidden="true" />
        </>
      ) : null}
      <div className={cn("relative rounded border bg-bg px-3 py-2.5", dashed ? "border-dashed border-ink-3" : "border-ink-3")}>
        <span className="block text-body font-medium text-ink">{name}</span>
        <span className="mt-0.5 block text-pretty text-small text-ink-2">{text}</span>
      </div>
    </div>
  );
}

/**
 * A broker on the left, sandboxes on the right, and the one channel between
 * them. Solid outline = the host process; dashed outline = a sandbox.
 */
export function Boundaries({
  host,
  channel,
  sandboxes,
  outside,
}: {
  host: Boundary;
  /** What crosses between the host and the sandboxes. */
  channel: { name: string; text: string };
  sandboxes: Boundary[];
  /** What the host reaches outside, and under which rule. */
  outside: { rule: string; text: ReactNode };
}) {
  return (
    <div className="grid gap-y-3 sm:grid-cols-[minmax(0,5fr)_auto_minmax(0,6fr)] sm:items-center sm:gap-x-4">
      <div>
        <Box {...host} />
        <p className="mt-3 border-l border-rule-2 pl-3 text-small text-ink-2">
          <span className="block font-mono text-mono text-ink-3">↓ {outside.rule}</span>
          {outside.text}
        </p>
      </div>
      <p className="font-mono text-mono text-ink-3 sm:text-center">
        <span className="hidden sm:block" aria-hidden="true">←→</span>
        <span className="sm:hidden" aria-hidden="true">↑↓ </span>
        <span className="text-ink">{channel.name}</span>
        <span className="sm:block"> {channel.text}</span>
      </p>
      <div className="space-y-3">
        {sandboxes.map((s) => (
          <Box key={s.name} {...s} dashed />
        ))}
      </div>
    </div>
  );
}
