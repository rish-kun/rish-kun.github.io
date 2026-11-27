import type { Metadata } from "next";
import Image from "next/image";
import Experience from "@/components/Experience";
import { config } from "@/config";

export const metadata: Metadata = {
  title: `About — ${config.fullName}`,
  description: config.meta.description,
};

export default function About() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="panel p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <Image
              src={config.avatar.src}
              alt={config.avatar.alt}
              width={72}
              height={72}
              priority
              className="h-[4.5rem] w-[4.5rem] shrink-0 rounded border border-rule object-cover"
            />
            <div className="min-w-0">
              <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-ink sm:text-4xl">
                {config.fullName}
              </h1>
              <p className="meta mt-1.5">{config.now.studying}</p>
            </div>
          </div>
          <div className="mt-6 max-w-[68ch] space-y-4 leading-relaxed text-ink">
            {config.about.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <section className="panel flex flex-col" aria-labelledby="contact-title">
          <div className="panel-head">
            <h2 id="contact-title" className="panel-title">
              Contact
            </h2>
          </div>
          <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
            <p className="text-sm leading-relaxed text-muted">{config.contactLine}</p>
            <a
              href={`mailto:${config.email}`}
              className="btn btn-solid break-all py-2 text-center font-mono text-[0.8125rem]"
            >
              {config.email}
            </a>
            <ul className="flex flex-wrap gap-2">
              {config.social.map((s) => (
                <li key={s.label}>
                  <a className="btn" href={s.href} rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="btn" href={config.resumePath}>
                  Resume (PDF)
                </a>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <section className="panel" aria-labelledby="skills-title">
        <div className="panel-head">
          <h2 id="skills-title" className="panel-title">
            Skills
          </h2>
        </div>
        <dl className="divide-y divide-rule">
          {config.skills.map((s) => (
            <div
              key={s.group}
              className="grid gap-x-6 gap-y-2 px-4 py-3 sm:grid-cols-[14rem_minmax(0,1fr)] sm:px-5"
            >
              <dt className="text-sm text-muted sm:pt-0.5">{s.group}</dt>
              <dd>
                <ul className="flex flex-wrap gap-1.5">
                  {s.items.map((item) => (
                    <li key={item} className="token">
                      {item}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="experience" className="panel" aria-labelledby="experience-title">
        <div className="panel-head">
          <h2 id="experience-title" className="panel-title">
            Experience
          </h2>
        </div>
        <Experience detailed />
      </section>
    </div>
  );
}
