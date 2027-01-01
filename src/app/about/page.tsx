import type { Metadata } from "next";
import { Fragment } from "react";
import Container from "@/components/Container";
import CopyEmail from "@/components/CopyEmail";
import JsonLd from "@/components/JsonLd";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/Section";
import { linkClass } from "@/components/TextLink";
import { about } from "@/content/about";
import { education } from "@/content/education";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { pageMetadata } from "@/lib/metadata";
import { aboutJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Nakul Iyer is a Computer Engineering student at Purdue University. Coursework, technical skills, and contact details.",
  path: "/about",
});

const contact = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "Phone", value: profile.phone, href: profile.phoneHref },
  { label: "LinkedIn", value: profile.linkedinLabel, href: profile.linkedin, external: true },
  { label: "GitHub", value: profile.githubLabel, href: profile.github, external: true },
  { label: "Devpost", value: profile.devpostLabel, href: profile.devpost, external: true },
];

/** A term in the left of a section's content, with its detail beside it. */
const pair = "grid items-baseline gap-x-4 gap-y-1 sm:gap-x-6";

export default function AboutPage() {
  return (
    <Container>
      <JsonLd data={aboutJsonLd} />
      <PageHeader title="About" car="coupe">
        <p className="mt-4 max-w-measure text-lead text-ink-muted">{about.intro}</p>
      </PageHeader>

      <Section headingId="approach" heading="Approach">
        <div className="flex max-w-measure flex-col gap-4 text-ink-muted">
          {about.approach.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>

      <Section headingId="next" heading="Next">
        <p className="max-w-measure text-ink-muted">{about.lookingFor}</p>
      </Section>

      <Section headingId="education" heading="Education">
        <p className="text-h3 font-medium">{education.school}</p>
        <p>{education.degree}</p>
        <p className="text-ink-muted">
          {education.start} – {education.end} · {education.location}
        </p>
        <h3 className="mt-6 font-medium">Coursework</h3>
        <ul className="mt-2 grid max-w-measure gap-x-6 text-ink-muted sm:grid-cols-2">
          {education.coursework.map((course) => (
            <li key={course}>{course}</li>
          ))}
        </ul>
      </Section>

      <Section headingId="skills" heading="Skills">
        <dl className="flex flex-col gap-4">
          {skills.map((group) => (
            <div key={group.label} className={`${pair} sm:grid-cols-[7rem_minmax(0,1fr)]`}>
              <dt className="font-medium">{group.label}</dt>
              <dd className="text-ink-muted">{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="contact" headingId="contact-heading" heading="Contact">
        <dl className="flex flex-col gap-2">
          {contact.map((row) => (
            <div key={row.label} className={`${pair} grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)]`}>
              <dt className="text-ink-subtle">{row.label}</dt>
              <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={row.href}
                  className={`${linkClass} min-w-0 break-words`}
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
                {row.label === "Email" ? <CopyEmail email={profile.email} /> : null}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </Container>
  );
}
