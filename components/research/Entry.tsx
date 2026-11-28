import type { ResearchEntry, ResearchMeta } from "@/content/research/schema";
import { formatResearchDate, statusLabels, statusTone, typeLabels } from "@/content/research/schema";
import { Arrow, Button, Facts, Grid, Meta, MoreLink, PageHeader, Prose, SmartLink, Status, Tags, Wrap } from "@/components/ui";
import type { Fact } from "@/components/ui";
import { Contents } from "./Contents";
import { Sources } from "./blocks";

type EntryProps = {
  entry: ResearchEntry;
  /** The project this entry belongs to, when it has a page. */
  project?: { name: string; href: string };
  newer?: ResearchMeta;
  older?: ResearchMeta;
};

/**
 * The long-form template every research entry uses: header with facts, a
 * contents rail (columns 1–3), numbered sections (4–9) with sidenotes in the
 * margin (10–12), sources, and the neighbouring entries.
 */
export function Entry({ entry, project, newer, older }: EntryProps) {
  const { meta, sections, sources = [] } = entry;
  const toc = [
    ...sections.map((s) => ({ id: s.id, title: s.title })),
    ...(sources.length > 0 ? [{ id: "sources", title: "Sources" }] : []),
  ];

  const facts: Fact[] = [
    { label: "Type", value: typeLabels[meta.type] },
    { label: "Status", value: <Status tone={statusTone[meta.status]}>{statusLabels[meta.status]}</Status> },
    { label: "Date", value: formatResearchDate(meta.date) },
  ];
  if (project) {
    facts.push({
      label: "Project",
      value: (
        <SmartLink href={project.href} className="link">
          {project.name}
        </SmartLink>
      ),
    });
  }

  return (
    <article className="entry">
      <PageHeader label={`Research · ${typeLabels[meta.type]}`} lead={meta.title} lede={meta.abstract}>
        <Facts items={facts} className="entry-facts" />
        <div className="entry-head-end">
          <Tags items={meta.tags} />
          {meta.links.length > 0 ? (
            <div className="actions">
              {meta.links.map((l) => (
                <Button key={l.href} href={l.href} variant="ghost" arrow="out">
                  {l.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </PageHeader>

      <Wrap>
        <Grid className="entry-grid">
          {/* Wide screens: a sticky rail. Narrow screens: the same list, folded. */}
          <nav className="toc" aria-label="On this page">
            <Meta as="p">On this page</Meta>
            <Contents items={toc} />
            <MoreLink href="/research/" className="toc-back">
              All research
            </MoreLink>
          </nav>
          <details className="toc-fold">
            <summary>
              <span>On this page</span>
              <Meta>{toc.length} sections</Meta>
            </summary>
            <nav aria-label="On this page">
              <ol>
                {toc.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>
                      <span className="toc-n" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {t.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </details>

          <Prose className="entry-body">
            {sections.map((s, i) => (
              <section key={s.id} className="sec" aria-labelledby={s.id}>
                <p className="sec-n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h2 id={s.id}>{s.title}</h2>
                {s.body}
              </section>
            ))}
            {sources.length > 0 ? (
              <section className="sec sec--sources" aria-labelledby="sources">
                <p className="sec-n" aria-hidden="true">
                  {String(sections.length + 1).padStart(2, "0")}
                </p>
                <h2 id="sources">Sources</h2>
                <Sources items={sources} />
              </section>
            ) : null}
          </Prose>
        </Grid>
      </Wrap>

      {newer || older ? (
        <Wrap as="nav" className="entry-nav" aria-label="More research">
          <div className="entry-nav-grid">
            {older ? <Neighbour entry={older} label="Next" /> : null}
            {newer ? <Neighbour entry={newer} label="Previous" /> : null}
          </div>
          <MoreLink href="/research/">All research</MoreLink>
        </Wrap>
      ) : (
        <Wrap className="entry-nav">
          <MoreLink href="/research/">All research</MoreLink>
        </Wrap>
      )}
    </article>
  );
}

function Neighbour({ entry, label }: { entry: ResearchMeta; label: string }) {
  return (
    <SmartLink href={`/research/${entry.slug}/`} className="neighbour">
      <span className="neighbour-meta">
        <Meta>
          {label} · {typeLabels[entry.type]} · {formatResearchDate(entry.date)}
        </Meta>
        <Status tone={statusTone[entry.status]}>{statusLabels[entry.status]}</Status>
      </span>
      <span className="neighbour-title">
        {entry.title} <Arrow />
      </span>
      <span className="neighbour-abstract">{entry.abstract}</span>
    </SmartLink>
  );
}
