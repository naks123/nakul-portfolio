"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const clientReduced = () => window.matchMedia(REDUCED).matches;
const serverReduced = () => false;

function Asterisk() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[0.7em] shrink-0 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    >
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
    </svg>
  );
}

/* The list renders twice so the loop is seamless; the copy is aria-hidden so
   screen readers hear it once. Auto-motion can be paused (hover, or the
   button, which also covers touch and keyboard, and stops the hero blobs). CSS in globals.css turns
   the whole thing into a static, swipeable row under reduced motion. */
export default function Marquee({ items, label }: { items: string[]; label: string }) {
  const [paused, setPaused] = useState(false);
  // Without motion the strip scrolls sideways, so the keyboard must reach it.
  const reduced = useSyncExternalStore(subscribeReduced, clientReduced, serverReduced);
  const stripRef = useRef<HTMLDivElement>(null);

  // A strip the visitor swiped while it was still would start the loop off-centre.
  useEffect(() => {
    if (!reduced && stripRef.current) stripRef.current.scrollLeft = 0;
  }, [reduced]);

  const row = (hidden: boolean) => (
    <ul className="marquee-copy shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li
          key={item}
          className="flex items-center gap-8 pr-8 text-lead font-medium whitespace-nowrap text-ink"
        >
          {item}
          <Asterisk />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label={label}
      data-paused={paused ? "true" : "false"}
      className="flex items-center border-y border-line"
    >
      <div
        ref={stripRef}
        className="marquee min-w-0 flex-1 py-7"
        {...(reduced ? { tabIndex: 0, role: "group", "aria-label": `${label}, scrollable` } : {})}
      >
        <div className="marquee-track flex w-max">
          {row(false)}
          {row(true)}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        // The label changes, so no aria-pressed: both together read as "Play, pressed".
        aria-label={paused ? "Play animations" : "Pause animations"}
        className="marquee-toggle mr-(--space-gutter) ml-2 size-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-bg text-ink-muted transition-colors duration-(--duration-hover) hover:border-ink hover:text-ink pointer-coarse:size-11"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
          {paused ? (
            <path d="M7 4.5v15l13-7.5z" />
          ) : (
            <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />
          )}
        </svg>
      </button>
    </section>
  );
}
