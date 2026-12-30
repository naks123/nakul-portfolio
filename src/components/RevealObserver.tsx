"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* Animates [data-reveal] elements that start below the fold. Everything is
   visible by default: this arms only off-screen elements (.is-armed), then
   plays the rise as they enter (.is-visible). If it never runs, nothing is
   hidden. Mounted once in the layout; re-runs on navigation. */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });

    // The h1 is left out: CSS alone plays it, on first paint.
    document
      .querySelectorAll<HTMLElement>("[data-reveal]:not(h1, .is-visible)")
      .forEach((el) => {
        // Already on screen (or scrolled past): leave it alone.
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        el.classList.add("is-armed");
        observer.observe(el);
      });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
