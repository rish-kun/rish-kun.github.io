import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Fact } from "@/components/ui/Fact";
import { projectHref, type Project } from "@/content/projects";
import { Chip, PageIcon, ProjectCover, Unbroken, hueClass, lookOfProject, statusOf } from "@/components/kit";
import { allNumbers, getExtra } from "./extras";
import { IndexStage, type IndexGroup } from "./IndexStage";
import "./project-index.css";

export interface ProjectIndexGroup {
  id?: string;
  title?: string;
  note?: string;
  projects: Project[];
  /** Sourced numbers on each row of this group. Default 1. */
  receipts?: number;
  /** Rows of this group carry their cover where there is no preview beside the list (phones). */
  covers?: boolean;
}

interface Props {
  groups: ProjectIndexGroup[];
  /** Names the list when a group has no title of its own. */
  label: string;
  /** Heading level of a project's name. Default h3. */
  as?: "h3" | "h4";
  /** Only the first row carries its cover on phones, whatever the groups say (Home). */
  leadCover?: boolean;
}

/** Status first ("Building now" or the year), then Private. The areas are in the preview and on the project's page. */
function State({ project: p }: { project: Project }) {
  const status = statusOf(p);
  return (
    <span className="pix-state">
      {status.kind === "building" ? (
        <Chip hue="green" mark="dot">
          {status.label}
        </Chip>
      ) : (
        <Chip mark="ring">{status.label}</Chip>
      )}
      {p.visibility === "private" && (
        <Chip outline icon="lock">
          Private
        </Chip>
      )}
    </span>
  );
}

function IndexRow({
  project: p,
  receipts,
  cover,
  as: H,
}: {
  project: Project;
  receipts: number;
  cover: boolean;
  as: "h3" | "h4";
}) {
  const look = lookOfProject(p.slug);
  const shown = allNumbers(p).slice(0, Math.max(0, receipts));
  return (
    <article className={`pix-row ${hueClass(look.hue)}`}>
      {cover && <ProjectCover slug={p.slug} className="pix-row-cover" />}
      <div className="pix-top">
        <PageIcon icon={look.icon} hue={look.hue} size="md" />
        <H className="pix-name">
          <Link href={projectHref(p.slug)} className="pix-link">
            {p.name}
          </Link>
        </H>
        {p.command && <code className="pix-alias">{p.command}</code>}
        <State project={p} />
      </div>
      <p className="pix-line">
        <Unbroken>{p.benefit ?? p.short}</Unbroken>
      </p>
      {shown.length > 0 && (
        <ul className="pix-receipts" aria-label={`${p.name} in numbers`}>
          {shown.map((m) => (
            <li key={m.value + m.label}>
              <Fact source={m.source}>{m.value}</Fact> <Unbroken>{m.label}</Unbroken>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/**
 * The preview: the project's drawing, then what I say about it in my own
 * words (the headline of its page), the path through it where there is one,
 * and where it stands. Nothing here is a link or a number: the row is the
 * link and holds the receipts, so the preview can stay out of the tab order.
 */
function IndexPane({ project: p }: { project: Project }) {
  const look = lookOfProject(p.slug);
  const extra = getExtra(p.slug);
  return (
    <div className={`pix-pane ${hueClass(look.hue)}`}>
      <ProjectCover slug={p.slug} className="pix-pane-cover" />
      <div className="pix-pane-body">
        <p className="pix-words">
          <Unbroken>{extra?.headline ?? p.summary}</Unbroken>
        </p>
        {extra?.flow && (
          <ol className="pix-flow">
            {extra.flow.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        <dl className="pix-facts">
          <div>
            <dt>When</dt>
            <dd className="num">{extra?.when ?? p.year}</dd>
          </div>
          <div>
            <dt>Areas</dt>
            <dd>{p.areas.join(", ")}</dd>
          </div>
          {extra?.context && (
            <div>
              <dt>{extra.context.label}</dt>
              <dd>{extra.context.value}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}

/**
 * Projects as an index with a focused preview: a compact row per project
 * (icon, name, alias, status, one line, its sourced numbers) and, beside the
 * list on a wide window, a preview that follows the row under the pointer
 * or the keyboard. On a phone it is one readable column; the rows marked
 * `covers` keep their drawing above the name.
 *
 * Used on Home (the featured three) and on /projects/ (all of them, in
 * groups). The state lives in <IndexStage>; everything else is rendered here.
 */
export function ProjectIndex({ groups, label, as = "h3", leadCover }: Props) {
  let first = true;
  const built: IndexGroup[] = groups.map((g) => ({
    id: g.id,
    title: g.title,
    note: g.note,
    items: g.projects.map((p) => {
      const cover = leadCover ? first : !!g.covers;
      first = false;
      return {
        key: p.slug,
        row: <IndexRow project={p} receipts={g.receipts ?? 1} cover={cover} as={as} />,
        pane: <IndexPane project={p} />,
      };
    }),
  }));
  return <IndexStage groups={built} label={label} />;
}
