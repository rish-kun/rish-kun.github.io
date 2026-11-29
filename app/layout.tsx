import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Instrument_Sans, Geist_Mono } from "next/font/google";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildNav, routeTitles } from "@/lib/nav";
import { CANVAS, themeScript } from "@/lib/theme";
import { getTimeline, lastMonths, monthLabel } from "@/lib/timeline";
import { Pointer } from "@/components/motion/Pointer";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { Sidebar, type ActivityData, type SidebarData } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// Mono only sets small labels and numbers, so it is not preloaded: it swaps in without competing with the text face.
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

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
    bars: months.map((m) => ({ label: monthLabel(m.month, true), total: m.total, initial: monthLabel(m.month)[0] })),
    total: months.reduce((n, m) => n + m.total, 0),
  };
  const nav = buildNav();
  const sidebar: SidebarData = { nav, activity, name: site.name, place: site.focus, resume: site.resume, mailto };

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
          <div className="shell">
            <aside className="side" data-spot>
              <div className="side-inner">
                <Sidebar {...sidebar} />
              </div>
            </aside>
            <div className="main">
              <TopBar
                titles={routeTitles()}
                // The resume is one row away in the sidebar at every width that shows this bar's links, so it is not repeated here.
                links={[
                  { label: "GitHub", href: site.github.href, external: true },
                  { label: "LinkedIn", href: site.linkedin.href, external: true },
                  { label: "Email", href: mailto },
                ]}
                sidebar={sidebar}
              />
              <main id="content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
          </div>
        </PaletteProvider>
        <Pointer />
      </body>
    </html>
  );
}
