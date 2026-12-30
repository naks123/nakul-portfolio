import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { now } from "@/content/now";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Now",
  description: "What Nakul Iyer is working on right now: research, Lit Labs, Hack the Future, and side projects.",
  path: "/now",
});

export default function NowPage() {
  return (
    <Container className="pb-(--space-section)">
      <PageHeader title="Now">
        <p data-reveal className="mt-8 max-w-2xl text-lead text-ink-muted">
          {now.intro}
        </p>
        <p data-reveal className="mt-4 text-label text-ink-subtle uppercase">
          Updated {now.updated}
        </p>
      </PageHeader>

      <ol className="flex flex-col gap-6">
        {now.items.map((item, i) => (
          <li
            key={item.label}
            data-reveal
            style={{ "--reveal-index": i } as React.CSSProperties}
            className="grid gap-4 rounded-card border border-line bg-surface p-(--space-card) sm:grid-cols-[12rem_1fr] sm:gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16"
          >
            <h2 className="text-label text-ink-subtle uppercase sm:pt-2">{item.label}</h2>
            <div>
              <p className="max-w-measure text-prose text-ink-muted">{item.text}</p>
              {item.href ? (
                <Link
                  href={item.href}
                  className="mt-5 inline-block text-ink pointer-coarse:mt-2 pointer-coarse:py-2.5 underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-hover) hover:decoration-accent"
                >
                  {item.linkLabel ?? "More"} →
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </Container>
  );
}
