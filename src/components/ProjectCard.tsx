import Link from "next/link";
import type { Tone } from "@/components/AccentMark";
import type { Project } from "@/content/projects";
import Pill from "./Pill";
import TagList from "./TagList";

const GLOW: Record<Tone, string> = {
  yellow: "from-accent-yellow",
  red: "from-accent-red",
  blue: "from-accent-blue",
};

/** Two-column card grid. With an odd count, the first card spans both columns so the grid ends without a gap. In print the cards stack, because browsers break pages badly inside a grid. */
export function projectGridClass(count: number) {
  return `grid gap-6 md:grid-cols-2 print:block print:[&>*+*]:mt-6 ${count % 2 === 1 ? "md:[&>*:first-child]:col-span-2" : ""}`;
}

export default function ProjectCard({
  project,
  tone,
  index = 0,
  featured = false,
  heading: Heading = "h3",
}: {
  project: Project;
  tone: Tone;
  index?: number;
  /** The card that spans the grid: its key figures fill the second column. */
  featured?: boolean;
  /** "h2" where the cards sit directly under the page's h1. */
  heading?: "h2" | "h3";
}) {
  return (
    <article
      data-reveal
      style={{ "--reveal-index": index } as React.CSSProperties}
      className="group relative isolate flex flex-col print:break-inside-avoid md:min-h-[21rem] overflow-hidden rounded-card border border-line bg-surface p-(--space-card) transition-colors duration-(--duration-hover) hover:border-line-strong"
    >
      {/* Abstract accent glow, cropped by the card edge. -z-10 inside the card's own
          stacking context (isolate) keeps it above the card background and below the text. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -z-10 -right-24 -bottom-32 size-80 rounded-full bg-radial ${GLOW[tone]} to-transparent to-65% opacity-35 blur-2xl transition-opacity duration-(--duration-hover) group-hover:opacity-55`}
      />

      <div className="flex items-start justify-between gap-6">
        <Heading className="text-h3 font-medium">
          {/* Stretched link: the overlay is positioned against the article (nothing between
              them is positioned), so the whole card is clickable with one tab stop. */}
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {project.name}
          </Link>
        </Heading>
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 text-ink transition-colors duration-(--duration-hover) group-hover:bg-ink group-hover:text-bg"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>

      {project.dates ? (
        <p className="mt-3 text-label text-ink-subtle uppercase tabular-nums">{project.dates}</p>
      ) : null}

      <div className={featured ? "lg:flex lg:items-end lg:justify-between lg:gap-16" : undefined}>
        <div>
          <p className="mt-4 max-w-md text-ink-muted">{project.summary}</p>
          {project.demo ? (
            // relative z-10 lifts the link above the card's stretched link.
            <div className="relative z-10 mt-6 w-fit">
              <Pill href={project.demo} variant="outline" size="sm" external>
                <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
                Live app ↗
              </Pill>
            </div>
          ) : null}
        </div>

        {featured ? (
          <dl className="mt-8 hidden grid-cols-3 gap-x-6 border-t border-line pt-6 sm:grid lg:mt-4 lg:shrink-0 lg:gap-x-12 lg:border-t-0 lg:pt-0">
            {project.card.facts.map((fact) => (
              // Label first in the DOM (dt before dd), value first on screen.
              <div key={fact.label} className="flex flex-col-reverse justify-end gap-1">
                <dt className="text-sm text-ink-muted">{fact.label}</dt>
                <dd className="text-2xl font-medium whitespace-nowrap tabular-nums sm:text-3xl">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <div className="mt-auto pt-10">
        <TagList items={project.tech} />
      </div>
    </article>
  );
}
