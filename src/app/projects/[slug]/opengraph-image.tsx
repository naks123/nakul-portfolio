import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

/* One card per project, with alt text naming the project. An unknown slug gets
   no image metadata, and its image URL returns 404 like the page does. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
  const project = getProject(params.slug);
  if (!project) return [];

  return [
    {
      id: "card",
      alt: `${project.name} · Nakul Iyer`,
      size: ogSize,
      contentType: ogContentType,
    },
  ];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return renderOgImage({
    eyebrow: "Project · Nakul Iyer",
    title: project.name,
    subtitle: project.summary,
  });
}
