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
import { siteDescription, siteUrl } from "@/lib/site";
import "./globals.css";

const brandFont = Geist({
  subsets: ["latin"],
  variable: "--font-brand",
  display: "swap",
});

// Runs before paint so a visitor who chose the light theme never sees a dark
// flash. Dark is the default; see ThemeToggle.
const themeGate = `try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;

// Runs before paint. Motion styles only apply under .motion-ok, so visitors
// who prefer reduced motion (or have JS off) see everything, statically.
// Failsafe: if the app bundle never loads, RevealObserver can't reveal
// anything, so drop motion after 4s rather than leave content hidden.
// RevealObserver cancels this timer as soon as it starts.
const motionGate = `if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){var d=document.documentElement;d.classList.add('motion-ok');window.__motionFailsafe=setTimeout(function(){d.classList.remove('motion-ok')},4000)}`;

export const metadata: Metadata = {
  // Social cards and canonical URLs resolve against this. See src/lib/site.ts.
  metadataBase: new URL(siteUrl),
  title: {
    default: profile.name,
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
      </head>
      <body className="flex min-h-screen flex-col">
        <Nav searchItems={searchItems} />
        <main className="flex-1">{children}</main>
        <Footer />
        <RevealObserver />
      </body>
    </html>
  );
}
