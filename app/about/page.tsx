import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRightIcon, GitHubIcon, LinkedInIcon } from "@/components/icons";
import { config } from "@/config";

export const metadata: Metadata = {
  title: `About — ${config.fullName}`,
  description: config.meta.description,
};

const sectionClass = "grid gap-x-10 gap-y-5 border-t border-line py-10 md:grid-cols-[11rem_minmax(0,1fr)] sm:py-12";

export default function About() {
  const { about } = config;

  return (
    <div className="container-site max-w-[60rem] py-12 sm:py-16">
      <header className="flex flex-col items-center gap-5 pb-10 text-center sm:pb-12">
        <Image
          src={config.avatar.src}
          alt={config.avatar.alt}
          width={112}
          height={112}
          priority
          className="h-28 w-28 rounded-full border border-line object-cover"
        />
        <div>
          <h1 className="text-h1 font-bold tracking-tight">{config.fullName}</h1>
          <p className="mt-2 text-muted">{about.subline}</p>
        </div>
      </header>

      <section aria-labelledby="about-heading" className={sectionClass}>
        <h2 id="about-heading" className="text-h3 font-bold">
          About
        </h2>
        <div className="max-w-prose space-y-4">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="experience-heading" className={sectionClass}>
        <h2 id="experience-heading" className="text-h3 font-bold">
          Experience
        </h2>
        <ol className="space-y-10">
          {config.experience.map((role) => (
            <li key={role.title}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-bold">{role.title}</h3>
                <p className="text-meta text-muted tabular-nums">{role.dates}</p>
              </div>
              <p className="font-semibold text-ink">{role.org}</p>
              <p className="mt-1 text-sm text-muted">{role.context}</p>
              <ul className="mt-3 max-w-prose list-disc space-y-2 pl-5 text-sm marker:text-line-strong">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="skills-heading" className={sectionClass}>
        <h2 id="skills-heading" className="text-h3 font-bold">
          Skills
        </h2>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {config.skills.map((group) => (
            <div key={group.area}>
              <dt className="label">{group.area}</dt>
              <dd className="mt-2">
                <ul className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <li key={item} className="tag">
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="contact-heading" className={sectionClass}>
        <h2 id="contact-heading" className="text-h3 font-bold">
          Contact
        </h2>
        <div>
          <p className="max-w-prose">{about.contactLine}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href={`mailto:${config.email}`} className="btn-primary max-w-full break-all">
              {config.email}
              <ArrowRightIcon className="flex-none" />
            </a>
            <a
              href={config.social.github.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <GitHubIcon />
              GitHub
            </a>
            <a
              href={config.social.linkedin.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <LinkedInIcon size={15} />
              LinkedIn
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
