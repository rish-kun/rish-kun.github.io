import { IntentLink as Link } from "@/components/ui/IntentLink";

interface PagerLink {
  href: string;
  title: string;
  label?: string;
}

/** Previous / next at the foot of a document. */
export function Pager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  if (!prev && !next) return null;
  return (
    <nav className="pager" aria-label="More pages">
      {prev && (
        <Link href={prev.href}>
          <small>← {prev.label ?? "Previous"}</small>
          <b>{prev.title}</b>
        </Link>
      )}
      {next && (
        <Link href={next.href} className="next">
          <small>{next.label ?? "Next"} →</small>
          <b>{next.title}</b>
        </Link>
      )}
    </nav>
  );
}
