import { education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { site, mailto } from "@/content/site";
import { calverRange } from "@/lib/changelog";
import { pageMetadata } from "@/lib/metadata";
import {
  ButtonLink,
  ContactPanel,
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
    "What I work on, how I work, where I’ve worked, the tools I use, and my resume.",
  path: "/about/",
});

const toc: TocItem[] = [
  { id: "working-on", title: "What I’m working on" },
  { id: "how-i-work", title: "How I work" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "education", title: "Education" },
  { id: "resume", title: "Résumé" },
  { id: "background", title: "Background" },
  { id: "contact", title: "Contact" },
];

export default function About() {
  return (
    <Page
      toc={toc}
      facts={{
        title: "In short",
        items: [
          { label: "Focus", value: "Backend, infrastructure, AI agents" },
          { label: "Degree", value: "B.E. Computer Science, BITS Pilani, 2024–2028" },
          { label: "Based in", value: "Pilani, India" },
          { label: "Résumé", value: <TextLink href={site.resume}>One page, PDF</TextLink> },
        ],
      }}
    >
      <div className="about-top">
        <PageHeader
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
              Résumé (PDF) <span aria-hidden="true">↓</span>
            </ButtonLink>
            <ButtonLink href={mailto}>Email me</ButtonLink>
            <span className="txt">
              <TextLink href="#experience">Experience</TextLink>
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
        <SectionHeader id="how-i-work" title="How I work" />
        <Prose className="mt-s4">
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
        <SectionHeader id="experience" title="Experience" />
        <ol className="cl cl-roles" aria-label="Experience">
          {experience.map((r) => (
            <li
              key={r.id}
              id={`exp-${r.id}`}
              className="cl-e"
              data-kind="role"
              data-state={r.end === "present" ? "now" : "shipped"}
            >
              <div className="cl-when">
                <span className="cl-tag" aria-hidden="true">
                  {calverRange(r.start, r.end)}
                </span>
                <span className="cl-kind">{formatRange(r.start, r.end)}</span>
              </div>
              <span className="cl-node" aria-hidden="true" />
              <div className="cl-body">
                <h3>
                  {r.title} <span>· {r.org}</span>
                </h3>
                <p className="ctx">{r.context}</p>
                <ul className="bullets">
                  {r.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="skills">
        <SectionHeader
          id="skills"
          title="Skills"
          note="Only what I’ve used in the work on this site or on my resume."
        />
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
        <SectionHeader id="resume" title="Résumé" />
        <div className="download">
          <p>
            <b>Rishit Verma, résumé</b>
            One page, PDF. The same facts as this site, in the order a recruiter expects.
          </p>
          <ButtonLink href={site.resume}>
            Open PDF <span aria-hidden="true">↓</span>
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="background">
        <SectionHeader id="background" title="Background" />
        <Prose className="mt-s4">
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
        <SectionHeader id="contact" title="Contact" />
        <ContactPanel />
      </section>
    </Page>
  );
}
