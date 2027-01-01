import type { Metadata } from "next";
import PixelCar from "@/components/cars/PixelCar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import TextLink from "@/components/TextLink";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist. Head back to the home page.",
};

export default function NotFound() {
  return (
    <Container className="pb-(--space-section)">
      <PageHeader title="Page not found">
        <p className="mt-4 text-label text-ink-subtle">Error 404</p>
        <p className="mt-2 max-w-measure text-lead text-ink-muted">
          The link may be old or mistyped. My projects and experience are a good place to start.
        </p>
      </PageHeader>
      {/* The car stopped partway along the road. */}
      <div className="border-b border-line-strong pl-[30%]">
        <PixelCar id="van" className="block h-auto w-32" />
      </div>
      <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        <TextLink href="/projects">Projects</TextLink>
        <TextLink href="/experience">Experience</TextLink>
        <TextLink href="/">Back home</TextLink>
      </p>
    </Container>
  );
}
