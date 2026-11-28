// PLACEHOLDER — stage 2 (R) replaces this file with the designed research index.
import type { Metadata } from "next";
import { formatResearchDate, research, researchHref, typeLabel } from "@/content/research";
import { Dateline, EntryRow, PageHeader, Rows, Section, StatusMark, Tags } from "@/components/ui";

export const metadata: Metadata = {
  title: "Research",
  description: "Studies and working notes on systems and evals, with the method and the misses left in.",
  alternates: { canonical: "/research/" },
};

export default function ResearchPage() {
  return (
    <>
      <Dateline
        crumbs={[{ label: "Home", href: "/" }, { label: "Research" }]}
        right={`${research.length} ${research.length === 1 ? "entry" : "entries"}`}
      />
      <PageHeader
        kicker="Research"
        title="Studies and working notes."
        standfirst={<p>Written up with the method and the misses left in.</p>}
      />
      <Section id="entries" title="Entries">
        {research.length === 0 ? (
          <p className="standfirst text-ink-2">Nothing published yet.</p>
        ) : (
          <Rows>
            {research.map((r) => (
              <EntryRow
                key={r.slug}
                when={formatResearchDate(r.date)}
                title={r.title}
                href={researchHref(r.slug)}
                abstract={r.abstract}
                side={
                  <>
                    <b>{typeLabel[r.type]}</b>
                    <StatusMark status={r.status} />
                  </>
                }
              >
                <Tags items={r.tags} className="mt-3" />
              </EntryRow>
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
