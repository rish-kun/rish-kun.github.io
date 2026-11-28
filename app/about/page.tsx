import type { Metadata } from "next";
import { Contact, HomeClocks } from "@/components/site";
import { ArrowLink, Button, DashList, MetaList, Prose, Row, RowList, Section } from "@/components/ui";
import { education, roles, skills } from "@/content/experience";
import { about, site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({
  title: "About",
  description:
    "I work on backend services, the infrastructure around them, and AI agents with guardrails and evals. Experience, skills, education and resume.",
  path: "/about/",
  image: "/og/about.png",
});

export default function AboutPage() {
  return (
    <>
      <header className="grid-12 pb-12 pt-12 sm:pt-18 md:pb-18 md:pt-28">
        <div className="md:col-span-8 md:col-start-4">
          <p className="mb-6 text-[14px] leading-5 text-ink-2">
            <b className="font-semibold text-ink">About</b> · {site.name}
          </p>
          <h1 className="t-page">{about.headline}</h1>
          <p className="t-lede mt-6 max-w-measure sm:mt-8">{about.lede}</p>
          {site.availability ? <p className="mt-4 max-w-measure text-ink">{site.availability}</p> : null}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button href={site.resume} mark="↓">
              Resume (PDF)
            </Button>
            <ul role="list" className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <ArrowLink href={`mailto:${site.email}`} mark="↗">
                  Email
                </ArrowLink>
              </li>
              <li>
                <ArrowLink href={site.github} mark="↗">
                  GitHub
                </ArrowLink>
              </li>
              <li>
                <ArrowLink href={site.linkedin} mark="↗">
                  LinkedIn
                </ArrowLink>
              </li>
            </ul>
          </div>
        </div>
        <HomeClocks className="mt-12 md:col-span-3 md:col-start-1 md:row-start-1 md:mt-0 md:self-end" />
      </header>

      <Section id="work" label="What I do" ja="自己紹介">
        <Prose>
          {about.focus.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Prose>
        <div className="mt-10 max-w-measure border-t border-rule-2 pt-3">
          <h3 className="t-label">How I work</h3>
          <Prose className="t-body-s mt-2">
            {about.work.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Prose>
        </div>
      </Section>

      <Section id="experience" label="Experience" ja="経歴">
        <RowList>
          {roles.map((r) => (
            <Row key={r.id} k={r.dates} className="py-8">
              <h3 className="t-row">{r.title}</h3>
              <p className="text-[14px] leading-6 text-ink">{r.org}</p>
              <p className="t-body-s mt-2 max-w-measure text-ink-2 [text-wrap:pretty]">{r.context}</p>
              <DashList items={r.bullets} className="mt-4 max-w-measure" />
            </Row>
          ))}
        </RowList>
      </Section>

      <Section id="skills" label="Skills" ja="技能">
        <MetaList
          items={skills.map((g) => ({
            label: g.label,
            value: <span className="[text-wrap:pretty]">{g.items.join(", ")}</span>,
          }))}
        />
      </Section>

      <Section id="education" label="Education" ja="学歴">
        <RowList>
          {education.map((s) => (
            <Row key={s.name} k={s.years}>
              <h3 className="t-row">{s.name}</h3>
              <p className="text-[14px] leading-6 text-ink-2">
                {s.detail} · {s.place}
              </p>
            </Row>
          ))}
        </RowList>
      </Section>

      <Section id="background" label="Background" ja="出身">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
          <div className="border-t border-rule-2 pt-3">
            <h3 className="t-label">Tokyo to Pilani</h3>
            <Prose className="t-body-s mt-2">
              {about.background.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Prose>
          </div>
          <div className="border-t border-rule-2 pt-3">
            <h3 className="t-label">Outside tech</h3>
            <Prose className="t-body-s mt-2">
              {about.outside.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Prose>
          </div>
        </div>
      </Section>

      <Section id="resume" label="Resume" ja="履歴書">
        <p className="mb-6 max-w-[34em] text-ink-2">
          One page with the same experience and projects, as a PDF.
        </p>
        <Button href={site.resume} variant="secondary" mark="↓">
          Download resume (PDF)
        </Button>
      </Section>

      <Contact />
    </>
  );
}
