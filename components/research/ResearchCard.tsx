import { getProject } from "@/content/projects";
import { formatEntryDate, researchHref, statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { Chip, Chips } from "@/components/kit/Chip";
import { PageIcon } from "@/components/kit/PageIcon";
import { ResearchCover } from "@/components/kit/covers/ResearchCovers";
import { SmartLink } from "@/components/ui/SmartLink";
import { WorkLink } from "@/components/ui/WorkLink";
import { hueClass, lookOfResearch, statusLook, typeHue } from "@/lib/kit/looks";

/** The type and status of an entry as kit chips, in that order. Used on the card and in the entry header. */
export function entryChips(entry: Pick<ResearchEntry, "type" | "status">) {
  const status = statusLook[entry.status];
  return [
    <Chip key="type" hue={typeHue[entry.type]}>
      {typeLabel[entry.type]}
    </Chip>,
    <Chip key="status" hue={status.hue} mark={status.mark}>
      {statusLabel[entry.status]}
    </Chip>,
  ];
}

/**
 * A research entry as a card, built on the kit's card so it lights up the
 * same way a project card does: the entry's cover drawing, icon tile +
 * title + year, the abstract, a hairline, where it leads (its project and
 * the sections worth jumping to), and its type and status.
 *
 * The title's link is stretched over the card; the links under the hairline
 * sit above that layer and stay their own stops.
 */
export function ResearchCard({ entry: e, as: H = "h2" }: { entry: ResearchEntry; as?: "h2" | "h3" }) {
  const look = lookOfResearch(e.slug);
  const href = researchHref(e.slug);
  const project = e.project ? getProject(e.project) : undefined;
  const jump = (e.jump ?? []).map((id) => e.sections?.find((s) => s.id === id)).filter((s) => !!s);
  return (
    <article className={`kit-card rs-card ${hueClass(look.hue)}`}>
      <ResearchCover slug={e.slug} title={e.title} className="kit-card-cover" />
      <div className="kit-card-body">
        <div className="kit-card-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <H className="rs-card-h">
            <SmartLink href={href} className="kit-card-link">
              {e.title}
            </SmartLink>
          </H>
          <span className="kit-card-alias">{formatEntryDate(e)}</span>
        </div>
        <p className="kit-card-summary">{e.abstract}</p>
        {(project || jump.length > 0) && (
          <dl className="rs-card-meta">
            {project && (
              <div>
                <dt>Project</dt>
                <dd>
                  <WorkLink slug={project.slug}>{project.name}</WorkLink>
                </dd>
              </div>
            )}
            {jump.length > 0 && (
              <div>
                <dt>Go to</dt>
                <dd>
                  {jump.map((s) => (
                    <SmartLink key={s.id} className="lnk" href={`${href}#${s.id}`}>
                      {s.title}
                    </SmartLink>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        )}
        <Chips className="kit-card-chips" label="Type and status" items={entryChips(e)} />
      </div>
    </article>
  );
}
