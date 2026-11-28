import Link from "next/link";
import { projectHref, projects, type Project, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { IngestExhibit, ScanExhibit } from "@/components/exhibits";
import { OneNumberExhibit } from "@/components/projects/exhibits";
import { getExtra, numberLit } from "@/components/projects/extras";
import {
  Mark,
  PageHeader,
  Row,
  Rows,
  SectionHeader,
  Split,
  StatusBadge,
  Table,
  Tags,
  TextLink,
} from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

const AREAS: ProjectArea[] = ["Backend", "Infrastructure", "AI agents", "Developer tools", "Apps"];

/**
 * The exhibit each flagship brings, and the line in it that backs the
 * project's lead number. The same two artefacts open Home.
 */
const FLAGSHIP: Record<string, { pane: React.ReactNode; line: string }> = {
  "claude-tracker": { pane: <IngestExhibit />, line: "ct-nofield" },
  "semantic-cache": { pane: <ScanExhibit />, line: "sc-scan" },
};

function Aside({ p }: { p: Project }) {
  return (
    <>
      {p.command && <span className="cmd">{p.command}</span>}
      <span className="cmd">{getExtra(p.slug)?.when ?? p.year}</span>
      {p.visibility === "private" && <StatusBadge tone="ring">Private</StatusBadge>}
    </>
  );
}

/** A flagship on the index: name line, summary with its lead number marked, the path through it, stack, links. */
function Flagship({ p }: { p: Project }) {
  const flow = getExtra(p.slug)?.flow;
  const lead = p.metrics[0];
  const line = FLAGSHIP[p.slug]?.line;
  return (
    <article className="proj">
      <div className="proj-top">
        <h3 id={`project-${p.slug}`}>
          <Link href={projectHref(p.slug)}>{p.name}</Link>
        </h3>
        <Aside p={p} />
      </div>
      <p>{p.summary}</p>
      {lead && (
        <p className="pj-lead">
          {line ? <Mark to={line}>{lead.value}</Mark> : <b>{lead.value}</b>} {lead.label}.
        </p>
      )}
      {flow && (
        <p className="flow" aria-label="How it flows">
          {flow.map((step) => (
            <span key={step}>{step}</span>
          ))}
        </p>
      )}
      <Tags items={p.stack} label="Stack" />
      <div className="row-links">
        <Link className="lnk" href={projectHref(p.slug)}>
          Read the project <span aria-hidden="true">→</span>
        </Link>
        {p.links.map((l) => (
          <TextLink key={l.href} href={l.href}>
            {l.label}
          </TextLink>
        ))}
      </div>
    </article>
  );
}

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);
  const open = projects.filter((p) => p.visibility === "public").length;
  const [first, ...moreFlagships] = flagships;

  return (
    <>
      {/* The title and the first project share a row, so the first exhibit sits beside the title on a wide screen
          and straight after the first project on a phone. */}
      <Split
        as="div"
        paneLabel={first ? first.name : "projects"}
        pane={
          <>
            <p className="pane-note">
              {projects.length} projects, {open} with public source. Private repositories are described here, never
              linked.
            </p>
            {first && FLAGSHIP[first.slug]?.pane}
          </>
        }
      >
        <PageHeader
          eyebrow="Projects"
          title="What I’m building now, and the systems I’ve shipped."
          lede="Systems work, developer tools, and AI agents. Two are open source with a diagram and the numbers I can back; the rest follow."
        />
        <div className="pj-sec">
          <SectionHeader id="start-here" title="Start here" />
          {first && <Flagship p={first} />}
        </div>
      </Split>

      {moreFlagships.map((p) => (
        <Split key={p.slug} tight labelledBy={`project-${p.slug}`} paneLabel={p.name} pane={FLAGSHIP[p.slug]?.pane}>
          <Flagship p={p} />
        </Split>
      ))}

      <Split labelledBy="more" paneLabel="one number per project" pane={<OneNumberExhibit items={rest} />}>
        <SectionHeader
          id="more"
          title="More work"
          note="Production backends, campus systems, agents and an app."
        />
        <div className="pj-rows">
          <Rows label="More projects">
            {rest.map((p) => {
              const lead = p.metrics[0];
              return (
                <Row key={p.slug} href={projectHref(p.slug)} title={p.name} summary={p.summary} aside={<Aside p={p} />}>
                  <div className="pj-sub">
                    <span>{p.areas.join(", ")}</span>
                    {lead && (
                      <>
                        <span className="dot" aria-hidden="true" />
                        <span>
                          <Mark to={numberLit(p.slug, 0)}>{lead.value}</Mark> {lead.label}
                        </span>
                      </>
                    )}
                  </div>
                </Row>
              );
            })}
          </Rows>
        </div>

        <div className="pj-sec">
          <SectionHeader id="by-area" title="By area" note="The same projects, grouped by the kind of work." />
          <Table stack label="Projects by area">
            <thead className="sr-only">
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Projects</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => {
                const inArea = projects.filter((p) => p.areas.includes(area));
                if (!inArea.length) return null;
                return (
                  <tr key={area}>
                    <th scope="row" style={{ width: "30%" }}>
                      {area}
                    </th>
                    <td>
                      <ul className="pj-area-list">
                        {inArea.map((p) => (
                          <li key={p.slug}>
                            <Link className="lnk" href={projectHref(p.slug)}>
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <p className="sec-note">
            The commit history behind these is on <TextLink href="/now/#activity">the Now page</TextLink>.
          </p>
        </div>
      </Split>
    </>
  );
}
