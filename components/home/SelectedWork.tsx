import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Fact } from "@/components/ui/Fact";
import { projectHref, proofOf, type Project } from "@/content/projects";
import { Unbroken } from "@/components/kit";

/**
 * One project as a line of type: its name (the link to its case study,
 * stretched over the whole row), one plain sentence on what it does, and one
 * receipt. Every project has this shape; nothing is drawn.
 */
function Entry({ project: p }: { project: Project }) {
  const proof = proofOf(p);
  return (
    <article className="sw-row">
      <h3 className="sw-name">
        <Link href={projectHref(p.slug)} className="sw-link">
          {p.name}
        </Link>
      </h3>
      <div className="sw-text">
        <p className="sw-hook">
          <Unbroken>{p.benefit ?? p.short}</Unbroken>
        </p>
        {proof && (
          <p className="sw-proof">
            <Fact source={proof.source}>{proof.value}</Fact> <Unbroken>{proof.label}</Unbroken>
          </p>
        )}
      </div>
    </article>
  );
}

/**
 * Home's "Selected work": one typographic list in one order at every width.
 * The flagships come first and share a block; the other featured projects
 * follow under a single hairline with their names a weight lighter. The link
 * to every project is in the section's heading (app/page.tsx).
 */
export function SelectedWork({ flagships, more }: { flagships: Project[]; more: Project[] }) {
  return (
    <div className="sw-wrap">
      <ul className="sw" role="list" aria-label="Selected work">
        {flagships.map((p) => (
          <li key={p.slug} className="sw-flag">
            <Entry project={p} />
          </li>
        ))}
        {more.map((p) => (
          <li key={p.slug} className="sw-more">
            <Entry project={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
