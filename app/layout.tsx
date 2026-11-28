import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Instrument_Sans, Geist_Mono } from "next/font/google";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildNav, routeTitles } from "@/lib/nav";
import { themeScript } from "@/lib/theme";
import { getTimeline, lastMonths, monthLabel } from "@/lib/timeline";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { Sidebar, type ActivityData } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata = rootMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f11" },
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
  const sidebar = { nav, activity, name: site.name, place: site.focus };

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
            <aside className="side">
              <div className="side-inner">
                <Sidebar {...sidebar} />
              </div>
            </aside>
            <div className="main">
              <TopBar
                titles={routeTitles()}
                name={site.name}
                place={site.focus}
                links={[
                  { label: "GitHub", href: site.github.href, external: true },
                  { label: "LinkedIn", href: site.linkedin.href, external: true },
                  { label: "Email", href: mailto },
                ]}
                drawer={<Sidebar {...sidebar} bare />}
              />
              <main id="content">{children}</main>
              <Footer />
            </div>
          </div>
        </PaletteProvider>
      </body>
    </html>
  );
}
