import { Fragment, type ReactNode } from "react";

/**
 * A long-form body is a list of sections. Writing it this way gives the page
 * one source for both the numbered headings and the table of contents.
 *
 *   export const Body = longform([
 *     { id: "question", title: "The question", body: <>…</> },
 *   ]);
 *
 * `body` must be a fragment whose children are block elements (<p>, <Noted>,
 * <Figure>, <DataTable>, <Code>, <Dashes>…): they become direct children of the
 * prose container, which is what gives them their spacing.
 */
export type ArticleSection = { id: string; title: string; body: ReactNode };
export type TocItem = { id: string; title: string };

type LongformBody = (() => ReactNode) & { toc: TocItem[] };

export function longform(sections: ArticleSection[]): LongformBody {
  function Body() {
    return (
      <>
        {sections.map((s, i) => (
          <Fragment key={s.id}>
            <h2 id={s.id}>
              <span className="mr-2 font-mono text-mono font-normal text-ink-3" aria-hidden="true">
                {i + 1}
              </span>
              {s.title}
            </h2>
            {s.body}
          </Fragment>
        ))}
      </>
    );
  }
  Body.toc = sections.map(({ id, title }) => ({ id, title }));
  return Body;
}

/** The sections of a body made with longform(); empty for any other body. */
export function tocOf(Body?: () => ReactNode): TocItem[] {
  return (Body as Partial<LongformBody> | undefined)?.toc ?? [];
}
