import Band from "@/components/Band";
import CacheArt from "@/components/CacheArt";
import CommitTimeline from "@/components/CommitTimeline";
import LiveLine from "@/components/LiveLine";
import TrackerArt from "@/components/TrackerArt";
import { experience, moreWork, site } from "@/content";

const buildSha = process.env.NEXT_PUBLIC_BUILD_SHA;

function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link">
      {children}
    </a>
  );
}

function BandCopy({
  id,
  name,
  alias,
  stack,
  lead,
  children,
  links,
}: {
  id: string;
  name: string;
  alias: string;
  stack: string;
  lead: string;
  children: React.ReactNode;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="band-copy max-w-[26rem] lg:w-[24.5rem]">
      <p className="mono text-[0.8125rem] text-muted">{stack}</p>
      <h2 id={id} className="mt-3 text-[2rem] font-bold leading-none tracking-tight text-ink sm:text-[2.5rem]">
        {name}
      </h2>
      <p className="mt-4 text-[1.1875rem] font-medium leading-snug text-ink">{lead}</p>
      <div className="mt-4 space-y-3 leading-relaxed">{children}</div>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-semibold">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="link inline-flex min-h-11 items-center"
            aria-label={`${link.label}: ${name}`}
          >
            {link.label}
          </a>
        ))}
        <span className="mono inline-flex min-h-11 items-center text-[0.8125rem] font-normal text-muted">{alias}</span>
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-page focus:px-3 focus:py-2 focus:text-ink"
      >
        Skip to projects
      </a>

      <header className="wrap flex items-start justify-between">
        <a
          href="#top"
          aria-label="Rishit Verma, top of page"
          className="flex h-11 w-11 items-center justify-center bg-accent text-[0.9375rem] font-extrabold tracking-tight text-[color:var(--accent-contrast)]"
        >
          RV
        </a>
        <nav aria-label="Primary" className="flex gap-x-4 pt-3 text-[0.9375rem] sm:gap-x-6">
          <a href="#work" className="link">Work</a>
          <a href="#timeline" className="link">Timeline</a>
          <a href={site.resume} className="link">Resume</a>
          <a href={`mailto:${site.email}`} className="link">Email</a>
        </nav>
      </header>

      <main id="top">
        <section className="wrap pb-12 pt-10 sm:pb-16 sm:pt-14">
          <h1 className="max-w-[50rem] text-[1.75rem] font-medium leading-[1.16] tracking-[-0.02em] text-ink sm:text-[2.5rem] lg:text-[2.875rem]">
            <span className="font-extrabold">Rishit Verma</span> builds backends, the infrastructure
            they run on, and AI agents with{" "}
            <span className="font-extrabold text-accent">guardrails</span> and evals.
          </h1>
          <p className="mt-5 max-w-[40rem] text-[1.0625rem] leading-relaxed sm:text-lg">
            Computer science student at BITS Pilani (2024–2028). Right now I&rsquo;m exploring
            agentic engineering and MLOps.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[1.0625rem]">
            <a href={site.resume} className="link inline-flex min-h-11 items-center font-semibold">
              Resume (PDF)
            </a>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
              GitHub
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center">
              LinkedIn
            </a>
          </p>
          <div className="mt-3">
            <LiveLine />
          </div>
        </section>

        <div id="work">
          <Band id="claude-tracker" className="band-tracker" labelledBy="tracker-heading">
            <div className="wrap flex flex-col pt-12 sm:pt-16 lg:min-h-[43rem] lg:justify-center lg:py-20">
              <BandCopy
                id="tracker-heading"
                name="claude-tracker"
                alias="cctrack · 2026"
                stack="Rust · Go · PostgreSQL · React"
                lead="Tracks Claude Code plan usage across a team that shares Claude subscriptions."
                links={[
                  { label: "GitHub", href: "https://github.com/rish-kun/claude-tracker" },
                  { label: "Live dashboard", href: "https://claude-tracker-inky.vercel.app" },
                ]}
              >
                <p>
                  A standalone Rust CLI parses session transcripts on each machine and uploads only
                  token counts, model usage, speed, and session metadata to a Go API on Postgres.
                  Prompts, responses, and file contents never leave the machine.
                </p>
                <p>
                  Sign-in is Google OAuth limited to allowed domains. Per-device keys are approved
                  and revoked from the admin dashboard, and CI covers all four components on every
                  push.
                </p>
              </BandCopy>
              <div className="band-art">
                <div>
                  <TrackerArt />
                </div>
              </div>
            </div>
          </Band>

          <Band id="semantic-cache" className="band-cache" labelledBy="cache-heading">
            <div className="wrap flex flex-col pt-12 sm:pt-16 lg:min-h-[43rem] lg:justify-center lg:py-20">
              <BandCopy
                id="cache-heading"
                name="semantic-cache"
                alias="llmcache · 2026"
                stack="C++20 · SIMD (NEON / AVX2) · CMake"
                lead="An in-memory semantic cache in C++20 that sits in front of an OpenAI-compatible LLM API."
                links={[{ label: "GitHub", href: "https://github.com/rish-kun/semantic-cache" }]}
              >
                <p>
                  It checks exact matches first, then scans prompt embeddings held in one contiguous
                  array with NEON and AVX2 dot-product kernels. On Apple Silicon, 100,000 768-d
                  vectors take about 10.9 ms, 2.99× faster than scalar.
                </p>
                <p>
                  Greedy-Dual-Size eviction keeps it inside a fixed memory budget, snapshots are
                  CRC-32 checksummed, and an offline eval harness replays 190 labelled prompts with
                  50 hard negatives.
                </p>
              </BandCopy>
              <div className="band-art">
                <div>
                  <CacheArt />
                </div>
              </div>
            </div>
          </Band>
        </div>

        <section aria-labelledby="more-heading" className="wrap py-16 sm:py-24">
          <h2 id="more-heading" className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            Also built
          </h2>
          <ul className="mt-8">
            {moreWork.map((project) => (
              <li
                key={project.name}
                className="grid gap-x-10 gap-y-1.5 border-t border-line py-6 md:grid-cols-[15rem_minmax(0,1fr)]"
              >
                <div>
                  <h3 className="text-[1.1875rem] font-bold leading-snug text-ink">{project.name}</h3>
                  <p className="mono mt-1 text-[0.8125rem] text-muted">
                    {project.year}
                    {!project.href && " · private"}
                  </p>
                </div>
                <div>
                  <p className="max-w-[40rem] leading-relaxed">{project.summary}</p>
                  <p className="mono mt-2 text-[0.8125rem] leading-relaxed text-muted">{project.stack}</p>
                  {project.href && (
                    <p className="mt-1 flex flex-wrap gap-x-6">
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link inline-flex min-h-11 items-center"
                        aria-label={`GitHub: ${project.name}`}
                      >
                        GitHub
                      </a>
                      {project.live && (
                        <a
                          href={project.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link inline-flex min-h-11 items-center"
                          aria-label={`Live app: ${project.name}`}
                        >
                          Live app
                        </a>
                      )}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <Band id="timeline" className="band-timeline" labelledBy="timeline-heading">
          <div className="wrap py-16 sm:py-24">
            <CommitTimeline />
          </div>
        </Band>

        <section aria-labelledby="experience-heading" className="wrap py-16 sm:py-24">
          <h2 id="experience-heading" className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            Experience
          </h2>
          <ul className="mt-8">
            {experience.map((item) => (
              <li
                key={item.role}
                className="grid gap-x-10 gap-y-1.5 border-t border-line py-6 md:grid-cols-[15rem_minmax(0,1fr)]"
              >
                <div>
                  <h3 className="text-[1.1875rem] font-bold leading-snug text-ink">{item.org}</h3>
                  <p className="mono mt-1 text-[0.8125rem] text-muted">{item.dates}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink">{item.role}</p>
                  <p className="mt-1 max-w-[40rem] leading-relaxed">{item.line}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="wrap py-14 sm:py-20">
          <p className="max-w-[40rem] text-[1.375rem] font-medium leading-snug tracking-tight text-ink sm:text-[1.75rem]">
            Reach out by email for engineering roles or technical conversations.
          </p>
          <p className="mt-4 text-[1.0625rem] sm:text-lg">
            <a href={`mailto:${site.email}`} className="link inline-flex min-h-11 items-center break-all font-semibold">
              {site.email}
            </a>
          </p>
          <p className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-1 text-[0.9375rem]">
            <span className="text-muted">Rishit Verma · BITS Pilani</span>
            <External href={site.github}>GitHub</External>
            <External href={site.linkedin}>LinkedIn</External>
            <a href={site.resume} className="link">Resume</a>
            {buildSha && <span className="mono text-[0.8125rem] text-muted">rev {buildSha}</span>}
          </p>
        </div>
      </footer>
    </>
  );
}
