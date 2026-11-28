import { experience, formatRange } from "@/content/experience";
import { glossary } from "@/content/glossary";
import { standing } from "@/content/now";
import { featuredProjects, flagshipProjects, projectHref, projects } from "@/content/projects";
import { formatEntryDate, research, researchHref, statusLabel, typeLabel, type ResearchStatus } from "@/content/research";
import { statusMeaning } from "@/content/research/labels";
import { site, mailto } from "@/content/site";
import { APPENDIX, CHAPTER, aboutSections, numbered, projectNo, researchNo } from "@/lib/handbook";
import { getExtra } from "@/components/projects/extras";
import { homeFigures } from "@/components/home/figures";
import { Flow } from "@/components/home/Flow";
import {
  ButtonLink,
  ContactPanel,
  Fact,
  Line,
  Lines,
  Log,
  LogRow,
  MarginNote,
  MetricStrip,
  Plate,
  SectionHeader,
  SmartLink,
  Spread,
  StatusBadge,
  Table,
  Tags,
  Term,
  TermNote,
  TextLink,
  Page,
  type BadgeTone,
} from "@/components/ui";

const statusTone: Record<string, BadgeTone> = {
  "in-progress": "progress",
  "working-notes": "ring",
  published: "ok",
  archived: "neutral",
};

/** One sentence on why the site is set like a manual. Margin on a wide screen, under "Start with" on a phone. */
const HOW_TO_READ =
  "I like systems I can check, so this site is set like a handbook. Sections are numbered, search finds anything, and a marked number has its source printed beside it.";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function Home() {
  const latest = research.slice(0, 3);
  const snapshot = experience.filter((r) => r.snapshot);
  const firstStudy = research[0];
  const experienceNo = numbered(CHAPTER.about.no, aboutSections).find((s) => s.id === "experience")?.no;
  const statuses = [...new Set(latest.map((e) => e.status))] as ResearchStatus[];

  return (
    <Page>
      <header className="cover">
        <div className="hello">
          <img src="/img/rishit-avatar.jpg" alt="Rishit, smiling, outdoors in the sun" width={48} height={48} />
          <div>
            <b>Hi, I’m {site.name}.</b>
            <p>{site.school}</p>
          </div>
        </div>

        <h1 className="h1 wide">{site.positioning}</h1>

        <MarginNote label="How to read this" className="only-wide">
          {HOW_TO_READ}
        </MarginNote>

        <p className="lede">
          <strong>Right now I’m building</strong>{" "}
          <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink>,{" "}
          <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink> and a{" "}
          <TextLink href="/projects/agent-harness/">self-evolving agent harness</TextLink>, exploring agentic
          engineering and MLOps, and leading APOGEE ’27 as a <Term id="costaan">CoSTAAn</Term>.
        </p>

        <div className="cta">
          <ButtonLink href={site.resume} variant="primary">
            Résumé (PDF)
          </ButtonLink>
          <ButtonLink href={mailto}>Email</ButtonLink>
          <span className="txt">
            <TextLink href={site.github.href}>GitHub</TextLink>
            <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
          </span>
        </div>
        {site.availability && <p className="sec-note">{site.availability}</p>}

        <div className="start">
          <h2 className="lab">Start with</h2>
          <Lines label="Start with">
            {flagshipProjects.map((p) => {
              const lead = p.metrics[0];
              return (
                <Line
                  key={p.slug}
                  no={projectNo(p.slug)}
                  title={p.name}
                  href={projectHref(p.slug)}
                  tail={[p.command, p.year].filter(Boolean).join(" · ")}
                  sub={
                    <>
                      {p.short}
                      {lead && (
                        <>
                          {" "}
                          <Fact source={lead.source}>{lead.value}</Fact> {lead.label}.
                        </>
                      )}
                    </>
                  }
                />
              );
            })}
            {firstStudy && (
              <Line
                no={researchNo(firstStudy.slug)}
                title={firstStudy.navTitle ?? firstStudy.title}
                href={researchHref(firstStudy.slug)}
                tail={`${typeLabel[firstStudy.type]}, ${statusLabel[firstStudy.status].toLowerCase()}`}
              />
            )}
            {experienceNo && (
              <Line
                no={experienceNo}
                title="Experience"
                href="/about/#experience"
                tail={plural(experience.length, "role")}
              />
            )}
          </Lines>
          <p className="howto only-narrow">{HOW_TO_READ} Tap a marked number to see its source.</p>
        </div>
      </header>

      <section aria-labelledby="work">
        <SectionHeader
          id="work"
          title="Selected work"
          more={{ label: `All ${projects.length} projects in chapter ${CHAPTER.projects.no}`, href: "/projects/" }}
        />
        <div className="entries">
          {featuredProjects.map((p) => {
            const figure = homeFigures[p.slug];
            const no = projectNo(p.slug);
            const caption = getExtra(p.slug)?.lede;
            const hasCrore = p.metrics.some((m) => /\bCr\b/.test(m.value));
            return (
              <article className="entry" key={p.slug}>
                <div className="entry-head">
                  <h3>
                    <span className="no">{no}</span>
                    <SmartLink href={projectHref(p.slug)}>{p.name}</SmartLink>
                  </h3>
                  <p className="entry-meta">
                    {p.command && <span className="mono">{p.command}</span>}
                    <span>{p.year}</span>
                    {p.visibility === "private" ? (
                      <StatusBadge tone="ring">Private</StatusBadge>
                    ) : (
                      <span>Public source</span>
                    )}
                  </p>
                </div>
                <p className="entry-sum">{p.summary}</p>

                {figure && (
                  <Plate
                    alt={figure.alt}
                    label={`Fig. ${no}`}
                    caption={
                      <>
                        <span className="cap-lead">{figure.lead}</span> {caption}
                      </>
                    }
                  >
                    <Flow figure={figure} />
                  </Plate>
                )}

                <MetricStrip items={p.metrics} margin={hasCrore ? <TermNote id="crore" /> : undefined} />

                <div className="entry-foot">
                  <Tags items={p.stack} label="Stack" />
                  <SmartLink href={projectHref(p.slug)} className="read">
                    Read {no}{" "}
                    <span className="arr" aria-hidden="true">
                      →
                    </span>
                  </SmartLink>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="now">
        <SectionHeader
          id="now"
          title="Now"
          more={{ label: `Full log in chapter ${CHAPTER.now.no}`, href: "/now/" }}
        />
        <Log label="What I’m doing now">
          {standing.map((row) => (
            <LogRow key={row.lead} when={row.when} live={row.live}>
              <p>
                <b>{row.lead}</b>
                {row.rest}
                {row.link && (
                  <>
                    {" "}
                    <TextLink href={row.link.href}>{row.link.label}</TextLink>.
                  </>
                )}
              </p>
            </LogRow>
          ))}
        </Log>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="research">
          <SectionHeader
            id="research"
            title="Latest research"
            more={{ label: `Chapter ${CHAPTER.research.no}, the research index`, href: "/research/" }}
          />
          <Spread
            margin={
              <MarginNote kind="spec" label="How to read a status">
                <dl>
                  {statuses.map((s) => (
                    <div key={s}>
                      <dt>{statusLabel[s]}</dt>
                      <dd>{statusMeaning[s]}</dd>
                    </div>
                  ))}
                </dl>
              </MarginNote>
            }
          >
            <div className="entries">
              {latest.map((e) => (
                <article className="entry entry-paper" key={e.slug}>
                  <p className="entry-meta">
                    <span>{typeLabel[e.type]}</span>
                    <span>{formatEntryDate(e)}</span>
                    <StatusBadge tone={statusTone[e.status]}>{statusLabel[e.status]}</StatusBadge>
                  </p>
                  <h3>
                    <span className="no">{researchNo(e.slug)}</span>
                    <SmartLink href={researchHref(e.slug)}>{e.title}</SmartLink>
                  </h3>
                  <p className="entry-sum">{e.abstract}</p>
                </article>
              ))}
            </div>
          </Spread>
        </section>
      )}

      <section aria-labelledby="experience">
        <SectionHeader
          id="experience"
          title="Experience"
          more={{ label: `Full history in ${experienceNo}`, href: "/about/#experience" }}
        />
        <MarginNote kind="spec" label="At a glance" className="mn-wide-only">
          <dl>
            <div>
              <dt>Works on</dt>
              <dd>Backend, infrastructure, AI agents</dd>
            </div>
            <div>
              <dt>Writes</dt>
              <dd>C++, Python, TypeScript, Go, Rust, Swift</dd>
            </div>
            <div>
              <dt>Studying</dt>
              <dd>B.E. Computer Science, BITS Pilani, 2024–2028</dd>
            </div>
          </dl>
        </MarginNote>
        <Table stack flush label="Experience">
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Where</th>
              <th scope="col" className="r">
                When
              </th>
            </tr>
          </thead>
          <tbody>
            {snapshot.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.title}</th>
                <td>
                  {r.org}
                  <small>{r.short}</small>
                </td>
                <td className="r">{formatRange(r.start, r.end)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section aria-labelledby="handbook">
        <SectionHeader id="handbook" title="The rest of the handbook" />
        <Lines label="Chapters and appendices">
          <Line
            no={CHAPTER.projects.no}
            title={CHAPTER.projects.title}
            href={CHAPTER.projects.href}
            tail={plural(projects.length, "project")}
            sub="What I’m building now, and the systems I’ve shipped."
          />
          <Line
            no={CHAPTER.research.no}
            title={CHAPTER.research.title}
            href={CHAPTER.research.href}
            tail={plural(research.length, "entry", "entries")}
            sub="Studies and working notes on the systems I’m building."
          />
          <Line
            no={CHAPTER.now.no}
            title={CHAPTER.now.title}
            href={CHAPTER.now.href}
            tail="Log and commit timeline"
            sub="What I’m working on at the moment, then a dated record of what came before."
          />
          <Line
            no={CHAPTER.about.no}
            title={CHAPTER.about.title}
            href={CHAPTER.about.href}
            tail={plural(experience.length, "role")}
            sub="What I work on, how I work, where I’ve worked, the tools I use, and my résumé."
          />
          <Line
            no={APPENDIX.glossary.no}
            title={APPENDIX.glossary.title}
            href={APPENDIX.glossary.href}
            tail={plural(glossary.length, "term")}
            sub="Every term the margins define, in one list."
          />
          <Line
            no={APPENDIX.numbers.no}
            title={APPENDIX.numbers.title}
            href={APPENDIX.numbers.href}
            tail="Every receipt"
            sub="Every marked number in the handbook, with its source and the section it appears in."
          />
        </Lines>
      </section>

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </section>
    </Page>
  );
}
