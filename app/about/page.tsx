import { education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { getProject, projectHref } from "@/content/projects";
import { site, mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { aboutSections } from "@/lib/sections/site";
import { ContactExhibit, HeldOutExhibit, ResumeExhibit, RoleExhibit } from "@/components/exhibits";
import {
  ButtonLink,
  ContactPanel,
  ExBody,
  Exhibit,
  Fields,
  Mark,
  PageHeader,
  Prose,
  SectionHeader,
  SmartLink,
  Split,
  Table,
  Tags,
  TextLink,
  TocMobile,
} from "@/components/ui";

export const metadata = pageMetadata({
  title: "About",
  description:
    "What I work on, how I work, where I’ve worked, the tools I use, and my resume.",
  path: "/about/",
});

/** The projects the first section names, in the order it names them. */
const NAMED = ["university-admin-systems", "claude-tracker", "semantic-cache", "agent-harness", "bits-fest-backend"];

export default function About() {
  const named = NAMED.map((slug) => getProject(slug)).filter((p) => !!p);

  return (
    <>
      <Split
        as="header"
        paneLabel="me, in short"
        pane={
          <figure className="portrait">
            <div className="portrait-in">
              <img
                src="/img/rishit-portrait.jpg"
                alt="Rishit in sunglasses and a navy and white pullover, smiling, with a fort wall and scrubland behind him"
                width={704}
                height={800}
              />
              <Fields
                kind="prose"
                label="In short"
                items={[
                  { name: "focus", value: "Backend, infrastructure, AI agents" },
                  { name: "degree", value: "B.E. Computer Science", note: "BITS Pilani, 2024–2028" },
                  { name: "based in", value: "Pilani, India" },
                ]}
              />
            </div>
          </figure>
        }
      >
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
              Resume (PDF)
            </ButtonLink>
            <ButtonLink href={mailto}>Email me</ButtonLink>
            <span className="txt">
              <TextLink href="#experience">Experience</TextLink>
              <TextLink href={site.github.href}>GitHub</TextLink>
              <TextLink href={site.linkedin.href}>LinkedIn</TextLink>
            </span>
          </div>
        </PageHeader>
        <TocMobile items={aboutSections} />
      </Split>

      <Split
        labelledBy="working-on"
        paneLabel="the projects named here"
        pane={
          <Exhibit title="projects" href="/projects/" note="named in this section">
            <ExBody>
              <Fields
                kind="prose"
                label="Projects named in this section"
                items={named.map((p) => ({
                  name: p.visibility === "private" ? "private" : "public",
                  value: <SmartLink href={projectHref(p.slug)}>{p.name}</SmartLink>,
                  note: p.short,
                }))}
              />
            </ExBody>
          </Exhibit>
        }
      >
        <SectionHeader id="working-on" title="What I’m working on" />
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
      </Split>

      <Split labelledBy="how-i-work" paneLabel="the eval result I wrote down" pane={<HeldOutExhibit quote />}>
        <SectionHeader id="how-i-work" title="How I work" />
        <Prose>
          <p>
            I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed
            persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.
          </p>
          <p>
            That cuts both ways. When my own eval for semantic-cache showed that{" "}
            <Mark to="ev-verdict">none of the three</Mark> local embedding models I tested reached both zero false
            hits and at least 20% paraphrase recall on the held-out split, I wrote that down instead of quoting a hit
            rate. The <TextLink href="/research/evaluating-semantic-caching/">study</TextLink> is in Research.
          </p>
          <p>
            I constrain AI agents with deterministic rules and offline evals. In DealProof, fixed policy rules make the
            final call and a named person approves any email before it is sent. In the agent harness, a change only
            stays if it beats measured noise.
          </p>
        </Prose>
      </Split>

      {experience.map((r, i) => (
        <Split
          key={r.id}
          labelledBy={i === 0 ? "experience" : `exp-${r.id}`}
          paneLabel={r.title}
          tight={i > 0}
          pane={<RoleExhibit role={r} />}
        >
          {i === 0 && <SectionHeader id="experience" title="Experience" />}
          <article className="role" id={`exp-${r.id}`} style={i === 0 ? { marginTop: 20 } : undefined}>
            <span className="when">{formatRange(r.start, r.end)}</span>
            <h3>
              {r.title} <span>· {r.org}</span>
            </h3>
            <p className="ctx">{r.context}</p>
            <ul className="bullets">
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </article>
        </Split>
      ))}

      <Split labelledBy="skills" paneLabel="my resume" pane={<ResumeExhibit />}>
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

        <div className="section">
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
        </div>
      </Split>

      <Split labelledBy="background" paneLabel="contact" pane={<ContactExhibit />}>
        <SectionHeader id="background" title="Background" />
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

        <div className="section">
          <SectionHeader id="contact" title="Contact" />
          <ContactPanel />
        </div>
      </Split>
    </>
  );
}
