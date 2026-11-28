import { projectHref, projects } from "@/content/projects";
import { research, researchHref, typeLabel } from "@/content/research";
import { contact } from "@/content/site";
import { A } from "@/components/ui";
import s from "./projects.module.css";

type Item = { label: string; href: string; note?: string };

/** Everything on the site on one screen. Used by the not-found page. */
export function SiteIndex() {
  const columns: { title: string; items: Item[] }[] = [
    {
      title: "Pages",
      items: [
        { label: "Home", href: "/" },
        { label: "Projects", href: "/projects/", note: `${projects.length}` },
        { label: "Research", href: "/research/", note: `${research.length}` },
        { label: "About", href: "/about/" },
        { label: "Commit history", href: "/projects/#commits" },
      ],
    },
    {
      title: "Projects",
      items: projects.map((p) => ({ label: p.title, href: projectHref(p.slug), note: p.kind })),
    },
    {
      title: "Research",
      items: research.map((r) => ({ label: r.title, href: researchHref(r.slug), note: typeLabel[r.type] })),
    },
    {
      title: "Elsewhere",
      items: [
        { label: "Email", href: `mailto:${contact.email}` },
        { label: contact.github.label, href: contact.github.href, note: contact.github.handle },
        { label: contact.linkedin.label, href: contact.linkedin.href, note: contact.linkedin.handle },
        { label: contact.resume.label, href: contact.resume.href, note: "PDF" },
      ],
    },
  ].filter((c) => c.items.length > 0);

  return (
    <div className={s.index}>
      {columns.map((c) => (
        <div key={c.title} className={s.indexCol}>
          <h3>{c.title}</h3>
          <ul>
            {c.items.map((item) => (
              <li key={item.href}>
                <A href={item.href}>
                  {item.label}
                  {item.note ? <span>{item.note}</span> : null}
                </A>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
