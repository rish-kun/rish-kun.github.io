import { cx } from "@/lib/cx";

/** A short Japanese gloss beside an English label, e.g. Research 研究. */
export function Gloss({ children, className }: { children: string; className?: string }) {
  return (
    <span lang="ja" className={cx("ja ml-[0.55em]", className)}>
      {children}
    </span>
  );
}

/** Japanese text set in Mincho at the surrounding size. */
export function Ja({ children, className }: { children: string; className?: string }) {
  return (
    <span lang="ja" className={cx("font-serif font-medium tracking-[0.04em]", className)}>
      {children}
    </span>
  );
}

/** Devanagari text. */
export function Hi({ children, className }: { children: string; className?: string }) {
  return (
    <span lang="hi" className={cx("hi", className)}>
      {children}
    </span>
  );
}
