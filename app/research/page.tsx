import { getProject, projectHref } from "@/content/projects";
import {
  research,
  statusLabel,
  typeLabel,
  type ResearchStatus,
  type ResearchType,
} from "@/content/research";
import { statusMeaning, typeMeaning } from "@/content/research/labels";
import { lookOfResearch, statusLook, typeHue } from "@/content/wiki";
import { pageMetadata } from "@/lib/metadata";
import {
  Chip,
  Chips,
  Page,
  PageHeader,
  PageIcon,
  PageLink,
  Properties,
  SectionHeader,
  Table,
  Views,
  type Property,
} from "@/components/ui";
import { ShelfCover } from "@/components/research/Covers";
import { ResearchList, ResearchTable } from "@/components/research/ResearchIndex";
import { Backlinks } from "@/components/wiki/Backlinks";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, the numbers, and where each number comes from.",
  path: "/research/",
});

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Research() {
  /* Everything in the properties block is counted from the entries, in the order the schema lists them. */
  const types = (Object.keys(typeLabel) as ResearchType[]).filter((t) => research.some((e) => e.type === t));
  const statuses = (Object.keys(statusLabel) as ResearchStatus[]).filter((s) => research.some((e) => e.status === s));
  const projects = [...new Set(research.map((e) => e.project))]
    .map((slug) => (slug ? getProject(slug) : undefined))
    .filter((p) => !!p);

  const properties: Property[] = [
    { label: "Entries", icon: "file", value: <span className="num">{research.length}</span> },
    {
      label: "Types",
      icon: "tag",
      value: (
        <Chips>
          {types.map((t) => (
            <Chip key={t} hue={typeHue[t]}>
              {typeLabel[t]}
            </Chip>
          ))}
        </Chips>
      ),
    },
    {
      label: "Statuses",
      icon: "status",
      value: (
        <Chips>
          {statuses.map((s) => (
            <Chip key={s} hue={statusLook[s].hue} mark={statusLook[s].mark}>
              {statusLabel[s]}
            </Chip>
          ))}
        </Chips>
      ),
    },
    ...(projects.length
      ? [
          {
            label: "Projects",
            icon: "link" as const,
            value: projects.map((p) => (
              <PageLink key={p.slug} href={projectHref(p.slug)}>
                {p.name}
              </PageLink>
            )),
          },
        ]
      : []),
  ];

  const viewNote = plural(research.length, "entry", "entries");

  return (
    <Page
      wide
      cover={
        <ShelfCover
          sheets={research.map((e) => ({
            title: e.title,
            ...lookOfResearch(e.slug),
            sections: (e.sections ?? []).map((s) => s.title),
          }))}
        />
      }
      icon={<PageIcon size="lg" icon="flask" />}
    >
      <PageHeader
        eyebrow="Research"
        title="Studies and working notes on the systems I’m building."
        lede="I write up how I evaluate what I build: the method, the numbers, where each number comes from, and how finished the work is."
      >
        {research.length > 0 && <Properties items={properties} />}
      </PageHeader>

      <section aria-labelledby="entries">
        <SectionHeader id="entries" title="Entries" count={research.length} />
        {research.length === 0 ? (
          <p className="rs-empty">Nothing published yet. Studies and working notes will be listed here.</p>
        ) : (
          <Views
            label="Research"
            views={[
              { id: "list", label: "List", icon: "list", note: viewNote },
              { id: "table", label: "Table", icon: "table", note: viewNote },
            ]}
          >
            {[<ResearchList key="list" entries={research} />, <ResearchTable key="table" entries={research} />]}
          </Views>
        )}

        {/* Open when the index is empty, so the page still explains itself. */}
        <details className="rs-legend" open={research.length === 0}>
          <summary>What the type and status labels mean</summary>
          <div className="rs-legend-in">
            <p>
              Every entry carries a type and a status. A result that says no is published like any other. A number
              with a dotted underline opens its source, and every entry ends with its notes and sources.
            </p>
            <Table stack label="Entry types">
              <thead>
                <tr>
                  <th scope="col">Type</th>
                  <th scope="col">What it means</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(typeLabel) as ResearchType[]).map((t) => (
                  <tr key={t}>
                    <th scope="row">
                      <Chip hue={typeHue[t]}>{typeLabel[t]}</Chip>
                    </th>
                    <td>{typeMeaning[t]}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Table stack label="Entry statuses">
              <thead>
                <tr>
                  <th scope="col">Status</th>
                  <th scope="col">What it means</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(statusLabel) as ResearchStatus[]).map((s) => (
                  <tr key={s}>
                    <th scope="row">
                      <Chip hue={statusLook[s].hue} mark={statusLook[s].mark}>
                        {statusLabel[s]}
                      </Chip>
                    </th>
                    <td>{statusMeaning[s]}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </details>
      </section>

      <Backlinks path="/research/" />
    </Page>
  );
}
