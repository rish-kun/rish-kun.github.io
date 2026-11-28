import Link from "next/link";
import { ArrowLink, FigureStrip, Row, StackLine } from "@/components/ui";
import { getResearch, researchNo } from "@/content/research";
import type { Project } from "@/content/types";

const titleLink =
  "stretch transition-colors duration-fast ease-site group-hover/row:text-accent focus-visible:outline-none";
const rowFocus =
  "has-[a.stretch:focus-visible]:outline has-[a.stretch:focus-visible]:outline-2 has-[a.stretch:focus-visible]:outline-offset-4 has-[a.stretch:focus-visible]:outline-accent";

/**
 * A project in the ledger. `featured` rows carry their three figures and
 * their links; the rest show one fact. The whole row opens the project page;
 * links inside it sit above that target.
 */
export function ProjectRow({ project, featured }: { project: Project; featured?: boolean }) {
  const isPrivate = project.visibility === "private";
  const research = (project.research ?? []).map(getResearch).filter((e) => e !== undefined);
  const fact = project.figures?.[0];

  return (
    <Row k={project.year} size="work" keyCols={1} className={rowFocus}>
      <h3 className="t-title flex flex-wrap items-baseline gap-x-3">
        <Link href={`/projects/${project.slug}/`} className={titleLink}>
          {project.name}
        </Link>
        {project.alias ? <code className="t-mono">{project.alias}</code> : null}
        {isPrivate ? <span className="font-sans text-[13px] leading-5 tracking-normal text-ink-3">Private</span> : null}
        <span
          aria-hidden="true"
          className="ml-auto font-sans text-[15px] text-ink-3 max-sm:hidden transition-[transform,color] duration-move ease-site group-hover/row:translate-x-1 group-hover/row:text-accent"
        >
          →
        </span>
      </h3>
      <p className="mt-2 max-w-measure text-ink-2 [text-wrap:pretty]">{project.summary}</p>

      {featured && project.figures?.length ? <FigureStrip figures={project.figures} className="mt-6" /> : null}
      {!featured && fact ? (
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-[14px] leading-6 text-ink-2">
          <span className="t-row num text-ink">
            {fact.value}
            {fact.unit ? <span className="ml-[2px] font-sans text-[13px] font-normal">{fact.unit}</span> : null}
          </span>
          {fact.label}
        </p>
      ) : null}

      <StackLine items={project.stack} className={featured ? "mt-4" : "mt-3"} />

      {featured && (project.links.length || research.length) ? (
        <ul role="list" className="relative z-[1] mt-4 flex w-fit flex-wrap gap-x-6 gap-y-1">
          {project.links.map((l) => (
            <li key={l.href}>
              <ArrowLink href={l.href} mark="↗">
                {l.label}
              </ArrowLink>
            </li>
          ))}
          {research.map((e) => (
            <li key={e.slug}>
              <ArrowLink href={`/research/${e.slug}/`}>Research {researchNo(e.number)}</ArrowLink>
            </li>
          ))}
        </ul>
      ) : null}
    </Row>
  );
}
