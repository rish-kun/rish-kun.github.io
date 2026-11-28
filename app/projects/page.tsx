import Link from "next/link";
import { projectHref, projects, type ProjectArea } from "@/content/projects";
import { addressOf, projectNo } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import { getExtra } from "@/components/projects/extras";
import { Group, Path } from "@/components/projects/parts";
import {
  Fact,
  Line,
  Lines,
  MetricStrip,
  Page,
  PageHeader,
  SmartLink,
  Spread,
  StatusBadge,
  Table,
  Tags,
  TermNote,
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

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);
  const open = projects.filter((p) => p.visibility === "public").length;
  const timeline = addressOf("/now/#activity");
  const hasCrore = rest.some((p) => p.metrics.some((m) => /\bCr\b/.test(m.value)));

  return (
    <Page
      facts={{
        title: "In short",
        items: [
          { label: "Projects", value: `${projects.length}, ${open} with public source` },
          { label: "Start with", value: flagships.map((p) => p.name).join(" and ") },
          { label: "Private work", value: "Described, never linked" },
          {
            label: "Commit history",
            value: <TextLink href="/now/#activity">{timeline ? `Section ${timeline}, on Now` : "On the Now page"}</TextLink>,
          },
        ],
      }}
    >
      <PageHeader
        opener
        eyebrow="Projects"
        title="What I’m building now, and the systems I’ve shipped."
        lede="Systems work, developer tools, and AI agents. Start with the first two: they are public, and each page has a drawing of how it works and the numbers I can back."
      />

      <section id="start-here" className="pj-first" aria-label="Start here">
        <Group title="Start here" />
        <div className="entries">
          {flagships.map((p) => {
            const no = projectNo(p.slug);
            const flow = getExtra(p.slug)?.flow;
            return (
              <article className="entry" key={p.slug}>
                <div className="entry-head">
                  <h3>
                    <span className="no">{no}</span>
                    <SmartLink href={projectHref(p.slug)}>{p.name}</SmartLink>
                  </h3>
                  <p className="entry-meta">
                    {p.command && <span className="mono">{p.command}</span>}
                    <span>{p.year}</span>
                    <span>Public source</span>
                  </p>
                </div>
                <p className="entry-sum">{p.summary}</p>
                {flow && <Path steps={flow} label={`How ${p.name} works, in order`} />}
                <MetricStrip items={p.metrics} />
                <div className="entry-foot">
                  <Tags items={p.stack} label="Stack" />
                  <SmartLink href={projectHref(p.slug)} className="read">
                    Read {no}{" "}
                    <span className="arr" aria-hidden="true">
                      →
                    </span>
                  </SmartLink>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="more" aria-label="More work">
        <Group
          title="More work"
          note="Production backends, campus systems, agents and an app. Private repositories are described but not linked."
        />
        <Spread margin={hasCrore ? <TermNote id="crore" /> : null}>
          <div className="pj-lines">
            <Lines label="More projects">
            {rest.map((p) => {
              const lead = p.metrics[0];
              const isPrivate = p.visibility === "private";
              return (
                <Line
                  key={p.slug}
                  no={projectNo(p.slug)}
                  title={p.name}
                  href={projectHref(p.slug)}
                  tail={
                    <>
                      <span className={isPrivate ? "pj-yr" : undefined}>{getExtra(p.slug)?.when ?? p.year}</span>
                      {isPrivate && <StatusBadge tone="ring">Private</StatusBadge>}
                    </>
                  }
                  sub={
                    <>
                      {p.short}
                      {lead && (
                        <>
                          {" "}
                          <Fact source={lead.source}>{lead.value}</Fact> {lead.label}.
                        </>
                      )}
                    </>
                  }
                />
              );
            })}
            </Lines>
          </div>
        </Spread>
      </section>

      <section id="by-area" aria-label="By area">
        <Group title="By area" note="The same projects, grouped by the kind of work." />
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
                          <span className="pj-no">{projectNo(p.slug)}</span>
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
      </section>
    </Page>
  );
}
