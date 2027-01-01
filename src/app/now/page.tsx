import type { Metadata } from "next";
import Container from "@/components/Container";
import Layer from "@/components/scene/Layer";
import Strip from "@/components/scene/Strip";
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
    <>
      <Strip view="now" title="Now">
        <p className="mt-2 max-w-[36rem] text-lead font-semibold">{now.intro}</p>
        <p className="mt-1">Updated {now.updated}</p>
      </Strip>

      <Container className="lane-page">
        {/* A road down the page. The van keeps its place in the window, so it drives along as you read. */}
        <div className="lane" aria-hidden="true">
          <Layer name="van-top" />
        </div>
        <div className="flex flex-col gap-16 py-14 sm:gap-24 sm:py-24 print:gap-0">
          {now.items.map((item, i) => (
            <section key={item.label} aria-labelledby={`now-${i}`} className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <h2 id={`now-${i}`} className="text-display font-extrabold">
                {item.label}
              </h2>
              <div className="lg:pt-2">
                <p className="text-lead">{item.text}</p>
                <p className="mt-3">
                  <TextLink href={item.href}>{item.linkLabel}</TextLink>
                </p>
              </div>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
