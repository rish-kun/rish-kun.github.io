import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Fact } from "@/components/ui/Fact";
import { projectHref, type Metric, type Project } from "@/content/projects";
import { Atlas, PageIcon, ProjectChips, Unbroken, hueClass, lookOfProject } from "@/components/kit";
import { getPlate } from "@/lib/kit/atlas";
import { allNumbers, getExtra } from "./extras";

/** The sourced numbers a plate names as its result, in the plate's order. */
function resultsOf(p: Project): Metric[] {
  const all = allNumbers(p);
  return (getPlate(p.slug)?.results ?? []).map((v) => all.find((m) => m.value === v)).filter((m): m is Metric => !!m);
}

/**
 * The decision and what came of it, beside a plate: the constraint and the
 * choice from the project's decision record (extras.ts), then the numbers
 * the plate names as its result, each a receipt. Nothing here is new copy.
 */
export function Brief({ project: p }: { project: Project }) {
  const record = getExtra(p.slug)?.decision;
  const results = resultsOf(p);
  if (!record) return null;
  return (
    <dl className="pl-brief">
      <div>
        <dt>Constraint</dt>
        <dd>
          <Unbroken>{record.constraint}</Unbroken>
        </dd>
      </div>
      <div>
        <dt>Decision</dt>
        <dd>
          <Unbroken>{record.choice}</Unbroken>
        </dd>
      </div>
      {results.length > 0 && (
        <div>
          <dt>Result</dt>
          <dd>
            <ul className="pl-results" aria-label={`${p.name}: results`}>
              {results.map((m) => (
                <li key={m.value + m.label}>
                  <Fact source={m.source}>{m.value}</Fact> <Unbroken>{m.label}</Unbroken>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      )}
    </dl>
  );
}

/**
 * A flagship as an entry of the atlas: its name and one line, its plate (the
 * mechanism, drawn, with three routes to follow), and the decision and
 * result beside it. Home shows one, stacked; the projects index shows both,
 * with the brief beside the plate where there is room (`layout="beside"`).
 *
 * Unlike a card, the entry is not one big link: the plate takes clicks of
 * its own. The name and the line at the foot go to the project's page.
 */
export function AtlasEntry({
  project: p,
  layout = "stacked",
  as: H = "h3",
  line = "benefit",
  head = true,
}: {
  project: Project;
  layout?: "stacked" | "beside";
  as?: "h2" | "h3";
  /** Which line leads: what it does for the people using it, or the short description. */
  line?: "benefit" | "short";
  /**
   * The name, chips and line over the plate. Home leaves them off: its index already names the project
   * just above, and the room goes to the drawing. The entry then keeps its heading for screen readers.
   */
  head?: boolean;
}) {
  const look = lookOfProject(p.slug);
  const plate = getPlate(p.slug);
  if (!plate) return null;
  return (
    <article className={`pl ${hueClass(look.hue)}`} data-layout={layout}>
      {head ? (
      <header className="pl-head">
        <H className="pl-title">
          <PageIcon icon={look.icon} hue={look.hue} size="md" />
          <Link href={projectHref(p.slug)} className="pl-name">
            {p.name}
          </Link>
          {p.command && <code className="kit-card-alias">{p.command}</code>}
        </H>
        <ProjectChips project={p} />
        <p className="pl-line">
          <Unbroken>{line === "benefit" ? (p.benefit ?? p.short) : p.short}</Unbroken>
        </p>
      </header>
      ) : (
        <H className="sr-only">
          {p.name}: {plate.title.toLowerCase()}
        </H>
      )}
      <div className="pl-body" data-head={head ? undefined : "none"}>
        <Atlas slug={p.slug} className="pl-atlas" />
        <div className="pl-side">
          <Brief project={p} />
          <p className="pl-more">
            <Link href={`${projectHref(p.slug)}#decision`} className="lnk">
              Decision record
            </Link>
            <Link href={projectHref(p.slug)} className="pl-open">
              Open {p.name}{" "}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </Link>
          </p>
        </div>
      </div>
    </article>
  );
}
