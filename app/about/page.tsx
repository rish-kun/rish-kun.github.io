import { education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { site, mailto } from "@/content/site";
import { aboutSections } from "@/lib/handbook";
import { pageMetadata } from "@/lib/metadata";
import {
  ButtonLink,
  ContactPanel,
  Log,
  LogRow,
  MarginNote,
  Page,
  PageHeader,
  Prose,
  SectionHeader,
  Spread,
  Table,
  Tags,
  Term,
  TermNote,
  TextLink,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "About",
  description:
    "What I work on, how I work, where I’ve worked, the tools I use, and my resume.",
  path: "/about/",
});

/** Sections come from lib/handbook.ts, so the contents, ⌘K and this page share one list. */
const title = (id: string) => aboutSections.find((s) => s.id === id)!.title;

export default function About() {
  const firstCrore = experience.find((r) => r.bullets.some((b) => /\bCr\b/.test(b)))?.id;
  return (
    <Page>
      <div className="about-top">
        <figure className="portrait">
          <img
            src="/img/rishit-portrait.jpg"
            alt="Rishit in sunglasses and a navy and white pullover, smiling, with a fort wall and scrubland behind him"
            width={704}
            height={800}
          />
        </figure>
        <PageHeader
          opener
          eyebrow={
            <>
              About me
              <i aria-hidden="true" />
              {site.school}
            </>
          }
          title="I work on backend services, the infrastructure around them, and AI agents held to rules and evals."
          lede={
            <>
              I’m Rishit. I lead APOGEE ’27 as a <Term id="costaan">CoSTAAn</Term>, build the university’s internal
              systems, and write developer tools and evaluated agents on my own time.{" "}
              <strong>Right now I’m exploring agentic engineering and MLOps.</strong>
            </>
          }
          toc={aboutSections}
        >
          <div className="cta">
            <ButtonLink href={site.resume} variant="primary">
              Résumé (PDF)
            </ButtonLink>
            <ButtonLink href={mailto}>Email me</ButtonLink>
            <span className="txt">
              <TextLink href="#experience">Experience</TextLink>
              <TextLink href={site.github.href}>GitHub</TextLink>
              <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
            </span>
          </div>
        </PageHeader>
      </div>

      <section aria-labelledby="working-on">
        <SectionHeader id="working-on" title={title("working-on")} />
        <Prose>
          <p>
            I work on the university’s own systems, including the hostel allocation portal, the Student Welfare
            Division portal redesign, and internal ERP and complaints workflows.
          </p>
          <p>
            On my own time I build developer tools and agents I can measure:{" "}
            <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink>, a usage tracker for teams sharing
            Claude subscriptions; <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink>, a C++20 cache
            in front of an LLM API; and a <TextLink href="/projects/agent-harness/">self-evolving agent harness</TextLink>.
          </p>
          <p>
            Since May 2026 I’ve also been one of nine CoSTAA members leading APOGEE ’27, where I head a 50-member
            product and design team.
          </p>
          <p>
            Before that, from April 2025 to May 2026, I built and ran the backends behind BITS Pilani’s cultural and
            technical fests through the Department of Visual Media: registration, payments, QR entry, notifications
            and food ordering.
          </p>
        </Prose>
      </section>

      <section aria-labelledby="how-i-work">
        <SectionHeader id="how-i-work" title={title("how-i-work")} />
        <Prose>
          <p>
            I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed
            persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.
          </p>
          <p>
            That cuts both ways. When my own eval for semantic-cache showed that none of the three local embedding
            models I tested reached both zero false hits and at least 20% paraphrase recall on the held-out split, I
            wrote that down instead of quoting a hit rate. The{" "}
            <TextLink href="/research/evaluating-semantic-caching/">study</TextLink> is in Research.
          </p>
          <p>
            I constrain AI agents with deterministic rules and offline evals. In DealProof, fixed policy rules make the
            final call and a named person approves any email before it is sent. In the agent harness, a change only
            stays if it beats measured noise.
          </p>
        </Prose>
      </section>

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title={title("experience")} />
        <Log wide label="Experience">
          {experience.map((r) => {
            // Define "Cr" once, beside the first role that uses it.
            const hasCrore = r.id === firstCrore;
            const role = (
              <>
                <h3>
                  {r.title} <span>· {r.org}</span>
                </h3>
                <p className="ctx">{r.context}</p>
                <ul className="bullets">
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </>
            );
            return (
              <LogRow key={r.id} id={`exp-${r.id}`} when={formatRange(r.start, r.end)}>
                {r.numbers?.length || hasCrore ? (
                  <Spread
                    margin={
                      <>
                        {r.numbers && r.numbers.length > 0 && (
                          <MarginNote kind="spec" label="In numbers" className="mn-wide-only">
                            <dl>
                              {r.numbers.map((n) => (
                                <div key={n.value}>
                                  <dt className="num">{n.value}</dt>
                                  <dd>{n.label}</dd>
                                </div>
                              ))}
                            </dl>
                          </MarginNote>
                        )}
                        {hasCrore && <TermNote id="crore" />}
                      </>
                    }
                  >
                    {role}
                  </Spread>
                ) : (
                  role
                )}
              </LogRow>
            );
          })}
        </Log>
      </section>

      <section aria-labelledby="skills">
        <SectionHeader
          id="skills"
          title={title("skills")}
          note="Only what I’ve used in the work on this site or on my resume."
        />
        <Table stack flush label="Skills by area">
          <thead className="sr-only">
            <tr>
              <th scope="col">Area</th>
              <th scope="col">Tools</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((s) => (
              <tr key={s.area}>
                <th scope="row" style={{ width: "34%" }}>
                  {s.area}
                </th>
                <td>{s.tools.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section aria-labelledby="education">
        <SectionHeader id="education" title={title("education")} />
        <Table stack flush label="Education">
          <thead className="sr-only">
            <tr>
              <th scope="col">School</th>
              <th scope="col">Course and place</th>
              <th scope="col">Years</th>
            </tr>
          </thead>
          <tbody>
            {education.map((e) => (
              <tr key={e.school}>
                <th scope="row">{e.school}</th>
                <td>
                  {e.detail}
                  <small>{e.place}</small>
                </td>
                <td className="r">{e.years}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section aria-labelledby="resume">
        <SectionHeader id="resume" title={title("resume")} />
        <div className="download">
          <p>
            <b>Rishit Verma, resume</b>
            One page, PDF. The same facts as this site, in the order a recruiter expects.
          </p>
          <ButtonLink href={site.resume}>
            Open PDF <span aria-hidden="true">↓</span>
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="background">
        <SectionHeader id="background" title={title("background")} />
        <Prose>
          <p>
            I grew up in Tokyo and finished school there in 2024, at the India International School in Japan. That
            year I moved to Pilani to start a B.E. in computer science at BITS.
          </p>
          <p>
            Away from a keyboard I run and go to the gym, I cook, and I plan trips. I’m always looking for music I
            haven’t heard yet, and I enjoy hunting down a good deal.
          </p>
        </Prose>
        <Tags items={outside} label="Outside tech" />
      </section>

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title={title("contact")} />
        <ContactPanel />
      </section>
    </Page>
  );
}
