import type { ReactNode } from "react";
import { TextLink } from "@/components/ui";

export type Source = {
  /** A letter: "a", "b"… Letters keep sources apart from the numbered sidenotes. */
  id: string;
  /** What it is, in a few words. */
  title: ReactNode;
  /** Where exactly: sections, a path, “private repository”. */
  detail?: ReactNode;
  href?: string;
};

/** The lettered source list at the end of an entry. */
export function Sources({ items }: { items: Source[] }) {
  return (
    <ol className="border-b border-rule text-body">
      {items.map((s) => (
        <li key={s.id} id={`source-${s.id}`} className="flex scroll-mt-8 gap-3 border-t border-rule py-2.5">
          <span className="w-4 shrink-0 font-mono text-mono leading-6 text-ink-3" aria-hidden="true">
            {s.id}
          </span>
          <span className="min-w-0 text-pretty">
            <span className="vh">Source {s.id}: </span>
            {s.href ? <TextLink href={s.href}>{s.title}</TextLink> : s.title}
            {s.detail ? <span className="text-ink-2"> · {s.detail}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Inline pointer to a source: <Cite id="a" />. */
export function Cite({ id }: { id: string }) {
  return (
    <a
      href={`#source-${id}`}
      aria-label={`Source ${id}`}
      className="ml-px align-super font-mono text-[0.6875rem] leading-none text-ink-3 underline decoration-rule-2 underline-offset-2 hover:text-ink"
    >
      {id}
    </a>
  );
}
