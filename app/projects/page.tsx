import Link from "next/link";
import { projectHref, projects, type Project, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { getExtra } from "@/components/projects/extras";
import {
  Fact,
  MetricStrip,
  Page,
  PageHeader,
  Row,
  Rows,
  SectionHeader,
  StatusBadge,
  Table,
  Tags,
  TextLink,
  type TocItem,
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

const toc: TocItem[] = [
  { id: "start-here", title: "Start here" },
  { id: "more", title: "More work" },
  { id: "by-area", title: "By area" },
];

function Aside({ p }: { p: Project }) {
  return (
    <>
      {p.command && <span className="cmd">{p.command}</span>}
      <span className="cmd">{getExtra(p.slug)?.when ?? p.year}</span>
      {p.visibility === "private" && <StatusBadge tone="ring">Private</StatusBadge>}
    </>
  );
}

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);
  const open = projects.filter((p) => p.visibility === "public").length;

  return (
    <Page
      toc={toc}
      facts={{
        title: "In short",
        items: [
          { label: "Projects", value: `${projects.length}, ${open} with public source` },
          { label: "Start with", value: flagships.map((p) => p.name).join(" and ") },
          { label: "Private work", value: "Described, never linked" },
          { label: "Commit history", value: <TextLink href="/changelog/#activity">In the changelog</TextLink> },
        ],
      }}
    >
      <PageHeader
        eyebrow="Projects"
        title="What I’m building now, and the systems I’ve shipped."
        lede="Systems work, developer tools, and AI agents. Start with the first two: they are public, and each page has a diagram and the numbers I can back."
        toc={toc}
      />

      <section aria-labelledby="start-here">
        <SectionHeader id="start-here" title="Start here" note="The two I’d point you at first. Both are open source." />
        <div className="pj-rows">
        <Rows label="Flagship projects">
          {flagships.map((p) => {
            const flow = getExtra(p.slug)?.flow;
            return (
              <Row key={p.slug} href={projectHref(p.slug)} title={p.name} summary={p.summary} aside={<Aside p={p} />}>
                {flow && (
                  <ol className="pj-flow" aria-label={`How ${p.name} works, in order`}>
                    {flow.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                )}
                <MetricStrip items={p.metrics} />
                <Tags items={p.stack} label="Stack" />
              </Row>
            );
          })}
        </Rows>
        </div>
      </section>

      <section aria-labelledby="more">
        <SectionHeader
          id="more"
          title="More work"
          note="Production backends, campus systems, agents and an app. Private repositories are described but not linked."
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
                        <span className="pj-inline-num">
                          <Fact source={lead.source}>{lead.value}</Fact>
                        </span>{" "}
                        {lead.label}
                      </span>
                    </>
                  )}
                </div>
              </Row>
            );
          })}
        </Rows>
        </div>
      </section>

      <section aria-labelledby="by-area">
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
      </section>
    </Page>
  );
}
