import type { Metadata } from "next";
import { about, education, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { cities, links, site } from "@/content/site";
import {
  Button,
  DefList,
  Dotted,
  Grid,
  Meta,
  MoreLink,
  Noted,
  PageHeader,
  Prose,
  Row,
  Rows,
  Section,
  SectionHeader,
  TextLink,
  Wrap,
} from "@/components/ui";
import { Clock } from "@/components/site/Clock";
import { Contact } from "@/components/site/Contact";
import { pageMeta } from "@/components/projects/metadata";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: about.lede,
  path: "/about/",
  type: "profile",
});

export default function AboutPage() {
  const [pilani, tokyo] = cities;

  return (
    <>
      <PageHeader label="About" lead={about.title.lead} rest={about.title.rest} lede={about.lede}>
        <div className="actions">
          <Button href={links.resume.href} arrow="down" download>
            Download resume
          </Button>
          <Button href={links.email.href} variant="ghost">
            {site.email}
          </Button>
          <TextLink href={links.github.href}>GitHub</TextLink>
          <TextLink href={links.linkedin.href}>LinkedIn</TextLink>
        </div>
      </PageHeader>

      <Wrap className="story">
        <Grid className="story-block">
          <Meta as="h2">What I work on</Meta>
          <Prose>
            {about.work.what.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Prose>
        </Grid>

        <Grid className="story-block">
          <Meta as="h2">How I work</Meta>
          <Prose>
            <Noted note={about.work.howNote}>
              <p>{about.work.how}</p>
            </Noted>
          </Prose>
        </Grid>
      </Wrap>

      <Section labelledBy="experience-h" id="experience" flush>
        <SectionHeader
          id="experience-h"
          label="Experience"
          lead="Where I’ve been working."
          copy="Newest first. Figures are from the work itself."
        />
        <Rows>
          {experience.map((role) => (
            <div key={role.id} className="row role grid12 reveal">
              <Meta className="role-when">{formatRange(role)}</Meta>
              <div className="role-body">
                <h3>
                  {role.title} <span>· {role.org}</span>
                </h3>
                <p className="role-context">{role.context}</p>
                <ul>
                  {role.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                {role.project ? (
                  <MoreLink href={`/projects/${role.project}/`} className="role-link">
                    Read the project
                  </MoreLink>
                ) : null}
              </div>
            </div>
          ))}
        </Rows>
      </Section>

      <Section labelledBy="skills-h" id="skills" flush>
        <SectionHeader
          id="skills-h"
          label="Skills"
          lead="What I reach for."
          copy="Everything here is backed by the resume or a public repository."
        />
        <DefList items={skills.map((g) => ({ label: g.label, value: <Dotted items={g.items} /> }))} />
      </Section>

      <Section labelledBy="education-h" id="education" flush>
        <SectionHeader id="education-h" label="Education" lead="Where I studied." />
        <Rows>
          {education.map((s) => (
            <Row key={s.name} compact meta={<Meta>{s.years}</Meta>} end={<Meta>{s.place}</Meta>}>
              <h3>{s.name}</h3>
              <p>{s.detail}</p>
            </Row>
          ))}
        </Rows>
      </Section>

      <Section labelledBy="background-h" id="background" flush>
        <SectionHeader
          id="background-h"
          label="Background"
          lead="Tokyo, then Pilani."
          copy="Where I come from, and what I do when I’m not building."
        />
        <Grid>
          <figure className="portrait reveal">
            <img
              src="/avatar.jpeg"
              alt="Rishit, smiling in sunglasses, leaning on a stone wall with hills and a hazy horizon behind him."
              width={1064}
              height={1186}
              loading="lazy"
              decoding="async"
            />
          </figure>
        </Grid>
        <div className="story">
          <Grid className="story-block">
            <Meta as="h3">Two homes</Meta>
            <Prose>
              <Noted
                tone="cool"
                note={
                  <>
                    <span className="note-clock">
                      <b>
                        {tokyo.name} <Clock timeZone={tokyo.timeZone} city={tokyo.name} />
                      </b>{" "}
                      {tokyo.note}
                    </span>
                    <span className="note-clock">
                      <b>
                        {pilani.name} <Clock timeZone={pilani.timeZone} city={pilani.name} />
                      </b>{" "}
                      {pilani.note}
                    </span>
                    Three and a half hours apart.
                  </>
                }
              >
                <p>{about.background.text}</p>
              </Noted>
            </Prose>
          </Grid>
          <Grid className="story-block">
            <Meta as="h3">Outside work</Meta>
            <Prose>
              <p>{about.outside.intro}</p>
              <ul className="outside">
                {about.outside.items.map((item, i) => (
                  <li key={item} className="reveal">
                    <Meta>{String(i + 1).padStart(2, "0")}</Meta>
                    {item}
                  </li>
                ))}
              </ul>
            </Prose>
          </Grid>
        </div>
      </Section>

      <Contact />
    </>
  );
}
