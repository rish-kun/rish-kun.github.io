import type { ReactNode } from "react";
import { cx } from "./cx";
import { Grid, Wrap } from "./Layout";
import { Meta, TwoTone } from "./Text";
import { MoreLink } from "./Button";

type SectionProps = {
  /** id of the heading inside, for aria-labelledby. */
  labelledBy?: string;
  id?: string;
  /** Remove the top padding when the section follows another one directly. */
  flush?: boolean;
  className?: string;
  children: ReactNode;
};

/** A page section ("scene"): vertical rhythm plus the page measure. */
export function Section({ labelledBy, id, flush, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cx("scene", flush && "scene--flush", className)}>
      <Wrap>{children}</Wrap>
    </section>
  );
}

type SectionHeaderProps = {
  id: string;
  label: string;
  lead: string;
  /** Second clause, set in the quiet tone. */
  rest?: string;
  /** One or two short sentences of supporting copy, set to the right of the headline. */
  copy?: ReactNode;
  more?: { href: string; label: string };
};

/**
 * Section opener: a small label, a large display headline on the left, and
 * short supporting copy with an optional "more" link on the right.
 */
export function SectionHeader({ id, label, lead, rest, copy, more }: SectionHeaderProps) {
  return (
    <Grid className="scene-head reveal">
      <Meta as="p">{label}</Meta>
      <h2 id={id} className="two-tone">
        <TwoTone lead={lead} rest={rest} />
      </h2>
      {copy || more ? (
        <div className="scene-aside">
          {copy ? <p>{copy}</p> : null}
          {more ? <MoreLink href={more.href}>{more.label}</MoreLink> : null}
        </div>
      ) : null}
    </Grid>
  );
}

type PageHeaderProps = {
  label: string;
  lead: string;
  rest?: string;
  lede?: ReactNode;
  /** Anything under the lede: a facts strip, buttons. */
  children?: ReactNode;
};

/** The header every inner page starts with. Renders the page's h1. */
export function PageHeader({ label, lead, rest, lede, children }: PageHeaderProps) {
  return (
    <header className="page-head">
      <div className="page-wash" aria-hidden="true" />
      <Wrap>
        <Grid>
          <Meta as="p">{label}</Meta>
          <div className="page-head-body">
            <h1 className="two-tone">
              <TwoTone lead={lead} rest={rest} />
            </h1>
            {lede ? <p className="lede">{lede}</p> : null}
            {children ? <div className="page-head-extra">{children}</div> : null}
          </div>
        </Grid>
      </Wrap>
    </header>
  );
}
