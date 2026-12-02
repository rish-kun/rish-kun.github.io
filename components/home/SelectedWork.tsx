import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Fact } from "@/components/ui/Fact";
import { projectHref, proofOf, type Project } from "@/content/projects";
import { ProjectCover, Unbroken } from "@/components/kit";

/**
 * One project as a row: its name (the link to its case study, stretched over
 * the whole row), one line on what it does, one receipt, and a small crop of
 * its drawn cover. The words come first in the markup and on the page; the
 * drawing sits at the row's right edge.
 *
 * `kit-card` is here for one thing the kit hangs on it, not for its surface
 * (app/globals.css takes that off): the drawing plays once when the row is
 * hovered or its link is focused.
 */
function Entry({ project: p }: { project: Project }) {
  const proof = proofOf(p);
  return (
    <article className="kit-card sw-entry">
      <div className="sw-text">
        <h3 className="sw-name">
          <Link href={projectHref(p.slug)} className="kit-card-link">
            {p.name}
          </Link>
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
      <ProjectCover slug={p.slug} className="sw-thumb" />
    </article>
  );
}

/**
 * Home's "Selected work": every project is the same row, in one list and one
 * order at every width. The flagships come first; one hairline sets the rest
 * apart from them. The link to all projects is in the section's header.
 */
export function SelectedWork({ projects }: { projects: Project[] }) {
  return (
    <div className="sw-wrap">
      <ul className="sw" aria-label="Selected work">
        {projects.map((p) => (
          <li key={p.slug} data-slug={p.slug} className={p.flagship ? "sw-flag" : "sw-rest"}>
            <Entry project={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
