import type { Metadata, Viewport } from "next";
import { Red_Hat_Display, Red_Hat_Mono, Red_Hat_Text } from "next/font/google";
import TopBar from "@/components/TopBar";
import { config } from "@/config";
import "./globals.css";

const display = Red_Hat_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const text = Red_Hat_Text({
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});
const mono = Red_Hat_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rish-kun.github.io"),
  title: config.meta.title,
  description: config.meta.description,
  openGraph: {
    title: config.meta.ogTitle,
    description: config.meta.ogDescription,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#12161b" },
    { media: "(prefers-color-scheme: light)", color: "#eef0ee" },
  ],
};

// Applies a saved theme choice before first paint so the page doesn't flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${text.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-bg"
        >
          Skip to content
        </a>
        <TopBar />
        <main id="main" className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
          {children}
        </main>
        <footer className="border-t border-rule">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              {config.fullName}, BITS Pilani
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <a className="text-link break-all" href={`mailto:${config.email}`}>
                  {config.email}
                </a>
              </li>
              {config.social.map((s) => (
                <li key={s.label}>
                  <a className="text-link" href={s.href} rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a className="text-link" href={config.resumePath}>
                  Resume
                </a>
              </li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  );
}
