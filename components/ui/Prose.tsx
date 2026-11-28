import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Long-form text. Styles plain p, h2, h3, ul, ol, a, strong and code inside it.
 * Stage 2 extends this with figures, tables and code blocks in components/research.
 */
export function Prose({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("prose", className)}>{children}</div>;
}

type NotedProps = {
  /** The margin note. */
  note: ReactNode;
  tone?: "warm" | "cool";
  /** The paragraph (or other block) the note belongs to. */
  children: ReactNode;
};

/**
 * A block with a sidenote. The note follows the block in the DOM, so on
 * narrow screens it reads straight after its paragraph; from 1080px it sits in
 * the margin, level with the block's first line.
 */
export function Noted({ note, tone = "warm", children }: NotedProps) {
  return (
    <div className="noted">
      {children}
      <aside className={cx("sidenote", tone === "cool" && "sidenote--cool")}>{note}</aside>
    </div>
  );
}
