import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, researchHref, statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { lookOfResearch } from "@/lib/kit/looks";
import { PageIcon } from "@/components/kit/PageIcon";
import { ResearchCover } from "@/components/kit/covers/ResearchCovers";
import { IntentLink } from "@/components/ui/IntentLink";
import { Mention } from "@/components/ui/Mention";
import { Kind, StatusBadge } from "@/components/ui/Tag";
import { statusTone } from "./status";

/**
 * A research entry as a card, on the kit's card frame so its radius, hover
 * and focus ring match the project cards: the entry's own cover, its tile
 * and title, the abstract, then one quiet line of type, year and status
 * with the project it belongs to.
 *
 * The title's link is stretched over the whole card. The project link sits
 * above that layer, so it stays its own stop for a keyboard and a finger.
 */
export function EntryCard({ entry, as: H = "h3" }: { entry: ResearchEntry; as?: "h2" | "h3" | "h4" }) {
  const look = lookOfResearch(entry.slug);
  const project = entry.project ? getProject(entry.project) : undefined;
  return (
    <article className="kit-card rs-card">
      <ResearchCover slug={entry.slug} title={entry.title} className="kit-card-cover" />
      <div className="kit-card-body">
        <H className="kit-card-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <IntentLink href={researchHref(entry.slug)} className="kit-card-link">
            {entry.title}
          </IntentLink>
        </H>
        <p className="kit-card-summary">{entry.abstract}</p>
        <div className="rs-card-foot">
          <p className="meta-line">
            <Kind>{typeLabel[entry.type]}</Kind>
            <span className="when">{formatEntryDate(entry)}</span>
            <StatusBadge tone={statusTone[entry.status]}>{statusLabel[entry.status]}</StatusBadge>
          </p>
          {project && (
            <p className="rs-card-rel">
              Project <Mention href={projectHref(project.slug)}>{project.name}</Mention>
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
