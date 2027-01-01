import type { Metadata } from "next";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import Section from "@/components/Section";
import TextLink from "@/components/TextLink";
import { now } from "@/content/now";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Now",
  description: "What Nakul Iyer is working on right now: research, Lit Labs, Hack the Future, and side projects.",
  path: "/now",
});

export default function NowPage() {
  return (
    <Container>
      <PageHeader title="Now" car="van">
        <p className="mt-4 max-w-2xl text-lead text-ink-muted">{now.intro}</p>
        <p className="mt-2 text-label text-ink-subtle">Updated {now.updated}</p>
      </PageHeader>

      {now.items.map((item, i) => (
        <Section key={item.label} headingId={`now-${i}`} heading={item.label}>
          <p className="max-w-measure text-ink-muted">{item.text}</p>
          {item.href ? (
            <p className="mt-3">
              <TextLink href={item.href}>{item.linkLabel ?? "More"}</TextLink>
            </p>
          ) : null}
        </Section>
      ))}
    </Container>
  );
}
