import dynamic from "next/dynamic";
import CommitField from "@/components/CommitField";
import Boundary from "@/components/Boundary";
import { Clocks, CopyEmail, Nav, ProjectList, Reveal } from "@/components/Bits";
import { experience, me, secondary, skills } from "@/lib/content";

const CacheFlow = dynamic(() => import("@/components/CacheFlow"), {
  loading: () => <div className="flow flow-wait" aria-hidden />,
});

function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 12 12" width="11" height="11" aria-hidden>
      <path d="M3 9l6-6M4.2 3H9v4.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function Specs({ items }: { items: [string, string][] }) {
  return (
    <dl className="specs">
      {items.map(([value, label]) => (
        <div key={label}>
          <dt className="num">{value}</dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Notes({ items }: { items: [string, string][] }) {
  return (
    <div className="notes">
      {items.map(([title, text]) => (
        <div key={title}>
          <h4>{title}</h4>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a href="#work" className="skip">
        Skip to work
      </a>
      <Nav />
      <main id="top">
        <section className="hero wrap">
          <p className="eyebrow rise" style={{ ["--d" as string]: "0ms" }}>
            <span className="dot" aria-hidden />
            Computer science at BITS Pilani, class of 2028
          </p>
          <h1 className="rise" style={{ ["--d" as string]: "60ms" }}>
            I build backends, the infrastructure they run on, and AI agents with{" "}
            <em>guardrails and evals.</em>
          </h1>
          <div className="hero-foot rise" style={{ ["--d" as string]: "140ms" }}>
            <p className="lede">
              I&rsquo;m Rishit. Right now I&rsquo;m exploring agentic engineering and MLOps. My
              recent work is a team Claude Code usage tracker in Rust and Go, and a C++20 semantic
              cache with SIMD search.
            </p>
            <div className="cta">
              <a href="#work" className="btn">
                See the work
              </a>
              <a href={me.resume} className="btn ghost">
                Resume
              </a>
              <a href={me.github} className="link">
                GitHub <Arrow />
              </a>
            </div>
          </div>
          <div className="rise" id="commits" style={{ ["--d" as string]: "240ms" }}>
            <CommitField />
          </div>
        </section>

        <Reveal as="section" className="flag wrap" id="work">
          <header className="flag-head">
            <p className="label">
              <span className="num">01</span> Flagship · 2026
            </p>
            <h2>semantic-cache</h2>
            <p className="flag-line">
              An in-memory cache in C++20 that sits in front of an OpenAI-compatible LLM API. It
              answers a repeated question from memory, and it is built so I can measure when it is
              wrong.
            </p>
            <p className="flag-links">
              <a href="https://github.com/rish-kun/semantic-cache" className="link">
                Source on GitHub <Arrow />
              </a>
              <span className="num">C++20 · NEON / AVX2 · CMake · Python</span>
            </p>
          </header>
          <Specs
            items={[
              ["10.9 ms", "to scan 100,000 vectors of 768 dimensions, Apple Silicon, NEON"],
              ["2.99×", "faster than the scalar kernel on the same scan"],
              ["26.3 GiB/s", "held steady from 1,000 to 100,000 vectors"],
              ["190", "labelled eval prompts in 25 clusters, 50 of them hard negatives"],
            ]}
          />
          <CacheFlow />
          <Notes
            items={[
              [
                "One block of floats",
                "Embeddings live in FlatVectorStore, a single contiguous row-major std::vector<float>, not one heap allocation per entry. The scan walks memory in a straight line, which is what lets the SIMD kernels run flat out.",
              ],
              [
                "Eviction that knows the cost",
                "A deterministic memory budget is enforced with Greedy-Dual-Size eviction, weighted by how long an answer took to generate and how many tokens it cost. An evicted entry leaves the entry store, exact index, vector index and heap in one transaction.",
              ],
              [
                "Snapshots I can trust",
                "Warm state is written as a versioned, CRC-32 checksummed binary snapshot: temp file, flush and sync, atomic rename. A corrupt snapshot is left untouched, never overwritten.",
              ],
            ]}
          />
        </Reveal>

        <Reveal as="section" className="flag wrap" id="tracker">
          <header className="flag-head">
            <p className="label">
              <span className="num">02</span> Flagship · 2026
            </p>
            <h2>claude-tracker</h2>
            <p className="flag-line">
              Usage tracking for a team that shares Claude subscriptions. The CLI reads Claude Code
              transcripts on your machine and sends only the numbers.
            </p>
            <p className="flag-links">
              <a href="https://github.com/rish-kun/claude-tracker" className="link">
                Source on GitHub <Arrow />
              </a>
              <a href="https://claude-tracker-inky.vercel.app" className="link">
                Live dashboard <Arrow />
              </a>
              <span className="num">Rust · Go · PostgreSQL · React</span>
            </p>
          </header>
          <Specs
            items={[
              ["0", "prompts, responses or file contents ever uploaded"],
              ["4", "components tested on every push: CLI, API, dashboard, plugin"],
              ["4", "macOS and Linux musl release binaries, each with a SHA-256 checksum"],
              ["426", "is what an outdated CLI gets back. It holds usage locally until it updates"],
            ]}
          />
          <Boundary />
          <Notes
            items={[
              [
                "Login is the gate",
                "Google OAuth is restricted to configured Workspace domains or allow-listed emails. A Claude Code plugin, hooks plus a skill, blocks session work until you are logged in.",
              ],
              [
                "Shared pools, revocable",
                "Teams can share CLIProxyAPI account pools locally or over Tailscale. Each device gets its own key, approved and revoked from the admin dashboard, and token revocation is instant.",
              ],
              [
                "Tested as one system",
                "CI runs Go tests against Postgres 17, cargo test --locked, the TypeScript and Vitest suite, and the plugin tests on every push and pull request.",
              ],
            ]}
          />
        </Reveal>

        <Reveal as="section" className="block wrap" id="more">
          <div className="block-head">
            <h2>More work</h2>
            <p>
              Production backends, campus systems and agents. Some of it is private, so there is no
              link, but I can talk through any of it.
            </p>
          </div>
          <ProjectList projects={secondary} />
        </Reveal>

        <Reveal as="section" className="block wrap" id="experience">
          <div className="block-head">
            <h2>Experience</h2>
          </div>
          <ol className="xp">
            {experience.map((x) => (
              <li key={x.role}>
                <p className="xp-when num">{x.dates}</p>
                <div>
                  <h3>
                    {x.role} <span>{x.org}</span>
                  </h3>
                  <p>{x.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal as="section" className="block wrap about" id="about">
          <div className="block-head">
            <h2>About</h2>
            <Clocks />
          </div>
          <div className="about-body">
            <p className="about-lead">
              I grew up in Tokyo, where my family still lives, and moved to Rajasthan for BITS
              Pilani. I like systems I can <em>verify</em> from code and tests: explicit memory and
              cost budgets, checksummed persistence, reproducible benchmarks and hard-negative eval
              sets, not unmeasured claims.
            </p>
            <p>
              On campus I run backend infrastructure for our cultural and technical fests through
              the Department of Visual Media, and I work on the university&rsquo;s administrative
              systems. This year I&rsquo;m a CoSTAAn for APOGEE &rsquo;27, and I&rsquo;m a senior
              analyst at the Wall Street Club.
            </p>
            <p>
              Away from the keyboard I run and lift, cook, plan trips in more detail than they
              need, go looking for new music, and hunt for deals on gadgets and clothes.
            </p>
            <dl className="skills">
              {skills.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </main>

      <footer className="foot wrap" id="contact">
        <p className="label">Contact</p>
        <p className="foot-line">
          Write to me about engineering roles, or anything here you want to dig into.
        </p>
        <CopyEmail email={me.email} />
        <div className="foot-base">
          <span>Rishit Verma · BITS Pilani</span>
          <nav aria-label="Elsewhere">
            <a href={me.github} className="link">
              GitHub
            </a>
            <a href={me.linkedin} className="link">
              LinkedIn
            </a>
            <a href={me.resume} className="link">
              Resume
            </a>
          </nav>
        </div>
      </footer>
    </>
  );
}
