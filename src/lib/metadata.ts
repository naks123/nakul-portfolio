import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { siteTitle } from "@/lib/site";

/**
 * Metadata for one page: title, description, canonical URL, and the Open Graph
 * and Twitter fields social previews read. Next replaces (not merges) nested
 * objects like `openGraph` between layout and page, so each page sets all of
 * them here. The preview image itself comes from the page's opengraph-image.tsx.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** Page title without the site name; leave out on the home page. */
  title?: string;
  description: string;
  /** Route path, e.g. "/projects". Leave out for site-wide defaults: a canonical URL set in a layout would be inherited by every page. */
  path?: string;
}): Metadata {
  const fullTitle = title ? `${title} · ${profile.name}` : siteTitle;

  return {
    ...(title ? { title } : {}),
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: "website",
      siteName: profile.name,
      locale: "en_US",
      ...(path ? { url: path } : {}),
      title: fullTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
