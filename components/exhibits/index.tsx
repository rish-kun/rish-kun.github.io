import { experience, type Role } from "@/content/experience";
import { evidenceVerdict, ingest, scanCommand, sources } from "@/content/exhibits";
import { projectHref, type Project } from "@/content/projects";
import { heldOut, scan } from "@/content/research/evaluating-semantic-caching/data";
import { site, mailto } from "@/content/site";
import { roleReceipts, toNumber } from "@/lib/exhibits";
import {
  formatCount,
  monthLabel,
  snapshotDate,
  visibleGroups,
  type Timeline,
  type TimelineMonth,
} from "@/lib/timeline";
import { Bars, ButtonLink, Copy, ExBody, Exhibit, Fields, Receipts, SmartLink, Verdict } from "@/components/ui";

/**
 * The exhibits used on Home, About and Now. Each is one real artefact with
 * its source in the footer. `lit` ids let a <Mark> in the prose point at a
 * line: see the list at the top of each component.
 */

const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <SmartLink href={href}>{children}</SmartLink>
);

/**
 * What cctrack uploads: the request schema of claude-tracker's real
 * `POST /api/ingest`. `sessions` adds the per-session fields; without it
 * the footer says what they are. Lit: `ct-nofield`.
 */
export function IngestExhibit({ sessions }: { sessions?: boolean }) {
  return (
    <Exhibit
      method={ingest.method}
      title={ingest.path}
      href={projectHref("claude-tracker")}
      note="what cctrack uploads"
      source={
        <>
          <A href={sources.openapi}>claude-tracker · api/openapi.yaml</A>, every field of IngestEntry.{" "}
          {sessions
            ? "The optional session summary is a separate call."
            : "Each session adds its working directory, git branch and short title."}
        </>
      }
    >
      <ExBody>
        <p className="ex-label">
          <b>entries[]</b> <span>one per assistant response</span>
        </p>
        <Fields
          cols={2}
          label="Fields of one entry"
          items={ingest.entry.map((f) => ({ name: f.name, value: f.type }))}
        />
        {sessions && (
          <>
            <p className="ex-label">
              <b>sessions[]</b> <span>one per session</span>
            </p>
            <Fields
              cols={2}
              label="Fields of one session"
              items={ingest.session.map((f) => ({ name: f.name, value: f.type }))}
            />
          </>
        )}
        <p className="ex-callout" id="lit-ct-nofield" data-lit="ct-nofield">
          no field for prompts, responses or files
        </p>
      </ExBody>
    </Exhibit>
  );
}

/**
 * The 100,000 × 768 nearest-neighbour scan from the README, scalar against
 * NEON. Lit: `sc-scan` (the SIMD bar), `sc-speedup`, `sc-throughput`.
 */
export function ScanExhibit() {
  const row = scan.find((r) => r.lead) ?? scan[0];
  const scalar = toNumber(row.scalar);
  const simd = toNumber(row.simd);
  return (
    <Exhibit
      title={scanCommand}
      href={projectHref("semantic-cache")}
      note={row.store}
      source={
        <>
          <A href={sources.cacheScan}>semantic-cache · README.md, “SIMD vs scalar”</A>. Median CPU time, NEON kernel,
          Apple Silicon MacBook Air.
        </>
      }
    >
      <ExBody>
        <Bars
          label={`Scan time at ${row.store}`}
          items={[
            { label: "scalar", value: row.scalar, share: 1 },
            { label: "SIMD", value: row.simd, share: simd / scalar, current: true, lit: "sc-scan" },
          ]}
        />
      </ExBody>
      <ExBody>
        <Fields
          items={[
            { name: "speedup", value: <b>{row.speedup}</b>, lit: "sc-speedup" },
            { name: "throughput", value: <b>{row.throughput}</b>, lit: "sc-throughput" },
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/** A project's sourced numbers, each with its source printed. Lit: `<slug>-n<i>`. */
export function ProjectReceipts({ project }: { project: Project }) {
  if (!project.metrics.length) return null;
  const isPrivate = project.visibility === "private";
  return (
    <Exhibit
      title={project.command ?? project.name}
      href={projectHref(project.slug)}
      note="numbers"
      footnote={isPrivate ? "The repository is private, so there is no code to link here." : undefined}
    >
      <ExBody flush>
        <Receipts
          label={`Numbers for ${project.name}`}
          items={project.metrics.map((m, i) => ({
            value: m.value,
            label: m.label,
            source: m.source,
            lit: `${project.slug}-n${i}`,
          }))}
        />
      </ExBody>
    </Exhibit>
  );
}

/** Commits per month from timeline.json, latest month marked. Lit: `m-<YYYY-MM>`. */
export function CommitsExhibit({ timeline, months }: { timeline: Timeline; months: TimelineMonth[] }) {
  const max = Math.max(1, ...months.map((m) => m.total));
  const total = months.reduce((n, m) => n + m.total, 0);
  const last = months[months.length - 1];
  return (
    <Exhibit
      title="timeline.json"
      href="/now/#activity"
      note={`latest ${months.length} months`}
      source={
        <>
          <A href={sources.timeline}>timeline.json</A> in my profile repository, snapshot of {snapshotDate(timeline)}.
          Private work is counted, not named.
        </>
      }
    >
      <ExBody>
        <Bars
          label={`Commits per month, ${monthLabel(months[0].month, true)} to ${monthLabel(last.month, true)}`}
          items={months.map((m) => ({
            label: monthLabel(m.month),
            value: formatCount(m.total),
            share: m.total / max,
            current: m === last,
            lit: `m-${m.month}`,
          }))}
        />
      </ExBody>
      <ExBody>
        <Fields items={[{ name: "total", value: <b>{formatCount(total)} commits</b> }]} />
      </ExBody>
    </Exhibit>
  );
}

/** The largest named themes of each month, newest first. Lit: `t-<YYYY-MM>`. */
export function MonthThemesExhibit({ timeline, months }: { timeline: Timeline; months: TimelineMonth[] }) {
  return (
    <Exhibit
      title="timeline.json"
      note="by month, largest themes"
      source={
        <>
          <A href={sources.timeline}>timeline.json</A>, snapshot of {snapshotDate(timeline)}. Private and organization
          repositories are grouped by theme instead of named.
        </>
      }
    >
      <ExBody>
        <table className="ptbl" aria-label="Commits by month, with the largest themes">
          <thead>
            <tr>
              <th scope="col">month</th>
              <th scope="col">mostly</th>
              <th scope="col" className="r">
                commits
              </th>
            </tr>
          </thead>
          <tbody>
            {[...months].reverse().map((m) => (
              <tr key={m.month} id={`lit-t-${m.month}`} data-lit={`t-${m.month}`}>
                <th scope="row" style={{ whiteSpace: "nowrap" }}>
                  {monthLabel(m.month)}
                </th>
                <td>
                  {visibleGroups(m)
                    .slice(0, 3)
                    .map((g) => `${g.label} ${formatCount(g.commits)}`)
                    .join(", ") || "—"}
                </td>
                <td className="r">{formatCount(m.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** What the commit file is and how it counts. */
export function TimelineFileExhibit({ timeline }: { timeline: Timeline }) {
  const all = timeline.months.reduce((n, m) => n + m.total, 0);
  const first = timeline.months.find((m) => m.total > 0) ?? timeline.months[0];
  return (
    <Exhibit
      title="timeline.json"
      href={sources.timeline}
      note="how it counts"
      source={<>GitHub’s contributor stats API, which leaves out repositories with more than 10,000 commits.</>}
    >
      <ExBody>
        <Fields
          kind="prose"
          items={[
            { name: "login", value: timeline.login },
            { name: "generated", value: snapshotDate(timeline), note: "The build reads the latest file; this is the one it got." },
            { name: "counts", value: "Default-branch commits I authored", note: "Public, private and organization repositories." },
            { name: "since", value: monthLabel(first.month, true), note: `${formatCount(all)} commits on record.` },
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/** Held-out results for the three embedding models, from the README. Lit: `ev-verdict`, `ev-<i>`. */
export function HeldOutExhibit({ quote }: { quote?: boolean }) {
  return (
    <Exhibit
      title="python3 tests/evaluate_models.py"
      href="/research/evaluating-semantic-caching/#results"
      note="held-out"
      source={<A href={sources.cacheEvidence}>semantic-cache · README.md, “Embedding-model evidence”</A>}
    >
      <ExBody>
        <table className="ptbl" aria-label="Held-out results by embedding model">
          <thead>
            <tr>
              <th scope="col">model</th>
              <th scope="col" className="r">
                threshold
              </th>
              <th scope="col" className="r">
                recall
              </th>
              <th scope="col" className="r">
                false hits
              </th>
            </tr>
          </thead>
          <tbody>
            {heldOut.map((m, i) => (
              <tr key={m.model} id={`lit-ev-${i}`} data-lit={`ev-${i}`}>
                <th scope="row">{m.model}</th>
                <td className="r">{m.threshold}</td>
                <td className="r bad">{m.recall}</td>
                <td className={m.falseHits ? "r bad" : "r ok"}>{m.falseHits}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {quote ? (
          <Verdict lit="ev-verdict">“{evidenceVerdict}”</Verdict>
        ) : (
          <Verdict lead={`0 of ${heldOut.length}`} lit="ev-verdict">
            clear the bar: zero held-out false hits and at least 20% paraphrase recall.
          </Verdict>
        )}
      </ExBody>
    </Exhibit>
  );
}

/** One role's numbers. Lit: `<role id>-n<i>`. */
export function RoleExhibit({ role }: { role: Role }) {
  const { items, href, from } = roleReceipts(role);
  if (!items.length) return null;
  return (
    <Exhibit
      title={role.org.split(",")[0]}
      href={href}
      note={from ? "numbers from the project" : "numbers"}
      source={
        <>
          <A href={site.resume}>Resume (PDF)</A>
          {from ? `, “Production Backend for BITS Festivals”.` : `, Experience.`}
        </>
      }
    >
      <ExBody flush>
        <Receipts
          label={`Numbers for ${role.title}`}
          items={items.map((n, i) => ({ value: n.value, label: n.label, lit: `${role.id}-n${i}` }))}
        />
      </ExBody>
    </Exhibit>
  );
}

/** One number per role, in the order of the Home snapshot table beside it. Lit: `<role id>-n0`. */
export function RolesExhibit() {
  const items = experience
    .filter((r) => r.snapshot && r.numbers?.length)
    .map((r) => ({ value: r.numbers![0].value, label: r.numbers![0].label, who: r.org.split(",")[0], lit: `${r.id}-n0` }));
  return (
    <Exhibit
      title="experience"
      href="/about/#experience"
      note="one number per role"
      source={
        <>
          <A href={site.resume}>Resume (PDF)</A>, Experience.
        </>
      }
    >
      <ExBody flush>
        <Receipts label="One number from each role" items={items} />
      </ExBody>
    </Exhibit>
  );
}

/** The one write endpoint. It opens your mail client. */
export function ContactExhibit() {
  return (
    <Exhibit method="POST" title="/contact" note="opens your mail app">
      <ExBody>
        <Fields
          kind="prose"
          items={[
            { name: "to", value: <span className="mono">{site.email}</span> },
            { name: "about", value: "An engineering role, or a technical conversation" },
          ]}
        />
      </ExBody>
      <div className="ex-actions">
        <ButtonLink href={mailto} variant="mark">
          Write the email
        </ButtonLink>
        <Copy text={site.email} label="Copy address" />
      </div>
    </Exhibit>
  );
}

/** My resume as a file, with the way to open it. */
export function ResumeExhibit() {
  return (
    <Exhibit title="resume.pdf" href={site.resume} note="1 page" id="resume">
      <div className="file">
        <span className="file-ic" aria-hidden="true">
          PDF
        </span>
        <p>
          <b>Rishit Verma, resume</b>
          The same facts as this site, in the order a recruiter expects.
        </p>
      </div>
      <div className="ex-actions">
        <ButtonLink href={site.resume} variant="mark">
          Open the PDF
        </ButtonLink>
        <ButtonLink href={mailto}>Email me</ButtonLink>
      </div>
    </Exhibit>
  );
}
