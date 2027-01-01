import type { Metadata } from "next";
import Feature, { Features } from "@/components/Feature";
import Figures from "@/components/Figures";
import { ProjectPicture } from "@/components/Pictures";
import Strip from "@/components/scene/Strip";
import TextLink from "@/components/TextLink";
import Words from "@/components/Words";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "An early-literacy app for the Boys & Girls Club, a Monte Carlo portfolio risk engine, and a web-based reinforcement learning experiment.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <Strip view="projects" title="Projects" />
      <div className="py-14 sm:py-20">
        <Features>
          {projects.map((project) => (
            <Feature
              key={project.slug}
              heading="h2"
              title={project.name}
              href={`/projects/${project.slug}`}
              meta={[project.context?.replace(" · ", ", "), project.dates?.replaceAll(" ", "\u00a0")]}
              picture={<ProjectPicture project={project} />}
              links={
                <>
                  <TextLink href={`/projects/${project.slug}`}>{project.riskDemo ? "Try the risk demo" : project.caseStudy ? "How it was built" : "About the task"}</TextLink>
                  {project.demo ? <TextLink href={project.demo}>Live app ↗</TextLink> : null}
                  {project.repo ? <TextLink href={project.repo}>Source on GitHub ↗</TextLink> : null}
                </>
              }
            >
              <p>
                <Words>{project.summary}</Words>
              </p>
              <p>
                <Figures {...project.result} />
              </p>
              <p className="text-label font-semibold text-ink">{project.tech.join(", ")}</p>
            </Feature>
          ))}
        </Features>
      </div>
    </>
  );
}
