import type { ReactNode } from "react";
import type { Viewport } from "next";
import { Hanken_Grotesk, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { site, mailto } from "@/content/site";
import { rootMetadata } from "@/lib/metadata";
import { buildContents } from "@/lib/nav";
import { THEME_COLOR, themeScript } from "@/lib/theme";
import { PaletteProvider } from "@/components/palette/PaletteProvider";
import { Footer } from "@/components/shell/Footer";
import { Main } from "@/components/shell/Main";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import "./globals.css";

// Display and ledes. Roman only: the handbook sets nothing in italic.
const serif = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-serif", display: "swap" });
// Text, labels, tables and margin notes.
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
// Section numbers, sources and data. Small and rarely above the fold, so it is not preloaded.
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
    { media: "(prefers-color-scheme: light)", color: THEME_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const contents = buildContents();
  const place = site.focus;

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
          <div className="shell">
            <aside className="side" aria-label="Handbook">
              <div className="side-inner">
                <Sidebar contents={contents} name={site.name} place={place} />
              </div>
            </aside>
            <div className="main">
              <TopBar
                pages={contents.pages}
                name={site.name}
                place={place}
                resume={site.resume}
                links={[
                  { label: "Email", href: mailto },
                  { label: "GitHub", href: site.github.href, external: true },
                  { label: "LinkedIn", href: site.linkedin.href, external: true },
                ]}
                drawer={
                  <Sidebar
                    contents={contents}
                    name={site.name}
                    place={place}
                    mode="drawer"
                    priority={[
                      { label: "Résumé (PDF)", href: site.resume },
                      { label: "Email me", href: mailto },
                    ]}
                  />
                }
              />
              <Main pages={contents.pages}>{children}</Main>
              <Footer />
            </div>
          </div>
        </PaletteProvider>
      </body>
    </html>
  );
}
