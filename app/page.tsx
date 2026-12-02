import { experience, formatRange } from "@/content/experience";
import { briefProjects, leadProject } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import { SelectedWork } from "@/components/home/SelectedWork";
import { ButtonLink, Page, Row, Rows, SectionHeader, Table } from "@/components/ui";

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);
  // Selected work in reading order: the lead project, then the rest as listed. The flagships come first; the others follow under a hairline.
  const selected = leadProject ? [leadProject, ...briefProjects] : briefProjects;

  return (
    // Home is ink on paper: the lamp has no hue here, and the work is set in type alone. Its colour is on the pages it links to.
    <Page wide light="ink">
      <header className="hero">
        <div className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={40} height={40} />
          <div>
            <b>Hi, I’m {site.name}.</b>
            <p className="eyebrow">{site.school}</p>
          </div>
        </div>

        <h1 className="h1 h1-home">{site.positioning}</h1>

        <div className="cta">
          <ButtonLink href={site.resume} variant="primary">
            Resume (PDF)
          </ButtonLink>
          <ButtonLink href={mailto}>Email me</ButtonLink>
          {site.availability && (
            <p className="avail">
              <i aria-hidden="true" />
              {site.availability}
            </p>
          )}
        </div>
      </header>

      <section aria-labelledby="work" className="sw-sec">
        <SectionHeader id="work" title="Selected work" more={{ label: "All projects", href: "/projects/" }} />
        <SelectedWork flagships={selected.filter((p) => p.flagship)} more={selected.filter((p) => !p.flagship)} />
      </section>

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" more={{ label: "Full history", href: "/about/#experience" }} />
        <Table stack label="Experience">
          <thead className="sr-only">
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Where</th>
              <th scope="col" className="r">
                When
              </th>
            </tr>
          </thead>
          <tbody>
            {snapshot.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.title}</th>
                <td>
                  {r.org}
                  <small>{r.short}</small>
                </td>
                <td className="r">{formatRange(r.start, r.end)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research" className="hm-research">
          <SectionHeader id="research" title="Latest research" more={{ label: "All research", href: "/research/" }} />
          <Rows label="Latest research">
            {latest.map((e) => (
              <Row
                key={e.slug}
                href={researchHref(e.slug)}
                title={e.title}
                aside={
                  <span className="hm-meta">
                    {statusLabel[e.status]} · {formatEntryDate(e)}
                  </span>
                }
              />
            ))}
          </Rows>
        </section>
      )}
    </Page>
  );
}
