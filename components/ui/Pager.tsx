import Link from "next/link";
import { pageInfo } from "@/lib/pages";
import { PageIcon } from "./PageIcon";

interface PagerLink {
  href: string;
  title: string;
  label?: string;
}

function Title({ link }: { link: PagerLink }) {
  const info = pageInfo(link.href);
  return (
    <b>
      {info && <PageIcon icon={info.icon} hue={info.hue} size="sm" />}
      {link.title}
    </b>
  );
}

/** Previous / next at the foot of a page. */
export function Pager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  if (!prev && !next) return null;
  return (
    <nav className="pager" aria-label="More pages">
      {prev ? (
        <Link href={prev.href}>
          <small>{prev.label ?? "Previous"}</small>
          <Title link={prev} />
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link href={next.href} className="next">
          <small>{next.label ?? "Next"}</small>
          <Title link={next} />
        </Link>
      )}
    </nav>
  );
}
