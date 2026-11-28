import type { Metadata } from "next";
import Link from "next/link";
import { commitMonths, commitsGeneratedAt } from "@/content/commits";
import { flagships, otherProjects, projects } from "@/content/projects";
import { Arrow, Button, Meta, PageHeader, Row, Rows, Section, SectionHeader, Tags } from "@/components/ui";
import { stills } from "@/components/stills";
import { CommitHistory } from "@/components/projects/CommitHistory";
import { normaliseMonths } from "@/components/projects/commits";
import { pageMeta } from "@/components/projects/metadata";
import { Visibility, projectLabel } from "@/components/projects/Parts";

const description = "Selected systems work, developer tools, and AI agents. Start with the first two.";

export const metadata: Metadata = pageMeta({
  title: "Projects",
  description,
  path: "/projects/",
  image: "/og/projects.png",
});

export default function ProjectsPage() {
  const publicCount = projects.filter((p) => p.visibility === "public").length;
  const privateCount = otherProjects.filter((p) => p.visibility === "private").length;
  const timeline = { generatedAt: commitsGeneratedAt, months: normaliseMonths(commitMonths) };

  return (
    <>
      <PageHeader
        label="Projects"
        lead="Selected systems work, developer tools, and AI agents."
        rest="Start with the first two."
      >
        <ul className="pj-jump meta">
          <li>
            {projects.length} projects, {publicCount} public
          </li>
          <li>
            <a href="#more">More work</a>
          </li>
          <li>
            <a href="#commits">Commit history</a>
          </li>
        </ul>
      </PageHeader>

      <Section labelledBy="flagships-h" flush>
        <h2 id="flagships-h" className="sr-only">
          Flagships
        </h2>
        {flagships.map((p, i) => {
          const StillFor = stills[p.slug];
          const href = `/projects/${p.slug}/`;
          return (
            <article key={p.slug} className="pj-feature reveal" aria-labelledby={`${p.slug}-h`}>
              {StillFor ? (
                <Link href={href} className="pj-feature-still" aria-label={`${p.name}: how it works`} tabIndex={-1}>
                  <StillFor />
                </Link>
              ) : null}
              <div className="pj-feature-body grid12">
                <div className="pj-feature-meta">
                  <Meta>
                    {String(i + 1).padStart(2, "0")} · {projectLabel(p)}
                  </Meta>
                  <Visibility project={p} />
                </div>
                <div className="pj-feature-text">
                  <h3 id={`${p.slug}-h`}>
                    <Link href={href}>{p.name}</Link> {p.alias ? <small>{p.alias}</small> : null}
                  </h3>
                  <p>{p.summary}</p>
                  <Tags items={p.stack} />
                  <div className="actions">
                    <Button href={href} arrow="right">
                      How it works
                    </Button>
                    {p.links.map((l) => (
                      <Button key={l.href} href={l.href} variant="ghost" arrow="out">
                        {l.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <dl className="pj-feature-nums">
                  {p.numbers.slice(0, 3).map((n) => (
                    <div key={n.label}>
                      <dd>{n.value}</dd>
                      <dt>{n.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </Section>

      <Section labelledBy="more-h" id="more" flush>
        <SectionHeader
          id="more-h"
          label="More work"
          lead="Fest backends, campus systems,"
          rest="and agents held to rules."
          copy={`${privateCount} of these are private, so they have no links. The figures are from the work itself.`}
        />
        <Rows>
          {otherProjects.map((p, i) => (
            <Row
              key={p.slug}
              href={`/projects/${p.slug}/`}
              meta={
                <>
                  <Meta>
                    {String(flagships.length + i + 1).padStart(2, "0")} · {projectLabel(p)}
                  </Meta>
                  <Visibility project={p} />
                </>
              }
              end={<Arrow />}
            >
              <h3>
                {p.name} {p.alias ? <span>· {p.alias}</span> : null}
              </h3>
              <p>{p.summary}</p>
              {p.numbers.length > 0 ? (
                <ul className="pj-inline-nums">
                  {p.numbers.slice(0, 3).map((n) => (
                    <li key={n.label}>
                      <b>{n.value}</b> {n.label}
                    </li>
                  ))}
                </ul>
              ) : null}
              <Tags items={p.stack} />
            </Row>
          ))}
        </Rows>
      </Section>

      <Section labelledBy="commits-h" id="commits" flush>
        <SectionHeader
          id="commits-h"
          label="Commit history"
          lead="Where the commits went,"
          rest="month by month."
          copy="Monthly commits across my public, private, and organization repositories, refreshed weekly from GitHub’s contributor stats."
        />
        <p className="pj-commits-intro reveal">
          Private and organization repositories are grouped by project theme instead of named. Select a month to see
          its breakdown.
        </p>
        <CommitHistory bundled={timeline} />
      </Section>
    </>
  );
}
