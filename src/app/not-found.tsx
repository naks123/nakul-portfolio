import type { Metadata } from "next";
import Container from "@/components/Container";
import Pill from "@/components/Pill";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist. Head back to the home page.",
};

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-8 py-(--space-section)">
      <p className="text-label text-ink-subtle uppercase">Error 404</p>
      <h1 className="text-display font-medium">Page not found</h1>
      <p className="max-w-measure text-lead text-ink-muted">
        The link may be old or mistyped. My projects and experience are a good place to start.
      </p>
      <div className="flex flex-wrap gap-3">
        <Pill href="/projects">Projects</Pill>
        <Pill href="/experience" variant="outline">
          Experience
        </Pill>
        <Pill href="/" variant="outline">
          ← Back home
        </Pill>
      </div>
    </Container>
  );
}
