import { education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { site, mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { getTimeline } from "@/lib/timeline";
import { RoleTimeline, Sheet } from "@/components/blueprint";
import {
  ButtonLink,
  ContactPanel,
  Log,
  LogRow,
  Page,
  PageHeader,
  Prose,
  SectionHeader,
  Table,
  Tags,
  TextLink,
  TocMobile,
  type TocItem,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "About",
  description:
    "I build backends, infrastructure and evaluated AI agents, lead APOGEE ’27 as a CoSTAAn, and work on BITS Pilani’s internal systems.",
  path: "/about/",
});

const toc: TocItem[] = [
  { id: "working-on", title: "What I’m working on" },
  { id: "how-i-work", title: "How I work" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "education", title: "Education" },
  { id: "resume", title: "Resume" },
  { id: "background", title: "Background" },
  { id: "contact", title: "Contact" },
];

export default async function About() {
  // The right edge of the role timeline: the month of the latest commit snapshot.
  const timeline = await getTimeline();
  const now = timeline.months[timeline.months.length - 1].month;

  return (
    <Page
      toc={toc}
      facts={{
        title: "In short",
        items: [
          { label: "Focus", value: "Backend, infrastructure, AI agents" },
          { label: "Degree", value: "B.E. Computer Science, BITS Pilani, 2024–2028" },
          { label: "Based in", value: "Pilani, India" },
          { label: "Resume", value: <TextLink href={site.resume}>One page, PDF</TextLink> },
        ],
      }}
    >
      <div className="about-top">
        <PageHeader
          icon="about"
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
              I’m Rishit. I lead APOGEE ’27, BITS Pilani’s technical fest, as a CoSTAAn (a member of the Committee
              of Students for Academic Activities), build the university’s internal systems, and write developer
              tools and evaluated agents on my own time.{" "}
              <strong>Right now I’m exploring agentic engineering and MLOps.</strong>
            </>
          }
        >
          <div className="cta">
            <ButtonLink href={site.resume} variant="primary">
              Resume (PDF)
            </ButtonLink>
            <ButtonLink href="#experience">
              Experience <span aria-hidden="true">↓</span>
            </ButtonLink>
            <span className="txt">
              <TextLink href={mailto}>Email</TextLink>
              <TextLink href={site.github.href}>GitHub</TextLink>
              <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
            </span>
          </div>
        </PageHeader>
        <figure className="portrait">
          <img
            src="/img/rishit-portrait.jpg"
            alt="Rishit in sunglasses and a navy and white pullover, smiling, with a fort wall and scrubland behind him"
            width={704}
            height={800}
          />
        </figure>
      </div>
      <TocMobile items={toc} />

      <section aria-labelledby="working-on">
        <SectionHeader id="working-on" title="What I’m working on" />
        <Prose className="mt-s4">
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
        </Prose>
      </section>

      <section aria-labelledby="how-i-work">
        <SectionHeader id="how-i-work" title="How I work" />
        <Prose className="mt-s4">
          <p>
            I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed
            persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.
          </p>
          <p>
            When <TextLink href="/research/evaluating-semantic-caching/">my own eval</TextLink> for semantic-cache
            showed that none of the three local embedding models I tested reached both zero false hits and at least 20%
            paraphrase recall on the held-out split, I wrote that down instead of quoting a hit rate.
          </p>
          <p>
            I constrain AI agents with deterministic rules and offline evals. In DealProof, fixed policy rules make the
            final call and a named person approves any email before it is sent. In the agent harness, a change only
            stays if it beats measured noise.
          </p>
        </Prose>
      </section>

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" />
        <Sheet>
          <RoleTimeline roles={experience} now={now} />
        </Sheet>
        <Log wide label="Experience">
          {experience.map((r) => (
            <LogRow key={r.id} id={`exp-${r.id}`} when={formatRange(r.start, r.end)}>
              <h3>
                {r.title} <span>· {r.org}</span>
              </h3>
              <p className="ctx">{r.context}</p>
              <ul className="bullets">
                {r.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </LogRow>
          ))}
        </Log>
      </section>

      <section aria-labelledby="skills">
        <SectionHeader id="skills" title="Skills" />
        <Table stack label="Skills by area">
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
        <SectionHeader id="education" title="Education" />
        <Table stack label="Education">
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
        <SectionHeader id="resume" title="Resume" />
        <div className="download">
          <p>
            <b>Rishit Verma, resume</b>
            One page, PDF.
          </p>
          <ButtonLink href={site.resume}>
            Open PDF <span aria-hidden="true">↓</span>
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="background">
        <SectionHeader id="background" title="Background" />
        <Prose className="mt-s4">
          <p>I grew up in Tokyo and moved to Pilani in 2024 for my B.E. at BITS.</p>
        </Prose>
        <Tags items={outside} label="Outside tech" />
      </section>

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </section>
    </Page>
  );
}
