"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { scrollIfAlreadyThere } from "@/lib/same-hash";

export type CommandItem = {
  label: string;
  /** Shown on the right, e.g. "Page", "Project", "Link". */
  group: string;
  href: string;
  /** One line shown under the label while searching. Also searched. */
  detail?: string;
  /** Extra words that should match, e.g. a project's tech. */
  keywords?: string;
  /** Searched last, for long lists that would otherwise outrank better matches. */
  text?: string;
};

// Typed text and item text are split the same way, so "risk-engine" and "vip," still match.
const toWords = (text = "") => text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);

/** Dropped from a query, so "contact info for him" still finds something. */
const FILLER = new Set(
  "a about an and are at by can did do does for from he him his how i in info is it me my nakul iyer of on or show the to was what where which who with you your".split(" "),
);

/** 2 for a whole word, 1 for the start of one ("lit" finds Lit Labs, not "split"), 0 for neither. */
function wordMatch(words: string[], typed: string, isName: boolean) {
  // Lets "deepfakes" find "deepfake". Short words such as "css" are left alone.
  const singular = typed.length > 4 && typed.endsWith("s") ? typed.slice(0, -1) : typed;
  if (words.includes(typed) || words.includes(singular)) return 2;
  // Two letters start too many unrelated words ("cv" is not CVaR), so there they only count in a name.
  if (typed.length < 3 && !isName) return 0;
  return words.some((word) => word.startsWith(typed) || word.startsWith(singular)) ? 1 : 0;
}

/** Best match for one typed word. The name beats keywords, which beat the description. */
function wordScore(fields: string[][], typed: string) {
  const weights = [100, 30, 10, 1];
  return Math.max(...fields.map((words, i) => wordMatch(words, typed, i === 0) * weights[i]));
}

/** Every typed word must match somewhere in the item. Best matches first; ties keep the list's order. */
export function search(items: CommandItem[], query: string) {
  const typed = toWords(query);
  const meaningful = typed.filter((word) => !FILLER.has(word));
  // A query of only filler words ("about") is taken literally.
  const terms = meaningful.length ? meaningful : typed;
  if (!terms.length) return items;

  return items
    .map((item) => {
      const fields = [
        toWords(item.label),
        toWords(`${item.group} ${item.keywords ?? ""}`),
        toWords(item.detail),
        toWords(item.text),
      ];
      const scores = terms.map((term) => wordScore(fields, term));
      return { item, score: scores.includes(0) ? 0 : scores.reduce((sum, n) => sum + n, 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

const isInternal = (href: string) => href.startsWith("/");
const opensNewTab = (href: string) => !isInternal(href) && !href.startsWith("mailto:");

/* Platform-specific shortcut hint. The server snapshot keeps server and client
   markup identical; the client value applies right after hydration. */
const noSubscribe = () => () => {};
const clientShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K");
const serverShortcut = () => null;

/**
 * ⌘K / Ctrl+K jump menu. A native <dialog> (focus trap, Escape, and focus
 * return come from the browser) holding an ARIA combobox: the input keeps
 * focus and arrow keys move the active option.
 */
export default function CommandMenu({ items }: { items: CommandItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pressedBackdrop = useRef(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const shortcut = useSyncExternalStore(noSubscribe, clientShortcut, serverShortcut);
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-option-${i}`;

  const results = useMemo(() => search(items, query), [items, query]);

  function open() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    inputRef.current?.focus();
    // The list keeps its scroll position while closed. Only settable once it shows.
    if (listRef.current) listRef.current.scrollTop = 0;
  }

  function close() {
    dialogRef.current?.close();
  }

  function go(item: CommandItem) {
    close();
    if (isInternal(item.href)) {
      if (!scrollIfAlreadyThere(item.href)) router.push(item.href);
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

  // Browser Back and Forward change the page under an open menu. popstate covers
  // moves between two #hashes of one page, where the path stays the same.
  useEffect(() => {
    close();
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [pathname]);

  // New results start at the top. A layout effect, so a list that was hidden for
  // "No results" is already showing again.
  useLayoutEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [query]);

  // Keep the active option in view while arrowing through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    // Enter that confirms an input-method choice (e.g. Japanese) is not a selection.
    if (!results.length || event.nativeEvent.isComposing) return;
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
        className="needs-js inline-flex h-9 items-center justify-center gap-2 rounded-card border border-line px-3 text-sm text-ink-muted transition-colors duration-(--duration-hover) hover:border-ink hover:text-ink pointer-coarse:h-11 pointer-coarse:min-w-11"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only sm:not-sr-only">Search</span>
        {/* Its room is kept until the browser says which keys it has. */}
        <kbd
          className={`hidden w-[3.1rem] rounded-card border border-line text-center font-sans text-xs text-ink-subtle lg:inline-block pointer-coarse:hidden ${shortcut ? "" : "invisible"}`}
        >
          {shortcut ?? "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Jump to a page, project, role, or link"
        className="command-menu on-page m-auto mt-3 w-[min(36rem,calc(100vw-2rem))] rounded-card border border-line-strong bg-bg p-0 text-ink shadow-(--shadow-pop) sm:mt-[12vh]"
        // Fires however the menu closes (Esc, backdrop, a choice), so a
        // reopened menu always starts empty.
        onClose={() => {
          setQuery("");
          setActive(0);
        }}
        // Pressing on anything else would take focus from the search box, and the keys would stop working.
        onMouseDown={(event) => {
          pressedBackdrop.current = event.target === event.currentTarget;
          if (!(event.target as Element).closest("input, button")) event.preventDefault();
        }}
        // A click on the backdrop lands on the <dialog> itself. So does a drag that starts
        // in the search box and ends outside, which should not close the menu.
        onClick={(event) => {
          if (event.target === event.currentTarget && pressedBackdrop.current) close();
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
            aria-label="Search pages, projects, experience, and links"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(Math.min(active, results.length - 1)) : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder="Try “deepfake”"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            className="h-14 w-full bg-transparent text-body text-ink text-ellipsis placeholder:text-ink-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="-mr-2 min-h-11 shrink-0 rounded-card px-2 text-sm text-ink-muted transition-colors duration-(--duration-hover) hover:text-ink"
          >
            Close
          </button>
        </div>

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          // Browsers make a scrolling list a tab stop; the arrow keys already move through it.
          tabIndex={-1}
          hidden={results.length === 0}
          aria-label="Results"
          // On a phone this cuts a row in half, to show that the list scrolls: the fifth, or the sixth where there is room.
          className="max-h-[min(15rem,42dvh)] max-sm:[@media(min-height:44rem)]:max-h-[min(18.25rem,42dvh)] overflow-y-auto overscroll-contain p-2 sm:max-h-[min(24rem,60vh)]"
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
                // relative keeps the sr-only text below inside the list. Without it, the
                // whole dialog scrolls and the search box can slide out of view.
                className={`relative flex cursor-pointer items-center justify-between gap-4 rounded-card px-4 py-3 ${
                  selected ? "bg-surface-2 text-ink" : "text-ink-muted"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 rounded-full ${selected ? "bg-accent" : "bg-line-strong"}`}
                  />
                  <span className="min-w-0">
                    {item.label}
                    {opensNewTab(item.href) ? (
                      <>
                        <span aria-hidden="true"> ↗</span>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </>
                    ) : null}
                    {query && item.detail ? (
                      <span className="block truncate text-sm text-ink-subtle">{item.detail}</span>
                    ) : null}
                  </span>
                </span>
                <span className="shrink-0 text-label text-ink-subtle">{item.group}</span>
              </li>
            );
          })}
        </ul>

        {results.length === 0 ? (
          <p className="px-6 py-8 text-ink-muted">No results for “{query}”.</p>
        ) : null}

        <p role="status" className="sr-only">
          {query ? `${results.length} ${results.length === 1 ? "result" : "results"}` : ""}
        </p>
      </dialog>
    </>
  );
}
