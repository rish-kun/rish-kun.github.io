import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { pageMetadata } from "@/lib/metadata";
import { Kind, Page, PageHeader, Row, Rows, StatusBadge } from "@/components/ui";

/*
 * PLACEHOLDER (stage 1). Stage 2 (research) replaces this page and adds
 * app/research/[slug]/page.tsx. It only exists so links resolve.
 */

export const metadata = pageMetadata({
  title: "Research",
  description: "Studies and working notes on evals, caching and AI agents.",
  path: "/research/",
});

export default function Research() {
  return (
    <Page>
      <PageHeader title="Research" lede="Studies and working notes. Each one says how finished it is." />
      <section>
        {research.length === 0 ? (
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <Rows label="Research entries">
            {research.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
                title={e.title}
                summary={e.abstract}
                meta={
                  <>
                    <Kind>{typeLabel[e.type]}</Kind>
                    <span className="when">{formatEntryDate(e)}</span>
                    <StatusBadge tone={e.status === "in-progress" ? "progress" : "ring"}>
                      {statusLabel[e.status]}
                    </StatusBadge>
                  </>
                }
              />
            ))}
          </Rows>
        )}
      </section>
    </Page>
  );
}
