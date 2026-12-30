import AccentMark, { type Tone } from "@/components/AccentMark";
import Figures from "@/components/Figures";
import Pill from "@/components/Pill";
import type { Experience } from "@/content/experience";

export function experienceAnchor(item: Experience) {
  return item.org.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function ExperienceItem({
  item,
  tone,
  index = 0,
}: {
  item: Experience;
  tone: Tone;
  index?: number;
}) {
  return (
    <article
      id={experienceAnchor(item)}
      data-reveal
      style={{ "--reveal-index": index } as React.CSSProperties}
      className="rounded-card border border-line bg-surface p-(--space-card) lg:grid lg:grid-cols-[20rem_1fr] lg:gap-x-16"
    >
      <div>
        <div className="flex items-center gap-4">
          <AccentMark tone={tone} />
          <p className="text-label text-ink-subtle uppercase tabular-nums">
            {item.start} – {item.end}
          </p>
        </div>
        <h2 className="mt-6 text-h3 font-medium">{item.role}</h2>
        <p className="mt-3 text-lead text-ink-muted">{item.org}</p>
        <p className="mt-4 max-w-measure text-ink-muted">{item.summary}</p>
        {item.links?.length ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {item.links.map((link) => (
              <Pill
                key={link.href}
                href={link.href}
                variant="outline"
                size="sm"
                external={!link.href.startsWith("/")}
              >
                {link.label}
              </Pill>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-8 border-t border-line pt-8 lg:mt-0 lg:border-t-0 lg:pt-0">
        {item.stats?.length ? (
          <dl className="mb-8 grid grid-cols-2 gap-6 border-b border-line pb-8 max-[22rem]:grid-cols-1 xl:grid-cols-4">
            {item.stats.map((stat) => (
              // Label first in the DOM (dt before dd), value first on screen.
              <div key={stat.label} className="flex flex-col-reverse justify-end gap-2">
                <dt className="text-sm text-ink-muted">{stat.label}</dt>
                <dd className="text-2xl font-medium whitespace-nowrap tabular-nums sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        <ul className="flex flex-col gap-5">
          {item.bullets.map((bullet) => {
            const { lead, text } =
              typeof bullet === "string" ? { lead: undefined, text: bullet } : bullet;

            return (
              <li key={text} className="flex gap-3 text-ink-muted sm:gap-4">
                <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
                <span className="max-w-measure">
                  {lead ? <span className="mb-1 block font-medium text-ink">{lead}</span> : null}
                  <Figures text={text} />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
