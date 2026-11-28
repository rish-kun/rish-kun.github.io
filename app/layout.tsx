import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Instrument_Sans, Shippori_Mincho, Tiro_Devanagari_Hindi } from "next/font/google";
import { Footer, Header, themeScript } from "@/components/site";
import { site } from "@/content/site";
import { OG_DEFAULT } from "@/lib/meta";
import "./globals.css";

/* Body and UI. Variable font, Latin only. */
const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

/*
 * Headings (Latin) and every Japanese gloss. One weight only.
 * Only the Latin slice is preloaded. The Japanese glyphs are split by Google
 * into unicode-range slices, and a browser fetches a slice only when a
 * character on the page needs it, so the short glosses pull a few small files.
 */
const mincho = Shippori_Mincho({
  weight: "500",
  subsets: ["latin"],
  variable: "--font-mincho",
  display: "swap",
  fallback: ["Hiragino Mincho ProN", "Yu Mincho", "Georgia", "serif"],
});

/* Stack lines and code. Not preloaded. */
const mono = IBM_Plex_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

/* One word: पिलानी. Not preloaded. */
const deva = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["devanagari"],
  variable: "--font-deva",
  display: "swap",
  preload: false,
});

const ogImage = { url: OG_DEFAULT, width: 1200, height: 630, alt: site.title };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s — ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    title: site.name,
    description: site.ogDescription,
    type: "website",
    siteName: site.name,
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.ogDescription,
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mincho.variable} ${mono.variable} ${deva.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="absolute left-[-9999px] top-3 z-10 rounded bg-bg px-3 py-2 text-[14px] focus:left-6"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="wrap">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
