export interface TocItem {
  id: string;
  title: string;
  /** 2 for an H2 (default), 3 for an H3. */
  level?: 2 | 3;
}

/**
 * The page's sections as a collapsible list, shown on phones where the
 * contents sidebar is a drawer. On wider screens the sidebar lists the
 * same sections under the current page.
 */
export function TocMobile({ items }: { items: TocItem[] }) {
  return (
    <details className="toc-m">
      <summary>In this section</summary>
      <ol>
        {items
          .filter((i) => i.level !== 3)
          .map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`}>{i.title}</a>
            </li>
          ))}
      </ol>
    </details>
  );
}

/** Kept for pages that still import it: the sidebar now carries the section list. */
export function OnThisPage(_: { items: TocItem[] }) {
  return null;
}
