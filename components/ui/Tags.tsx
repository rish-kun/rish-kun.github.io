import { cx } from "@/lib/cx";

/** A small outlined label, e.g. a research tag or filter chip. */
export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cx(
        "inline-block rounded border border-rule-2 px-1.5 text-[12.5px] leading-5 text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Plain dot-separated tags inside a meta line: evals · embeddings · SIMD. */
export function TagLine({ tags }: { tags: string[] }) {
  return <span>{tags.join(" · ")}</span>;
}

/** A project's stack as one mono line. */
export function StackLine({ items, className }: { items: string[]; className?: string }) {
  return (
    <p className={cx("t-mono", className)}>
      <span className="sr-only">Stack: </span>
      {items.join(" · ")}
    </p>
  );
}

/** Filled dot = settled (published, working notes). Hollow = still moving. */
export function StatusDot({
  label,
  settled,
  className,
}: {
  label: string;
  settled: boolean;
  className?: string;
}) {
  return (
    <span className={cx("inline-flex items-center gap-[7px]", className)}>
      <span
        aria-hidden="true"
        className={cx("h-1.5 w-1.5 rounded-full border border-sand", settled && "bg-sand")}
      />
      {label}
    </span>
  );
}
