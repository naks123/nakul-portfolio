import type { Metadata } from "next";
// ── Font: the one place to change it. Swap the file and the call below
//    (keep `variable: "--font-brand"`); globals.css reads that variable.
import localFont from "next/font/local";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/metadata";
import { searchItems } from "@/lib/search-items";
import { siteDescription, siteTitle, siteUrl } from "@/lib/site";
import "./globals.css";

// Overpass is an open redrawing of the alphabet on US highway signs. Variable weight,
// Latin letters only, from Google Fonts. It is local for the overrides: the font's own
// line box leaves capitals a tenth of their size too high in buttons and menus.
const brandFont = localFont({
  src: "../assets/fonts/Overpass-Latin.woff2",
  weight: "100 900",
  variable: "--font-brand",
  display: "swap",
  adjustFontFallback: "Arial",
  declarations: [
    { prop: "ascent-override", value: "97%" },
    { prop: "descent-override", value: "27%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

// Runs before paint so a visitor who chose the dark theme never sees a light
// flash. Light is the default; see ThemeToggle. It also creates the theme-color
// meta, outside React, so hydration never fights over its value.
const themeGate = `(function(){var t='light';try{if(localStorage.getItem('theme')==='dark')t='dark'}catch(e){}var d=document;if(t==='dark')d.documentElement.dataset.theme=t;var m=d.createElement('meta');m.name='theme-color';m.content=t==='dark'?'#0b1338':'#1a4bb0';d.head.appendChild(m)})()`;

// The second rule matches the `embed` variant in globals.css.
const noScriptStyle = `<style>.needs-js{display:none!important}@media (min-width:40rem) and (min-height:31rem){.needs-js-embed{display:none!important}}</style>`;

export const metadata: Metadata = {
  // Social cards and canonical URLs resolve against this. See src/lib/site.ts.
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: `%s · ${profile.name}`,
  },
  // Defaults for any page that sets none (such as the 404 page). No path, so
  // no canonical URL: each page sets its own.
  ...pageMetadata({ description: siteDescription }),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme gate changes <html> before React hydrates.
    <html lang="en" className={brandFont.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeGate }} />
        {/* Hides what does nothing without JavaScript. */}
        <noscript dangerouslySetInnerHTML={{ __html: noScriptStyle }} />
      </head>
      <body className="flex min-h-screen flex-col">
        {/* First tab stop on every page. Off screen until it has focus. */}
        <a
          href="#main"
          className="skip-link fixed top-3 left-(--space-gutter) z-50 -translate-y-24 rounded-card bg-ink px-5 py-3 text-sm font-medium text-bg focus:translate-y-0"
        >
          Skip to content
        </a>
        <Nav searchItems={searchItems} />
        {/* tabIndex lets the skip link move focus here, not just scroll. */}
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
