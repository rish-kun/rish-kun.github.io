import type { Metadata } from "next";
import { Evidence, Measure, PageHeader, Row, Rows, Section, StatusDot, Wide } from "@/components/ui";
import { research } from "@/content/research";
import { yearOf } from "@/lib/format";

/* PLACEHOLDER — stage 2 (research) owns and replaces this file. */

export const metadata: Metadata = {
  title: "Research",
  description: "Studies and working notes on systems and evals, with their status stated plainly.",
};

export default function Research() {
  return (
    <>
      <PageHeader margin="Research" title="Research">
        <p>Studies and working notes on systems and evals. A hollow dot means no results are claimed yet.</p>
      </PageHeader>
      <Section label="Entries" sub={research.length > 0 ? `${research.length} so far` : undefined} i={3}>
        {research.length === 0 ? (
          <Measure>
            <p className="border-y border-rule py-3 text-ink-2">Nothing published yet.</p>
          </Measure>
        ) : (
          <Wide>
            <Rows>
              {research.map(({ meta }) => (
                <Row
                  key={meta.slug}
                  href={`/research/${meta.slug}/`}
                  title={meta.title}
                  desc={meta.summary}
                  meta={
                    <>
                      <StatusDot filled={meta.hasResults} />
                      {meta.type} · {meta.status} · {yearOf(meta.date)}
                    </>
                  }
                  aside={<Evidence {...meta.evidence} />}
                />
              ))}
            </Rows>
          </Wide>
        )}
      </Section>
    </>
  );
}
