import { getProject, projectHref } from "@/content/projects";
import {
  formatEntryDate,
  research,
  researchHref,
  statusLabel,
  typeLabel,
  type ResearchStatus,
  type ResearchType,
} from "@/content/research";
import { statusMeaning, typeMeaning } from "@/content/research/labels";
import { leads } from "@/content/research/leads";
import { pageMetadata } from "@/lib/metadata";
import { Kind, PageHeader, SectionHeader, Split, StatusBadge } from "@/components/ui";
import { ResearchIndex, type IndexEntry } from "@/components/research/ResearchIndex";
import { statusTone } from "@/components/research/status";

export const metadata = pageMetadata({
  title: "Research",
  description:
    "Studies and working notes on the systems I’m building: how I evaluate them, the numbers, and where each number comes from.",
  path: "/research/",
});

/** What the type and status words mean, behind a disclosure under the entries. */
function Labels() {
  return (
    <details className="rs-key">
      <summary>What the type and status labels mean</summary>
      <div className="rs-legend">
        <h3>Type</h3>
        <dl>
          {(Object.keys(typeLabel) as ResearchType[]).map((t) => (
            <div key={t}>
              <dt>
                <Kind>{typeLabel[t]}</Kind>
              </dt>
              <dd>{typeMeaning[t]}</dd>
            </div>
          ))}
        </dl>
        <h3>Status</h3>
        <dl>
          {(Object.keys(statusLabel) as ResearchStatus[]).map((s) => (
            <div key={s}>
              <dt>
                <StatusBadge tone={statusTone[s]}>{statusLabel[s]}</StatusBadge>
              </dt>
              <dd>{statusMeaning[s]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </details>
  );
}

export default function Research() {
  const entries: IndexEntry[] = research.map((e) => {
    const project = e.project ? getProject(e.project) : undefined;
    const lead = leads[e.slug];
    return {
      slug: e.slug,
      href: researchHref(e.slug),
      title: e.title,
      abstract: e.abstract,
      type: e.type,
      status: e.status,
      year: e.year,
      when: formatEntryDate(e),
      tags: e.tags,
      project: project ? { name: project.name, href: projectHref(project.slug) } : undefined,
      pane: lead?.exhibit,
      paneLabel: lead?.label,
    };
  });

  return (
    <>
      <Split
        as="header"
        paneLabel="how this page is laid out"
        pane={
          entries.length > 0 && (
            <p className="pane-note">
              Each entry sits beside the one artefact it rests on: <b>a result</b> for a study, <b>the design itself</b>{" "}
              for notes.
            </p>
          )
        }
      >
        <PageHeader
          eyebrow="Research"
          title="Studies and working notes on the systems I’m building."
          lede="I write up how I evaluate what I build: the method, the numbers, and where each number comes from. Every entry says how finished it is, and a result that says no is published like any other."
        />
      </Split>

      {entries.length === 0 ? (
        <Split labelledBy="entries">
          <SectionHeader id="entries" title="Entries" />
          <p className="empty">Nothing published yet. Studies and working notes will be listed here.</p>
          <Labels />
        </Split>
      ) : (
        <>
          <ResearchIndex entries={entries} />
          <Split as="div" tight>
            <Labels />
          </Split>
        </>
      )}
    </>
  );
}
