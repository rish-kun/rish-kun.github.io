import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { numberIndex } from "@/lib/numbers";
import { Page, PageHeader, SectionHeader, Table } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Index of numbers",
  description: "Every number I state on this site, with what it measures, where it comes from, and the section it appears in.",
  path: "/numbers/",
});

export default function Numbers() {
  const groups = numberIndex();
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <Page>
      <PageHeader
        opener
        eyebrow="Appendix"
        title="Every number I state, and where it comes from."
        lede={`${total} numbers from ${groups.length} pages. Each has a source I can point to: a file in a public repository, my résumé, or my commit timeline. If I can’t source a number, it isn’t on this site.`}
        toc={groups.map((g) => ({ id: g.id, title: g.title }))}
      />

      {groups.map((g) => (
        <section key={g.id} aria-labelledby={g.id}>
          <SectionHeader id={g.id} title={g.title} more={{ label: `Read ${g.where.no}`, href: g.where.href }} />
          <Table stack flush label={`Numbers for ${g.title}`}>
            <thead>
              <tr>
                <th scope="col">Number</th>
                <th scope="col">What it measures, and its source</th>
                <th scope="col" className="r">
                  Section
                </th>
              </tr>
            </thead>
            <tbody>
              {g.items.map((n) => (
                <tr key={n.value + n.label}>
                  <th scope="row" className="num" style={{ whiteSpace: "nowrap" }}>
                    {n.value}
                  </th>
                  <td>
                    {n.label}
                    <small className="src">{n.source}</small>
                  </td>
                  <td className="r">
                    <Link className="lnk" href={n.href} aria-label={`Section ${n.no}`}>
                      {n.no}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </section>
      ))}
    </Page>
  );
}
