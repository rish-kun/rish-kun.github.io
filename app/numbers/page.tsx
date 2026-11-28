import { pageMetadata } from "@/lib/metadata";
import { allNumberRows, type NumberRow } from "@/lib/numbers";
import { pageInfo } from "@/lib/pages";
import { sourceLink } from "@/lib/sources";
import { TallyCover } from "@/components/covers/TallyCover";
import { Backlinks } from "@/components/wiki/Backlinks";
import {
  Chip,
  Icon,
  Page,
  PageHeader,
  PageIcon,
  PageLink,
  Properties,
  SectionHeader,
  SmartLink,
  Table,
  type TocItem,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "Numbers",
  description: "Every number I quote on this site as one row: what it measures, the page it belongs to, and where it comes from.",
  path: "/numbers/",
});

const GROUPS: { id: string; group: NumberRow["group"]; title: string; note: string }[] = [
  { id: "projects", group: "Projects", title: "From projects", note: "Measured in the repositories, or stated on my resume." },
  { id: "research", group: "Research", title: "From research", note: "Results and dataset sizes from the write-ups." },
  { id: "experience", group: "Experience", title: "From experience", note: "Figures from the roles on my resume." },
];

function Rows({ rows, label }: { rows: NumberRow[]; label: string }) {
  return (
    <Table ruled hover stack label={label}>
      <thead>
        <tr>
          <th scope="col">
            <Icon name="hash" size={13} />
            Number
          </th>
          <th scope="col">
            <Icon name="list" size={13} />
            What it measures
          </th>
          <th scope="col">
            <Icon name="file" size={13} />
            Page
          </th>
          <th scope="col">
            <Icon name="link" size={13} />
            Source
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const out = sourceLink(r.source);
          return (
            <tr key={r.id} id={r.id}>
              <th scope="row" className="num nm">
                {r.value}
              </th>
              <td data-label="Measures">{r.label}</td>
              <td data-label="Page" className="pgc">
                <PageLink href={r.href}>{pageInfo(r.page)?.short}</PageLink>
              </td>
              <td data-label="Source" className="src">
                {out ? (
                  <SmartLink className="lnk" href={out.href}>
                    {r.source}
                  </SmartLink>
                ) : (
                  r.source
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}

export default function Numbers() {
  const rows = allNumberRows();
  const groups = GROUPS.map((g) => ({ ...g, rows: rows.filter((r) => r.group === g.group) })).filter((g) => g.rows.length);
  const pages = new Set(rows.map((r) => r.page)).size;
  const linked = rows.filter((r) => sourceLink(r.source)).length;

  const toc: TocItem[] = groups.map((g) => ({ id: g.id, title: g.title }));

  return (
    <Page toc={toc} cover={<TallyCover count={rows.length} />} icon={<PageIcon size="lg" icon="hash" />}>
      <PageHeader
        eyebrow="Numbers"
        title="I only quote a number when I can show where it comes from."
        lede="This is every number on the site as one row: what it measures, the page it belongs to, and its source. A dotted underline anywhere on the site is a receipt for one of these rows."
        toc={toc}
      >
        <Properties
          items={[
            { label: "Rows", icon: "hash", value: <span className="num">{rows.length}</span> },
            { label: "Pages", icon: "file", value: <span className="num">{pages}</span> },
            {
              label: "Open sources",
              icon: "link",
              value: (
                <>
                  <span className="num">{linked}</span>{" "}
                  <span className="sub">link to a public repository, my resume or the commit timeline</span>
                </>
              ),
            },
            {
              label: "Rule",
              icon: "info",
              value: (
                <>
                  <Chip outline>No source, no number</Chip>
                </>
              ),
            },
          ]}
        />
      </PageHeader>

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <SectionHeader id={g.id} title={g.title} count={g.rows.length} note={g.note} />
          <Rows rows={g.rows} label={g.title} />
        </section>
      ))}

      <Backlinks path="/numbers/" />
    </Page>
  );
}
