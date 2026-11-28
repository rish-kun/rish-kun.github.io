import type { Metadata } from "next";
import { Contact } from "@/components/site/Contact";
import {
  Button,
  Dashes,
  KeyValue,
  LinkList,
  Measure,
  NoteRef,
  Noted,
  PageHeader,
  Prose,
  Quiet,
  Row,
  RowNote,
  Rows,
  Section,
  TextLink,
  Wide,
} from "@/components/ui";
import { education, roles, skills } from "@/content/experience";
import { links, site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "What I work on and how I work: backend services, infrastructure and evaluated AI agents. Experience, skills, education and resume.",
};

export default function About() {
  return (
    <>
      <PageHeader
        margin="About"
        title={
          <>
            I work on backend services, the infrastructure around them,{" "}
            <Quiet>and AI agents constrained by deterministic rules and offline evals.</Quiet>
          </>
        }
        aside={
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/portrait.jpg"
            alt="Rishit Verma, smiling in sunglasses in front of an old stone fort wall"
            width={466}
            height={520}
            className="w-[120px] rounded-[4px] bg-raise lg:w-full"
          />
        }
      >
        <p>
          <span className="text-ink">
            Right now I’m exploring agentic engineering and MLOps, and building developer tooling and evaluated AI
            agents.
          </span>{" "}
          I’m a computer science student at BITS Pilani (B.E., 2024–2028).
        </p>
        <LinkList>
          <TextLink href={links.resume.href}>Resume (PDF)</TextLink>
          <TextLink href={links.email.href}>{links.email.display}</TextLink>
          <TextLink href="/projects/">Projects</TextLink>
        </LinkList>
      </PageHeader>

      <Section label="On campus" i={3}>
        <Measure>
          <Prose quiet>
            <Noted
              n={1}
              note="CoSTAA is the Committee of Students for Academic Activities, the apex governing body of APOGEE, BITS Pilani’s technical fest."
            >
              I run backend infrastructure for BITS Pilani’s cultural and tech fests through the Department of Visual
              Media, and this year I’m a CoSTAAn
              <NoteRef n={1} /> for APOGEE ’27. I also work on the university’s administrative systems: the hostel
              allocation portal, the student welfare division portal redesign, and internal ERP and complaints
              workflows.
            </Noted>
          </Prose>
        </Measure>
      </Section>

      <Section label="How I work" i={4}>
        <Measure>
          <Prose quiet>
            <p>
              I prefer systems you can verify from code and tests: explicit memory and cost budgets, checksummed
              persistence, reproducible benchmarks, and hard-negative eval sets rather than unmeasured claims.
            </p>
            <Noted
              n={2}
              note={
                <>
                  The clearest example is my{" "}
                  <TextLink href="/research/evaluating-semantic-caching/">semantic caching study</TextLink>: no model met
                  the bar, so I don’t claim a hit rate.
                </>
              }
            >
              That is why every project on this site carries one number I can point to a source for. Where I don’t have
              one yet, the column shows a dash instead.
              <NoteRef n={2} />
            </Noted>
          </Prose>
        </Measure>
      </Section>

      <Section label="Experience" id="experience" i={5}>
        <Wide>
          <Rows>
            {roles.map((r) => (
              <Row key={r.id} title={r.title} sub={r.org} desc={r.context} aside={<RowNote>{r.dates}</RowNote>}>
                <Dashes items={r.bullets} className="mt-2.5 space-y-1.5 text-pretty text-ink-2" />
              </Row>
            ))}
          </Rows>
        </Wide>
      </Section>

      <Section label="Skills" id="skills">
        <Measure>
          <KeyValue items={skills.map((s) => ({ key: s.group, value: s.items.join(", ") }))} />
        </Measure>
      </Section>

      <Section label="Education" id="education">
        <Wide>
          <Rows>
            {education.map((e) => (
              <Row
                key={e.school}
                title={e.degree}
                desc={`${e.school} · ${e.place}`}
                aside={<RowNote>{e.dates}</RowNote>}
              />
            ))}
          </Rows>
        </Wide>
      </Section>

      {/* Background sits low on purpose: the page leads with present work (owner rule). */}
      <Section label="Background" id="background">
        <Measure>
          <Prose quiet>
            <p>
              I grew up in Tokyo and finished school there in 2024, then moved to Pilani for university. The two
              clocks on the home page are those places.
            </p>
          </Prose>
        </Measure>
      </Section>

      <Section label="Outside tech">
        <Measure>
          <Prose quiet>
            <p>
              Away from the keyboard I run and go to the gym, cook, plan trips, dig for new music, and hunt down deals
              on tech gadgets and clothes.
            </p>
          </Prose>
        </Measure>
      </Section>

      <Section label="Resume" id="resume">
        <Measure>
          <p className="text-ink-2">One page, the same facts as this site, without the phone number.</p>
          <p className="mt-3 flex flex-wrap items-center gap-3">
            <Button href={site.resume.href}>
              Download resume <span aria-hidden="true">↓</span>
            </Button>
            <span className="mono text-ink-3">{site.resume.note}</span>
          </p>
        </Measure>
      </Section>

      <Contact />
    </>
  );
}
