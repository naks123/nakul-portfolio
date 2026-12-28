"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectDemo } from "@/content/projects";

/**
 * A project's live app, embedded on its page. Nothing loads until the visitor
 * asks for it, so the project page stays fast. On phones the embed would be
 * too small to use, so the section is hidden there; the project page's
 * "Live site" link already opens the app.
 */
export default function LiveDemo({ demo, name }: { demo: ProjectDemo; name: string }) {
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [slow, setSlow] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);

  // The button that loads the app unmounts itself, so hand keyboard focus to
  // the app instead of letting it fall back to <body>.
  useEffect(() => {
    // preventScroll: focusing would otherwise scroll the frame up under the sticky nav.
    if (loaded) frame.current?.focus({ preventScroll: true });
  }, [loaded]);

  // A hung request never fires onLoad; after 10s offer the app in a new tab.
  useEffect(() => {
    if (!loaded || ready) return;
    const timer = setTimeout(() => setSlow(true), 10_000);
    return () => clearTimeout(timer);
  }, [loaded, ready]);

  return (
    <section aria-labelledby="live-demo" className="mb-6 hidden sm:block">
      <h2 id="live-demo" className="text-label text-ink-subtle uppercase">
        Try it
      </h2>

      <div
        // Tall enough to use the app (it needs ~28rem to show a full screen).
        className="mt-4 h-[clamp(28rem,62vw,38rem)] overflow-hidden rounded-card border border-line bg-surface"
      >
        {loaded ? (
          <div className="relative size-full">
            {ready ? null : (
              <div
                role="status"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 p-8 text-center text-ink-muted select-none"
              >
                <p>Loading the app…</p>
                {slow ? (
                  <a
                    href={demo.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-hover) hover:decoration-accent"
                  >
                    Taking a while? Open it in a new tab ↗
                  </a>
                ) : null}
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

      {demo.tips?.length ? (
        // Steps in order, so they are numbered.
        <ol className="mt-4 grid grid-cols-3 gap-x-6 gap-y-2 text-sm text-ink-muted">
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
