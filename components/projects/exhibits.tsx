import type { ReactNode } from "react";
import { replSession, scanCommand, sources } from "@/content/exhibits";
import { projectHref, projects, type Project } from "@/content/projects";
import { getResearch, researchHref, statusLabel, typeLabel, formatEntryDate } from "@/content/research";
import { scan } from "@/content/research/evaluating-semantic-caching/data";
import { formatCount, getTimeline, snapshotDate } from "@/lib/timeline";
import { Bars, Code, ExBody, Exhibit, Fields, Ln, Receipts, SmartLink } from "@/components/ui";
import { allNumbers, getExtra, numberLit } from "./extras";
import {
  at,
  build,
  claimLine,
  cliOutdated,
  evictionFormula,
  proxyConnect,
  releaseAssets,
  reproduce,
  snapshotHeader,
  snapshotSave,
  summarizers,
  trackerLayout,
} from "./sources";

/**
 * The exhibits of the projects index and the project pages. Each is one
 * real artefact with its source in the footer: a schema, a table or a
 * command block from a public README, a sourced number, or a file from
 * this site. The diagrams are drawn from the same files and say which.
 * Copied text lives in ./sources.ts.
 *
 * `lit` ids are prefixed per project: `ct-` claude-tracker, `sc-`
 * semantic-cache, and `<slug>-n<i>` for the i-th sourced number.
 */

const A = ({ href, children }: { href: string; children: ReactNode }) => <SmartLink href={href}>{children}</SmartLink>;

const lit = (key: string) => ({ id: `lit-${key}`, "data-lit": key });

/** The lead's wording for a project whose code cannot be linked. */
export const PRIVATE_NOTE = "The repository is private, so there is no code to link here.";

/* ==========================================================================
   Shared
   ========================================================================== */

/**
 * A project's sourced numbers, each with where it comes from. `pick` takes
 * positions in `allNumbers(project)`; without it every number is shown.
 * Lit: `<slug>-n<i>`, the same ids ⌘K lands on. The private note is said
 * once per page, on the project card.
 */
export function NumbersExhibit({ project, pick, id }: { project: Project; pick?: number[]; id?: string }) {
  const all = allNumbers(project);
  const shown = (pick ?? all.map((_, i) => i)).filter((i) => all[i]);
  if (!shown.length) return null;
  return (
    <Exhibit id={id} title={project.command ?? project.name} note="numbers">
      <ExBody flush>
        <Receipts
          label={`Numbers for ${project.name}`}
          items={shown.map((i) => ({
            value: all[i].value,
            label: all[i].label,
            source: all[i].source,
            lit: numberLit(project.slug, i),
          }))}
        />
      </ExBody>
    </Exhibit>
  );
}

/** When, areas, what it runs as and whether the source is public: said once, beside Stack and Links. */
export function ProjectCard({ project }: { project: Project }) {
  const extra = getExtra(project.slug);
  const isPrivate = project.visibility === "private";
  const repo = project.links.find((l) => l.href.includes("github.com"));
  return (
    <Exhibit
      title={project.command ?? project.name}
      note="at a glance"
      footnote={isPrivate ? PRIVATE_NOTE : extra?.noNumbers}
    >
      <ExBody>
        <Fields
          kind="prose"
          label={`${project.name} at a glance`}
          items={[
            { name: "when", value: extra?.when ?? project.year },
            { name: "areas", value: project.areas.join(", ") },
            ...(extra?.context ? [{ name: extra.context.label.toLowerCase(), value: extra.context.value }] : []),
            {
              name: "source",
              value: isPrivate ? (
                "Private"
              ) : repo ? (
                <A href={repo.href}>{repo.href.replace("https://", "")}</A>
              ) : (
                "Public"
              ),
            },
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/** The research entry that goes with a project, as it is listed on this site. */
export function ResearchExhibit({ slug, footnote }: { slug: string; footnote?: ReactNode }) {
  const e = getResearch(slug);
  if (!e) return null;
  return (
    <Exhibit title="research" href={researchHref(e.slug)} note={statusLabel[e.status].toLowerCase()} footnote={footnote}>
      <ExBody>
        <Fields
          kind="prose"
          label="The related research entry"
          items={[
            { name: "entry", value: <A href={researchHref(e.slug)}>{e.title}</A>, note: e.abstract },
            { name: "kind", value: `${typeLabel[e.type]}, ${formatEntryDate(e)}` },
            ...(e.sections?.length ? [{ name: "covers", value: e.sections.map((s) => s.title).join(" · ") }] : []),
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/** The files a project's numbers come from, each linked, with the numbers it backs. Public repositories only. */
export function SourceFilesExhibit({ project }: { project: Project }) {
  const repo = project.links.find((l) => l.href.includes("github.com"))?.href;
  if (!repo || project.visibility === "private") return null;
  const prefix = `${project.name} · `;
  const files = new Map<string, string[]>();
  for (const m of allNumbers(project)) {
    if (!m.source.startsWith(prefix)) continue;
    const file = m.source.slice(prefix.length).split(",")[0].trim();
    files.set(file, [...(files.get(file) ?? []), m.value]);
  }
  if (!files.size) return null;
  return (
    <Exhibit title={`${project.name}/`} href={repo} note="where to check them">
      <ExBody>
        <div className="pj-files">
          <Fields
            kind="prose"
            label="Source files for these numbers"
            items={[...files].map(([file, values]) => ({
              name: values.join(", "),
              value: (
                <span className="mono">
                  <A href={`${repo}/blob/main/${file}`}>{file}</A>
                </span>
              ),
            }))}
          />
        </div>
      </ExBody>
    </Exhibit>
  );
}

/* ---------- a diagram in the pane: numbered nodes on one rail ---------- */

interface NodeProps {
  /** Ties the node to the step with the same number in the prose. */
  n?: number;
  title: ReactNode;
  children?: ReactNode;
  /** Right-hand tag: a timing, or where the request leaves the pipeline. */
  tag?: ReactNode;
  exit?: boolean;
  lit?: string;
}

function Node({ n, title, children, tag, exit, lit: key }: NodeProps) {
  return (
    <li className="pj-nd" data-plain={n ? undefined : ""} {...(key ? lit(key) : {})}>
      <span className="pj-n">
        {n && (
          <>
            <span className="sr-only">Step </span>
            {n}
          </>
        )}
      </span>
      <span className="pj-nd-t">
        <b>{title}</b>
        {children && <span className="d">{children}</span>}
      </span>
      {tag && (
        <span className="pj-nd-tag" data-exit={exit || undefined}>
          {tag}
        </span>
      )}
    </li>
  );
}

/** The verb on the line between two nodes. */
const Via = ({ children }: { children: ReactNode }) => (
  <li className="pj-via" aria-hidden="true">
    {children}
  </li>
);

/* ==========================================================================
   claude-tracker
   ========================================================================== */

/** The README's component list. */
export function TrackerLayoutExhibit() {
  return (
    <Exhibit
      title="claude-tracker/"
      href="https://github.com/rish-kun/claude-tracker"
      note="the repository"
      source={<A href={at.trackerReadme}>claude-tracker · README.md</A>}
    >
      <ExBody>
        <div className="pj-files">
          <Fields
            kind="prose"
            label="Parts of the repository"
            items={trackerLayout.map((f) => ({ name: f.path, value: f.what }))}
          />
        </div>
      </ExBody>
    </Exhibit>
  );
}

/**
 * How usage gets from a developer's machine to the dashboard. The numbers
 * match the steps in the prose. Lit: `ct-s1` … `ct-s5`, `ct-keep`.
 */
export function TrackerFlowExhibit() {
  return (
    <Exhibit
      title="claude-tracker"
      note="what crosses the wire"
      source={
        <>
          Drawn from <A href={at.collected}>docs/setup.md, “What is collected”</A> and{" "}
          <A href={at.trackerReadme}>README.md</A>.
        </>
      }
    >
      <div className="pj-dg" role="group" aria-label="How usage gets from a developer’s machine to the dashboard">
        <p className="pj-zone">On each developer’s machine</p>
        <ol className="pj-nodes">
          <Node n={1} title="Claude Code + plugin" lit="ct-s1">
            Hooks gate the session on login and run the CLI after every turn
          </Node>
          <Via>writes</Via>
          <Node title="Session transcripts">Local files</Node>
          <Via>parsed by</Via>
          <Node n={2} title="cctrack" lit="ct-s2">
            Rust CLI, one self-contained binary
          </Node>
        </ol>
        <p className="pj-keep" {...lit("ct-keep")}>
          <b>Never leaves</b> Raw prompts, responses, file contents
        </p>
        <ol className="pj-nodes pj-wire" start={3}>
          <Node n={3} title="HTTPS upload" lit="ct-s3">
            Token counts · Model and speed · Session metadata · Optional 1–2 line summary
          </Node>
        </ol>
        <p className="pj-zone">Deployed once</p>
        <ol className="pj-nodes" start={4}>
          <Node n={4} title="Go API" lit="ct-s4">
            <span className="mono">/api/*</span>, Google sign-in from allowed domains only
          </Node>
          <Via>stores</Via>
          <Node title="Neon Postgres">Usage per response and per session</Node>
          <Via>read by</Via>
          <Node n={5} title="React dashboard" lit="ct-s5">
            Your usage; admins see everyone’s and can revoke a token
          </Node>
        </ol>
      </div>
    </Exhibit>
  );
}

/** What `cctrack proxy connect` reports, from the setup guide. */
export function ProxyConnectExhibit() {
  return (
    <Exhibit
      title={proxyConnect.command}
      note="what it reports"
      source={
        <>
          <A href={at.pool}>claude-tracker · docs/setup.md, “Use the admin’s shared pool over Tailscale”</A>.{" "}
          {proxyConnect.exit}
        </>
      }
    >
      <ExBody>
        <dl className="pj-kv" aria-label="What the command reports">
          {proxyConnect.outcomes.map((o) => (
            <div key={o.state}>
              <dt>{o.state}</dt>
              <dd>{o.means}</dd>
            </div>
          ))}
        </dl>
      </ExBody>
    </Exhibit>
  );
}

/** The four release targets and the body an outdated CLI gets. Lit: `ct-rel`, `ct-426`. */
export function ReleaseExhibits() {
  return (
    <>
      <Exhibit
        title="cctrack"
        note={`${releaseAssets.length} release targets`}
        source={
          <>
            <A href={at.install}>claude-tracker · docs/setup.md, §4</A>. Each asset has a{" "}
            <span className="mono">.sha256</span> file next to it.
          </>
        }
      >
        <ExBody>
          <div className="pj-litbox" {...lit("ct-rel")}>
            <table className="ptbl" aria-label="Release targets">
              <thead>
                <tr>
                  <th scope="col">machine</th>
                  <th scope="col">target</th>
                </tr>
              </thead>
              <tbody>
                {releaseAssets.map((r) => (
                  <tr key={r.target}>
                    <th scope="row">{r.machine}</th>
                    <td>{r.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ExBody>
      </Exhibit>
      <Exhibit
        title="CliOutdated"
        status={{ tone: "warn", label: "426 Upgrade Required" }}
        source={
          <>
            <A href={at.openapi}>claude-tracker · api/openapi.yaml</A>, the body an older CLI gets on any call except
            the version check and logging out.
          </>
        }
      >
        <ExBody>
          <div className="pj-litbox" {...lit("ct-426")}>
            <Fields label="Fields of the 426 body" items={cliOutdated.map((f) => ({ name: f.name, value: f.type }))} />
          </div>
        </ExBody>
      </Exhibit>
    </>
  );
}

/* ==========================================================================
   semantic-cache
   ========================================================================== */

/** The README's REPL session, verbatim. Lit: `sc-miss`, `sc-hit`. */
export function ReplExhibit() {
  return (
    <Exhibit
      title="./build/llmcache"
      note="the REPL"
      source={
        <>
          <A href={sources.cacheRunning}>semantic-cache · README.md, “Running the cache”</A>. The second prompt is a
          whitespace and case variant of the first, so the exact key matches.
        </>
      }
    >
      <ExBody>
        <Code label="A session in the REPL">
          {replSession.map((l) => (
            <Ln
              key={l.text}
              tone={l.kind === "prompt" ? "p" : l.kind === "hit" ? "hl" : undefined}
              lit={l.kind === "miss" ? "sc-miss" : l.kind === "hit" ? "sc-hit" : undefined}
            >
              {l.text}
            </Ln>
          ))}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

const stages: { n: number; title: string; via?: string; tag?: string; exit?: boolean }[] = [
  { n: 1, title: "Look up the exact key", tag: "exact hit", exit: true },
  { n: 2, via: "miss", title: "Embed the prompt", tag: "90–100 ms" },
  { n: 3, via: "embedding", title: "Scan every stored vector", tag: "~10.9 ms" },
  { n: 4, via: "best score", title: "Compare with the threshold", tag: "semantic hit", exit: true },
  { n: 5, via: "below threshold", title: "Call the LLM" },
  { n: 6, via: "response", title: "Store, account, evict" },
];

/** One request through the cache. Two stages can answer without the model. Lit: `sc-p1` … `sc-p6`. */
export function PipelineExhibit() {
  return (
    <Exhibit
      title="SemanticCache"
      note="one request"
      source={
        <>
          Drawn from <A href={at.cacheMeasurement}>semantic-cache · README.md, “Measurement”</A>:{" "}
          <span className="mono">include/llmcache/semantic_cache.hpp</span> owns the pipeline. Timings are from{" "}
          <A href={at.cacheVector}>“Vector search performance”</A>.
        </>
      }
    >
      <div className="pj-dg" role="group" aria-label="The request pipeline, from prompt to stored response">
        <ol className="pj-nodes">
          {stages.flatMap((s) => [
            ...(s.via ? [<Via key={`via-${s.n}`}>{s.via}</Via>] : []),
            <Node key={s.n} n={s.n} title={s.title} tag={s.tag} exit={s.exit} lit={`sc-p${s.n}`} />,
          ])}
        </ol>
      </div>
    </Exhibit>
  );
}

/** How the vectors sit in memory, and the README's scan table. Lit: `sc-r0` … `sc-r3`. */
export function FlatStoreExhibits() {
  return (
    <>
      <Exhibit
        title="FlatVectorStore"
        note="memory layout"
        source={
          <>
            Drawn from <A href={at.cacheVector}>semantic-cache · README.md, “Vector search performance”</A>: one{" "}
            <span className="mono">std::vector&lt;float&gt;</span> of <span className="mono">size() × dimension()</span>{" "}
            floats, row-major, beside a parallel <span className="mono">ids_</span> vector and an id → row map.
          </>
        }
      >
        <div className="pj-mem" role="img" aria-label="An ids vector and one block of floats, one row per embedding">
          <div className="pj-mem-row">
            <span>ids_</span>
            <ul className="pj-cells">
              <li>id 0</li>
              <li>id 1</li>
              <li>id 2</li>
              <li className="gap">…</li>
              <li>id n−1</li>
            </ul>
          </div>
          <div className="pj-mem-row">
            <span>floats</span>
            <ul className="pj-cells" data-tall="">
              <li>row 0</li>
              <li>row 1</li>
              <li>row 2</li>
              <li className="gap">…</li>
              <li>row n−1</li>
            </ul>
          </div>
          <p className="pj-scan">one row per embedding, 768 floats each here; a scan walks them in order</p>
        </div>
      </Exhibit>
      <Exhibit
        title={scanCommand}
        note="median CPU time, µs"
        source={
          <>
            <A href={sources.cacheScan}>semantic-cache · README.md, “SIMD vs scalar”</A>. Same store, query and seed;
            only the dot-product kernel differs.
          </>
        }
      >
        <ExBody>
          <table className="ptbl pj-scan-t" aria-label="SIMD against scalar, by store size">
            <thead>
              <tr>
                <th scope="col">store × dim</th>
                <th scope="col" className="r">
                  scalar
                </th>
                <th scope="col" className="r">
                  SIMD
                </th>
                <th scope="col" className="r">
                  speedup
                </th>
                <th scope="col" className="r">
                  GiB/s
                </th>
              </tr>
            </thead>
            <tbody>
              {scan.map((r, i) => (
                <tr key={r.store} {...lit(`sc-r${i}`)}>
                  <th scope="row">{r.store}</th>
                  <td className="r">{r.scalar.replace(" µs", "")}</td>
                  <td className="r">{r.simd.replace(" µs", "")}</td>
                  <td className="r">{r.speedup}</td>
                  <td className="r">{r.throughput.replace(" GiB/s", "")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ExBody>
      </Exhibit>
    </>
  );
}

/** The Greedy-Dual-Size formula from the README. */
export function EvictionExhibit() {
  return (
    <Exhibit
      title="Greedy-Dual-Size"
      note="the priority of an entry"
      source={
        <>
          <A href={at.cacheEviction}>semantic-cache · README.md, “Capacity and eviction”</A>. Both weights default to{" "}
          <span className="mono">1.0</span>.
        </>
      }
    >
      <ExBody>
        <Code label="How an entry’s eviction priority is computed">
          {evictionFormula.map((l) => (
            <Ln key={l}>{l}</Ln>
          ))}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/** What the snapshot header holds and the order a save happens in. Lit: `sc-crc`, `sc-rename`. */
export function SnapshotExhibit() {
  return (
    <Exhibit
      title="snapshot v1"
      note="fixed-width, little-endian"
      source={<A href={at.cacheSnapshots}>semantic-cache · README.md, “Durable snapshots”</A>}
    >
      <ExBody>
        <p className="ex-label">
          <b>header</b> <span>what it contains</span>
        </p>
        <ul className="pj-chips" aria-label="Fields of the snapshot header">
          {snapshotHeader.map((f) => (
            <li key={f} {...(f === "CRC-32" ? lit("sc-crc") : {})}>
              {f}
            </li>
          ))}
        </ul>
      </ExBody>
      <ExBody>
        <p className="ex-label">
          <b>save</b> <span>in this order</span>
        </p>
        <ol className="pj-seq" aria-label="The order a save happens in">
          {snapshotSave.map((s, i) => (
            <li key={s} {...(i === 3 ? lit("sc-rename") : {})}>
              {s}
            </li>
          ))}
        </ol>
      </ExBody>
    </Exhibit>
  );
}

/** The README's commands for the scan benchmark and the model reports. */
export function ReproduceExhibit() {
  return (
    <Exhibit
      title="reproduce"
      note="shell"
      source={
        <>
          <A href={at.cacheVector}>semantic-cache · README.md, “Vector search performance”</A> and{" "}
          <A href={at.cacheEvidence}>“Embedding-model evidence”</A>.
        </>
      }
    >
      <ExBody>
        <Code label="Commands that reproduce the numbers">
          {reproduce.map((l, i) =>
            l.kind === "gap" ? (
              <Ln key={i} />
            ) : l.kind === "comment" ? (
              <Ln key={i} tone="c">
                {l.text}
              </Ln>
            ) : (
              <Ln key={i}>
                <span className="p">$ </span>
                {l.text}
              </Ln>
            ),
          )}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/** The README's build commands. */
export function BuildExhibit() {
  return (
    <Exhibit
      title="build and run"
      note="shell"
      source={
        <>
          <A href={at.cacheBuild}>semantic-cache · README.md, “Build”</A>. {build.requires}
        </>
      }
    >
      <ExBody>
        <Code label="Build and run commands">
          {build.commands.map((c) => (
            <Ln key={c}>
              <span className="p">$ </span>
              {c}
            </Ln>
          ))}
        </Code>
      </ExBody>
    </Exhibit>
  );
}

/* ==========================================================================
   The other projects
   ========================================================================== */

/** Hushnote: which summarizers send the transcript off the Mac, from the README. */
export function SummarizersExhibit() {
  return (
    <Exhibit
      title="InsightPipeline/"
      note="summarizers"
      source={<A href={at.hushnote}>hushnote · README.md, “Insight”</A>}
    >
      <ExBody>
        <table className="ptbl" aria-label="Summarizers, and whether the transcript leaves the Mac">
          <thead>
            <tr>
              <th scope="col">provider</th>
              <th scope="col">transcript leaves the Mac</th>
            </tr>
          </thead>
          <tbody>
            {summarizers.map((s) => (
              <tr key={s.provider}>
                <th scope="row">{s.provider}</th>
                <td className={s.leaves === "No" ? "ok" : undefined}>{s.leaves}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}

/** DealProof: one line of a claim ledger, the README's own illustration. */
export function ClaimLineExhibit() {
  return (
    <Exhibit
      title="claim ledger"
      note="one line"
      source={
        <>
          <A href={at.dealResult}>contextcon · README.md, §3</A>. The README’s illustration of a claim line, not a real
          company.
        </>
      }
    >
      <ExBody>
        <Fields
          kind="prose"
          label="One line of a claim ledger"
          items={[
            { name: "claim", value: claimLine.claim },
            { name: "status", value: <span className="mono pj-warn">{claimLine.status}</span> },
            { name: "why", value: claimLine.why },
            { name: "next", value: claimLine.next },
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/**
 * Openlane: its commits in October 2026 against everything I committed
 * that month, from timeline.json. Falls back to the plain receipt if the
 * file no longer has the figure the site quotes. Lit: `openlane-n0`.
 */
export async function OpenlaneMonthExhibit({ project, id }: { project: Project; id?: string }) {
  const MONTH = "2026-10";
  const timeline = await getTimeline();
  const month = timeline.months.find((m) => m.month === MONTH);
  const group = month?.groups.find((g) => g.label.toLowerCase().startsWith(project.name.toLowerCase()));
  const quoted = project.metrics[0];
  if (!month || !group || !quoted || formatCount(group.commits) !== quoted.value) {
    return <NumbersExhibit project={project} id={id} />;
  }
  return (
    <Exhibit
      id={id}
      title="timeline.json"
      href="/now/#activity"
      note="October 2026"
      source={
        <>
          <A href={sources.timeline}>timeline.json</A> in my profile repository, snapshot of {snapshotDate(timeline)}.
          Default-branch commits I authored.
        </>
      }
    >
      <ExBody>
        <Bars
          label="Commits in October 2026"
          items={[
            { label: "all my work", value: formatCount(month.total), share: 1 },
            {
              label: project.name,
              value: formatCount(group.commits),
              share: group.commits / month.total,
              current: true,
              lit: numberLit(project.slug, 0),
            },
          ]}
        />
      </ExBody>
    </Exhibit>
  );
}

/* ==========================================================================
   The projects index
   ========================================================================== */

/** One sourced number for each project that has one, in the order of the list beside it. Lit: `<slug>-n0`. */
export function OneNumberExhibit({ items }: { items: Project[] }) {
  const withNumber = items.filter((p) => p.metrics.length);
  if (!withNumber.length) return null;
  return (
    <Exhibit title="projects" note="one number per project">
      <ExBody flush>
        <Receipts
          label="One number from each project"
          items={withNumber.map((p) => ({
            value: p.metrics[0].value,
            label: p.metrics[0].label,
            who: <A href={projectHref(p.slug)}>{p.name}</A>,
            source: p.metrics[0].source,
            lit: numberLit(p.slug, 0),
          }))}
        />
      </ExBody>
    </Exhibit>
  );
}

/** Every project in one table: name, year and whether the source is public. */
export function DirectoryExhibit() {
  const open = projects.filter((p) => p.visibility === "public").length;
  return (
    <Exhibit title="projects" note={`${projects.length}, ${open} with public source`}>
      <ExBody>
        <table className="ptbl" aria-label="All projects">
          <thead>
            <tr>
              <th scope="col">project</th>
              <th scope="col">source</th>
              <th scope="col" className="r">
                when
              </th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.slug}>
                <th scope="row">
                  <A href={projectHref(p.slug)}>{p.name}</A>
                </th>
                <td>{p.visibility}</td>
                <td className="r">{p.year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ExBody>
    </Exhibit>
  );
}
