import type { Metadata } from "next";
import { Fragment } from "react";
import Container from "@/components/Container";
import JsonLd from "@/components/JsonLd";
import PageHeader from "@/components/PageHeader";
import Pill from "@/components/Pill";
import TagList from "@/components/TagList";
import { about } from "@/content/about";
import { education } from "@/content/education";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { pageMetadata } from "@/lib/metadata";
import { aboutJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Nakul Iyer is a Computer Engineering student at Purdue University. Coursework, technical skills, resume, and contact details.",
  path: "/about",
});

const contact = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "Phone", value: profile.phone, href: profile.phoneHref },
  { label: "LinkedIn", value: profile.linkedinLabel, href: profile.linkedin, external: true },
  { label: "GitHub", value: profile.githubLabel, href: profile.github, external: true },
  { label: "Devpost", value: profile.devpostLabel, href: profile.devpost, external: true },
  { label: "Resume", value: "Download PDF", href: profile.resume, external: true },
];

const card = "rounded-card border border-line bg-surface p-(--space-card)";
const sectionLabel = "text-label text-ink-subtle uppercase";

export default function AboutPage() {
  return (
    <Container className="pb-(--space-section) print:pb-0">
      <JsonLd data={aboutJsonLd} />
      <PageHeader title="About">
        <p data-reveal className="mt-8 max-w-2xl text-lead text-ink-muted">
          {about.intro}
        </p>
      </PageHeader>

      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <section data-reveal className={card} aria-labelledby="approach">
            <h2 id="approach" className={sectionLabel}>
              Approach
            </h2>
            <div className="mt-6 flex max-w-measure flex-col gap-4 text-prose text-ink-muted">
              {about.approach.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section
            data-reveal
            style={{ "--reveal-index": 1 } as React.CSSProperties}
            className={`${card} flex flex-col`}
            aria-labelledby="next"
          >
            <h2 id="next" className={sectionLabel}>
              Next
            </h2>
            <p className="mt-6 text-lead text-ink">{about.lookingFor}</p>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
              <Pill href={`mailto:${profile.email}`}>Email me</Pill>
              <Pill href={profile.resume} variant="outline" external>
                Resume ↗
              </Pill>
            </div>
          </section>
        </div>

        <section data-reveal className={card} aria-labelledby="education">
          <h2 id="education" className={sectionLabel}>
            Education
          </h2>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
            <div>
              <p className="text-h3 font-medium">{education.school}</p>
              <p className="mt-2 text-lead text-ink-muted">{education.degree}</p>
            </div>
            <p className="shrink-0 text-ink-muted">
              {education.start} – {education.end} · {education.location}
            </p>
          </div>
          <div className="mt-8 border-t border-line pt-8">
            <p className={sectionLabel}>Coursework</p>
            <div className="mt-4">
              <TagList items={education.coursework} />
            </div>
          </div>
        </section>

        <section aria-labelledby="skills">
          <h2 id="skills" className="sr-only">
            Skills
          </h2>
          <div className="grid gap-6 lg:grid-cols-3">
            {skills.map((group, i) => (
              <div
                key={group.label}
                data-reveal
                style={{ "--reveal-index": i } as React.CSSProperties}
                className={card}
              >
                <h3 className={sectionLabel}>{group.label}</h3>
                <div className="mt-6">
                  <TagList items={group.items} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section data-reveal className={card} aria-labelledby="contact">
          <h2 id="contact" className={sectionLabel}>
            Contact
          </h2>
          <dl className="mt-4">
            {contact.map((row) => (
              <div
                key={row.label}
                className="grid gap-1 border-b border-line py-5 pointer-coarse:py-3 last:border-b-0 sm:grid-cols-[12rem_1fr] sm:items-baseline"
              >
                <dt className="text-ink-subtle">{row.label}</dt>
                <dd>
                  <a
                    href={row.href}
                    className="inline-block text-lead break-words text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-hover) hover:decoration-accent pointer-coarse:py-2.5"
                    {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    {/* A long address may wrap after a slash. */}
                    {row.value.split(/(?<=\/)/).map((part, i) => (
                      <Fragment key={part}>
                        {i > 0 ? <wbr /> : null}
                        {part}
                      </Fragment>
                    ))}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Container>
  );
}
