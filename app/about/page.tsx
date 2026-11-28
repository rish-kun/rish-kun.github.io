import type { Metadata } from "next";
import { Fragment } from "react";
import { about, education, skills } from "@/content/about";
import { experience } from "@/content/experience";
import { contact } from "@/content/site";
import {
  ButtonLink,
  Dateline,
  DefTable,
  Facts,
  Grid,
  NoteList,
  PageHeader,
  Prose,
  QuietLink,
  RichText,
  RoleRow,
  Rows,
  Section,
  Wrap,
} from "@/components/ui";
import { ContactBlock } from "@/components/site/ContactBlock";

export const metadata: Metadata = {
  title: "About",
  description:
    "I work on backend services, the infrastructure around them, and AI agents with guardrails and evals. Experience, skills, education and résumé.",
  alternates: { canonical: "/about/" },
};

function ResumeButton() {
  return (
    <ButtonLink href={contact.resume.href} download="Rishit-Verma-Resume.pdf">
      Download résumé
      <span className="mono text-ink-3" aria-hidden="true">
        PDF
      </span>
    </ButtonLink>
  );
}

export default function AboutPage() {
  return (
    <>
      <Dateline crumbs={[{ label: "Home", href: "/" }, { label: "About" }]} right="Experience · Skills · Education" />

      <PageHeader
        kicker={about.kicker}
        title={<RichText>{about.title}</RichText>}
        standfirst={<p>{about.standfirst}</p>}
      />

      {/* The piece: facts in the margin, text in the measure, evidence notes beside it. */}
      <Wrap>
        <Grid className="gap-y-10 pb-14 md:pb-22">
          <aside className="col-margin" aria-label="At a glance">
            <div className="md:sticky md:top-6">
              <Facts
                items={[
                  ...about.facts,
                  {
                    label: "Email",
                    value: (
                      <QuietLink href={`mailto:${contact.email}`} className="[overflow-wrap:anywhere]">
                        {contact.email}
                      </QuietLink>
                    ),
                  },
                ]}
                className="md:max-w-[220px]"
              />
              <div className="mt-5">
                <ResumeButton />
              </div>
              <ul className="mt-3 flex gap-x-5 text-sm">
                <li>
                  <QuietLink href={contact.github.href} className="inline-block py-1.5">
                    {contact.github.label}
                  </QuietLink>
                </li>
                <li>
                  <QuietLink href={contact.linkedin.href} className="inline-block py-1.5">
                    {contact.linkedin.label}
                  </QuietLink>
                </li>
              </ul>
            </div>
          </aside>

          <Prose className="col-text">
            {about.sections.map((section, i) => (
              <Fragment key={section.heading}>
                <h2 className={i === 0 ? "sr-only" : undefined}>{section.heading}</h2>
                {section.paragraphs.map((p, j) => (
                  <p key={j}>
                    <RichText>{p}</RichText>
                  </p>
                ))}
              </Fragment>
            ))}
          </Prose>

          <NoteList notes={about.notes} aside className="col-aside self-start" />
        </Grid>
      </Wrap>

      <Section
        id="experience"
        number="01"
        title="Experience"
        note="Roles, newest first."
      >
        <Rows>
          {experience.map((role) => (
            <RoleRow key={role.id} when={role.dates} title={role.title} org={role.org} text={role.context}>
              <Prose sans className="mt-3">
                <ul>
                  {role.bullets.map((b, i) => (
                    <li key={i}>
                      <RichText>{b}</RichText>
                    </li>
                  ))}
                </ul>
              </Prose>
            </RoleRow>
          ))}
        </Rows>
      </Section>

      <Section id="skills" number="02" title="Skills" note="What I have shipped with, grouped by area.">
        <DefTable
          items={skills.map((g) => ({
            term: g.area,
            // the dot stays with the item before it, so a line never starts with one
            desc: g.items.map((item, i) => (
              <Fragment key={item}>
                <span className="whitespace-nowrap">
                  {item}
                  {i < g.items.length - 1 ? " ·" : ""}
                </span>{" "}
              </Fragment>
            )),
          }))}
        />
      </Section>

      <Section id="education" number="03" title="Education">
        <Rows>
          {education.map((e) => (
            <RoleRow key={e.school} when={e.dates} title={e.school} text={`${e.detail} · ${e.place}`} />
          ))}
        </Rows>
      </Section>

      <Section id="resume" number="04" title="Résumé" note="One page, PDF.">
        <p className="standfirst max-w-[30em] text-ink-2">
          The one-page version of this site: education, experience, projects and skills.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={contact.resume.href} variant="solid" download="Rishit-Verma-Resume.pdf">
            Download résumé
            <span className="mono opacity-70" aria-hidden="true">
              PDF
            </span>
          </ButtonLink>
          <QuietLink href={contact.resume.href} className="text-sm">
            Open in the browser
          </QuietLink>
        </div>
      </Section>

      <Section id="contact" number="05" title="Contact" note="The fastest way to reach me.">
        <ContactBlock />
      </Section>
    </>
  );
}
