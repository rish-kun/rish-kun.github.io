"use client";

import { projects } from "@/lib/site";
import type { OsApi } from "../Desktop";

export default function Projects({ api, compact }: { api: OsApi; compact: boolean }) {
  return (
    <div className="dk-proj" data-compact={compact}>
      <p className="dk-proj-h">
        <b>{projects.length} items</b> · the two starred ones are where I&apos;d start
      </p>
      <ul>
        {projects.map((p) => (
          <li key={p.slug}>
            <button onClick={() => api.open(`project:${p.slug}`)} data-flag={!!p.flagship}>
              <span className="dk-proj-ico" aria-hidden>
                {p.flagship ? "★" : p.privateRepo ? "◐" : "◇"}
              </span>
              <span className="dk-proj-name">
                {p.name}
                {p.alias && <em> · {p.alias}</em>}
              </span>
              <span className="dk-proj-line">{p.line}</span>
              <span className="dk-proj-meta">
                {p.stack.slice(0, 3).join(" · ")}
                {p.privateRepo ? " · private" : ""}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
