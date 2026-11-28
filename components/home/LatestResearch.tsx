import { home } from "@/content/site";
import { formatResearchDate, research, researchHref, typeLabel } from "@/content/research";
import { EntryRow, Rows, OpenerSection, StatusMark, RichText } from "@/components/ui";

/** The latest three entries. With none published the section is left out entirely. */
export function LatestResearch({ number }: { number: string }) {
  const latest = research.slice(0, 3);
  if (latest.length === 0) return null;
  return (
    <OpenerSection
      id="research"
      number={number}
      label={home.sections.research.label}
      title={<RichText>{home.sections.research.title}</RichText>}
      note={home.sections.research.note}
      more={{ label: "Research index", href: "/research/" }}
    >
      <Rows>
        {latest.map((r) => (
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
          />
        ))}
      </Rows>
    </OpenerSection>
  );
}
