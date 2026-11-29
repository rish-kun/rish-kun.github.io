import { experience, formatRange } from "@/content/experience";
import { featuredProjects, flagshipProjects, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel } from "@/content/research";
import { site, mailto } from "@/content/site";
import { Icon, PageIcon, ProjectCardGrid, lookOfProject, lookOfResearch } from "@/components/kit";
import { hueClass } from "@/lib/kit/looks";
import { ButtonLink, ContactPanel, Page, SectionHeader, SmartLink, Table, TextLink, WorkLink } from "@/components/ui";

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);
  // The light behind the header is the two flagships' own colours, left and right.
  const [first, second] = flagshipProjects.map((p) => lookOfProject(p.slug).hue);

  return (
    <Page wide hue={first} hue2={second}>
      <header className="hero">
        <div className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={44} height={44} />
          <div>
            <b>Hi, I’m {site.name}.</b>
            <p className="eyebrow">{site.school}</p>
          </div>
        </div>

        <h1 className="h1">{site.positioning}</h1>

        <p className="lede">
          <strong>Right now I’m building</strong> <WorkLink slug="claude-tracker">claude-tracker</WorkLink>,{" "}
          <WorkLink slug="semantic-cache">semantic-cache</WorkLink> and a{" "}
          <WorkLink slug="agent-harness">self-evolving agent harness</WorkLink>, exploring agentic engineering and
          MLOps, and leading APOGEE ’27 as a CoSTAAn.
        </p>
        <div className="cta">
          <ButtonLink href={site.resume} variant="primary">
            <Icon name="resume" size={15} />
            Resume (PDF)
          </ButtonLink>
          <ButtonLink href={mailto}>
            <Icon name="mail" size={15} />
            Email me
          </ButtonLink>
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
          {site.availability && <p className="avail">{site.availability}</p>}
        </div>
      </header>

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects`, href: "/projects/" }}
        />
        <div className="cards">
          <ProjectCardGrid projects={featuredProjects} label="Selected work" />
        </div>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research">
          <SectionHeader id="research" title="Latest research" more={{ label: "Research index", href: "/research/" }} />
          <div className="entries" role="list" aria-label="Latest research">
            {latest.map((e) => {
              const look = lookOfResearch(e.slug);
              return (
                <article key={e.slug} className={`entry ${hueClass(look.hue)}`} role="listitem">
                  <PageIcon icon={look.icon} hue={look.hue} size="lg" />
                  <div>
                    <h3>
                      <SmartLink href={researchHref(e.slug)}>{e.title}</SmartLink>
                      <span className="go" aria-hidden="true">
                        <span className="go-l">Read </span>→
                      </span>
                    </h3>
                    <p className="entry-meta">
                      {typeLabel[e.type]}
                      <i aria-hidden="true" />
                      <span className="num">{formatEntryDate(e)}</span>
                      <i aria-hidden="true" />
                      {statusLabel[e.status]}
                    </p>
                    <p className="entry-sum">{e.abstract}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" more={{ label: "Full history", href: "/about/#experience" }} />
        <Table stack label="Experience">
          <thead>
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
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </section>
    </Page>
  );
}
