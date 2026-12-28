import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import Figures from "@/components/Figures";
import LiveDemo from "@/components/LiveDemo";
import Pill from "@/components/Pill";
import SplitWords from "@/components/SplitWords";
import TagList from "@/components/TagList";
import { getProject, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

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

  return (
    <Container className="pb-(--space-section)">
      <article>
        <header className="pt-[clamp(3rem,8vw,6rem)] pb-[clamp(2.5rem,6vw,4rem)]">
          <Pill href="/projects" variant="outline" size="sm">
            ← Projects
          </Pill>
          {project.context ? (
            <p data-reveal className="mt-10 text-label text-ink-subtle uppercase">
              {project.context}
            </p>
          ) : null}
          <h1
            data-reveal="words"
            className={`${project.context ? "mt-4" : "mt-10"} text-h2 font-medium`}
          >
            <SplitWords text={project.name} />
          </h1>
          <p data-reveal className="mt-6 max-w-2xl text-lead text-ink-muted">
            {project.summary}
          </p>
          <div data-reveal className="mt-8">
            <TagList items={project.tech} />
          </div>
          {project.demo || project.repo ? (
            <div data-reveal className="mt-8 flex flex-wrap gap-3">
              {project.demo ? (
                <Pill href={project.demo} external>
                  Live site ↗
                </Pill>
              ) : null}
              {project.repo ? (
                <Pill href={project.repo} variant="outline" external>
                  Source on GitHub ↗
                </Pill>
              ) : null}
            </div>
          ) : null}
        </header>

        {project.liveDemo ? <LiveDemo demo={project.liveDemo} name={project.name} /> : null}

        {lead ? (
          <figure data-reveal className="mb-6 overflow-hidden rounded-card border border-line bg-surface">
            <Image
              src={lead.src}
              alt={lead.alt}
              width={lead.width}
              height={lead.height}
              sizes="(min-width: 80rem) 76rem, 100vw"
              loading="eager"
              className="h-auto w-full"
            />
          </figure>
        ) : null}

        <div
          data-reveal
          className="rounded-card border border-line bg-surface p-8 sm:p-10"
        >
          <ul className="flex flex-col gap-5">
            {project.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-4 text-ink-muted">
                <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-accent" />
                <span className="max-w-3xl">
                  <Figures text={bullet} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        {rest.length ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {rest.map((image, i) => (
              <figure
                key={image.src}
                data-reveal
                style={{ "--reveal-index": i } as React.CSSProperties}
                className="overflow-hidden rounded-card border border-line bg-surface"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 48rem) 38rem, 100vw"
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
