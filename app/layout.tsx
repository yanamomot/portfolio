import type { Metadata, Viewport } from "next";
import { Inter, Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";
/* the site tokens: colour, type, space, shape, motion */
import "./tokens.css";
import "@/ui/motion.css";
import { SiteHeader } from "@/site/SiteHeader";
import { SiteFooter } from "@/site/SiteFooter";

/* Display and text faces; their CSS roles (--font-display, --font-text, --font-mono) live in app/tokens.css. */
const rhDisplay = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-rh-display", display: "swap" });
const rhText = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-rh-text", display: "swap" });

/* Inter is the real product's face; it is used only inside ERP screens. */
const product = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-product",
  display: "swap",
  preload: false,
});

const defaultTitle = "Yana Momot \u00b7 Lead Frontend Developer, React and TypeScript";
const description =
  "Yana Momot is a Lead Frontend Developer working in React and TypeScript. For two years she led the frontend of a production ERP, from the first commit, and is moving to Finland.";

/* Each route sets its own title and description; the template adds the owner name after a page title. */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: defaultTitle, template: "%s \u00b7 Yana Momot" },
  description,
  openGraph: { type: "website", siteName: "Yana Momot", locale: "en" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  // = --bg (app/tokens.css): the browser's chrome takes a literal colour, it cannot read a CSS variable
  themeColor: "#FAFAF7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${rhDisplay.variable} ${rhText.variable} ${product.variable}`}>
      <head>
        {/* the hidden start state of an entrance applies only under html.js: without scripts everything stays visible */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {/* the first stop of the Tab path: lands on <main> (WCAG 2.4.1) */}
        <a className="skip-link" href="#top">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <SpeedInsights />
      </body>
    </html>
  );
}
