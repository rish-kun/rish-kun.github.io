import type { ResearchMeta } from "@/content/research";
import { formatResearchDate, statusLabels, statusTone, typeLabels } from "@/content/research";
import { Arrow, Meta, Row, Status, Tags } from "@/components/ui";

/** A research entry as a row: type and date, status, title, abstract, tags. */
export function ResearchRow({ entry }: { entry: ResearchMeta }) {
  return (
    <Row
      href={`/research/${entry.slug}/`}
      meta={
        <>
          <Meta>
            {typeLabels[entry.type]} · {formatResearchDate(entry.date)}
          </Meta>
          <Status tone={statusTone[entry.status]}>{statusLabels[entry.status]}</Status>
        </>
      }
      end={<Arrow />}
    >
      <h3>{entry.title}</h3>
      <p>{entry.abstract}</p>
      <Tags items={entry.tags} />
    </Row>
  );
}
