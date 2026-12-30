import type { Metadata } from "next";
import { TONES } from "@/components/AccentMark";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import ProjectCard, { projectGridClass } from "@/components/ProjectCard";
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
    <Container className="pb-(--space-section) print:pb-0">
      <PageHeader title="Projects" />
      <div className={projectGridClass(projects.length)}>
        {projects.map((project, i) => (
          <ProjectCard
            key={project.slug}
            project={project}
            tone={TONES[(i + 1) % TONES.length]}
            index={i}
            featured={i === 0 && projects.length % 2 === 1}
            heading="h2"
          />
        ))}
      </div>
    </Container>
  );
}
