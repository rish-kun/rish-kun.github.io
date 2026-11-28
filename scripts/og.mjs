#!/usr/bin/env node
/**
 * Draws the share images (1200 × 630) and the Apple touch icon with headless
 * Chrome, in the site's own type and colours.
 *
 *   node scripts/og.mjs
 *
 * Writes app/opengraph-image.png, app/twitter-image.png, app/apple-icon.png,
 * public/og/projects.png and public/og/projects/<slug>.png. Run it again
 * after adding a project; a project without an image falls back to
 * public/og/projects.png. Needs Node 22.18+ (it imports the .ts content
 * files directly), Google Chrome, and network access for the fonts.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { projects } from "../content/projects.ts";
import { site } from "../content/site.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const tmp = mkdtempSync(join(tmpdir(), "og-"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** The small inline syntax from CONTENT.md, reduced to what a share image needs. */
const rich = (s) =>
  esc(s)
    .replace(/\[\^\d+\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

const fonts =
  "https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,380;0,6..72,400;0,6..72,500;1,6..72,350;1,6..72,400&display=block";

const page = ({ kicker, title, deck, foot, number }) => `<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="${fonts}">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body { background: #fafaf7; color: #16171a; padding: 52px 64px 0; display: flex; flex-direction: column;
         font-family: "Instrument Sans", sans-serif; -webkit-font-smoothing: antialiased; }
  .mast { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 18px; border-bottom: 1px solid #16171a; }
  .name { font-family: Newsreader, serif; font-size: 30px; font-weight: 500; letter-spacing: -0.015em; }
  .where { font-size: 17px; color: #696b71; }
  .body { flex: 1; display: flex; flex-direction: column; justify-content: center; padding-bottom: 8px; }
  .kicker { font-family: Newsreader, serif; font-style: italic; font-size: 26px; color: #45474d; margin-bottom: 14px; }
  h1 { font-family: Newsreader, serif; font-weight: 380; font-size: ${title.length > 60 ? 66 : title.length > 26 ? 76 : 100}px; line-height: 1.02; letter-spacing: -0.028em; max-width: 1040px; text-wrap: balance; }
  h1 em { font-style: italic; font-weight: 350; }
  .deck { font-family: Newsreader, serif; font-size: 29px; line-height: 1.36; letter-spacing: -0.008em; color: #45474d; margin-top: 24px; max-width: 900px;
          display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .foot { display: flex; justify-content: space-between; align-items: baseline; gap: 32px; padding: 18px 0 30px; border-top: 1px solid #ddddd6; font-size: 18px; color: #696b71; }
  .foot b { font-family: "Geist Mono", monospace; font-weight: 500; font-size: 16px; color: #b93819; margin-right: 12px; }
  .foot span:last-child { font-family: "Geist Mono", monospace; font-size: 16px; white-space: nowrap; }
</style></head>
<body>
  <div class="mast"><span class="name">${esc(site.name)}</span><span class="where">${esc(site.url.replace("https://", ""))}</span></div>
  <div class="body">
    <p class="kicker">${esc(kicker)}</p>
    <h1>${rich(title)}</h1>
    ${deck ? `<p class="deck">${rich(deck)}</p>` : ""}
  </div>
  <div class="foot"><span><b>${esc(number)}</b>${esc(foot)}</span><span>${esc(site.affiliation)}</span></div>
</body></html>`;

// Chrome will not lay out narrower than 500px, so the square is centred and cropped out.
const icon = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${fonts}">
<style>*{margin:0}html,body{width:500px;height:180px;background:#16171a;overflow:hidden}
div{position:relative;width:180px;height:180px;margin:0 auto}
p{font-family:Newsreader,serif;font-weight:400;font-size:128px;line-height:176px;color:#fafaf7;padding-left:34px;letter-spacing:-0.02em}
i{position:absolute;left:128px;top:112px;width:22px;height:22px;border-radius:50%;background:#ff8a63}</style></head>
<body><div><p>R</p><i></i></div></body></html>`;

function shoot(html, out, width, height) {
  const file = join(tmp, "page.html");
  writeFileSync(file, html);
  mkdirSync(dirname(out), { recursive: true });
  execFileSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      "--virtual-time-budget=8000",
      `--user-data-dir=${join(tmp, "profile")}`,
      `--window-size=${Math.max(width, 500)},${height}`,
      `--screenshot=${out}`,
      `file://${file}`,
    ],
    { stdio: "ignore" },
  );
  if (width < 500) execFileSync("sips", ["-c", String(height), String(width), out], { stdio: "ignore" });
  console.log("wrote", out.replace(root + "/", ""));
}

shoot(
  page({
    kicker: "Computer science at BITS Pilani, class of 2028",
    title: "I build backends, the infrastructure they run on, and AI agents with *guardrails and evals*.",
    deck: "",
    number: "01",
    foot: "Projects · Research · About",
  }),
  join(root, "app/opengraph-image.png"),
  1200,
  630,
);
copyFileSync(join(root, "app/opengraph-image.png"), join(root, "app/twitter-image.png"));

shoot(
  page({
    kicker: "Projects",
    title: "Systems work, developer tools, and *AI agents*.",
    deck: `${projects.length} projects: ${projects.filter((p) => p.featured).map((p) => p.title).join(" and ")} first, then production backends, agents and apps.`,
    number: "02",
    foot: "Projects",
  }),
  join(root, "public/og/projects.png"),
  1200,
  630,
);

for (const p of projects) {
  shoot(
    page({
      kicker: `${p.kind}, ${p.year}`,
      title: p.title,
      deck: p.deck,
      number: String(projects.indexOf(p) + 1).padStart(2, "0"),
      foot: p.stack.slice(0, 4).join(" · "),
    }),
    join(root, `public/og/projects/${p.slug}.png`),
    1200,
    630,
  );
}

shoot(icon, join(root, "app/apple-icon.png"), 180, 180);
rmSync(tmp, { recursive: true, force: true });
