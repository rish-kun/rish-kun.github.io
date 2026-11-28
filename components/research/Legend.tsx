import { StatusBadge } from "@/components/ui/Tag";
import { statusLabel, typeLabel, type ResearchStatus, type ResearchType } from "@/content/research/schema";
import { statusMeaning, typeMeaning } from "@/content/research/labels";
import { statusTone } from "./status";

/**
 * What the type and status labels mean, for the labels that are in use.
 * Printed in the margin beside the index on a wide screen and behind a
 * disclosure under it where the margin folds.
 */
export function Legend({ types, statuses }: { types: ResearchType[]; statuses: ResearchStatus[] }) {
  return (
    <dl className="rs-legend">
      {types.map((t) => (
        <div key={t}>
          <dt>{typeLabel[t]}</dt>
          <dd>{typeMeaning[t]}</dd>
        </div>
      ))}
      {statuses.map((s) => (
        <div key={s}>
          <dt>
            <StatusBadge tone={statusTone[s]}>{statusLabel[s]}</StatusBadge>
          </dt>
          <dd>{statusMeaning[s]}</dd>
        </div>
      ))}
    </dl>
  );
}
