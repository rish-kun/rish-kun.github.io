import { IntentLink } from "@/components/ui/IntentLink";
import { formatEntryDate, researchHref, statusLabel, typeLabel, type ResearchEntry } from "@/content/research";
import { Chip } from "@/components/kit/Chip";
import { PageIcon } from "@/components/kit/PageIcon";
import { ResearchCover } from "@/components/kit/covers/ResearchCovers";
import { lookOfResearch, statusLook, typeHue } from "@/lib/kit/looks";
import "./blueprint.css";

interface Props {
  entry: ResearchEntry;
  /** Heading level of the title. Default h3. */
  as?: "h2" | "h3";
  /** The abstract under the title. Default true. */
  abstract?: boolean;
}

/**
 * A research entry as a card: its cover (drawn from the entry's own data),
 * type and status, title and abstract. The whole card is the link. It is
 * the kit's card with a research top, so it sits beside project cards.
 */
export function ResearchCard({ entry: e, as: H = "h3", abstract = true }: Props) {
  const look = lookOfResearch(e.slug);
  const status = statusLook[e.status];
  return (
    <article className="kit-card bp-rcard">
      <ResearchCover slug={e.slug} className="kit-card-cover" />
      <div className="kit-card-body">
        <p className="bp-rcard-meta">
          <Chip hue={typeHue[e.type]}>{typeLabel[e.type]}</Chip>
          <Chip hue={status.hue} mark={status.mark}>
            {statusLabel[e.status]}
          </Chip>
          <span className="when">{formatEntryDate(e)}</span>
        </p>
        <H className="kit-card-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <IntentLink href={researchHref(e.slug)} className="kit-card-link">
            {e.title}
          </IntentLink>
        </H>
        {abstract && <p className="kit-card-summary">{e.abstract}</p>}
      </div>
    </article>
  );
}

/** A grid of research cards: two across where they fit, one on phones. */
export function ResearchCardGrid({ entries, label = "Research", ...card }: { entries: ResearchEntry[]; label?: string } & Omit<Props, "entry">) {
  return (
    <ul className="kit-cards bp-rcards" aria-label={label}>
      {entries.map((e) => (
        <li key={e.slug}>
          <ResearchCard entry={e} {...card} />
        </li>
      ))}
    </ul>
  );
}
