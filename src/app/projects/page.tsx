import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { ProjectRows } from "@/components/Rows";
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
    <Container>
      <PageHeader title="Projects" car="rally" />
      <ProjectRows items={projects} heading="h2" detailed />
    </Container>
  );
}
