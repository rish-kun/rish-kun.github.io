import Link from "next/link";
import CommitTimeline from "@/components/CommitTimeline";
import Experience from "@/components/Experience";
import FeaturedProjects from "@/components/FeaturedProjects";
import { config, projects } from "@/config";

export default function Home() {
  const more = projects.filter((p) => !p.featured).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Identity and actions */}
      <section className="panel grid gap-x-10 gap-y-5 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
        <div>
          <h1 className="font-mono text-sm text-muted">{config.fullName}</h1>
          <p className="mt-3 max-w-[22ch] font-display text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.01em] text-ink sm:text-[2.5rem]">
            {config.hero.positioning}
          </p>
        </div>
        <div>
          <p className="max-w-[64ch] leading-relaxed text-muted">{config.hero.subline}</p>
          <ul className="mt-5 flex flex-wrap items-center gap-2">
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
        </div>
      </section>

      {/* Featured projects */}
      <section aria-labelledby="featured-title" className="mt-4">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="featured-title" className="font-display text-xl font-semibold text-ink">
            Featured projects
          </h2>
          <Link href="/projects/" className="text-link text-sm text-muted hover:text-ink">
            All projects, {more} more
          </Link>
        </div>
        <FeaturedProjects />
      </section>

      {/* One "currently" line, then experience */}
      <section
        aria-labelledby="currently-title"
        className="panel mt-4 grid gap-x-6 gap-y-1.5 px-4 py-4 text-sm leading-relaxed sm:grid-cols-[11.5rem_minmax(0,1fr)] sm:px-5"
      >
        <h2 id="currently-title" className="meta sm:pt-0.5">
          Currently
        </h2>
        <p className="max-w-[80ch] text-ink">
          {config.now.currently} {config.now.exploring}
        </p>
      </section>

      <section aria-labelledby="experience-title" className="panel">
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

      <div className="mt-4">
        <CommitTimeline />
      </div>
    </div>
  );
}
