import type { Metadata } from "next";
import { Contact, DayLine, HomeClocks } from "@/components/site";
import {
  ArrowLink,
  Button,
  ResearchRow,
  Row,
  RowList,
  Section,
  TextLink,
  WorkRow,
} from "@/components/ui";
import { education, roles } from "@/content/experience";
import { allProjects, selectedProjects } from "@/content/projects";
import { latestResearch } from "@/content/research";
import { builtFor, currently, now, site } from "@/content/site";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = pageMeta({ description: site.description, path: "/" });

const COUNT_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

export default function Home() {
  /* The two newest entries, shown in series order (No. 01 first). */
  const research = latestResearch(2).sort((a, b) => a.number - b.number);
  const snapshot = roles.filter((r) => r.snapshot);
  const degree = education[0];

  return (
    <>
      <section className="grid-12 pb-12 pt-12 sm:pt-18 md:pt-28" aria-labelledby="hero-title">
        <div className="md:col-span-8 md:col-start-4">
          <p className="mb-6 text-[14px] leading-5 text-ink-2">
            <b className="font-semibold text-ink">{site.name}</b> · {site.eyebrow}
          </p>
          <h1 id="hero-title" className="t-display">
            {site.positioning}
          </h1>
          <p className="t-lede mt-6 max-w-[38em] sm:mt-8">
            I’m Rishit, a computer science student at BITS Pilani (2024–2028). Recent work spans{" "}
            <TextLink href="/projects/claude-tracker/">a team Claude Code usage tracker</TextLink> in Rust
            and Go, <TextLink href="/projects/semantic-cache/">a C++20 semantic cache</TextLink> with SIMD
            search, and production backends for university fests and campus administration.
          </p>
          <dl className="mt-6 max-w-[38em] border-t border-rule pt-4 sm:flex sm:gap-6">
            <dt className="t-label shrink-0 sm:w-[5.5em]">Currently</dt>
            <dd className="t-body-s mt-1 text-ink-2 sm:mt-0">
              <ul role="list" className="space-y-1">
                {currently.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              {site.availability ? <p className="mt-2 text-ink">{site.availability}</p> : null}
            </dd>
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex flex-wrap gap-3">
              <Button href="/projects/" mark="→">
                View projects
              </Button>
              <Button href={site.resume} variant="secondary" mark="↓">
                Resume (PDF)
              </Button>
            </div>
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
      </section>

      <DayLine />

      <div className="grid-12 pb-10 pt-4 md:pb-14">
        <p className="t-small md:col-span-3">Built for</p>
        <ul role="list" className="mt-1 flex flex-wrap gap-x-6 gap-y-1 text-[14px] leading-6 text-ink-2 md:col-span-9 md:mt-0 md:leading-5">
          {builtFor.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>

      <Section id="work" label="Selected work" ja="制作">
        <RowList>
          {selectedProjects.map((p) => (
            <WorkRow key={p.slug} project={p} />
          ))}
        </RowList>
        <ArrowLink href="/projects/" className="mt-2">
          All {countWord(allProjects.length)} projects
        </ArrowLink>
      </Section>

      <Section id="now" label="Now" ja="近況">
        <ul role="list" className="grid gap-6 sm:grid-cols-2">
          {now.map((item) => (
            <li key={item.title} className="t-body-s border-l border-rule-2 pl-4 text-ink-2">
              <b className="block font-serif text-[19px] font-medium leading-7 tracking-[-0.003em] text-ink">
                {item.title}
              </b>
              {item.detail}
            </li>
          ))}
        </ul>
      </Section>

      {research.length ? (
        <Section id="research" label="Research" ja="研究">
          <RowList>
            {research.map((e) => (
              <ResearchRow key={e.slug} entry={e} />
            ))}
          </RowList>
          <ArrowLink href="/research/" className="mt-2">
            Research index
          </ArrowLink>
        </Section>
      ) : null}

      <Section id="experience" label="Experience" ja="経歴">
        <RowList>
          {snapshot.map((r) => (
            <Row key={r.id} k={r.dates}>
              <h3 className="t-row">{r.title}</h3>
              <p className="text-[14px] leading-6 text-ink-2 [text-wrap:pretty]">
                {r.org} · {r.short}
              </p>
            </Row>
          ))}
        </RowList>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <ArrowLink href="/about/">About and full experience</ArrowLink>
          <p className="t-small">
            {degree.detail}, BITS Pilani, {degree.years.replace(/\s/g, "")}
          </p>
        </div>
      </Section>

      <Contact />
    </>
  );
}
