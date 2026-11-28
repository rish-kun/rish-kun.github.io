import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Gloss } from "./Gloss";

/** Page frame: 1120px content with 24px margins (16px on phones). */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("wrap", className)}>{children}</div>;
}

type SectionProps = {
  /** Used for the anchor and aria-labelledby. */
  id: string;
  label: string;
  /** Optional Japanese gloss. */
  ja?: string;
  children: ReactNode;
  className?: string;
  /** Extra content under the label in the margin column (desktop only makes sense). */
  aside?: ReactNode;
};

/**
 * The basic unit of every page: a hairline, a label hanging in columns 1–3
 * and the content in columns 4–12. The label stays in view while its
 * section scrolls on wide screens.
 */
export function Section({ id, label, ja, children, className, aside }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-label`}
      className={cx("grid-12 border-t border-rule pb-12 pt-8 md:pb-18 md:pt-12", className)}
    >
      <div className="mb-6 md:col-span-3 md:mb-0">
        <div className="md:sticky md:top-6">
          <h2 id={`${id}-label`} className="t-label">
            {label}
            {ja ? <Gloss>{ja}</Gloss> : null}
          </h2>
          {aside ? <div className="t-small mt-2 max-w-[200px]">{aside}</div> : null}
        </div>
      </div>
      <div className="min-w-0 md:col-span-9">{children}</div>
    </section>
  );
}

type PageHeaderProps = {
  /** Small line above the title, e.g. the section name. */
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  /** Margin column content (columns 1–3), bottom-aligned with the text. */
  aside?: ReactNode;
  children?: ReactNode;
};

/** Title block for inner pages. Same columns as Section. */
export function PageHeader({ eyebrow, title, lede, aside, children }: PageHeaderProps) {
  return (
    <header className="grid-12 pb-12 pt-12 sm:pt-18 md:pb-18 md:pt-28">
      <div className="md:col-span-8 md:col-start-4">
        {eyebrow ? <p className="mb-6 text-[14px] leading-5 text-ink-2">{eyebrow}</p> : null}
        <h1 className="t-page">{title}</h1>
        {lede ? <p className="t-lede mt-6 max-w-measure sm:mt-8">{lede}</p> : null}
        {children}
      </div>
      {aside ? (
        <div className="mt-12 md:col-span-3 md:col-start-1 md:row-start-1 md:mt-0 md:self-end">
          {aside}
        </div>
      ) : null}
    </header>
  );
}

/** A hairline. `strong` uses the darker rule colour. */
export function Rule({ strong, className }: { strong?: boolean; className?: string }) {
  return <hr className={cx("border-0 border-t", strong ? "border-rule-2" : "border-rule", className)} />;
}
