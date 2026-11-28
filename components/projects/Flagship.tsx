import type { Project } from "@/content/projects";
import { projectHref } from "@/content/projects";
import { getProjectDetail } from "@/content/project-details";
import { A, MetaLine, MoreLink, QuietLink, RichText, Stats, TitleLink } from "@/components/ui";
import { projectFigures } from "@/components/figures";
import { projectCards } from "./cards";
import { Stage } from "./Stage";
import s from "./projects.module.css";

/**
 * A flagship on the projects index: the story on the left (title, deck,
 * numbers, what is inside), the recreated interface on the right.
 */
export function Flagship({ project: p, figure }: { project: Project; figure: string }) {
  const detail = getProjectDetail(p.slug);
  const card = projectCards[p.slug];
  const Fallback = projectFigures[p.slug];
  const href = projectHref(p.slug);
  return (
    <article className={s.flag}>
      <div>
        <MetaLine items={[p.kind, p.year, p.alias ? <code className="code">{p.alias}</code> : null]} />
        <h3 className={s.flagTitle}>
          <TitleLink href={href}>{p.title}</TitleLink>
        </h3>
        <p className={s.flagDeck}>
          <RichText>{p.deck}</RichText>
        </p>
        <Stats items={p.stats} className="mt-6" />
        {detail?.steps ? (
          <ol className={s.inside} aria-label={`How ${p.title} works`}>
            {detail.steps.slice(0, p.how.length).map((step, i) => (
              <li key={step}>
                <A href={`${href}#how-${i + 1}`}>
                  <span className="mono" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                  <span aria-hidden="true">→</span>
                </A>
              </li>
            ))}
          </ol>
        ) : null}
        <div className={s.flagLinks}>
          <MoreLink href={href}>Read how it works</MoreLink>
          {p.links.map((l) => (
            <QuietLink key={l.href} href={l.href} className="py-1">
              {l.label}
            </QuietLink>
          ))}
        </div>
      </div>
      {card ? (
        <figure>
          <Stage compact>
            <card.Card annotate={false} />
          </Stage>
          <figcaption className="fig-caption">
            <b>{figure}</b>
            <RichText>{card.caption}</RichText>
          </figcaption>
        </figure>
      ) : Fallback ? (
        <Fallback label={figure} />
      ) : null}
    </article>
  );
}
