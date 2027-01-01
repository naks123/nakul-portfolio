import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ParkedCar } from "@/components/cars/PixelCar";
import CaseStudy from "@/components/CaseStudy";
import Container from "@/components/Container";
import Section from "@/components/Section";
import Figures from "@/components/Figures";
import JsonLd from "@/components/JsonLd";
import LiveDemo from "@/components/LiveDemo";
import RiskDemoLoader from "@/components/RiskDemoLoader";
import TextLink, { linkClass } from "@/components/TextLink";
import { getProject, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import { projectJsonLd } from "@/lib/structured-data";

type Params = { params: Promise<{ slug: string }> };

// Unknown slugs get the full 404 page (with nav) instead of an empty shell.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) return {};

  return pageMetadata({
    title: project.name,
    description: project.summary,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) notFound();

  const [lead, ...rest] = project.images ?? [];
  // No-break spaces keep the dates on one line.
  const eyebrow = [project.context, project.dates?.replaceAll(" ", "\u00a0")].filter(Boolean).join(" · ");

  return (
    <Container>
      <JsonLd data={projectJsonLd(project)} />
      <article>
        <header
          // A screenshot has no hairline of its own for the car to stand on.
          className={`relative pt-10 pb-14 sm:pt-12 ${lead && !project.liveDemo && !project.riskDemo ? "mb-(--space-section) border-b border-line" : ""}`}
        >
          <Link href="/projects" className={`${linkClass} text-label`}>
            ← Projects
          </Link>
          <h1 className="mt-8 max-w-3xl text-title font-medium">{project.name}</h1>
          {eyebrow ? <p className="mt-3 text-label text-ink-subtle">{eyebrow}</p> : null}
          <p className="mt-4 max-w-measure text-lead text-ink-muted">{project.summary}</p>
          <p className="mt-3 text-label text-ink-subtle">{project.tech.join(", ")}</p>
          {project.demo || project.repo ? (
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {project.demo ? <TextLink href={project.demo}>Live app ↗</TextLink> : null}
              {project.repo ? <TextLink href={project.repo}>Source on GitHub ↗</TextLink> : null}
            </p>
          ) : null}
          <ParkedCar id={project.car} />
        </header>

        {project.liveDemo ? <LiveDemo demo={project.liveDemo} name={project.name} /> : null}
        {project.riskDemo ? <RiskDemoLoader /> : null}

        {lead ? (
          <figure className="mb-(--space-section) overflow-hidden rounded-card border border-line">
            <Image
              src={lead.src}
              alt={lead.alt}
              width={lead.width}
              height={lead.height}
              sizes="(min-width: 64rem) 60rem, 100vw"
              loading="eager"
              className="h-auto w-full"
            />
          </figure>
        ) : null}

        {project.caseStudy ? (
          <CaseStudy study={project.caseStudy} />
        ) : project.bullets?.length ? (
          <Section headingId="details" heading="Details">
            <ul className="flex max-w-measure flex-col gap-4 text-ink-muted">
              {project.bullets.map((bullet) => (
                <li key={bullet}>
                  <Figures text={bullet} />
                </li>
              ))}
            </ul>
          </Section>
        ) : null}

        {rest.length ? (
          <div className="grid gap-6 pb-(--space-section) md:grid-cols-2">
            {rest.map((image) => (
              <figure key={image.src} className="overflow-hidden rounded-card border border-line">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 48rem) 30rem, 100vw"
                  className="h-auto w-full"
                />
              </figure>
            ))}
          </div>
        ) : null}
      </article>
    </Container>
  );
}
