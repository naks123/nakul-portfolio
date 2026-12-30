import { PHASE_PRODUCTION_BUILD } from "next/constants";

export type ContributionDay = { date: string; count: number; level: number };
export type Contributions = { total: number; weeks: (ContributionDay | null)[][] };
export type PushSummary = { repo: string; date: string };

/* Both endpoints are public and unauthenticated. During the build, a rate limit,
   outage, or hung request returns null/[], which drops the hover card instead of
   failing the build. While the running site refreshes the page, a failure to get
   contributions throws, so Next keeps serving the last good page and retries later.
   Missing pushes only shorten the card, so they never hold up a refresh. */
const REVALIDATE = 3600;
const TIMEOUT_MS = 5000;

/* fetch() with a deadline. Not AbortSignal.timeout(): Next.js drops `signal`
   when it refreshes a stale cached fetch, so a hung server would still hang. */
async function fetchJson(url: string, headers?: HeadersInit): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out: ${url}`)), TIMEOUT_MS);
  });
  const request = fetch(url, { next: { revalidate: REVALIDATE }, headers }).then((res) => {
    if (!res.ok) throw new Error(`${res.status}: ${url}`);
    return res.json();
  });

  try {
    return await Promise.race([request, deadline]);
  } finally {
    clearTimeout(timer);
  }
}

function failRefresh(error: unknown) {
  const refreshing =
    process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;
  if (refreshing) throw error;
}

type ContributionsResponse = { total?: { lastYear?: number }; contributions?: ContributionDay[] };
type GitHubEvent = { type?: string; repo?: { name?: string }; created_at: string };

export async function getContributions(
  user: string,
): Promise<Contributions | null> {
  try {
    const json = (await fetchJson(
      `https://github-contributions-api.jogruber.de/v4/${user}?y=last`,
    )) as ContributionsResponse;
    const days = json.contributions ?? [];
    if (!days.length) throw new Error("No contribution days");

    // Bucket into calendar weeks, each a 7-slot column indexed by weekday.
    const weeks: (ContributionDay | null)[][] = [];
    let column: (ContributionDay | null)[] = Array(7).fill(null);

    for (const day of days) {
      const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      column[weekday] = day;
      if (weekday === 6) {
        weeks.push(column);
        column = Array(7).fill(null);
      }
    }
    if (column.some(Boolean)) weeks.push(column);

    return { total: json.total?.lastYear ?? 0, weeks };
  } catch (error) {
    failRefresh(error);
    return null;
  }
}

export async function getRecentPushes(
  user: string,
  limit = 4,
): Promise<PushSummary[]> {
  try {
    const events = (await fetchJson(
      `https://api.github.com/users/${user}/events/public?per_page=100`,
      { Accept: "application/vnd.github+json" },
    )) as GitHubEvent[];

    // Events arrive newest first: keep the latest push to each repo.
    const byRepo = new Map<string, PushSummary>();
    for (const { type, repo, created_at } of events) {
      if (type !== "PushEvent" || !repo?.name || byRepo.has(repo.name)) continue;
      byRepo.set(repo.name, { repo: repo.name, date: created_at });
    }

    return [...byRepo.values()]
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .slice(0, limit);
  } catch {
    return [];
  }
}

export function relativeDate(iso: string): string {
  const days = Math.floor((Date.now() - +new Date(iso)) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "last month" : `${months} months ago`;
}
