import { Fragment, type ReactNode } from "react";
import { TextLink } from "./Link";
import { NoteRef } from "./Notes";

/**
 * Inline text from content files. Supports exactly four things:
 *   *italic*   `code`   [label](href)   [^1] (a numbered note reference)
 * Anything else is printed as written.
 */
const TOKEN = /(`[^`]+`|\*[^*]+\*|\[\^\d+\]|\[[^\]]+\]\([^)]+\))/g;

export function RichText({ children, notePrefix = "note" }: { children: string; notePrefix?: string }) {
  const parts = children.split(TOKEN).filter((p) => p !== "");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{render(part, notePrefix)}</Fragment>
      ))}
    </>
  );
}

function render(part: string, notePrefix: string): ReactNode {
  if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
    return <code className="code">{part.slice(1, -1)}</code>;
  }
  if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
    return <em>{part.slice(1, -1)}</em>;
  }
  const note = /^\[\^(\d+)\]$/.exec(part);
  if (note) return <NoteRef n={Number(note[1])} prefix={notePrefix} />;
  const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
  if (link) return <TextLink href={link[2]}>{link[1]}</TextLink>;
  return part;
}
