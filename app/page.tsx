import { experience, formatRange } from "@/content/experience";
import { featuredProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref } from "@/content/research";
import { site, mailto } from "@/content/site";
import { PageIcon, ProjectCard, Unbroken, lookOfResearch } from "@/components/kit";
import { EntryChips } from "@/components/research/EntryChips";
import { ButtonLink, ContactPanel, Page, Row, Rows, SectionHeader, Table, TextLink } from "@/components/ui";

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);

  return (
    // The atmosphere is mixed from the hues of the three things I'm building: claude-tracker, semantic-cache, the agent harness.
    <Page wide mesh={["clay", "teal", "violet"]}>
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
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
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
        <div className="work-wrap">
          <ul className="work" aria-label="Selected work" data-spot-group>
            {featuredProjects.map((p) => (
              <li key={p.slug}>
                <ProjectCard project={p} receipts={2} />
              </li>
            ))}
          </ul>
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

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title="Contact" bare />
        <ContactPanel />
      </section>
    </Page>
  );
}
