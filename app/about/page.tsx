import { education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { site, mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import {
  ButtonLink,
  Chip,
  Chips,
  ContactPanel,
  Icon,
  Log,
  LogRow,
  Page,
  PageHeader,
  PageIcon,
  Properties,
  Prose,
  SectionHeader,
  Table,
  Tags,
  TextLink,
  TocMobile,
  Views,
  type TocItem,
} from "@/components/ui";
import { RolesCover } from "@/components/covers/RolesCover";
import { Backlinks } from "@/components/wiki/Backlinks";
import { getTimeline } from "@/lib/timeline";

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
  { id: "resume", title: "Resume" },
  { id: "background", title: "Background" },
  { id: "contact", title: "Contact" },
];

export default async function About() {
  const timeline = await getTimeline();
  const through = timeline.months[timeline.months.length - 1].month;
  const degree = education[0];

  return (
    <Page
      toc={toc}
      cover={<RolesCover roles={experience} through={through} />}
      icon={<PageIcon size="lg" photo={{ src: "/img/rishit-avatar.jpg", alt: "Rishit, smiling, outdoors in the sun" }} />}
      railLead={
        <figure className="portrait">
          <img
            src="/img/rishit-portrait.jpg"
            alt="Rishit in sunglasses and a navy and white pullover, smiling, with a fort wall and scrubland behind him"
            width={704}
            height={800}
            loading="lazy"
          />
        </figure>
      }
    >
      <div className="about-top">
        <PageHeader
          eyebrow={
            <>
              About me{" "}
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
            <ButtonLink href={mailto}>Email me</ButtonLink>
            <ButtonLink href="#experience">Experience</ButtonLink>
            <span className="txt">
              <a className="tl" href={site.github.href} target="_blank" rel="noopener noreferrer">
                GitHub
                <Icon name="ext" size={12} />
              </a>
              <a className="tl" href={site.linkedin.href} target="_blank" rel="noopener noreferrer">
                LinkedIn
                <Icon name="ext" size={12} />
              </a>
            </span>
          </div>
        </PageHeader>
        <Properties
          items={[
            {
              label: "Focus",
              icon: "build",
              value: (
                <Chips>
                  <Chip hue="blue">Backend</Chip>
                  <Chip hue="teal">Infrastructure</Chip>
                  <Chip hue="violet">AI agents</Chip>
                </Chips>
              ),
            },
            {
              label: "Studying",
              icon: "cap",
              value: (
                <>
                  B.E. Computer Science, BITS Pilani <span className="sub">{degree.years}</span>
                </>
              ),
            },
            { label: "Based in", icon: "place", value: degree.place },
            { label: "Email", icon: "mail", value: <TextLink href={mailto}>{site.email}</TextLink> },
            { label: "Resume", icon: "file", value: <TextLink href={site.resume}>One page, PDF</TextLink> },
          ]}
        />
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
        <SectionHeader id="experience" title="Experience" count={experience.length} />
        <Views
          label="Experience"
          param="experience"
          views={[
            { id: "timeline", label: "Timeline", icon: "timeline", note: `${experience.length} roles` },
            { id: "table", label: "Table", icon: "table", note: `${experience.length} roles` },
          ]}
        >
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
          <Table ruled stack label="Experience, as a table">
            <thead>
              <tr>
                <th scope="col">
                  <Icon name="user" size={13} />
                  Role
                </th>
                <th scope="col">
                  <Icon name="place" size={13} />
                  Where
                </th>
                <th scope="col" className="r">
                  <Icon name="cal" size={13} />
                  When
                </th>
              </tr>
            </thead>
            <tbody>
              {experience.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.title}</th>
                  <td>
                    {r.org}
                    <small>{r.short}</small>
                  </td>
                  <td className="r num">{formatRange(r.start, r.end)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Views>
      </section>

      <section aria-labelledby="skills">
        <SectionHeader
          id="skills"
          title="Skills"
          note="Only what I’ve used in the work on this site or on my resume."
        />
        <div className="board board-skills" role="list" aria-label="Skills by area">
          {skills.map((s) => (
            <section key={s.area} className="lane" role="listitem" aria-label={s.area}>
              <h3 className="lane-h">
                {s.area}
                <span className="num">{s.tools.length}</span>
              </h3>
              <Tags items={s.tools} label={s.area} />
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="education">
        <SectionHeader id="education" title="Education" />
        <Table ruled stack label="Education">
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
                <td className="r num">{e.years}</td>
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
            One page, PDF. The same facts as this site, in the order a recruiter expects.
          </p>
          <ButtonLink href={site.resume} icon="download">
            Open PDF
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

      <Backlinks path="/about/" />
    </Page>
  );
}
