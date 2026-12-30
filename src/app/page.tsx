import type { Metadata } from "next";
import { TONES } from "@/components/AccentMark";
import Container from "@/components/Container";
import GitHubPreview from "@/components/GitHubPreview";
import HeroBlobs from "@/components/HeroBlobs";
import JsonLd from "@/components/JsonLd";
import Marquee from "@/components/Marquee";
import Pill from "@/components/Pill";
import ProjectCard, { projectGridClass } from "@/components/ProjectCard";
import SocialLinks from "@/components/SocialLinks";
import SplitWords from "@/components/SplitWords";
import Timeline from "@/components/Timeline";
import { about } from "@/content/about";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import { pageMetadata } from "@/lib/metadata";
import { siteDescription } from "@/lib/site";
import { homeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({ description: siteDescription, path: "/" });

// Languages and libraries only. The full list, with tools, is on /about.
const stack = skills.filter((group) => group.label !== "Tools").flatMap((group) => group.items);

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd} />

      {/* Hero. overflow-x-clip (not hidden) keeps the blobs from widening the
          page while still letting the GitHub hover card overflow vertically. */}
      <section className="overflow-x-clip">
        <Container className="grid items-center gap-10 pt-[clamp(3.5rem,9vw,7rem)] pb-[clamp(3rem,8vw,6rem)] lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 data-reveal="words" className="text-display font-medium">
              <SplitWords text={profile.name} />
            </h1>
            <div
              data-reveal
              style={{ "--reveal-index": 2 } as React.CSSProperties}
              className="mt-7 max-w-[34rem] sm:mt-9"
            >
              <p className="text-lead text-ink">{profile.intro}</p>
              <p className="mt-4 text-ink-muted">{profile.proof}</p>
            </div>
            <div
              data-reveal
              style={{ "--reveal-index": 4 } as React.CSSProperties}
              className="mt-8 flex flex-wrap items-center gap-5 sm:mt-10"
            >
              <Pill href="/projects">See my projects</Pill>
              <SocialLinks variant="circle" githubPreview={<GitHubPreview />} />
            </div>
          </div>
          <HeroBlobs />
        </Container>
      </section>

      <section className="border-t border-line py-(--space-section)">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 data-reveal="words" className="text-h2 font-medium">
              <SplitWords text="Experience" />
            </h2>
            <div data-reveal>
              <Pill href="/experience" variant="outline">
                All experience
              </Pill>
            </div>
          </div>
          <Timeline items={experience} />
        </Container>
      </section>

      <section className="pb-(--space-section)">
        <Container>
          <h2 data-reveal="words" className="text-h2 font-medium">
            <SplitWords text="Projects" />
          </h2>
          <div className={`mt-12 sm:mt-16 ${projectGridClass(projects.length)}`}>
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                tone={TONES[(i + 1) % TONES.length]}
                index={i}
                featured={i === 0 && projects.length % 2 === 1}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* Below the evidence, and it doubles as the rule above Contact. */}
      <Marquee items={stack} label="Tech stack" />

      <section id="contact" className="py-(--space-section)">
        <Container className="flex flex-col items-start gap-8">
          <h2 data-reveal="words" className="text-h2 font-medium">
            <SplitWords text="Contact" />
          </h2>
          <p data-reveal className="max-w-measure text-lead text-ink-muted">
            {about.lookingFor}
          </p>
          <div data-reveal className="flex flex-wrap gap-3">
            <Pill href={`mailto:${profile.email}`}>{profile.email}</Pill>
            <Pill href={profile.resume} variant="outline" external>
              Resume ↗
            </Pill>
            <Pill href={profile.linkedin} variant="outline" external>
              LinkedIn ↗
            </Pill>
            <Pill href={profile.github} variant="outline" external>
              GitHub ↗
            </Pill>
          </div>
        </Container>
      </section>
    </>
  );
}
