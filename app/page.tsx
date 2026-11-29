import { experience, formatRange } from "@/content/experience";
import { featuredProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref } from "@/content/research";
import { site, mailto } from "@/content/site";
import { PageIcon, Unbroken, lookOfResearch } from "@/components/kit";
import { ProjectIndex } from "@/components/projects/ProjectIndex";
import { EntryChips } from "@/components/research/EntryChips";
import { ButtonLink, Page, Row, Rows, SectionHeader, Table, TextLink } from "@/components/ui";

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);

  return (
    // Home is ink on paper: the lamp has no hue here, so the colour on the page is the work's own (cards, covers, icons).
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

        {/* How I decide a system can be trusted, with the time I held my own work to it; then what I am doing now. */}
        <p className="lede">
          <strong>I trust systems I can verify from code and tests.</strong> When no model in{" "}
          <TextLink href="/research/evaluating-semantic-caching/#results">
            my <Unbroken>semantic-cache</Unbroken> eval
          </TextLink>{" "}
          cleared my bar, I published that instead of a hit rate. I’m exploring agentic engineering and MLOps, and
          leading APOGEE&nbsp;’27 as a CoSTAAn.
        </p>
        <div className="cta">
          <ButtonLink href={site.resume} variant="primary">
            Resume (PDF)
          </ButtonLink>
          <ButtonLink href={mailto}>Email me</ButtonLink>
        </div>
        {site.availability && (
          <p className="avail">
            <i aria-hidden="true" />
            {site.availability}
          </p>
        )}
      </header>

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
          bare
        />
        {/* An index, not a gallery: three readable rows, and beside them a preview of the one in focus. */}
        <div className="work-idx">
          <ProjectIndex groups={[{ projects: featuredProjects }]} label="Selected work" leadCover />
        </div>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research">
          <SectionHeader id="research" title="Latest research" more={{ label: "All research", href: "/research/" }} />
          <Rows label="Latest research">
            {latest.map((e) => {
              const look = lookOfResearch(e.slug);
              return (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={<Unbroken>{e.abstract}</Unbroken>}
                  icon={<PageIcon icon={look.icon} hue={look.hue} size="md" />}
                  // The same chips, in the same order, as the entry's card on the research index.
                  meta={
                    <>
                      <EntryChips entry={e} />
                      <span className="when">{formatEntryDate(e)}</span>
                    </>
                  }
                />
              );
            })}
          </Rows>
        </section>
      )}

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

    </Page>
  );
}
