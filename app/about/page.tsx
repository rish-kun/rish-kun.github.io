import { colophon, education, outside, skills } from "@/content/about";
import { experience, formatRange } from "@/content/experience";
import { site, mailto } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { Icon, PageIcon, ProjectCover, coverCaption, hueClass, lookOfProject } from "@/components/kit";
import {
  ButtonLink,
  ContactPanel,
  Fact,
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
import "./about.css";

export const metadata = pageMetadata({
  title: "About",
  description:
    "How I work, what I’ve built on campus at BITS Pilani, and how I got here: backends, infrastructure, and evaluated AI agents.",
  path: "/about/",
});

const toc: TocItem[] = [
  { id: "how-i-work", title: "How I work" },
  { id: "campus", title: "On campus" },
  { id: "journey", title: "Journey" },
  { id: "experience", title: "Experience" },
  { id: "skills", title: "Skills" },
  { id: "resume", title: "Resume" },
  { id: "colophon", title: "Colophon" },
  { id: "contact", title: "Contact" },
];

/** Where the numbers in the campus story come from. The same sources as the project pages and the experience below. */
const SRC_FESTS = "Resume · Production Backend for BITS Festivals";
/** The resume prints the fest revenue in dollars; the site gives it in rupees, so its receipt says so. */
const SRC_FEST_REVENUE = "Resume · Production Backend for BITS Festivals (stated there as $240K+)";
const SRC_HOSTEL = "Resume · Hostel Allocation Portal";
const SRC_COSTAA = "Resume · Positions of Responsibility";

const [classX, classXII] = [education[2], education[1]];
const college = education[0];

export default function About() {
  return (
    // A page about me, not about one project: the atmosphere takes the site's own accent.
    <Page toc={toc} light="accent">
      <div className="about-top">
        <PageHeader
          icon="about"
          eyebrow={
            <>
              <span>About me</span>
              <i aria-hidden="true" />
              <span>{site.school}</span>
            </>
          }
          title="I’m Rishit. I build campus systems at BITS Pilani, and developer tools and agents I can measure."
          lede={
            <>
              I lead APOGEE&nbsp;’27, BITS Pilani’s technical fest, as a CoSTAAn.{" "}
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

      {/* The manual: three things I hold my own work to, each with the place it can be checked. */}
      <section aria-labelledby="how-i-work">
        <SectionHeader id="how-i-work" title="How I work" />
        <ol className="ab-rules">
          <li>
            <p>
              <b>I prefer systems you can verify from code and tests:</b> explicit memory and cost budgets, checksummed
              persistence, reproducible benchmarks, and hard-negative eval sets over unmeasured claims.
            </p>
            <p className="ab-see">
              <TextLink href="/projects/semantic-cache/#how-it-works">
                semantic-cache: memory cap, checksummed snapshots, benchmarks, hard-negative eval →
              </TextLink>
            </p>
          </li>
          <li>
            <p>
              <b>I published a negative result instead of quoting a hit rate.</b> My own eval for semantic-cache showed
              none of the three local embedding models I tested reached both zero false hits and at least 20%
              paraphrase recall on the held-out split.
            </p>
            <p className="ab-see">
              <TextLink href="/research/evaluating-semantic-caching/#results">Held-out results →</TextLink>
            </p>
          </li>
          <li>
            <p>
              <b>I constrain AI agents with deterministic rules and offline evals.</b> In DealProof, fixed policy rules
              make the final call and a named person approves any outgoing email. In the agent harness, a change stays
              only if it beats measured noise.
            </p>
            <p className="ab-see">
              <TextLink href="/projects/dealproof/">DealProof →</TextLink>
              <TextLink href="/projects/agent-harness/">Agent harness →</TextLink>
            </p>
          </li>
        </ol>
      </section>

      {/* One story, in order: the fests’ backend, then the fest itself, then the campus’s own systems. */}
      <section aria-labelledby="campus">
        <SectionHeader id="campus" title="On campus" />
        <Prose className="mt-s4">
          <p>
            I moved to Pilani in 2024 for my B.E. From April 2025 to May 2026 I built and ran the production backend
            for BITS Pilani’s fests, Oasis and Apogee, through the Department of Visual Media: a Django registration
            and payment system that handled <Fact source={SRC_FEST_REVENUE}>₹2 Cr+</Fact> in fest revenue and{" "}
            <Fact source={SRC_FESTS}>6,000+</Fact> participants, TOTP QR entry across{" "}
            <Fact source={SRC_FESTS}>100+</Fact> events, and a Firestore food-ordering backend that processed{" "}
            <Fact source={SRC_FESTS}>50,000+</Fact> orders.
          </p>
        </Prose>
        <figure className={`ab-fig ${hueClass(lookOfProject("bits-fest-backend").hue)}`}>
          <ProjectCover slug="bits-fest-backend" play="hover" className="ab-fig-cover" />
          <figcaption>
            <PageIcon {...lookOfProject("bits-fest-backend")} size="sm" />
            <span>{coverCaption["bits-fest-backend"]}.</span>
            <TextLink href="/projects/bits-fest-backend/">BITS fest backend →</TextLink>
          </figcaption>
        </figure>
        <Prose className="ab-after-fig">
          <p>
            In May 2026 I was elected <Fact source={SRC_COSTAA}>1 of 9</Fact> CoSTAA members from{" "}
            <Fact source={SRC_COSTAA}>1,100+</Fact> batchmates. I now head that department and lead APOGEE&nbsp;’27, the
            fest’s 45th edition: <Fact source={SRC_COSTAA}>70+</Fact> student bodies to coordinate,{" "}
            <Fact source={SRC_COSTAA}>6,000+</Fact> expected attendees, and a{" "}
            <Fact source={SRC_COSTAA}>50-member</Fact> product and design team delivering the fests’ websites, portals,
            and media.
          </p>
          <p>
            I also build BITS Pilani’s internal systems. I modelled the official hostel allocation as a
            capacity-constrained multiple-knapsack problem that covered <Fact source={SRC_HOSTEL}>5,000+</Fact>{" "}
            students, and I’m building the Student Welfare Division portal redesign with a React frontend and Go API,
            alongside a student services ERP and a complaints workflow.
          </p>
        </Prose>
      </section>

      {/* How I got here, oldest first, one line a step. The roles are in full under Experience; the months after May 2026 are on Now. */}
      <section aria-labelledby="journey">
        <SectionHeader id="journey" title="Journey" />
        <Log label="Journey">
          <LogRow when={classX.years} id="education">
            <p>
              <b>{classX.detail}</b> at {classX.school}, {classX.place.split(",")[0]}.
            </p>
          </LogRow>
          <LogRow when={classXII.years}>
            <p>
              <b>{classXII.detail}</b> at {classXII.school}, {classXII.place.split(",")[0]}.
            </p>
          </LogRow>
          <LogRow when="2024">
            <p>
              <b>{college.detail} at BITS Pilani</b> ({college.years}). I grew up in Tokyo and moved to Pilani for it.
            </p>
          </LogRow>
          <LogRow when="Sep 2024">
            <p>
              <b>The Wall Street Club, BITS Pilani.</b> Senior Analyst at India’s oldest undergraduate investment fund.
            </p>
          </LogRow>
          <LogRow when="Apr 2025">
            <p>
              <b>Fest backends for Oasis and Apogee</b> at the Department of Visual Media, until May 2026.
            </p>
          </LogRow>
          <LogRow when="May 2026">
            <p>
              <b>Elected a CoSTAAn for APOGEE&nbsp;’27,</b> and interned at Vitalize Healthcare from May to July.
            </p>
          </LogRow>
          <LogRow when="Now" live>
            <p>
              <b>Leading APOGEE&nbsp;’27</b> and building{" "}
              <TextLink href="/projects/claude-tracker/">claude-tracker</TextLink>,{" "}
              <TextLink href="/projects/semantic-cache/">semantic-cache</TextLink>, and a{" "}
              <TextLink href="/projects/agent-harness/">self-evolving agent harness</TextLink>.{" "}
              <TextLink href="/now/#log">The dated log continues on Now →</TextLink>
            </p>
          </LogRow>
        </Log>
        <h3 className="sub-h">Outside tech</h3>
        <Tags items={outside} label="Outside tech" plain />
      </section>

      <section aria-labelledby="experience">
        <SectionHeader id="experience" title="Experience" />
        <Log wide label="Experience">
          {experience.map((r) => (
            <LogRow key={r.id} id={`exp-${r.id}`} when={formatRange(r.start, r.end)}>
              <h3>
                <b>{r.title}</b> <span>{r.org}</span>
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

      <section aria-labelledby="resume">
        <SectionHeader id="resume" title="Resume" bare />
        <div className="download">
          <p>
            <b>Rishit Verma, resume</b>
            One page, PDF.
          </p>
          <ButtonLink href={site.resume}>
            <Icon name="download" size={15} />
            Open PDF
          </ButtonLink>
        </div>
      </section>

      {/* What this site is made of. Every line can be checked in its source. */}
      <section aria-labelledby="colophon">
        <SectionHeader id="colophon" title="Colophon" />
        <dl className="ab-colophon">
          {colophon.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>
                {c.text}
                {c.link && (
                  <>
                    {" "}
                    <TextLink href={c.link.href}>{c.link.label}</TextLink>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="contact">
        <SectionHeader id="contact" title="Contact" bare />
        <ContactPanel />
      </section>
    </Page>
  );
}
