import type { ResearchMeta, ResearchStatus, ResearchType } from "@/content/research/schema";
import { statusLabels, statusNotes, statusTone, typeLabels } from "@/content/research/schema";
import { Empty, Meta, Rows, Status } from "@/components/ui";
import { ResearchRow } from "@/components/rows";

/** Above this many entries the list is grouped under year headings. */
export const GROUP_BY_YEAR_FROM = 7;

type Props = {
  entries: ResearchMeta[];
  groups: { year: string; entries: ResearchMeta[] }[];
  types: { type: ResearchType; count: number }[];
};

/**
 * The research list. Three states:
 *   0 entries       one line under the hairline
 *   1–6 entries     plain rows
 *   7+ entries      rows grouped by year
 * The type filter appears once two types are in use. It is a radio group
 * wired up in CSS (:has), so it needs no JavaScript.
 */
export function ResearchIndex({ entries, groups, types }: Props) {
  if (entries.length === 0) {
    return <Empty>Nothing published yet. Write-ups on systems and evals will appear here.</Empty>;
  }

  const grouped = entries.length >= GROUP_BY_YEAR_FROM;
  const statuses = (Object.keys(statusLabels) as ResearchStatus[]).filter((s) => entries.some((e) => e.status === s));

  return (
    <div className="r-index">
      <div className="r-bar">
        <h2 className="meta">
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
        </h2>
        {types.length > 1 ? (
          <fieldset className="r-filter">
            <legend className="sr-only">Show entries of one type</legend>
            <label>
              <input type="radio" name="r-type" value="all" defaultChecked />
              <span>All</span>
            </label>
            {types.map((t) => (
              <label key={t.type}>
                <input type="radio" name="r-type" value={t.type} />
                <span>
                  {typeLabels[t.type]} <i>{t.count}</i>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}
      </div>

      {grouped ? (
        groups.map((g) => (
          <section key={g.year} className="r-year" aria-labelledby={`y-${g.year}`}>
            <h3 id={`y-${g.year}`} className="r-year-h">
              <span>{g.year}</span>
              <Meta>
                {g.entries.length} {g.entries.length === 1 ? "entry" : "entries"}
              </Meta>
            </h3>
            <List entries={g.entries} />
          </section>
        ))
      ) : (
        <List entries={entries} />
      )}

      <dl className="r-legend" aria-label="What each status means">
        {statuses.map((s) => (
          <div key={s}>
            <dt>
              <Status tone={statusTone[s]}>{statusLabels[s]}</Status>
            </dt>
            <dd>{statusNotes[s]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function List({ entries }: { entries: ResearchMeta[] }) {
  return (
    <Rows>
      {entries.map((entry) => (
        <div key={entry.slug} className="r-item" data-type={entry.type}>
          <ResearchRow entry={entry} />
        </div>
      ))}
    </Rows>
  );
}
