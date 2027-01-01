"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { columns } from "@/components/Band";
import Container from "@/components/Container";
import { buttonClass } from "@/components/TextLink";
import type { ProjectDemo } from "@/content/projects";

/* The loader's code is only fetched once the visitor asks for the app. If it
   fails to arrive, the "Loading" text still says what is happening. */
const ThinkingOrb = dynamic(
  () =>
    import("thinking-orbs").then(
      (m) => m.ThinkingOrb,
      () => () => null,
    ),
  { ssr: false },
);

/* The app takes the full width, and needs about 28rem of height to show a full screen. */
const frameClass =
  "relative mt-10 hidden aspect-16/10 min-h-112 w-full overflow-hidden rounded-card bg-surface-2";

function LoadButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button type="button" onClick={onClick} className={`${buttonClass} whitespace-nowrap ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
        <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
      </svg>
      Load the live app
    </button>
  );
}

/**
 * A project's live app, embedded on its page. Nothing loads until the visitor
 * asks for it, so the project page stays fast. Phones, upright or sideways, have
 * no room for the embed (see the `embed` variant in globals.css). Neither does a
 * laptop zoomed far in. There `demo.phone` takes its place: a link to the app and a short written preview.
 */
export default function LiveDemo({ demo, name }: { demo: ProjectDemo; name: string }) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  // The button that loads the app unmounts itself, so hand keyboard focus to
  // the app instead of letting it fall back to <body>.
  useEffect(() => {
    const el = frame.current;
    if (!loaded || !el) return;
    // Focusing alone would scroll the frame up under the sticky header.
    // scrollIntoView keeps clear of it (scroll-padding-top in globals.css).
    el.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: "start" });
  }, [loaded]);

  return (
    <section
      aria-labelledby="live-demo"
      // Without JavaScript the embed can't load, so only the phone preview shows.
      className={`live-demo bg-surface py-14 sm:py-20 ${demo.phone ? "needs-js-embed" : "needs-js hidden embed:block"}`}
    >
      <Container>
      <div className={columns}>
        <h2 id="live-demo" className="text-display font-extrabold">
          {demo.phone ? (
            <>
              <span className="embed:hidden">Preview</span>
              <span className="hidden embed:inline">Try it</span>
            </>
          ) : (
            "Try it"
          )}
        </h2>

        <div className="min-w-0 lg:pt-2">
          {demo.phone ? (
            <div className="max-w-measure embed:hidden">
              <p className="text-lead">{demo.phone.note}</p>
              {demo.still ? (
                <Image
                  {...demo.still}
                  alt={demo.still.alt}
                  sizes="(min-width: 42rem) 38rem, 100vw"
                  className="mt-4 h-auto w-full"
                />
              ) : null}
              <a
                href={demo.src}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonClass} mt-4`}
              >
                {demo.phone.openLabel} ↗
              </a>
              <p className="mt-3 text-label text-ink-muted">
                <span className="hidden pointer-coarse:portrait:inline">{demo.phone.openNote}</span>
                <span className="pointer-coarse:portrait:hidden">{demo.phone.openNoteWide}</span>
              </p>
              <h3 className="mt-8 text-h3 font-extrabold">{demo.phone.stepsTitle}</h3>
              <ol className="mt-2 flex list-decimal flex-col gap-2 pl-5 text-ink-muted marker:font-bold marker:text-ink">
                {demo.phone.steps.map((step) => (
                  <li key={step} className="pl-1">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div className="hidden max-w-[44rem] embed:block">
            <p className="text-lead text-ink">{demo.prompt}</p>
            {demo.tips?.length ? (
              <ol className="mt-4 flex list-decimal flex-col gap-2 pl-5 text-ink-muted marker:font-bold marker:text-ink">
                {demo.tips.map((tip) => (
                  <li key={tip} className="pl-1">
                    {tip}
                  </li>
                ))}
              </ol>
            ) : null}
            {loaded || demo.still ? null : <LoadButton onClick={() => setLoaded(true)} className="mt-6" />}
          </div>
        </div>
      </div>

      {/* The picture and the app share one box, so nothing moves when the app takes over. */}
      {!loaded && demo.still ? (
        <div className={`${frameClass} embed:block`}>
          <Image
            {...demo.still}
            alt={demo.still.alt}
            sizes="(min-width: 64rem) 60rem, 100vw"
            className="size-full object-cover"
          />
          {/* In the open sky of the picture. Same colors in both themes, because the picture is always light. */}
          <LoadButton
            onClick={() => setLoaded(true)}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0c1a3e]! text-white! hover:bg-[#1a4bb0]!"
          />
        </div>
      ) : null}

      {loaded ? (
        <div ref={box} className="mt-10 hidden embed:block">
          {/* Always there and above the app, in case the app is blocked: a frame that
              stays empty looks the same from here as one that works. */}
          <p className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
            Nothing in the frame?
            <a href={demo.src} target="_blank" rel="noopener noreferrer" className={buttonClass}>
              Open the live site ↗
            </a>
          </p>
          <div className={`${frameClass} mt-4! embed:block`}>
            {ready ? null : (
              <div
                role="status"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-8 text-center text-ink-muted select-none"
              >
                <span aria-hidden="true">
                  {/* Holds still under reduced motion. The app's theme is read here
                      because the library can't tell that no attribute means light. */}
                  <ThinkingOrb
                    state="working"
                    size={64}
                    theme={document.documentElement.dataset.theme === "dark" ? "dark" : "light"}
                  />
                </span>
                <p>Loading the app…</p>
              </div>
            )}
            <iframe
              ref={frame}
              onLoad={() => setReady(true)}
              src={demo.src}
              title={`${name}: live app`}
              className="relative size-full"
              allow="autoplay; fullscreen"
              // Scripts and storage for the app itself; no navigating the portfolio away.
              sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads"
            />
          </div>
        </div>
      ) : null}
      </Container>
    </section>
  );
}
