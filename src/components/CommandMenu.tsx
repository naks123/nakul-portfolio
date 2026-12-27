"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

export type CommandItem = {
  label: string;
  /** Shown on the right, e.g. "Page", "Project", "Link". */
  group: string;
  href: string;
  /** Extra words that should match, e.g. a project's tech. */
  keywords?: string;
};

/** Every typed word must start some word of the item, so "lit" finds Lit Labs but not "split". */
// Typed text and item text are split the same way, so "risk-engine" and "vip," still match.
const toWords = (text: string) => text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);

function matches(item: CommandItem, query: string) {
  const words = toWords(`${item.label} ${item.group} ${item.keywords ?? ""}`);
  return toWords(query).every((typed) => words.some((word) => word.startsWith(typed)));
}

const isInternal = (href: string) => href.startsWith("/") && !href.endsWith(".pdf");

/* Platform-specific shortcut hint. The server snapshot keeps server and client
   markup identical; the client value applies right after hydration. */
const noSubscribe = () => () => {};
const clientShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K");
const serverShortcut = () => "Ctrl K";

/**
 * ⌘K / Ctrl+K jump menu. A native <dialog> (focus trap, Escape, and focus
 * return come from the browser) holding an ARIA combobox: the input keeps
 * focus and arrow keys move the active option.
 */
export default function CommandMenu({ items }: { items: CommandItem[] }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const shortcut = useSyncExternalStore(noSubscribe, clientShortcut, serverShortcut);
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-option-${i}`;

  const results = useMemo(() => items.filter((item) => matches(item, query)), [items, query]);

  function open() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    inputRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  function go(item: CommandItem) {
    close();
    if (isInternal(item.href)) {
      router.push(item.href);
    } else if (item.href.startsWith("mailto:")) {
      window.location.href = item.href;
    } else {
      window.open(item.href, "_blank", "noopener,noreferrer");
    }
  }

  // Global shortcut.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Keep the active option in view while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return;
    const last = results.length - 1;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((i) => (i >= last ? 0 : i + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((i) => (i <= 0 ? last : i - 1));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(last);
        break;
      case "Enter":
        event.preventDefault();
        go(results[Math.min(active, last)]);
        break;
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="inline-flex items-center gap-2 rounded-pill border border-line-strong px-3 py-2 text-sm text-ink-muted transition-colors duration-(--duration-hover) hover:border-ink hover:text-ink"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only sm:not-sr-only">Search</span>
        <kbd className="hidden rounded-md border border-line px-1.5 font-sans text-xs text-ink-subtle sm:inline">
          {shortcut}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Jump to a page, project, or link"
        className="command-menu m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] rounded-card border border-line-strong bg-surface p-0 text-ink"
        // Fires however the menu closes (Esc, backdrop, a choice), so a
        // reopened menu always starts empty.
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        // A click on the backdrop lands on the <dialog> itself.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-ink-subtle" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search pages, projects, and links"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(Math.min(active, results.length - 1)) : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="Search pages, projects, links…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            className="h-14 w-full bg-transparent text-body text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-line px-1.5 font-sans text-xs text-ink-subtle sm:inline">
            Esc
          </kbd>
        </div>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="max-h-[min(24rem,60vh)] overflow-y-auto p-2"
        >
          {results.map((item, i) => {
            const selected = i === Math.min(active, results.length - 1);
            return (
              <li
                key={`${item.group}-${item.href}`}
                id={optionId(i)}
                role="option"
                aria-selected={selected}
                data-index={i}
                onMouseMove={() => setActive(i)}
                onClick={() => go(item)}
                className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-4 py-3 ${
                  selected ? "bg-surface-2 text-ink" : "text-ink-muted"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${selected ? "bg-accent-yellow" : "bg-line-strong"}`}
                  />
                  {item.label}
                  {isInternal(item.href) ? null : <span aria-hidden="true">↗</span>}
                </span>
                <span className="text-label text-ink-subtle uppercase">{item.group}</span>
              </li>
            );
          })}
        </ul>

        {results.length === 0 ? (
          <p className="px-6 pt-2 pb-8 text-ink-muted">No results for “{query}”.</p>
        ) : null}

        <p role="status" className="sr-only">
          {query ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
        </p>
      </dialog>
    </>
  );
}
