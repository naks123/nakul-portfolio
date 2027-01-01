import type { Metadata } from "next";
import Container from "@/components/Container";
import Figures from "@/components/Figures";
import PageHeader from "@/components/PageHeader";
import { columns } from "@/components/Section";
import TextLink from "@/components/TextLink";
import { experience, experienceAnchor } from "@/content/experience";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Experience",
  description:
    "Nakul Iyer's roles: deepfake detection research at Purdue VIP, design lead work at Purdue EPICS, and software development at Hack the Future.",
  path: "/experience",
});

export default function ExperiencePage() {
  return (
    <Container>
      <PageHeader title="Experience" car="pickup" />
      {experience.map((item) => (
        <article
          key={item.org}
          id={experienceAnchor(item)}
          className={`${columns} border-t border-line py-(--space-section)`}
        >
          <p className="text-label text-ink-subtle tabular-nums">
            {item.start} – {item.end}
          </p>
          <div className="min-w-0">
            <h2 className="text-h2 font-medium">{item.role}</h2>
            <p className="mt-1 text-h3">{item.org}</p>
            <p className="mt-2 max-w-[44rem] text-ink-muted">{item.summary}</p>

            {item.stats?.length ? (
              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 max-[22rem]:grid-cols-1 lg:grid-cols-4">
                {item.stats.map((stat) => (
                  // Label first in the DOM (dt before dd), value first on screen.
                  <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
                    <dt className="text-label text-balance text-ink-muted">{stat.label}</dt>
                    <dd className="text-h2 font-medium whitespace-nowrap tabular-nums">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <ul className="mt-8 flex max-w-measure flex-col gap-4">
              {item.bullets.map((bullet) => {
                const { lead, text, figure } =
                  typeof bullet === "string" ? { lead: undefined, text: bullet, figure: undefined } : bullet;

                return (
                  <li key={text} className="text-ink-muted">
                    {lead ? <span className="block font-medium text-balance text-ink">{lead}</span> : null}
                    <Figures text={text} figures={figure ? [figure] : []} />
                  </li>
                );
              })}
            </ul>

            {item.links?.length ? (
              <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                {item.links.map((link) => (
                  <TextLink key={link.href} href={link.href}>
                    {link.label}
                  </TextLink>
                ))}
              </p>
            ) : null}
          </div>
        </article>
      ))}
    </Container>
  );
}
