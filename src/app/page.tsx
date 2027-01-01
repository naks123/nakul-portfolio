import type { Metadata } from "next";
import CarStage from "@/components/cars/CarStage";
import Container from "@/components/Container";
import CopyEmail from "@/components/CopyEmail";
import GitHubPreview from "@/components/GitHubPreview";
import JsonLd from "@/components/JsonLd";
import { ExperienceRows, ProjectRows } from "@/components/Rows";
import Section from "@/components/Section";
import SocialLinks from "@/components/SocialLinks";
import TextLink, { linkClass } from "@/components/TextLink";
import { about } from "@/content/about";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { siteDescription } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({ description: siteDescription, path: "/" });

const sectionHead = "flex flex-wrap items-baseline justify-between gap-4 pb-4";

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd} />

      <Container>
        {/* Above the car canvas, which reaches up to just under these links. */}
        <section className="relative z-10 pt-10 pb-4 sm:pt-12">
          <h1 className="text-title font-medium">{profile.name}</h1>
          <div className="mt-4 max-w-measure">
            <p className="text-lead text-ink">{profile.intro}</p>
            <p className="mt-2 text-ink-muted">{profile.proof}</p>
          </div>
          <SocialLinks className="mt-4" githubPreview={<GitHubPreview />} />
        </section>
      </Container>

      {/* The road runs the full width of the window, outside the column. */}
      <CarStage />

      <Container>
        <section aria-labelledby="experience" className="pt-14">
          <div className={sectionHead}>
            <h2 id="experience" className="text-h2 font-medium">
              Experience
            </h2>
            <TextLink href="/experience">All experience</TextLink>
          </div>
          <ExperienceRows items={experience} />
        </section>

        <section aria-labelledby="projects" className="pt-(--space-section)">
          <div className={sectionHead}>
            <h2 id="projects" className="text-h2 font-medium">
              Projects
            </h2>
            <TextLink href="/projects">All projects</TextLink>
          </div>
          <ProjectRows items={projects} />
        </section>

        <Section id="contact" headingId="contact-heading" heading="Contact">
          <p className="max-w-measure text-lead">{about.lookingFor}</p>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <a href={`mailto:${profile.email}`} className={linkClass}>
              {profile.email}
            </a>
            <CopyEmail email={profile.email} />
          </p>
          <p className="mt-2 flex flex-wrap gap-x-5">
            <TextLink href={profile.linkedin}>LinkedIn ↗</TextLink>
            <TextLink href={profile.github}>GitHub ↗</TextLink>
          </p>
        </Section>
      </Container>
    </>
  );
}
