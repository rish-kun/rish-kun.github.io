import { config } from "@/config";

const linkClass =
  "inline-flex min-h-8 items-center underline-offset-4 transition-colors hover:text-ink hover:underline";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="container-site flex flex-col gap-x-8 gap-y-2 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold text-ink">{config.fullName}</span>
          <span aria-hidden> · </span>
          BITS Pilani
        </p>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <li>
            <a href={`mailto:${config.email}`} className={linkClass}>
              {config.email}
            </a>
          </li>
          <li>
            <a
              href={config.social.github.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              GitHub
            </a>
          </li>
          <li>
            <a
              href={config.social.linkedin.href}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              LinkedIn
            </a>
          </li>
          <li>
            <a
              href={config.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Resume
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
