import { backlinksTo } from "@/lib/links";
import { PageLink } from "@/components/ui/PageLink";
import { SectionHeader } from "@/components/ui/SectionHeader";

/**
 * "Mentioned in": every page that links to this one, with the sentence
 * that does it. Generated from the link index (lib/links.ts) at build, so
 * it can't drift; a page nothing links to renders nothing.
 *
 * Server only. Import it from this file, not from the ui barrel.
 */
export function Backlinks({ path, id = "mentioned-in" }: { path: string; id?: string }) {
  const links = backlinksTo(path);
  if (!links.length) return null;
  return (
    <section aria-labelledby={id} className="back-sec">
      <SectionHeader
        id={id}
        title="Mentioned in"
        count={links.length}
        note="Every page that links here, with the sentence that does it."
      />
      <ul className="back">
        {links.map((b) => (
          <li key={b.from.href}>
            <div className="back-h">
              <PageLink href={b.from.href}>{b.from.title}</PageLink>
              {b.where && <span className="where">{b.where}</span>}
            </div>
            {b.quote ? (
              <p>
                “{b.quote.before}
                {b.quote.match && <mark>{b.quote.match}</mark>}
                {b.quote.after}”
              </p>
            ) : (
              b.note && <p className="rel">{b.note}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
