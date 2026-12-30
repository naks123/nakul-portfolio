"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { experienceAnchor } from "@/components/ExperienceItem";
import Figures from "@/components/Figures";
import type { Experience } from "@/content/experience";

/* Roles in the order given (most recent first). The dot of the step crossing
   mid-screen fills with the accent color. Text never dims, so every role stays
   readable while the visitor scrolls. */
export default function Timeline({ items }: { items: Experience[] }) {
  const [active, setActive] = useState<number | null>(null);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.step));
          }
        }
      },
      { rootMargin: "-42% 0px -48% 0px" },
    );

    steps.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <ol className="mt-12 sm:mt-16">
      {items.map((item, i) => (
        <li
          key={item.org}
          ref={(el) => {
            steps.current[i] = el;
          }}
          data-step={i}
          data-reveal
          style={{ "--reveal-index": i } as React.CSSProperties}
          className="group/step relative grid grid-cols-[0.75rem_1fr] gap-x-5 pb-14 last:pb-0 sm:gap-x-10 sm:pb-16"
        >
          {/* Runs from this dot to the next, so the last role has none. */}
          <span
            aria-hidden="true"
            className="absolute top-6 -bottom-0.5 left-[0.34375rem] w-px bg-line group-last/step:hidden"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 block size-3 rounded-full border-2 transition-colors duration-(--duration-hover) ${
              active === i ? "border-accent bg-accent" : "border-line-strong"
            }`}
          />

          {/* From lg up: role on the left, what came of it on the right. */}
          <div className="lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-x-16">
            <p className="text-label text-ink-subtle uppercase tabular-nums lg:col-span-2">
              {item.start} – {item.end}
            </p>
            <div className="mt-4">
              <h3 className="text-h3 font-medium">
                <Link
                  href={`/experience#${experienceAnchor(item)}`}
                  className="underline decoration-line-strong decoration-1 underline-offset-[0.2em] transition-colors duration-(--duration-hover) hover:decoration-accent pointer-coarse:-my-2 pointer-coarse:inline-block pointer-coarse:py-2"
                >
                  {item.role}
                </Link>
              </h3>
              <p className="mt-3 text-lead text-ink-muted">{item.org}</p>
            </div>
            <div className="mt-3 max-w-measure text-ink-muted lg:mt-5">
              <p>{item.summary}</p>
              {item.highlight ? (
                <p className="mt-3">
                  <Figures text={item.highlight} />
                </p>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
