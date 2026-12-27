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

export const siteDescription =
  "Nakul Iyer, Computer Engineering student at Purdue University. Undergraduate researcher in computer vision and generative models, EPICS design lead, and software developer at Hack the Future.";
