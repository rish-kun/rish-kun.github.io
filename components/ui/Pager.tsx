import { Icon } from "@/components/kit/Icon";
import { IntentLink as Link } from "@/components/ui/IntentLink";

interface PagerLink {
  href: string;
  title: string;
  label?: string;
}

/** Previous / next at the foot of a document. One look for every page that has one. */
export function Pager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  if (!prev && !next) return null;
  return (
    <nav className="pager" aria-label="More pages">
      {prev && (
        <Link href={prev.href}>
          <small>
            <Icon name="back" size={13} />
            {prev.label ?? "Previous"}
          </small>
          <b>{prev.title}</b>
        </Link>
      )}
      {next && (
        <Link href={next.href} className="next">
          <small>
            {next.label ?? "Next"}
            <Icon name="arrow" size={13} />
          </small>
          <b>{next.title}</b>
        </Link>
      )}
    </nav>
  );
}
