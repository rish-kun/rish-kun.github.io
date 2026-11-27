import Link from "next/link";
import CommitTimeline from "@/components/CommitTimeline";
import Experience from "@/components/Experience";
import ProjectCard from "@/components/ProjectCard";
import { config, projects } from "@/config";

export default function Home() {
  const featured = projects.filter((p) => p.featured);
  const more = projects.length - featured.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Identity + current status */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="panel flex flex-col justify-between gap-8 p-5 sm:p-7">
          <div>
            <h1 className="font-mono text-sm text-muted">{config.fullName}</h1>
            <p className="mt-3 max-w-[22ch] font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink sm:text-[2.5rem]">
              {config.hero.positioning}
            </p>
            <p className="mt-5 max-w-[64ch] leading-relaxed text-muted">
              {config.hero.subline}
            </p>
          </div>
          <ul className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/projects/" className="btn btn-solid">
                View projects
              </Link>
            </li>
            <li>
              <a href={config.resumePath} className="btn">
                Resume (PDF)
              </a>
            </li>
            {config.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} className="btn" rel="noopener noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${config.email}`} className="btn">
                Email
              </a>
            </li>
          </ul>
        </section>

        <section className="panel" aria-labelledby="now-title">
          <div className="panel-head">
            <h2 id="now-title" className="panel-title">
              Now
            </h2>
          </div>
          <dl className="divide-y divide-rule text-sm leading-relaxed">
            {[
              ["Currently", config.now.currently],
              ["Exploring", config.now.exploring],
              ["Studying", config.now.studying],
            ].map(([term, value]) => (
              <div key={term} className="px-4 py-3 sm:px-5">
                <dt className="meta">{term}</dt>
                <dd className="mt-1 text-ink">{value}</dd>
              </div>
            ))}
            <div className="px-4 py-3 sm:px-5">
              <dt className="meta">Focus</dt>
              <dd className="mt-1.5">
                <ul className="flex flex-wrap gap-1.5">
                  {config.now.focus.map((f) => (
                    <li key={f} className="token">
                      {f}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <CommitTimeline />

      {/* Featured projects */}
      <section aria-labelledby="featured-title" className="mt-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="featured-title" className="font-display text-xl font-semibold text-ink">
            Featured projects
          </h2>
          <Link href="/projects/" className="text-link text-sm text-muted hover:text-ink">
            All projects, {more} more
          </Link>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {featured.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>

      {/* Experience */}
      <section aria-labelledby="experience-title" className="panel mt-6">
        <div className="panel-head">
          <h2 id="experience-title" className="panel-title">
            Experience
          </h2>
          <Link href="/about/#experience" className="text-link text-sm text-muted hover:text-ink">
            Details on the About page
          </Link>
        </div>
        <Experience />
      </section>
    </div>
  );
}
