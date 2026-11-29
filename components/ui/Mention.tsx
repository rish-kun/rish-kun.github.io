import type { ReactNode } from "react";
import { PageIcon } from "@/components/kit/PageIcon";
import { lookOfProject, lookOfResearch, type Look } from "@/lib/kit/looks";
import { SmartLink } from "./SmartLink";

/** "/projects/<slug>/" or "/research/<slug>/" → that page's glyph and hue. Anything else has none. */
export function lookOfHref(href: string): Look | undefined {
  const m = /^\/(projects|research)\/([^/#]+)\/?$/.exec(href);
  if (!m) return undefined;
  return m[1] === "projects" ? lookOfProject(m[2]) : lookOfResearch(m[2]);
}

/**
 * A link to a project or a research entry inside a sentence, carrying that
 * page's own tile: the same glyph and hue as its card, its sidebar row and
 * its title. For any other address it is a plain underlined link.
 */
export function Mention({ href, children }: { href: string; children: ReactNode }) {
  const look = lookOfHref(href);
  if (!look) {
    return (
      <SmartLink href={href} className="lnk">
        {children}
      </SmartLink>
    );
  }
  // The tile never leaves the first word, but a long name can still wrap after it.
  const text = typeof children === "string" ? children : null;
  const cut = text ? text.indexOf(" ") : -1;
  const tile = <PageIcon icon={look.icon} hue={look.hue} size="sm" />;
  return (
    <SmartLink href={href} className="lnk mention">
      <span className="mention-h">
        {tile}
        {text ? (cut < 0 ? text : text.slice(0, cut)) : null}
      </span>
      {text ? (cut < 0 ? null : text.slice(cut)) : children}
    </SmartLink>
  );
}
