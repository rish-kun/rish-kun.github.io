import { site } from "@/content/site";
import { Anchor, Hi, Ja } from "@/components/ui";

const links = [
  { label: "Email", href: `mailto:${site.email}` },
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
  { label: "Resume", href: site.resume },
];

export function Footer() {
  return (
    <footer className="wrap">
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-rule pb-12 pt-6 text-[13px] leading-5 text-ink-3">
        <span className="mr-auto">
          {site.name} · BITS Pilani
          <span role="img" aria-label="Tokyo and Pilani" className="ml-4 whitespace-nowrap text-[13.5px] text-ink-2">
            <Ja className="tracking-[0.06em]">東京</Ja>
            <span className="mx-1.5">↔</span>
            <Hi>पिलानी</Hi>
          </span>
        </span>
        <ul role="list" className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map((l) => (
            <li key={l.label}>
              <Anchor href={l.href} className="transition-colors duration-fast ease-site hover:text-ink">
                {l.label}
              </Anchor>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
