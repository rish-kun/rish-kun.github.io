import type { CSSProperties } from "react";
import { IntentLink as Link } from "@/components/ui/IntentLink";
import { projectHref, type Project } from "@/content/projects";
import { PageIcon, ProjectChips, ProjectCover, hueClass, lookOfProject } from "@/components/kit";
import { allNumbers, getExtra, lineOf } from "@/components/projects/extras";
import { RecordLinks, RecordRows, Sourced } from "@/components/projects/parts";

/** A card's name line: the project's tile, its name as the card's link, and its command. */
function Name({ project: p }: { project: Project }) {
  const look = lookOfProject(p.slug);
  return (
    <h3 className="kit-card-title">
      <PageIcon icon={look.icon} hue={look.hue} size="md" />
      <Link href={projectHref(p.slug)} className="kit-card-link">
        {p.name}
      </Link>
      {p.command && <code className="kit-card-alias">{p.command}</code>}
    </h3>
  );
}

/**
 * The featured project, told as a story: its cover, the tension it turns
 * on, and its decision record with the numbers as receipts. `as="note"` is
 * the same record for a phone, where the project's row above already
 * carries the tension line, so the note is headed by the decision instead.
 */
function Story({ project: p, as = "lead" }: { project: Project; as?: "lead" | "note" }) {
  const record = getExtra(p.slug)?.decision;
  if (!record) throw new Error(`Home's lead project "${p.slug}" needs a decision record in components/projects/extras.ts`);
  const numbers = allNumbers(p);
  return (
    <article className={`kit-card sw-story sw-${as} ${hueClass(lookOfProject(p.slug).hue)}`} data-spot>
      <ProjectCover slug={p.slug} className="kit-card-cover" />
      <div className="kit-card-body">
        <Name project={p} />
        {as === "lead" ? (
          <p className="sw-story-h">
            <Sourced text={lineOf(p)} numbers={numbers} />
          </p>
        ) : (
          <p className="sw-story-h">
            <span className="sw-story-k">Decision record</span>
            <span className="sr-only">: </span>
            {record.title}
          </p>
        )}
        <RecordRows record={record} numbers={numbers} />
        <div className="sw-story-foot">
          <RecordLinks
            record={{ ...record, links: [...record.links, { label: "Case study", href: projectHref(p.slug) }] }}
            base={projectHref(p.slug)}
          />
          <ProjectChips project={p} />
        </div>
      </div>
    </article>
  );
}

/** Another project in a few lines: a small card beside the story, a row on a phone. */
function Brief({ project: p }: { project: Project }) {
  return (
    <article className={`kit-card sw-brief ${hueClass(lookOfProject(p.slug).hue)}`} data-spot>
      <ProjectCover slug={p.slug} className="kit-card-cover" />
      <div className="kit-card-body">
        <Name project={p} />
        <p className="kit-card-summary">
          <Sourced text={lineOf(p)} numbers={allNumbers(p)} />
        </p>
        <ProjectChips project={p} />
      </div>
    </article>
  );
}

/**
 * Home's "Selected work": one project told as a story, the others in brief.
 *
 * Where there is room the story leads and the briefs stand beside it. On a
 * phone every project is one row first (its name and its tension line, at a
 * readable measure), so all of them are on the first screen, and the story
 * follows as a note. The story is therefore rendered twice and CSS shows
 * one of the two (`.sw-lead` / `.sw-note`, and the lead's own row): a hidden
 * copy is out of the tab order and the accessibility tree, so the order
 * read and tabbed is the order seen at every width.
 */
export function SelectedWork({ lead, briefs }: { lead?: Project; briefs: Project[] }) {
  return (
    <div className="sw-wrap">
      <div className="sw" data-spot-group>
        {lead && <Story project={lead} />}
        <ul className="sw-list kit-as-rows" aria-label="Selected work" style={{ "--briefs": briefs.length } as CSSProperties}>
          {lead && (
            <li className="sw-row-lead">
              <Brief project={lead} />
            </li>
          )}
          {briefs.map((p) => (
            <li key={p.slug}>
              <Brief project={p} />
            </li>
          ))}
        </ul>
        {lead && <Story project={lead} as="note" />}
      </div>
    </div>
  );
}
