import type { CSSProperties } from "react";
import { Clocks } from "@/components/site/Clocks";
import { Contact } from "@/components/site/Contact";
import { Pulse } from "@/components/site/Pulse";
import {
  ArrowLink,
  Evidence,
  LinkList,
  Measure,
  Quiet,
  Row,
  Rows,
  Section,
  StatusDot,
  TextLink,
  Wide,
} from "@/components/ui";
import { homeRoles } from "@/content/experience";
import { getProject, projectMeta, projects, selectedProjects, type Project } from "@/content/projects";
import { research } from "@/content/research";
import { links, site } from "@/content/site";
import { formatDate, yearOf } from "@/lib/format";
import { lastMonths } from "@/lib/timeline";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/** Flagships keep their repo names; other projects read as a phrase in the sentence. */
const nowName = (p: Project) => (p.flagship ? p.name : `a ${p.name.toLowerCase()}`);

export default function Home() {
  const latestResearch = research.slice(0, 2);
  const building = site.now.building.map((slug) => getProject(slug)).filter((p): p is Project => Boolean(p));

  return (
    <>
      {/* First screen: what I build, what I'm building now, and how to reach me. */}
      <section className="grid3 pt-16 lg:pt-24" aria-labelledby="statement">
        <p className="c-margin mono in mb-3 text-ink-3 lg:mb-0">
          {site.affiliation[0]}
          <span className="lg:hidden"> · </span>
          <br className="hidden lg:block" />
          {site.affiliation[1]}
        </p>
        <h1 id="statement" className="c-measure in text-balance text-display-sm font-medium lg:text-display">
          {site.statement.lead} <Quiet>{site.statement.rest}</Quiet>
        </h1>
        <div className="c-aside in hidden lg:block" style={i(2)}>
          <Clocks clocks={site.clocks} />
        </div>
      </section>

      <Section label="Now" sub={formatDate(site.now.updated)} i={1} className="pt-8 lg:pt-9">
        <Measure>
          <p className="text-pretty text-ink-2">
            <span className="text-ink">
              Right now I’m building{" "}
              {building.map((p, n) => (
                <span key={p.slug}>
                  {n === building.length - 1 ? "and " : ""}
                  <TextLink href={`/projects/${p.slug}/`}>{nowName(p)}</TextLink>
                  {n < building.length - 2 ? ", " : n === building.length - 2 ? " " : ","}
                </span>
              ))}
            </span>{" "}
            {site.now.also}
          </p>
          <LinkList className="mt-5">
            <TextLink href={links.resume.href}>Resume (PDF)</TextLink>
            <TextLink href={links.email.href}>{links.email.display}</TextLink>
            <TextLink href={links.github.href}>GitHub</TextLink>
            <TextLink href={links.linkedin.href}>LinkedIn</TextLink>
          </LinkList>
        </Measure>
        <Pulse months={lastMonths(8)} />
      </Section>

      <Section
        label="Selected work"
        sub={<ArrowLink href="/projects/">All {projects.length} projects</ArrowLink>}
        i={3}
      >
        <Wide>
          <Rows>
            {selectedProjects.map((p) => (
              <Row
                key={p.slug}
                href={`/projects/${p.slug}/`}
                title={p.name}
                desc={p.blurb}
                meta={projectMeta(p)}
                aside={<Evidence {...p.evidence} />}
              />
            ))}
          </Rows>
        </Wide>
      </Section>

      {latestResearch.length > 0 ? (
        <Section label="Research" sub={<ArrowLink href="/research/">All entries</ArrowLink>} i={4}>
          <Wide>
            <Rows>
              {latestResearch.map(({ meta }) => (
                <Row
                  key={meta.slug}
                  href={`/research/${meta.slug}/`}
                  title={meta.title}
                  desc={meta.summary}
                  meta={
                    <>
                      <StatusDot filled={meta.hasResults} />
                      {meta.type} · {meta.status} · {yearOf(meta.date)}
                    </>
                  }
                  aside={<Evidence {...meta.evidence} />}
                />
              ))}
            </Rows>
          </Wide>
        </Section>
      ) : null}

      <Section label="Experience" sub={<ArrowLink href="/about/#experience">In full</ArrowLink>} i={5}>
        <Wide>
          <p className="mono mb-3 whitespace-pre-wrap text-pretty text-ink-3">
            <span className="text-ink">Built for</span>
            {"  "}
            {site.builtFor.join(" · ")}
          </p>
          <Rows>
            {homeRoles.map((r) => (
              <Row
                key={r.id}
                title={r.title}
                sub={r.org}
                desc={r.context}
                meta={r.dates}
                aside={<Evidence {...r.evidence} />}
              />
            ))}
          </Rows>
        </Wide>
      </Section>

      <Contact i={6} />
    </>
  );
}
