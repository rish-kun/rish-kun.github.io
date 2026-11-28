import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects, type Project } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { bodies, type ProjectBody } from "@/components/projects/bodies";
import { NumbersExhibit, ProjectCard } from "@/components/projects/exhibits";
import {
  SECTION,
  allNumbers,
  getExtra,
  hasNumbersSection,
  numberLit,
  projectRows,
  sectionsOf,
  type ProjectRow,
} from "@/components/projects/extras";
import { HashLit } from "@/components/projects/HashLit";
import { Parts } from "@/components/projects/parts";
import {
  ButtonLink,
  Kind,
  PageHeader,
  Pager,
  Prose,
  Row,
  Rows,
  SectionHeader,
  SmartLink,
  Split,
  StatusBadge,
  Table,
  Tags,
  TextLink,
  type BadgeTone,
} from "@/components/ui";
import "@/components/projects/projects.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return pageMetadata({
    title: p.name,
    description: p.summary,
    path: projectHref(p.slug),
    image: `${projectHref(p.slug)}og.png`,
  });
}

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

const bare = (href: string) => href.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** The prose of one section: the project's own write-up, or the summary and `details` from content/projects.ts. */
function Section({ p, row, body, first }: { p: Project; row: ProjectRow; body: ProjectBody; first?: boolean }) {
  const own = body.rows?.[row.id];
  return (
    <div className={first ? undefined : "pj-sec"}>
      <SectionHeader id={row.id} title={row.title} />
      <Prose>
        {own ? (
          <own.Prose project={p} />
        ) : row.id === SECTION.how.id ? (
          p.details.map((d) => <p key={d}>{d}</p>)
        ) : (
          <p>{p.summary}</p>
        )}
      </Prose>
    </div>
  );
}

/**
 * A project page is a stack of rows, `prose | exhibit`. The title's row
 * comes first; each section in components/projects/extras.ts then starts a
 * row of its own, or joins the row above. Flagships add a Numbers row.
 * Stack, Links and Research share the last row with the project card.
 */
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const extra = getExtra(p.slug);
  const body = bodies[p.slug] ?? {};
  const rows = projectRows(p);
  const numbers = allNumbers(p);
  const related = (p.research ?? []).map(getResearch).filter((e) => !!e);
  const isPrivate = p.visibility === "private";
  const when = extra?.when ?? p.year;
  const toc = sectionsOf(p);

  // The sections in extras.ts and the rows in bodies/ must agree, or the sidebar would list a heading that isn't there.
  if (bodies[p.slug]) {
    const ids = new Set(rows.map((r) => r.id));
    const stray = Object.keys(body.rows ?? {}).filter((id) => !ids.has(id));
    const missing = rows.filter((r) => !body.rows?.[r.id] && r.id !== SECTION.overview.id && r.id !== SECTION.how.id);
    if (stray.length || missing.length) {
      throw new Error(
        `Project "${p.slug}": sections in extras.ts and rows in bodies/ disagree (` +
          [...stray.map((id) => `no section for "${id}"`), ...missing.map((r) => `no row for "${r.id}"`)].join(", ") +
          ")",
      );
    }
  }

  // Sections that join share the row above: the first group is the title's own row.
  const groups: ProjectRow[][] = [[]];
  for (const row of rows) {
    if (row.join) groups[groups.length - 1].push(row);
    else groups.push([row]);
  }
  const [head, ...rest] = groups;

  const panes = (group: ProjectRow[]) =>
    group.map((r) => {
      const Pane = body.rows?.[r.id]?.Pane;
      return Pane ? <Pane key={r.id} project={p} /> : null;
    });
  // With nothing written for it, the title's row still shows the project's sourced numbers.
  const headHasPane = !!body.HeadPane || head.some((r) => body.rows?.[r.id]?.Pane);

  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[i - 1];
  const next = projects[i + 1];

  const header = (
    <PageHeader
      eyebrow={
        <>
          <TextLink href="/projects/">Projects</TextLink>
          <i aria-hidden="true" />
          <b>{p.name}</b>
          {p.command && <span className="cmd">{p.command}</span>}
          <i aria-hidden="true" />
          <span className="cmd">{when}</span>
          {isPrivate && <StatusBadge tone="ring">Private</StatusBadge>}
        </>
      }
      title={extra?.headline ?? p.name}
      lede={extra?.lede ?? p.summary}
      toc={toc}
    >
      {p.links.length > 0 && (
        <div className="cta">
          {p.links.map((l, n) => (
            <ButtonLink key={l.href} href={l.href} variant={n === 0 ? "primary" : "secondary"}>
              {l.label} <span aria-hidden="true">↗</span>
            </ButtonLink>
          ))}
        </div>
      )}
      {body.Opening && <body.Opening project={p} />}
    </PageHeader>
  );

  return (
    <>
      <Split
        as="div"
        paneLabel={p.name}
        pane={
          <>
            {body.HeadPane && <body.HeadPane project={p} />}
            {panes(head)}
            {!headHasPane && <NumbersExhibit project={p} id={hasNumbersSection(p) ? undefined : "numbers"} />}
          </>
        }
      >
        <div className="pj-head">{header}</div>
        {head.map((row) => (
          <Section key={row.id} p={p} row={row} body={body} />
        ))}
      </Split>

      {rest.map((group) => (
        <Split
          key={group[0].id}
          labelledBy={group[0].id}
          paneLabel={group[0].title}
          staticPane={group.some((r) => body.rows?.[r.id]?.staticPane)}
          pane={group.some((r) => body.rows?.[r.id]?.Pane) ? panes(group) : undefined}
        >
          {group.map((row, n) => (
            <Section key={row.id} p={p} row={row} body={body} first={n === 0} />
          ))}
        </Split>
      ))}

      {hasNumbersSection(p) && (
        <Split
          labelledBy={SECTION.numbers.id}
          paneLabel="where the numbers come from"
          pane={body.NumbersPane ? <body.NumbersPane project={p} /> : undefined}
        >
          <SectionHeader
            {...SECTION.numbers}
            note="Each one with where it comes from. If I can’t source a number, it isn’t here."
          />
          <div className="pj-nums">
            <Table stack label={`Numbers for ${p.name}`}>
              <thead>
                <tr>
                  <th scope="col">Number</th>
                  <th scope="col">What it measures</th>
                </tr>
              </thead>
              <tbody>
                {numbers.map((m, n) => (
                  <tr key={m.value + m.label} id={`lit-${numberLit(p.slug, n)}`} data-lit={numberLit(p.slug, n)}>
                    <th scope="row" className="num">
                      {m.value}
                    </th>
                    <td>
                      <span className="text-ink">{m.label}</span>
                      <small>{m.source}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Split>
      )}

      <Split
        labelledBy={SECTION.stack.id}
        paneLabel={`${p.name} at a glance`}
        pane={
          <>
            <ProjectCard project={p} />
            {body.EndPane && <body.EndPane project={p} />}
          </>
        }
      >
        <SectionHeader {...SECTION.stack} />
        {extra?.stack ? (
          <Parts
            label={`Stack for ${p.name}`}
            rows={extra.stack.map((s) => ({
              part: s.layer,
              does: (
                <>
                  {s.tools}
                  {s.path && <small className="mono">{s.path}</small>}
                </>
              ),
            }))}
          />
        ) : (
          <Tags items={p.stack} label="Stack" />
        )}

        <div className="pj-sec">
          <SectionHeader {...SECTION.links} />
          {p.links.length > 0 ? (
            <ul className="pj-links">
              {p.links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                  <span>{bare(l.href)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pj-private">
              This is private work, so there is no repository or live link to give. I’m happy to walk through it:{" "}
              <SmartLink className="lnk" href={mailto}>
                email me
              </SmartLink>
              .
            </p>
          )}
        </div>

        {related.length > 0 && (
          <div className="pj-sec">
            <SectionHeader {...SECTION.research} />
            <Rows label="Related research">
              {related.map((e) => (
                <Row
                  key={e.slug}
                  href={researchHref(e.slug)}
                  title={e.title}
                  summary={e.abstract}
                  meta={
                    <>
                      <Kind>{typeLabel[e.type]}</Kind>
                      <span className="when">{formatEntryDate(e)}</span>
                      <StatusBadge tone={statusTone[e.status]}>{statusLabel[e.status]}</StatusBadge>
                    </>
                  }
                />
              ))}
            </Rows>
          </div>
        )}

        <Pager
          prev={prev && { href: projectHref(prev.slug), title: prev.name }}
          next={next && { href: projectHref(next.slug), title: next.name }}
        />
      </Split>

      <HashLit />
    </>
  );
}
