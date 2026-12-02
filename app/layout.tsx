import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Instrument_Sans, Geist_Mono } from "next/font/google";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildNav, routeTitles } from "@/lib/nav";
import { CANVAS, themeScript } from "@/lib/theme";
import { Pointer } from "@/components/motion/Pointer";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { Sidebar, type SidebarData } from "@/components/shell/Sidebar";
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

export default function RootLayout({ children }: { children: ReactNode }) {
  const sidebar: SidebarData = { nav: buildNav(), name: site.name, mailto };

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
              <TopBar titles={routeTitles()} sidebar={sidebar} />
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
