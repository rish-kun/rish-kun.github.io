import type { ReactNode } from "react";
import { Icon } from "@/components/kit/Icon";
import { projectHref } from "@/content/projects";
import { researchHref } from "@/content/research";
import { hueClass, lookOfProject, lookOfResearch } from "@/lib/kit/looks";
import { SmartLink } from "./SmartLink";

interface Props {
  /** A project slug (content/projects.ts), or a research slug with `research`. */
  slug: string;
  research?: boolean;
  children: ReactNode;
}

/**
 * An inline link to a project or a research entry that carries the work's
 * own glyph in its own hue, so a name in a sentence reads as the same thing
 * as its card. The glyph is decoration; the text is the link.
 */
export function WorkLink({ slug, research, children }: Props) {
  const look = research ? lookOfResearch(slug) : lookOfProject(slug);
  // The glyph never ends a line on its own: it stays with the first word, and a long name wraps after that.
  const [first, rest] = typeof children === "string" ? splitFirstWord(children) : [children, null];
  return (
    <SmartLink href={research ? researchHref(slug) : projectHref(slug)} className={`lnk wlink ${hueClass(look.hue)}`}>
      <span className="wlink-h">
        <Icon name={look.icon} size={14} />
        {first}
      </span>
      {rest}
    </SmartLink>
  );
}

function splitFirstWord(text: string): [string, string | null] {
  const at = text.indexOf(" ");
  return at < 0 ? [text, null] : [text.slice(0, at), text.slice(at)];
}
