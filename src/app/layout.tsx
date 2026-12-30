import type { Metadata } from "next";
// ── Font: the one place to change it. Swap the import and the call below
//    (keep `variable: "--font-brand"`); globals.css reads that variable.
import { Geist } from "next/font/google";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import RevealObserver from "@/components/RevealObserver";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/metadata";
import { searchItems } from "@/lib/search-items";
import { siteDescription, siteTitle, siteUrl } from "@/lib/site";
import "./globals.css";

const brandFont = Geist({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
});

// Runs before paint so a visitor who chose the light theme never sees a dark
// flash. Dark is the default; see ThemeToggle. It also creates the theme-color
// meta, outside React, so hydration never fights over its value.
const themeGate = `(function(){var t='dark';try{if(localStorage.getItem('theme')==='light')t='light'}catch(e){}var d=document;if(t==='light')d.documentElement.dataset.theme=t;var m=d.createElement('meta');m.name='theme-color';m.content=t==='light'?'#f7f3ec':'#000000';d.head.appendChild(m)})()`;

// Runs before paint. Motion styles only apply under .motion-ok, so visitors
// who prefer reduced motion (or have JS off) get a static page. Follows the
// setting if it changes while the page is open.
const motionGate = `(function(){var m=window.matchMedia('(prefers-reduced-motion: reduce)');function f(){document.documentElement.classList.toggle('motion-ok',!m.matches)}f();m.addEventListener('change',f)})()`;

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
    // The theme and motion gates change <html> before React hydrates.
    <html lang="en" className={brandFont.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeGate }} />
        <script dangerouslySetInnerHTML={{ __html: motionGate }} />
        {/* Hides what does nothing without JavaScript. */}
        <noscript dangerouslySetInnerHTML={{ __html: noScriptStyle }} />
      </head>
      <body className="flex min-h-screen flex-col">
        {/* First tab stop on every page. Off screen until it has focus. */}
        <a
          href="#main"
          className="skip-link fixed top-3 left-(--space-gutter) z-50 -translate-y-24 rounded-pill bg-ink px-5 py-3 text-sm font-medium text-bg focus:translate-y-0"
        >
          Skip to content
        </a>
        <Nav searchItems={searchItems} />
        {/* tabIndex lets the skip link move focus here, not just scroll. */}
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
