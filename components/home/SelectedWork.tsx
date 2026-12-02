import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Fact } from "@/components/ui/Fact";
import { projectHref, proofOf, type Project } from "@/content/projects";
import { PageIcon, ProjectCover, Unbroken, lookOfProject } from "@/components/kit";

/**
 * One project, name first: its name (the link to its case study, stretched
 * over the whole entry), one plain sentence on what it does, and at most one
 * receipt. A flagship also has its cover, after the words.
 *
 * `kit-card` is here for what the kit hangs on it, not for its surface
 * (app/globals.css takes that off): the cover's drawing plays once when the
 * entry is hovered or focused, and the focus ring goes round the entry.
 */
function Entry({ project: p, cover }: { project: Project; cover?: boolean }) {
  const look = lookOfProject(p.slug);
  const proof = proofOf(p);
  return (
    <article className="kit-card sw-entry">
      <div className="sw-text">
        <h3 className="sw-name">
          <PageIcon icon={look.icon} hue={look.hue} size="sm" className="sw-tile" />
          <Link href={projectHref(p.slug)} className="kit-card-link">
            {p.name}
          </Link>
          <span className="sw-go" aria-hidden="true">
            →
          </span>
        </h3>
        <p className="sw-hook">
          <Unbroken>{p.benefit ?? p.short}</Unbroken>
        </p>
        {proof && (
          <p className="sw-proof">
            <Fact source={proof.source}>{proof.value}</Fact> <Unbroken>{proof.label}</Unbroken>
          </p>
        )}
      </div>
      {cover && <ProjectCover slug={p.slug} className="sw-cover" />}
    </article>
  );
}

/**
 * Home's "Selected work": the flagships side by side at equal weight, then
 * the rest of the featured projects as plain rows, then one link to the
 * index. On a phone every project is a row and no cover is drawn, so both
 * flagships are on the first screen; a small tile stands in for the cover.
 * One list in one order at every width.
 */
export function SelectedWork({ flagships, more }: { flagships: Project[]; more: Project[] }) {
  return (
    <div className="sw-wrap">
      <ul className="sw" aria-label="Selected work">
        {flagships.map((p) => (
          <li key={p.slug} className="sw-flag">
            <Entry project={p} cover />
          </li>
        ))}
        {more.map((p) => (
          <li key={p.slug} className="sw-more">
            <Entry project={p} />
          </li>
        ))}
      </ul>
      <p className="sw-all">
        <Link href="/projects/" className="more">
          All projects{" "}
          <span className="arr" aria-hidden="true">
            →
          </span>
        </Link>
      </p>
    </div>
  );
}
