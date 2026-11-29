import { experience, formatRange } from "@/content/experience";
import { featuredProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref } from "@/content/research";
import { site, mailto } from "@/content/site";
import { PageIcon, ProjectCard, Unbroken, lookOfResearch } from "@/components/kit";
import { AtlasEntry } from "@/components/projects/atlas";
import "@/components/projects/projects.css";
import { EntryChips } from "@/components/research/EntryChips";
import { ButtonLink, Page, Row, Rows, SectionHeader, Table, TextLink } from "@/components/ui";

/** The flagship whose plate is on Home. The other selected projects are the short index beside it. */
const PLATE = "semantic-cache";

export default function Home() {
  const latest = research.slice(0, 3);
  const plated = featuredProjects.find((p) => p.slug === PLATE);
  // The plated project leads the index, so the plate beside it (under it on a phone) reads as its picture.
  const index = [...featuredProjects].sort((a, b) => Number(b.slug === PLATE) - Number(a.slug === PLATE));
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

        <p className="lede">
          <strong>I’m building</strong>{" "}
          <TextLink href="/projects/claude-tracker/">
            <Unbroken>claude-tracker</Unbroken>
          </TextLink>
          ,{" "}
          <TextLink href="/projects/semantic-cache/">
            <Unbroken>semantic-cache</Unbroken>
          </TextLink>
          , and a{" "}
          <TextLink href="/projects/agent-harness/">
            <Unbroken>self-evolving agent harness</Unbroken>
          </TextLink>
          , exploring agentic
          engineering and MLOps, and leading APOGEE&nbsp;’27 as a CoSTAAn.
        </p>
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

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
          bare
        />
        {/*
          An index and a plate. The index is every selected project as a short card (name, one line), so all of
          them are on the first screen at any width; the plate is one flagship's mechanism, drawn, with the
          decision and the result under it.
        */}
        <div className="sw-wrap">
          <div className="sw">
            <ul className="sw-index" aria-label="Selected work" data-spot-group>
              {index.map((p) => (
                <li key={p.slug} data-plated={p.slug === PLATE || undefined}>
                  <ProjectCard
                    project={p}
                    cover={p.slug !== PLATE}
                    receipts={p.slug === PLATE ? 0 : 1}
                    tags={p.slug !== PLATE}
                    areas={false}
                  />
                </li>
              ))}
            </ul>
            {plated && <AtlasEntry project={plated} head={false} />}
          </div>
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
