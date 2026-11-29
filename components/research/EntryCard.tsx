import { PageIcon, ResearchCover, Unbroken } from "@/components/kit";
import { IntentLink } from "@/components/ui/IntentLink";
import { getProject, projectHref } from "@/content/projects";
import { formatEntryDate, researchHref, type ResearchEntry } from "@/content/research";
import { hueClass, lookOfProject, lookOfResearch } from "@/lib/kit/looks";
import { EntryChips } from "./EntryChips";

/**
 * A research entry as a card, built on the kit's card shell so it behaves
 * like a project card: the entry's own cover (it plays once when the card is
 * hovered or focused), the pointer's light in the entry's hue, and one link
 * stretched over the whole card. The related project is a second link that
 * sits above that layer, so it stays its own target for pointer and keyboard.
 */
export function EntryCard({ entry: e, as: H = "h2" }: { entry: ResearchEntry; as?: "h2" | "h3" }) {
  const look = lookOfResearch(e.slug);
  const project = e.project ? getProject(e.project) : undefined;
  return (
    <article className={`kit-card rs-entry ${hueClass(look.hue)}`} data-spot>
      <ResearchCover slug={e.slug} title={e.title} className="kit-card-cover" />
      <div className="kit-card-body">
        <H className="kit-card-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <IntentLink href={researchHref(e.slug)} className="kit-card-link">
            {e.title}
          </IntentLink>
        </H>
        <p className="kit-card-summary">
          <Unbroken>{e.abstract}</Unbroken>
        </p>
        <div className="rs-entry-foot">
          <div className="rs-entry-meta">
            <EntryChips entry={e} />
            <span className="rs-entry-when">{formatEntryDate(e)}</span>
          </div>
          {project && (
            <IntentLink href={projectHref(project.slug)} className="rs-entry-rel">
              <span className="sr-only">Project: </span>
              <PageIcon {...lookOfProject(project.slug)} size="sm" />
              {project.name}
            </IntentLink>
          )}
        </div>
      </div>
    </article>
  );
}
