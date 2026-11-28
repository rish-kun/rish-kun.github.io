import { home } from "@/content/site";
import { getProject, projectHref, type Project } from "@/content/projects";
import { projectFigures } from "@/components/figures";
import { MetaLine, MoreLink, PrivateMark, QuietLink, RichText, OpenerSection, Stats, TitleLink } from "@/components/ui";
import s from "./home.module.css";

const meta = (p: Project) => [p.kind, p.stack.slice(0, 3).join(", "), p.year];
const briefMeta = (p: Project) => [p.kind, p.year];

export function SelectedWork({ number }: { number: string }) {
  const [lead, ...briefs] = home.selectedWork.map(getProject);
  const LeadFigure = projectFigures[lead.slug];
  return (
    <OpenerSection
      id="work"
      number={number}
      label={home.sections.work.label}
      title={<RichText>{home.sections.work.title}</RichText>}
      note={home.sections.work.note}
      more={{ label: "All projects", href: "/projects/" }}
    >
      <div className={s.work}>
        <article>
          <MetaLine items={meta(lead)} />
          <h3 className={s.storyTitle}>
            <TitleLink href={projectHref(lead.slug)}>{lead.title}</TitleLink>
          </h3>
          <p className={s.deck}>
            <RichText>{lead.deck}</RichText>
          </p>
          {LeadFigure ? <LeadFigure label="Fig. 1" className="mt-8" /> : null}
          <div className={s.storyLinks}>
            <MoreLink href={projectHref(lead.slug)}>Read how it works</MoreLink>
            {lead.links.map((l) => (
              <QuietLink key={l.href} href={l.href} className="py-1">
                {l.label}
              </QuietLink>
            ))}
          </div>
        </article>

        <div className={s.side}>
          {briefs.map((p, i) => {
            const Fig = projectFigures[p.slug];
            return (
              <article key={p.slug} className={s.brief}>
                <MetaLine items={[...briefMeta(p), p.visibility === "private" ? <PrivateMark key="p" /> : null]} />
                <h3 className={s.briefTitle}>
                  <TitleLink href={projectHref(p.slug)}>{p.title}</TitleLink>
                </h3>
                <p className={s.briefText}>
                  <RichText>{p.deck}</RichText>
                </p>
                {Fig ? <Fig label={`Fig. ${i + 2}`} className="mt-5" /> : <Stats items={p.stats} className="mt-5" />}
              </article>
            );
          })}
        </div>
      </div>
    </OpenerSection>
  );
}
