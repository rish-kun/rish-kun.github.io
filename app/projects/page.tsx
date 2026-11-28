import Link from "next/link";
import { projectHref, projects, type Project, type ProjectArea } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { kindLabel, kindMark } from "@/lib/changelog";
import { AreaFilter } from "@/components/projects/AreaFilter";
import { getExtra } from "@/components/projects/extras";
import { Sources, Stats, WhenTag } from "@/components/projects/parts";
import { areaSlug, inProgress, projectWhen, shown } from "@/components/projects/when";
import { MetricStrip, Page, PageHeader, SectionHeader, StatusBadge, Tags, TextLink, type TocItem } from "@/components/ui";
import "@/components/projects/projects.css";

export const metadata = pageMetadata({
  title: "Projects",
  description:
    "What I’m building now and what I’ve shipped: a Claude Code usage tracker, a C++20 semantic cache, fest backends, campus systems and evaluated AI agents.",
  path: "/projects/",
  image: "/projects/og.png",
});

const AREAS: ProjectArea[] = ["Backend", "Infrastructure", "AI agents", "Developer tools", "Apps"];
const LIST = "project-list";

const toc: TocItem[] = [
  { id: "pinned", title: "Pinned" },
  { id: "more", title: "More work" },
];

/** The tag gutter and the node: the same rail the changelog is drawn on. */
function Gutter({ p }: { p: Project }) {
  const when = projectWhen(p);
  return (
    <>
      <div className="cl-when">
        <WhenTag when={when} className="cl-tag" />
        <span className="cl-kind">
          <i aria-hidden="true">{kindMark.project}</i> {kindLabel.project}
        </span>
      </div>
      <span className="cl-node" aria-hidden="true" />
    </>
  );
}

/** Status words come from the content: the changelog's "Building" line and the project's visibility. */
function Badges({ p }: { p: Project }) {
  return (
    <p className="cl-badges">
      {inProgress(p) && <StatusBadge tone="progress">In progress</StatusBadge>}
      {p.visibility === "private" ? (
        <StatusBadge tone="ring">Private</StatusBadge>
      ) : (
        <StatusBadge tone="ok">Public</StatusBadge>
      )}
      <span className="pj-areas">{p.areas.join(" · ")}</span>
    </p>
  );
}

function Title({ p }: { p: Project }) {
  return (
    <div className="pj-top">
      <h3>
        <Link href={projectHref(p.slug)}>{p.name}</Link>
      </h3>
      {p.command && <span className="cmd">{p.command}</span>}
      <span className="go" aria-hidden="true">
        →
      </span>
    </div>
  );
}

const entryProps = (p: Project) => ({
  className: "cl-e pj-e",
  "data-kind": "project",
  "data-state": inProgress(p) ? "now" : "shipped",
  "data-area": p.areas.map(areaSlug).join(" "),
});

export default function Projects() {
  const flagships = projects.filter((p) => p.flagship);
  const rest = projects.filter((p) => !p.flagship);
  const open = projects.filter((p) => p.visibility === "public").length;
  const options = [
    { value: "all", label: "All", count: projects.length },
    ...AREAS.map((area) => ({
      value: areaSlug(area),
      label: area,
      count: projects.filter((p) => p.areas.includes(area)).length,
    })).filter((o) => o.count > 0),
  ];

  return (
    <Page
      toc={toc}
      facts={{
        title: "In short",
        items: [
          { label: "Projects", value: `${projects.length}, ${open} with public source` },
          { label: "Private work", value: "Described, never linked" },
          { label: "A lit node", value: "In progress, per my changelog" },
          { label: "Commit history", value: <TextLink href="/changelog/#activity">In the changelog</TextLink> },
        ],
      }}
    >
      <PageHeader
        eyebrow={
          <>
            Projects
            <i aria-hidden="true" />
            <span>
              {projects.length} entries, {open} public
            </span>
          </>
        }
        title="What I’m building now, and the systems I’ve shipped."
        lede="Systems work, developer tools, and AI agents. Two are open source with a diagram and the numbers I can back; the rest follow."
      >
        <div className="cl-bar pj-bar">
          <p className="sec-note">
            A tag shows a month only when my résumé or my commit history backs it; otherwise it is the year. A dotted
            number shows its source in the bar at the bottom.
          </p>
          <AreaFilter target={LIST} options={options} />
        </div>
      </PageHeader>

      <div className="pj-index" id={LIST} data-filter="all">
        <section className="section" aria-labelledby="pinned">
          <SectionHeader id="pinned" title="Pinned" note="The two projects I point people at first." />
          <ol className="cl pj-cl" data-filter="all" aria-label="Pinned projects">
            {flagships.map((p) => {
              const flow = getExtra(p.slug)?.flow;
              const metrics = shown(p.metrics);
              return (
                <li key={p.slug} {...entryProps(p)}>
                  <Gutter p={p} />
                  <div className="cl-body">
                    <article className="pin pj-pin">
                      <Badges p={p} />
                      <Title p={p} />
                      <p className="pj-sum">{p.summary}</p>
                      {flow && (
                        <ol className="pj-flow" aria-label={`How ${p.name} works, in order`}>
                          {flow.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>
                      )}
                      <MetricStrip items={metrics} />
                      <Tags items={p.stack} label="Stack" />
                      <Sources sources={metrics.map((m) => m.source)} />
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="section" aria-labelledby="more">
          <SectionHeader
            id="more"
            title="More work"
            note="Production backends, campus systems, agents and an app. Private repositories are described but not linked."
          />
          <ol className="cl pj-cl" data-filter="all" aria-label="More projects">
            {rest.map((p) => {
              const lead = shown(p.metrics.slice(0, 1));
              return (
                <li key={p.slug} {...entryProps(p)}>
                  <Gutter p={p} />
                  <div className="cl-body">
                    <Badges p={p} />
                    <Title p={p} />
                    <p className="pj-sum">{p.short}</p>
                    <Stats items={lead} />
                    <Sources sources={lead.map((m) => m.source)} />
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </Page>
  );
}
