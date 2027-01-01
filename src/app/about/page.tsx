import type { Metadata } from "next";
import { Fragment } from "react";
import Band from "@/components/Band";
import Container from "@/components/Container";
import CopyEmail from "@/components/CopyEmail";
import JsonLd from "@/components/JsonLd";
import RoadOut from "@/components/scene/RoadOut";
import Strip from "@/components/scene/Strip";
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

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <Strip view="about" title="About">
        <p className="mt-2 max-w-[36rem] text-lead font-semibold">{about.intro}</p>
      </Strip>

      <Band headingId="approach" heading="Approach">
        <div className="flex max-w-[44rem] flex-col gap-5 text-lead">
          {about.approach.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Band>

      <Band headingId="education" heading="Education" tone="panel">
        <p className="text-h2 font-extrabold">{education.school}</p>
        <p className="mt-1 text-lead font-semibold">{education.degree}</p>
        <p className="font-semibold">
          {education.start} – {education.end}, {education.location}
        </p>
        <h3 className="mt-8 text-h3 font-extrabold">Coursework</h3>
        <ul className="mt-2 grid max-w-[44rem] gap-x-10 gap-y-1 sm:grid-cols-2">
          {education.coursework.map((course) => (
            <li key={course}>{course}</li>
          ))}
        </ul>
      </Band>

      <Band headingId="skills" heading="Skills">
        <dl className="grid gap-x-12 gap-y-8 sm:grid-cols-3">
          {skills.map((group) => (
            <div key={group.label}>
              <dt className="text-h3 font-extrabold">{group.label}</dt>
              <dd className="mt-2 text-ink-muted">
                <ul className="flex flex-wrap gap-x-4 sm:flex-col">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Band>

      <section id="contact" aria-labelledby="contact-heading" className="road-out on-sky">
        <RoadOut />
        <Container className="relative pt-16 pb-4 sm:pt-20">
          <div className="sky-words">
          <h2 id="contact-heading" className="text-display font-extrabold">
            Contact
          </h2>
          <p className="mt-3 max-w-[36rem] text-lead font-semibold">{about.lookingFor}</p>
          <dl className="mt-6 flex flex-col gap-2 pointer-coarse:gap-0">
            {contact.map((row) => (
              <div key={row.label} className="flex flex-wrap items-baseline gap-x-6">
                <dt className="w-[5.5rem]">{row.label}</dt>
                <dd className="flex min-w-0 flex-[1_1_12rem] flex-wrap items-center gap-x-4 gap-y-1">
                  <a
                    href={row.href}
                    className={`${linkClass} min-w-0 font-semibold wrap-anywhere`}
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
          </div>
        </Container>
      </section>
    </>
  );
}
