import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Hanken_Grotesk, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildTree } from "@/lib/nav";
import { routeMeta, sequences } from "@/lib/pages";
import { CANVAS, themeScript } from "@/lib/theme";
import { getTimeline, lastMonths, monthLabel } from "@/lib/timeline";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { ActivityStrip, Sidebar, type ActivityData } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import "./globals.css";

// Serif for titles, grotesk for everything else, mono for code only (so it is not preloaded).
const serif = Newsreader({ subsets: ["latin"], variable: "--font-serif", display: "swap", axes: ["opsz"] });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const metadata = rootMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: CANVAS.light },
    { media: "(prefers-color-scheme: dark)", color: CANVAS.dark },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const timeline = await getTimeline();
  const months = lastMonths(timeline, 8);
  const activity: ActivityData = {
    bars: months.map((m) => ({ label: monthLabel(m.month, true), total: m.total })),
    total: months.reduce((n, m) => n + m.total, 0),
  };
  const tree = buildTree();

  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        <PaletteProvider>
          <div className="app">
            <aside className="side" aria-label="Site">
              <Sidebar tree={tree} activity={activity} name={site.name} place={site.focus} />
            </aside>
            <div className="sheet">
              <TopBar
                routes={routeMeta()}
                sequences={sequences()}
                name={site.name}
                place={site.focus}
                links={[
                  { label: "Resume", href: site.resume },
                  { label: "Email", href: mailto },
                  { label: "GitHub", href: site.github.href, external: true },
                  { label: "LinkedIn", href: site.linkedin.href, external: true },
                ]}
                priority={[
                  { label: "Resume (PDF)", href: site.resume },
                  { label: "Email me", href: mailto },
                ]}
                tree={tree}
                drawerFoot={<ActivityStrip activity={activity} />}
              />
              <main id="content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
          </div>
        </PaletteProvider>
      </body>
    </html>
  );
}
