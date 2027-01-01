import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Band, { FactBand } from "@/components/Band";
import CaseStudy, { sectionId } from "@/components/CaseStudy";
import Container from "@/components/Container";
import Figures from "@/components/Figures";
import JsonLd from "@/components/JsonLd";
import LiveDemo from "@/components/LiveDemo";
import { ProjectPicture } from "@/components/Pictures";
import RiskDemoLoader from "@/components/RiskDemoLoader";
import Strip from "@/components/scene/Strip";
import { projectView } from "@/components/scene/views";
import TextLink, { linkClass } from "@/components/TextLink";
import Words from "@/components/Words";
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

  const { liveDemo, riskDemo, caseStudy, bullets, card } = project;
  const sections = [
    ...(liveDemo ? [{ id: "live-demo", label: "Try it", className: liveDemo.phone ? "needs-js-embed" : "needs-js" }] : []),
    ...(riskDemo ? [{ id: "risk-demo", label: "Try it", className: undefined }] : []),
    ...(caseStudy?.sections ?? []).map(({ heading }) => ({ id: sectionId(heading), label: heading, className: undefined })),
  ];
  // No-break spaces keep the dates on one line.
  const dates = project.dates?.replaceAll(" ", "\u00a0");

  return (
    <article>
      <JsonLd data={projectJsonLd(project)} />
      <Strip
        view={projectView(project.slug)}
        title={project.name}
        above={
          <p className="mb-2">
            <Link href="/projects" className={`${linkClass} text-label font-semibold`}>
              ← Projects
            </Link>
          </p>
        }
      >
        {project.context ? <p className="mt-2 text-lead font-semibold">
            <Words>{project.context.replace(" · ", ", ")}</Words>
          </p> : null}
        {dates ? <p className="font-semibold">{dates}</p> : null}
      </Strip>

      <Container className="grid gap-x-16 gap-y-6 py-12 sm:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <p className="text-[1.375rem] leading-[1.4] font-semibold text-pretty sm:text-[1.75rem]">
          <Words>{project.summary}</Words>
        </p>
        <div className="lg:pt-1.5">
          <p className="text-ink-muted">{project.tech.join(", ")}</p>
          {project.demo || project.repo ? (
            <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
              {project.demo ? <TextLink href={project.demo}>Live app ↗</TextLink> : null}
              {project.repo ? <TextLink href={project.repo}>Source on GitHub ↗</TextLink> : null}
            </p>
          ) : null}
        </div>
        {sections.length > 2 ? (
          <nav aria-label="On this page" className="print:hidden lg:col-span-2">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {sections.map(({ id, label, className }) => (
                <li key={id} className={className}>
                  <a href={`#${id}`} className={`${linkClass} font-semibold`}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </Container>

      {liveDemo ? <LiveDemo demo={liveDemo} name={project.name} /> : null}
      {riskDemo ? <RiskDemoLoader /> : null}
      {/* The live app is its own picture. */}
      {liveDemo ? null : <ProjectPicture project={project} wide />}
      <FactBand facts={card.facts} />

      {caseStudy ? <CaseStudy study={caseStudy} /> : null}
      {bullets?.length ? (
        <Band headingId="details" heading="Details">
          <ul className="flex max-w-[44rem] flex-col gap-5 text-lead">
            {bullets.map(({ text, figure }) => (
              <li key={text}>
                <Figures text={text} figures={figure ? [figure] : []} />
              </li>
            ))}
          </ul>
        </Band>
      ) : null}
    </article>
  );
}
