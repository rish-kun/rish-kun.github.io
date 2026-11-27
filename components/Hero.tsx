import Link from "next/link";
import { config } from "@/config";
import HeroWireframe from "./HeroWireframe";
import { ArrowRightIcon, GitHubIcon, LinkedInIcon, MailIcon } from "./icons";

const quietLink =
  "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-body underline-offset-4 transition-colors hover:text-ink hover:underline";

export default function Hero() {
  const { hero } = config;

  return (
    <section aria-labelledby="hero-name" className="container-site">
      <div className="grid items-center gap-x-12 gap-y-8 pb-10 pt-12 sm:pb-12 sm:pt-16 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:pb-14 lg:pt-20">
        <div className="min-w-0">
          <p className="label">{hero.eyebrow}</p>

          <h1
            id="hero-name"
            className="mt-3 text-[2.5rem] font-bold leading-[1.05] tracking-tight sm:text-[3.25rem] lg:text-[4rem]"
          >
            {config.fullName}
          </h1>

          <p className="mt-5 max-w-[34rem] text-lead font-semibold text-ink sm:text-[1.3125rem] sm:leading-[1.9rem]">
            {hero.positioning}
          </p>

          <p className="mt-4 max-w-[36rem]">{hero.subline}</p>

          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Focus areas">
            {hero.focus.map((item) => (
              <li
                key={item}
                className="rounded-full bg-accent-soft px-3 py-1 text-meta font-semibold text-accent-ink"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/projects" className="btn-primary">
              View projects
              <ArrowRightIcon />
            </Link>
            <a
              href={config.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              Resume (PDF)
            </a>
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-6">
            <li>
              <a
                href={config.social.github.href}
                target="_blank"
                rel="noopener noreferrer"
                className={quietLink}
              >
                <GitHubIcon />
                GitHub
              </a>
            </li>
            <li>
              <a
                href={config.social.linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                className={quietLink}
              >
                <LinkedInIcon size={15} />
                LinkedIn
              </a>
            </li>
            <li>
              <a href={`mailto:${config.email}`} className={quietLink}>
                <MailIcon />
                Email
              </a>
            </li>
          </ul>
        </div>

        <HeroWireframe className="mx-auto hidden h-auto w-full max-w-[27rem] md:block" />
      </div>

      <div className="grid gap-x-8 gap-y-1 border-t border-line py-6 sm:grid-cols-[7rem_minmax(0,1fr)]">
        <h2 className="label pt-0.5">Currently</h2>
        <p className="max-w-prose">{hero.currently}</p>
      </div>
    </section>
  );
}
