import type { Metadata } from "next";
import { PageHeader, ResearchRow, Section, StatusDot } from "@/components/ui";
import { IndexList } from "@/components/research";
import { research, researchEmpty, researchIntro, researchTypeLabel } from "@/content/research";

export const metadata: Metadata = {
  title: "Research",
  description: researchIntro,
  alternates: { canonical: "/research/" },
  openGraph: { title: "Research", description: researchIntro, url: "/research/" },
};

export default function ResearchPage() {
  const count = research.length;
  const years = [...new Set(research.map((e) => e.date.year))].sort((a, b) => a - b);
  const span = years.length > 1 ? `${years[0]}–${years[years.length - 1]}` : String(years[0] ?? "");
  const [emptyTitle, ...emptyRest] = researchEmpty.split(". ");

  return (
    <>
      <PageHeader
        title="Research"
        lede={researchIntro}
        aside={
          count ? (
            <p className="t-small num">
              {count} {count === 1 ? "entry" : "entries"} · {span}
            </p>
          ) : null
        }
      />
      <Section
        id="entries"
        label="Entries"
        ja="目次"
        aside={
          count ? (
            <span className="flex flex-col gap-1">
              <StatusDot label="Settled" settled />
              <StatusDot label="Still moving" settled={false} />
            </span>
          ) : null
        }
      >
        {count ? (
          <IndexList
            items={research.map((e) => ({
              slug: e.slug,
              number: e.number,
              year: e.date.year,
              type: e.type,
              typeLabel: researchTypeLabel[e.type],
              row: <ResearchRow entry={e} />,
            }))}
          />
        ) : (
          <div className="max-w-measure">
            <p className="t-row">{emptyTitle}.</p>
            {emptyRest.length ? <p className="mt-1 text-ink-2">{emptyRest.join(". ")}</p> : null}
          </div>
        )}
      </Section>
    </>
  );
}
