/**
 * The site's public origin, used for canonical URLs, the sitemap, and social
 * cards. Set NEXT_PUBLIC_SITE_URL once a custom domain is live; until then
 * Vercel's production URL is used, and localhost in development.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
    : "http://localhost:3000")
).replace(/\/$/, "");

/** Home page title in search results and browser tabs. Name first, then what sets him apart from others with it. */
export const siteTitle = "Nakul Iyer · Computer Engineering at Purdue";

/** Kept to about 155 characters, because search results cut longer ones off. */
export const siteDescription =
  "Nakul Iyer studies Computer Engineering at Purdue. He researches deepfake detection, is a design lead on Lit Labs, and built a Monte Carlo risk engine.";
