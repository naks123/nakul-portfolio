"use client";

import { useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange";

/** Dark is the default (no attribute); light sets data-theme="light" on <html>. */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  // Switch every color in the same frame: without this, elements with
  // transition-colors fade over --duration-hover while the rest snap.
  root.classList.add("theme-switching");
  if (theme === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
  // Created by the theme script in layout.tsx. Matches --color-bg in globals.css.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#f7f3ec" : "#000000");
  void root.offsetHeight; // apply the new colors while transitions are off
  requestAnimationFrame(() => root.classList.remove("theme-switching"));
}

function subscribe(onChange: () => void) {
  // Another tab changed the theme: follow it.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    applyTheme(event.newValue === "light" ? "light" : "dark");
    onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

const clientTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const serverTheme = (): Theme => "dark";

/** Light/dark switch. The choice is remembered; the script in layout.tsx applies it before first paint. */
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, clientTheme, serverTheme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  function toggle() {
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode or storage disabled: the switch still works for this page view.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="needs-js grid size-9 place-items-center rounded-pill border border-line-strong text-ink-muted transition-colors duration-(--duration-hover) hover:border-ink hover:text-ink pointer-coarse:size-11"
    >
      {theme === "dark" ? (
        // Sun: switch to light.
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        // Moon: switch to dark.
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      )}
    </button>
  );
}
