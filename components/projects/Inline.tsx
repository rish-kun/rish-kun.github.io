import { Fragment, type ReactNode } from "react";

/** Inline code outside a <Prose> block. Same look as `.prose-base code`. */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-[4px] bg-raise px-[0.35em] py-[0.15em] whitespace-pre-wrap font-mono text-[0.86em] tracking-normal">
      {children}
    </code>
  );
}

/** Turns `backticks` in a content string into inline code. */
export function withCode(text: string): ReactNode {
  return text.split("`").map((part, n) => (n % 2 ? <Code key={n}>{part}</Code> : <Fragment key={n}>{part}</Fragment>));
}
