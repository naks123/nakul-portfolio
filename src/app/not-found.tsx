import type { Metadata } from "next";
import Container from "@/components/Container";
import Strip from "@/components/scene/Strip";
import TextLink from "@/components/TextLink";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist. Head back to the home page.",
};

export default function NotFound() {
  return (
    <>
      <Strip view="missing" title="Page not found">
        <p className="mt-2 text-lead font-semibold">Error 404</p>
      </Strip>
      <Container className="py-14 sm:py-20">
        <p className="max-w-[44rem] text-[1.375rem] leading-[1.4] font-semibold sm:text-[1.75rem]">
          The link may be old or mistyped. My projects and experience are a good place to start.
        </p>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
          <TextLink href="/projects">Projects</TextLink>
          <TextLink href="/experience">Experience</TextLink>
          <TextLink href="/">Back home</TextLink>
        </p>
      </Container>
    </>
  );
}
