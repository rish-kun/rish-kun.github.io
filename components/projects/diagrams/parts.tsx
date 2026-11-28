import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

/** A box in a diagram: a name in Mincho and one line about it. */
export function Node({
  name,
  tech,
  children,
  className,
}: {
  name: string;
  /** Short mono tag, e.g. the language. */
  tech?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("rounded border border-rule-2 bg-bg px-4 py-3", className)}>
      <p className="flex flex-wrap items-baseline gap-x-2.5">
        <span className="font-serif text-[17px] font-medium leading-6 tracking-[-0.003em] text-ink">{name}</span>
        {tech ? <code className="text-[12px] leading-5 text-ink-3">{tech}</code> : null}
      </p>
      {children ? <p className="mt-0.5 text-[13px] leading-5 text-ink-2 [text-wrap:pretty]">{children}</p> : null}
    </div>
  );
}

const head = (
  <svg viewBox="0 0 9 6" width="9" height="6" fill="none" aria-hidden="true" className="absolute -bottom-px -left-[5px]">
    <path d="M0.5 0.5 4.5 5 8.5 0.5" stroke="currentColor" />
  </svg>
);

/** A vertical connector between two nodes, with what travels along it. */
export function Down({ children, strong, className }: { children?: ReactNode; strong?: boolean; className?: string }) {
  return (
    <div className={cx("relative ml-6 min-h-8 py-2 pl-5", strong ? "text-accent" : "text-ink-3", className)}>
      <span aria-hidden="true" className="absolute bottom-[2px] left-0 top-0 w-px bg-current" />
      {head}
      {children ? (
        <p className={cx("text-[12.5px] leading-[18px] [text-wrap:pretty]", strong ? "text-ink" : "text-ink-2")}>{children}</p>
      ) : null}
    </div>
  );
}

/** A horizontal connector on wide screens that turns into a vertical one on small screens. */
export function Across({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div className={cx("relative text-ink-3", className)}>
      {/* small screens: down */}
      <div className="relative ml-6 min-h-8 py-2 pl-5 sm:hidden">
        <span aria-hidden="true" className="absolute bottom-[2px] left-0 top-0 w-px bg-current" />
        {head}
        {children ? <p className="text-[12.5px] leading-[18px] text-ink-2">{children}</p> : null}
      </div>
      {/* wide screens: across */}
      <div className="hidden h-full min-w-16 flex-col justify-center px-1 sm:flex">
        {children ? <p className="pb-1 text-center text-[12.5px] leading-[18px] text-ink-2">{children}</p> : null}
        <div className="relative h-px bg-current">
          <svg viewBox="0 0 6 9" width="6" height="9" fill="none" aria-hidden="true" className="absolute -right-px -top-[4px]">
            <path d="M0.5 0.5 5 4.5 0.5 8.5" stroke="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/** Frame, number and caption shared by every diagram. */
export function Diagram({
  caption,
  summary,
  children,
}: {
  caption: ReactNode;
  /** The diagram in one or two sentences, for screen readers. */
  summary: string;
  children: ReactNode;
}) {
  return (
    <figure className="max-w-[760px]">
      <p className="sr-only">{summary}</p>
      <div aria-hidden="true">{children}</div>
      <figcaption className="t-small mt-4 max-w-measure [text-wrap:pretty]">{caption}</figcaption>
    </figure>
  );
}
