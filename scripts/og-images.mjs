// Renders the share images (public/og/*.png, 1200 × 630) and app/apple-icon.png
// with the site's own fonts and colours, by screenshotting a small HTML card in
// headless Chrome. No dependencies. Run after a build, when a project is added
// or its summary changes:
//
//   pnpm exec next build && node scripts/og-images.mjs
//
// Needs Node 24+ (it imports the TypeScript content files directly) and Google
// Chrome; set CHROME to its path if it is not in the default macOS location.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdirSync, readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { projects } from "../content/projects.ts";
import { site } from "../content/site.ts";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, "out");
if (!existsSync(join(out, "index.html"))) throw new Error("Build first: pnpm exec next build");

const home = readFileSync(join(out, "index.html"), "utf8");
const htmlClass = /<html[^>]*class="([^"]*)"/.exec(home)?.[1] ?? "";
const styles = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => `<link rel="stylesheet" href="${m[1]}">`).join("");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function card({ eyebrow, title, text, figures = [], mono }) {
  const size = title.length > 60 ? 54 : title.length > 28 ? 64 : 84;
  return `<!doctype html><html class="${htmlClass}" data-theme="light"><head><meta charset="utf-8">${styles}
<style>
  body{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--sans)}
  .pad{position:absolute;inset:64px 72px 0 72px}
  .eye{font-size:24px;line-height:32px;color:var(--ink-2)} .eye b{color:var(--ink);font-weight:600}
  h1{margin:28px 0 0;font:500 ${size}px/1.16 var(--serif);letter-spacing:-0.012em;max-width:1000px;text-wrap:balance}
  h1 code{font:400 26px/1 var(--mono);color:var(--ink-3);letter-spacing:0;margin-left:18px}
  .text{margin:24px 0 0;font-size:27px;line-height:40px;color:var(--ink-2);max-width:960px;text-wrap:pretty}
  .figs{position:absolute;left:72px;right:72px;bottom:150px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
  .fig{border-top:1px solid var(--rule-2);padding-top:14px}
  .fig b{display:block;font:500 40px/46px var(--serif);font-variant-numeric:tabular-nums lining-nums}
  .fig b span{font:400 20px/1 var(--sans);color:var(--ink-2);margin-left:5px}
  .fig i{display:block;font-style:normal;font-size:18px;line-height:25px;color:var(--ink-3);margin-top:4px}
  .foot{position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;align-items:baseline;font-size:21px;color:var(--ink-3)}
  .foot .homes{color:var(--ink-2)} .foot .ja{font-size:21px;letter-spacing:.06em}
  .band{position:absolute;left:72px;right:72px;bottom:96px;height:10px}
  .tick{position:absolute;top:-8px;width:2px;height:26px;background:var(--ink)}
</style></head><body>
  <div class="pad">
    <p class="eye" style="margin:0">${eyebrow}</p>
    <h1>${esc(title)}${mono ? `<code>${esc(mono)}</code>` : ""}</h1>
    ${text && !figures.length ? `<p class="text">${esc(text)}</p>` : ""}
    ${text && figures.length ? `<p class="text" style="font-size:24px;line-height:36px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(text)}</p>` : ""}
  </div>
  ${figures.length ? `<div class="figs">${figures.slice(0, 3).map((f) => `<div class="fig"><b>${esc(f.value)}${f.unit ? `<span>${esc(f.unit)}</span>` : ""}</b><i>${esc(f.label)}</i></div>`).join("")}</div>` : ""}
  <div class="band dayband"><span class="tick" style="left:52%"></span><span class="tick" style="left:66.6%"></span></div>
  <div class="foot"><span>${site.url.replace("https://", "")}</span>
    <span class="homes"><span lang="ja" class="ja">東京</span> ↔ <span lang="hi" class="hi">पिलानी</span></span></div>
</body></html>`;
}

const name = `<b>${site.name}</b>`;
const cards = {
  default: card({ eyebrow: `${name} · ${site.eyebrow}`, title: site.positioning }),
  projects: card({
    eyebrow: `${name} · Projects`,
    title: "Selected systems work, developer tools, and AI agents.",
    text: "A team Claude Code usage tracker, a C++20 semantic cache, fest and campus backends, and my commit record.",
  }),
  about: card({
    eyebrow: `${name} · About`,
    title: "I grew up in Tokyo and now study computer science at BITS Pilani, in Rajasthan.",
  }),
  ...Object.fromEntries(
    projects.map((p) => [
      p.slug,
      card({
        eyebrow: `${name} · Projects · ${p.year}${p.visibility === "private" ? " · Private" : ""}`,
        title: p.name,
        mono: p.alias,
        text: p.summary,
        figures: (p.figures ?? []).length === 3 ? p.figures : [],
      }),
    ]),
  ),
};

const icon = `<!doctype html><html><body style="margin:0;background:#0d1117">${readFileSync(join(root, "app/icon.svg"), "utf8").replace("<svg ", '<svg width="180" height="180" ').replace('rx="4"', 'rx="0"')}</body></html>`;

/* Serve out/ plus the generated cards on a private port. */
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".woff2": "font/woff2", ".js": "text/javascript" };
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const virtual = path === "/__icon" ? icon : cards[path.replace("/__og/", "")];
  if (virtual) return res.writeHead(200, { "content-type": types[".html"] }).end(virtual);
  const file = normalize(join(out, path));
  if (!file.startsWith(out) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), "og-chrome-"));
const debugPort = 40000 + Math.floor(Math.random() * 20000);
const chrome = spawn(
  process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome did not start");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) pending.get(m.id)(m.result ?? m), pending.delete(m.id);
  };
  const send = (method, params = {}) => new Promise((r) => (pending.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));

  const shoot = async (url, width, height, file) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url });
    await sleep(700);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise(r => setTimeout(r, 300)))", awaitPromise: true });
    const shot = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(shot.data, "base64"));
    console.log(file.replace(root, ""));
  };

  mkdirSync(join(root, "public/og"), { recursive: true });
  for (const key of Object.keys(cards)) await shoot(`${base}/__og/${key}`, 1200, 630, join(root, `public/og/${key}.png`));
  await shoot(`${base}/__icon`, 180, 180, join(root, "app/apple-icon.png"));
  ws.close();
} finally {
  chrome.kill();
  server.close();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
