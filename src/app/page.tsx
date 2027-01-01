import type { Metadata } from "next";
import Container from "@/components/Container";
import CopyEmail from "@/components/CopyEmail";
import Figures from "@/components/Figures";
import GitHubPreview from "@/components/GitHubPreview";
import JsonLd from "@/components/JsonLd";
import DriveScene from "@/components/scene/DriveScene";
import RoadOut from "@/components/scene/RoadOut";
import SocialLinks from "@/components/SocialLinks";
import TextLink from "@/components/TextLink";
import Words from "@/components/Words";
import Work from "@/components/Work";
import Link from "next/link";
import { about } from "@/content/about";
import { experience, experienceAnchor } from "@/content/experience";
import { profile } from "@/content/profile";
import { pageMetadata } from "@/lib/metadata";
import { siteDescription } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({ description: siteDescription, path: "/" });

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd} />

      <section aria-labelledby="name" className="drive-hero on-sky">
        {/* Before the scene, so that the keyboard gets to these links first. Only as wide as the text, so that the car under it can be pressed. */}
        <Container className="pointer-events-none relative z-1">
          <div className="hero-words sky-words pointer-events-auto pt-5 md:pt-7">
            <h1 id="name" className="text-hero font-extrabold">
              {profile.name}
            </h1>
            <p className="mt-3 text-[1.25rem] leading-[1.4] font-semibold text-balance max-[23rem]:text-[1.125rem] md:text-[1.5625rem] min-[105rem]:text-[1.875rem]">
              {profile.intro}
            </p>
            <SocialLinks className="mt-4 font-semibold pointer-coarse:mt-2" githubPreview={<GitHubPreview />} />
          </div>
        </Container>
        <DriveScene />
      </section>

      <section aria-labelledby="projects" className="pt-12 pb-20 sm:pb-28 lg:pt-16">
        <Container>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-3 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-baseline lg:pb-14">
            <h2 id="projects" className="text-display font-extrabold">
              Work
            </h2>
            <p className="max-w-[44rem] text-lead text-ink-muted">{profile.proof}</p>
          </div>
        </Container>
        <Work />
      </section>

      <section aria-labelledby="experience" className="bg-surface py-16 sm:py-24">
        <Container>
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h2 id="experience" className="min-w-0 text-display font-extrabold">
              Experience
            </h2>
            <TextLink href="/experience">All experience</TextLink>
          </div>
          <ol className="mt-10 flex flex-col gap-12">
            {experience.map((item) => (
              <li key={item.org} className="grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] print:break-inside-avoid">
                <div>
                  <h3 className="text-h2 font-extrabold">
                    <Link
                      href={`/experience#${experienceAnchor(item)}`}
                      className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors duration-(--duration-hover) hover:text-accent hover:decoration-accent"
                    >
                      {item.role}
                    </Link>
                  </h3>
                  <p className="mt-1 font-semibold text-ink-muted tabular-nums">
                    {item.start} – {item.end}
                  </p>
                </div>
                <div className="max-w-[44rem]">
                  <p className="text-h3 font-bold lg:mt-[0.3rem]">{item.org}</p>
                  <p className="mt-2 text-ink-muted">
                    <Words>{item.summary}</Words>
                  </p>
                  <p className="mt-2 text-ink-muted">
                    <Figures {...item.result} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section id="contact" aria-labelledby="contact-heading" className="road-out on-sky">
        <RoadOut />
        <Container className="relative pt-16 pb-4 sm:pt-20">
          <div className="sky-words">
          <h2 id="contact-heading" className="text-display font-extrabold">
            Contact
          </h2>
          <p className="mt-3 max-w-[36rem] text-lead font-semibold">{about.lookingFor}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={`mailto:${profile.email}`}
              className="min-w-0 text-[1.375rem] font-extrabold wrap-anywhere underline decoration-line-strong decoration-2 underline-offset-6 transition-colors duration-(--duration-hover) hover:decoration-accent sm:text-[2rem]"
            >
              {profile.email}
            </a>
            <CopyEmail email={profile.email} />
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 font-semibold">
            <TextLink href={profile.linkedin}>LinkedIn ↗</TextLink>
            <TextLink href={profile.github}>GitHub ↗</TextLink>
          </p>
          </div>
        </Container>
      </section>
    </>
  );
}
