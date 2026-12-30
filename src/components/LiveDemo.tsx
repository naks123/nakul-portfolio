"use client";

import { useEffect, useRef, useState } from "react";
import { pillClass } from "@/components/Pill";
import type { ProjectDemo } from "@/content/projects";

/**
 * A project's live app, embedded on its page. Nothing loads until the visitor
 * asks for it, so the project page stays fast. Phones, upright or sideways, have
 * no room for the embed (see the `embed` variant in globals.css), so there
 * `demo.phone` takes its place: a link to the app and a short written preview.
 */
export default function LiveDemo({ demo, name }: { demo: ProjectDemo; name: string }) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // The button that loads the app unmounts itself, so hand keyboard focus to
  // the app instead of letting it fall back to <body>.
  useEffect(() => {
    // preventScroll: focusing would otherwise scroll the frame up under the sticky nav.
    if (loaded) frame.current?.focus({ preventScroll: true });
  }, [loaded]);

  // Offer the live site after 8s. Not tied to onLoad: a blocked or failed frame
  // fires it too, and a cross-origin page can't be checked.
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => setLate(true), 8_000);
    return () => clearTimeout(timer);
  }, [loaded]);

  return (
    <section
      aria-labelledby="live-demo"
      // Without JavaScript the embed can't load, so only the phone preview shows.
      className={`live-demo mb-6 ${demo.phone ? "needs-js-embed" : "needs-js hidden embed:block"}`}
    >
      <h2 id="live-demo" className="text-label text-ink-subtle uppercase">
        {demo.phone ? (
          <>
            <span className="embed:hidden">Preview</span>
            <span className="hidden embed:inline">Try it</span>
          </>
        ) : (
          "Try it"
        )}
      </h2>

      {demo.phone ? (
        <div className="mt-4 rounded-card border border-line bg-surface p-(--space-card) embed:hidden">
          <p className="max-w-measure text-prose text-ink">{demo.phone.note}</p>
          <a
            href={demo.src}
            target="_blank"
            rel="noopener noreferrer"
            className={`${pillClass()} mt-6`}
          >
            {demo.phone.openLabel} ↗
          </a>
          <p className="mt-3 max-w-measure text-sm text-ink-muted">{demo.phone.openNote}</p>
          <h3 className="mt-6 border-t border-line pt-6 font-medium">{demo.phone.stepsTitle}</h3>
          <ol className="mt-4 flex max-w-measure list-decimal flex-col gap-2 pl-5 text-ink-muted marker:font-semibold marker:text-ink">
            {demo.phone.steps.map((step) => (
              <li key={step} className="pl-1">
                {step}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div
        // Tall enough to use the app (it needs ~28rem to show a full screen).
        className="mt-4 hidden h-[clamp(28rem,62vw,38rem)] overflow-hidden rounded-card border border-line bg-surface embed:block"
      >
        {loaded ? (
          <div className="relative size-full">
            {ready ? null : (
              <div
                role="status"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-8 text-center text-ink-muted select-none"
              >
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
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-6 p-8 text-center">
            <p className="max-w-md text-lead text-ink-muted">{demo.prompt}</p>
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="inline-flex items-center justify-center gap-2 rounded-pill bg-ink px-6 py-3 text-[0.9375rem] font-medium text-bg transition-colors duration-(--duration-hover) hover:bg-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
              </svg>
              Load the live app
            </button>
          </div>
        )}
      </div>

      {late ? (
        <p className="mt-3 hidden text-sm text-ink-muted embed:block">
          Blank or stuck?{" "}
          <a
            href={demo.src}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-hover) hover:decoration-accent"
          >
            Open the live site ↗
          </a>
        </p>
      ) : null}

      {demo.tips?.length ? (
        // Steps in order, so they are numbered.
        <ol className="mt-4 hidden grid-cols-3 gap-x-6 gap-y-2 text-sm text-ink-muted embed:grid">
          {demo.tips.map((tip, i) => (
            <li key={tip} className="flex gap-2">
              <span aria-hidden="true" className="font-semibold text-ink">
                {i + 1}.
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
