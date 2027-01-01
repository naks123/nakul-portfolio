import Link from "next/link";
import PixelCar from "@/components/cars/PixelCar";
import Figures from "@/components/Figures";
import { columns } from "@/components/Section";
import TextLink from "@/components/TextLink";
import { experienceAnchor, type Experience } from "@/content/experience";
import type { Project } from "@/content/projects";

/* One hairline-separated entry: dates or main tools on the left, then title,
   who, what it is, and its main result. The title's link is stretched over the row, so the whole row is
   clickable with one tab stop. */
const row = `group relative ${columns} border-t border-line print:break-inside-avoid`;
const label = "text-label text-ink-subtle tabular-nums";
// Wider than body text, so that most of these one-liners stay on one line.
const summary = "mt-1 max-w-[44rem] text-ink-muted";
const title =
  "inline-block py-0.5 -my-0.5 underline decoration-transparent underline-offset-4 transition-colors duration-(--duration-hover) after:absolute after:inset-0 after:content-[''] group-hover:text-accent group-hover:decoration-accent";

export function ExperienceRows({ items }: { items: Experience[] }) {
  return (
    <ol>
      {items.map((item) => (
        <li key={item.org} className={`py-6 ${row}`}>
          <p className={label}>
            {item.start} – {item.end}
          </p>
          <div className="min-w-0">
            <h3 className="text-h3 font-medium">
              <Link href={`/experience#${experienceAnchor(item)}`} className={title}>
                {item.role}
              </Link>
            </h3>
            <p className="text-ink">{item.org}</p>
            <p className={summary}>{item.summary}</p>
            <p className={summary}>
              <Figures {...item.result} />
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ProjectRows({
  items,
  heading: Heading = "h3",
  detailed = false,
}: {
  items: Project[];
  /** "h2" where the rows sit directly under the page's h1. */
  heading?: "h2" | "h3";
  /** For the projects page: larger rows, with a link to the source. */
  detailed?: boolean;
}) {
  return (
    <ul>
      {items.map((project) => (
        <li
          key={project.slug}
          className={`drive-row ${detailed ? "py-(--space-section)" : "py-6"} ${row}`}
        >
          {/* The two main tools, because not every project has a date on record. */}
          <p className={label}>{project.tech.slice(0, 2).join(", ")}</p>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <Heading className={detailed ? "text-h2 font-medium" : "text-h3 font-medium"}>
                <Link href={`/projects/${project.slug}`} className={title}>
                  {project.name}
                </Link>
              </Heading>
              {project.dates ? <p className={label}>{project.dates}</p> : null}
            </div>
            {project.context ? <p className="text-ink">{project.context}</p> : null}
            <p className={summary}>{project.summary}</p>
            <p className={summary}>
              <Figures {...project.result} />
            </p>
            {project.demo || (detailed && project.repo) ? (
              // relative z-10 lifts the links above the row's stretched link.
              <p className="relative z-10 mt-2 flex w-fit flex-wrap gap-x-5">
                {project.demo ? <TextLink href={project.demo}>Live app ↗</TextLink> : null}
                {detailed && project.repo ? (
                  <TextLink href={project.repo}>Source on GitHub ↗</TextLink>
                ) : null}
              </p>
            ) : null}
          </div>
          <span aria-hidden="true" className="row-car">
            <PixelCar id={project.car} />
          </span>
        </li>
      ))}
    </ul>
  );
}
