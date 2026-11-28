import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { flagshipProjects, projectHref } from "@/content/projects";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildNav } from "@/lib/nav";
import { THEME_COLOR, themeScript } from "@/lib/theme";
import { formatCount, getTimeline, lastMonths, snapshotDate } from "@/lib/timeline";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { Shortcuts } from "@/components/shell/Shortcuts";
import { Sidebar } from "@/components/shell/Sidebar";
import { StatusBar } from "@/components/shell/StatusBar";
import { TopBar } from "@/components/shell/TopBar";
import "./globals.css";

// Archivo's width axis is what sets the headings apart: they run a little expanded.
const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans", display: "swap" });
// Mono is used for small labels only, so it is not preloaded; the size-matched fallback covers the first paint.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const metadata = rootMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

const WINDOW = 8;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const timeline = await getTimeline();
  const months = lastMonths(timeline, WINDOW);
  const nav = buildNav();
  const profiles = [
    { label: "GitHub", href: site.github.href },
    { label: "LinkedIn", href: site.linkedin.href },
  ];
  // The site's "version" is the month of the commit snapshot it was built from.
  const stamp = new Date(timeline.generatedAt);
  const version = Number.isNaN(stamp.getTime())
    ? (months[months.length - 1]?.month ?? "").replace("-", ".")
    : `${stamp.getUTCFullYear()}.${String(stamp.getUTCMonth() + 1).padStart(2, "0")}`;

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <PaletteProvider>
          <TopBar
            name={site.name}
            version={{ tag: version, date: snapshotDate(timeline) }}
            links={profiles}
            resume={site.resume}
            drawer={{
              nav,
              name: site.name,
              resume: site.resume,
              mailto,
              links: profiles,
              pinned: flagshipProjects.map((p) => ({ label: p.name, href: projectHref(p.slug) })),
            }}
          />
          <div className="shell">
            <aside className="side">
              <Sidebar nav={nav} />
            </aside>
            <div className="main">
              <main id="content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
          </div>
          <StatusBar
            commits={formatCount(months.reduce((n, m) => n + m.total, 0))}
            months={months.length}
            snapshot={snapshotDate(timeline)}
          />
          <Shortcuts />
        </PaletteProvider>
      </body>
    </html>
  );
}
