import Link from "next/link";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, researchHref, statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { lookOfResearch, statusLook, typeHue } from "@/content/wiki";
import { Chip, Chips, Icon, PageIcon, PageLink, Row, Rows, Table } from "@/components/ui";

/*
 * The Research database as two views over content/research: a list (the
 * default, so one or two entries still look deliberate) and a table. Both
 * are rendered on the server; <Views> on the index page switches between
 * them. Every cell comes from an entry's meta.ts.
 */

function TypeChip({ e }: { e: ResearchEntry }) {
  return <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>;
}

function StatusChip({ e }: { e: ResearchEntry }) {
  const look = statusLook[e.status];
  return (
    <Chip hue={look.hue} mark={look.mark}>
      {statusLabel[e.status]}
    </Chip>
  );
}

function ProjectMention({ e }: { e: ResearchEntry }) {
  const project = e.project ? getProject(e.project) : undefined;
  return project ? <PageLink href={projectHref(project.slug)}>{project.name}</PageLink> : null;
}

function EntryRow({ e }: { e: ResearchEntry }) {
  const look = lookOfResearch(e.slug);
  return (
    <Row
      href={researchHref(e.slug)}
      title={e.title}
      summary={e.abstract}
      icon={<PageIcon icon={look.icon} hue={look.hue} />}
    >
      <Chips>
        <TypeChip e={e} />
        <StatusChip e={e} />
        <Chip outline>{formatEntryDate(e)}</Chip>
        {e.tags.map((t) => (
          <Chip key={t} outline>
            {t}
          </Chip>
        ))}
      </Chips>
      {e.project && (
        <p className="rs-rel">
          <span>Project</span>
          <ProjectMention e={e} />
        </p>
      )}
    </Row>
  );
}

/**
 * List view. Entries are grouped under year headings as soon as they span
 * more than one year; until then it is one plain list.
 */
export function ResearchList({ entries }: { entries: ResearchEntry[] }) {
  const years = [...new Set(entries.map((e) => e.year))];
  if (years.length < 2) {
    return (
      <Rows label="Research entries">
        {entries.map((e) => (
          <EntryRow key={e.slug} e={e} />
        ))}
      </Rows>
    );
  }
  return (
    <>
      {years.map((year) => {
        const inYear = entries.filter((e) => e.year === year);
        return (
          <section key={year} className="rs-year" aria-labelledby={`year-${year}`}>
            <h3 id={`year-${year}`}>
              <span className="num">{year}</span>
              <span className="n" aria-label={`${inYear.length} in total`}>
                {inYear.length}
              </span>
            </h3>
            <Rows label={`Research entries from ${year}`}>
              {inYear.map((e) => (
                <EntryRow key={e.slug} e={e} />
              ))}
            </Rows>
          </section>
        );
      })}
    </>
  );
}

/** Table view: one row per entry, one column per property. Stacks on phones. */
export function ResearchTable({ entries }: { entries: ResearchEntry[] }) {
  return (
    <Table ruled hover stack label="Research entries">
      <thead>
        <tr>
          <th scope="col">
            <Icon name="file" size={13} />
            Entry
          </th>
          <th scope="col">
            <Icon name="tag" size={13} />
            Type
          </th>
          <th scope="col">
            <Icon name="status" size={13} />
            Status
          </th>
          <th scope="col">
            <Icon name="cal" size={13} />
            Year
          </th>
          <th scope="col">
            <Icon name="link" size={13} />
            Project
          </th>
          <th scope="col">
            <Icon name="hash" size={13} />
            Topics
          </th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => {
          const look = lookOfResearch(e.slug);
          return (
            <tr key={e.slug}>
              <th scope="row" className="rs-nm">
                <span className="nm-in">
                  <PageIcon icon={look.icon} hue={look.hue} />
                  <Link href={researchHref(e.slug)}>{e.title}</Link>
                </span>
              </th>
              <td data-label="Type">
                <TypeChip e={e} />
              </td>
              <td data-label="Status">
                <StatusChip e={e} />
              </td>
              <td data-label="Year" className="num">
                {formatEntryDate(e)}
              </td>
              <td data-label="Project" className="pgc">
                {e.project ? <ProjectMention e={e} /> : <span className="mut">—</span>}
              </td>
              <td data-label="Topics">
                <Chips>
                  {e.tags.map((t) => (
                    <Chip key={t} outline>
                      {t}
                    </Chip>
                  ))}
                </Chips>
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
