import type { Metadata } from "next";
import { featuredProjects, projects } from "@/content/projects";
import { research } from "@/content/research";
import {
  Atmosphere,
  CachePipeline,
  Chip,
  Chips,
  HUES,
  Icon,
  KIT_ICON_NAMES,
  PageIcon,
  ProjectCard,
  ProjectCardGrid,
  ProjectCover,
  ResearchCover,
  ResearchShelfCover,
  FallbackCover,
  TrackerFlow,
  areaHue,
  coverCaption,
  lookOfProject,
  lookOfResearch,
  pageIcon,
} from "@/components/kit";

/*
 * Hidden demo of the round-10 kit for iteration leads. Not linked from the
 * site, not in the sitemap or ⌘K, and noindex. ?theme=dark or ?theme=light
 * forces a theme for screenshots without touching the reader's saved choice.
 */
export const metadata: Metadata = {
  title: "Kit",
  description: "The round-10 design kit.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: null },
};

const forceTheme = `(function(){try{var t=new URLSearchParams(location.search).get("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}})()`;

const css = `
.kd{max-width:1080px;margin:0 auto;padding:0 32px 96px}
.kd-head{padding:56px 0 40px}
.kd-head h1{margin:0;font:600 34px/40px var(--sans);letter-spacing:-.025em;color:var(--text)}
.kd-head p{max-width:560px;margin:10px 0 0;color:var(--text-2);font-size:15px;line-height:24px}
.kd-head code,.kd code{font:400 .88em var(--mono)}
.kd section{margin-top:64px}
.kd h2{display:flex;align-items:center;gap:10px;margin:0 0 6px;font:600 20px/28px var(--sans);letter-spacing:-.015em;color:var(--text)}
.kd h2+p{margin:0 0 20px;color:var(--text-3);font-size:13.5px;line-height:20px}
.kd h3.kd-h3{margin:28px 0 12px;font:600 14px/20px var(--sans);color:var(--text-2)}
.kd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--min,240px),1fr));gap:16px}
.kd-panel{padding:28px 22px 26px;border-radius:12px;box-shadow:0 0 0 1px var(--line);overflow:hidden}
.kd-panel b{display:block;color:var(--text);font:600 18px/24px var(--sans);letter-spacing:-.01em}
.kd-panel span{display:block;margin-top:6px;color:var(--text-2);font-size:13.5px;line-height:20px}
.kd-panel small{display:block;margin-top:4px;color:var(--text-3);font:400 12px/16px var(--mono)}
.kd-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:4px;margin:0;padding:0;list-style:none}
.kd-icons li{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;color:var(--text-2);font:400 12px/16px var(--mono)}
.kd-icons li:hover{background:var(--bg-subtle)}
.kd-icons svg{color:var(--text)}
.kd-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px}
.kd-row>span{display:inline-flex;align-items:center;gap:8px;color:var(--text);font-size:14px}
.kd-cov{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.kd-cov figure{margin:0;overflow:hidden;border-radius:10px;box-shadow:0 0 0 1px var(--line)}
.kd-cov figcaption{display:flex;align-items:center;gap:8px;padding:9px 12px 10px;color:var(--text-2);font-size:12.5px;line-height:18px}
.kd-cov figcaption b{color:var(--text);font-weight:600}
.kd-wide figure{grid-column:1/-1}
.kd-wide .kit-cover{--kit-cover-h:164px}
.kd-dg{display:grid;gap:40px}
@media (max-width:880px){.kd{padding:0 16px 72px}.kd-head{padding:36px 0 28px}.kd-head h1{font-size:28px;line-height:34px}}
`;

export default function KitPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: forceTheme }} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="kd">
        <Atmosphere as="header" className="kd-head" hue="accent" texture="grid" drift>
          <h1>Kit</h1>
          <p>
            Round-10 parts from <code>components/kit</code>: icons, covers, diagrams, project cards and the header
            atmosphere. Everything below is drawn from the content files and restyled through CSS variables.
          </p>
        </Atmosphere>

        <section aria-labelledby="atmo">
          <h2 id="atmo">Atmosphere</h2>
          <p>
            <code>&lt;Atmosphere hue texture drift&gt;</code>. Pure CSS, aria-hidden, no layout. Drift stops under reduced
            motion.
          </p>
          <div className="kd-grid" style={{ ["--min" as string]: "232px" }}>
            {(
              [
                { hue: "accent", texture: "grid", drift: false, note: "accent · grid" },
                { hue: "clay", texture: "dots", drift: false, note: "clay · dots" },
                { hue: "teal", texture: "grid", drift: true, note: "teal · grid · drift" },
                { hue: "violet", texture: "dots", drift: true, note: "violet · dots · drift" },
                { hue: "amber", texture: "none", drift: false, note: "amber · light only" },
                { hue: "blue", texture: "grid", drift: false, note: "blue · origin 70% 0%", origin: "70% 0%" },
              ] as const
            ).map((a) => (
              <Atmosphere
                key={a.note}
                className="kd-panel"
                hue={a.hue}
                texture={a.texture}
                drift={a.drift}
                height="220px"
                origin={"origin" in a ? a.origin : undefined}
              >
                <b>Header title</b>
                <span>Body text in --text-2 sits on the light.</span>
                <small>{a.note}</small>
              </Atmosphere>
            ))}
          </div>
        </section>

        <section aria-labelledby="cards">
          <h2 id="cards">
            <PageIcon icon={pageIcon.projects} size="lg" />
            Project cards
          </h2>
          <p>
            <code>&lt;ProjectCard project&gt;</code>. The whole card is the link; Tab reaches each receipt. “Building now”
            only when the Building row in content/now.ts names the project.
          </p>
          <ProjectCardGrid projects={featuredProjects} label="Featured projects" />
          <h3 className="kd-h3">All projects</h3>
          <ProjectCardGrid projects={projects} label="All projects" receipts={2} />
          <h3 className="kd-h3">Compact: variant=&quot;compact&quot;</h3>
          <div className="kd-grid" style={{ ["--min" as string]: "220px" }}>
            {projects.slice(0, 4).map((p) => (
              <ProjectCard key={p.slug} project={p} variant="compact" as="h4" />
            ))}
          </div>
          <h3 className="kd-h3">No cover, tags only</h3>
          <div className="kd-grid" style={{ ["--min" as string]: "300px" }}>
            {projects.slice(2, 4).map((p) => (
              <ProjectCard key={p.slug} project={p} cover={false} receipts={0} as="h4" />
            ))}
          </div>
        </section>

        <section aria-labelledby="covers">
          <h2 id="covers">Project covers</h2>
          <p>
            <code>&lt;ProjectCover slug&gt;</code>. 720×180 drawings, cropped to the band (--kit-cover-ratio, default 5 / 2).
          </p>
          <div className="kd-cov">
            {projects.map((p) => {
              const look = lookOfProject(p.slug);
              return (
                <figure key={p.slug}>
                  <ProjectCover slug={p.slug} label />
                  <figcaption>
                    <PageIcon icon={look.icon} hue={look.hue} size="sm" />
                    <span>
                      <b>{p.name}</b> · {coverCaption[p.slug]}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="rcovers">
          <h2 id="rcovers">
            <PageIcon icon={pageIcon.research} size="lg" />
            Research covers
          </h2>
          <p>
            <code>&lt;ResearchCover slug&gt;</code> and <code>&lt;ResearchShelfCover&gt;</code>, shown here at a page-cover
            height (--kit-cover-h: 164px).
          </p>
          <div className="kd-cov kd-wide">
            {research.map((e) => {
              const look = lookOfResearch(e.slug);
              return (
                <figure key={e.slug}>
                  <ResearchCover slug={e.slug} title={e.title} />
                  <figcaption>
                    <PageIcon icon={look.icon} hue={look.hue} size="sm" />
                    <b>{e.title}</b>
                  </figcaption>
                </figure>
              );
            })}
            <figure>
              <ResearchShelfCover />
              <figcaption>
                <PageIcon icon={pageIcon.research} size="sm" />
                <b>Research index</b>
              </figcaption>
            </figure>
            <figure>
              <FallbackCover hue="rose" icon="note" title="An entry without a drawing" />
              <figcaption>
                <PageIcon icon="note" hue="rose" size="sm" />
                <b>Fallback</b>
              </figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="diagrams">
          <h2 id="diagrams">Flagship diagrams</h2>
          <p>
            <code>&lt;TrackerFlow /&gt;</code> and <code>&lt;CachePipeline /&gt;</code>. They respond to their own width. Captions are optional.
          </p>
          <div className="kd-dg">
            <TrackerFlow />
            <CachePipeline />
          </div>
        </section>

        <section aria-labelledby="icons">
          <h2 id="icons">Icons</h2>
          <p>
            <code>&lt;Icon name&gt;</code> on a 16px grid, and <code>&lt;PageIcon icon hue size&gt;</code>.
          </p>
          <h3 className="kd-h3">Pages and contact</h3>
          <div className="kd-row">
            {Object.entries(pageIcon).map(([k, v]) => (
              <span key={k}>
                <PageIcon icon={v} size="md" />
                {k}
              </span>
            ))}
          </div>
          <h3 className="kd-h3">Projects</h3>
          <div className="kd-row">
            {projects.map((p) => {
              const look = lookOfProject(p.slug);
              return (
                <span key={p.slug}>
                  <PageIcon icon={look.icon} hue={look.hue} size="md" />
                  {p.name}
                </span>
              );
            })}
          </div>
          <h3 className="kd-h3">Sizes</h3>
          <div className="kd-row">
            {(["sm", "md", "lg", "xl"] as const).map((s) => (
              <PageIcon key={s} icon="p-rows" hue="teal" size={s} />
            ))}
            {(["sm", "md", "lg", "xl"] as const).map((s) => (
              <PageIcon key={`n${s}`} icon="home" size={s} />
            ))}
          </div>
          <h3 className="kd-h3">Every glyph</h3>
          <ul className="kd-icons">
            {KIT_ICON_NAMES.map((n) => (
              <li key={n}>
                <Icon name={n} />
                {n}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="chips">
          <h2 id="chips">Chips and hues</h2>
          <p>
            <code>&lt;Chip hue mark outline icon&gt;</code>. Eight hues, each a palette of CSS variables.
          </p>
          <Chips
            label="Hues"
            items={HUES.map((h) => (
              <Chip key={h} hue={h} mark="dot">
                {h}
              </Chip>
            ))}
          />
          <div style={{ height: 10 }} />
          <Chips
            label="Areas"
            items={[
              ...Object.entries(areaHue).map(([a, h]) => (
                <Chip key={a} hue={h}>
                  {a}
                </Chip>
              )),
              <Chip key="y" mark="ring">
                2026
              </Chip>,
              <Chip key="p" outline icon="lock">
                Private
              </Chip>,
            ]}
          />
        </section>
      </div>
    </>
  );
}
