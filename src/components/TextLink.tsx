import Link from "next/link";

/* Underlined text is how this site marks a link. */
export const linkClass =
  "text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-(--duration-hover) hover:text-accent hover:decoration-accent pointer-coarse:inline-block pointer-coarse:py-2.5";

/** For the few real buttons, such as loading the live app. */
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-card border border-transparent bg-ink px-5 text-[0.9375rem] font-bold text-bg transition-colors duration-(--duration-hover) hover:bg-accent";

/* The chevron of the transitions.dev "learn more hover"; styles in globals.css.
   The negative margin takes back the empty part of its box, so a link set
   flush right ends at the margin. */
function Arrow() {
  return (
    <span aria-hidden="true" className="t-learn-chevron -mr-1.25 ml-1 align-[-0.15em]">
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path className="t-learn-arm t-learn-arm-top" d="M6 4L10 8" />
        <path className="t-learn-arm t-learn-arm-bot" d="M10 8L6 12" />
      </svg>
    </span>
  );
}

/**
 * A link to another page of this site, which gets the arrow, or out to another
 * one, which opens in a new tab and ends in "↗" in its own label.
 */
export default function TextLink({ href, children }: { href: string; children: string }) {
  if (href.startsWith("/")) {
    // The arrow stays with the last word when the link wraps.
    const last = children.lastIndexOf(" ") + 1;
    const line = "underline decoration-line-strong underline-offset-4 group-hover:decoration-accent";
    return (
      <Link href={href} className="t-learn group inline-block text-ink transition-colors duration-(--duration-hover) hover:text-accent pointer-coarse:py-2.5">
        <span className={line}>{children.slice(0, last)}</span>
        <span className="whitespace-nowrap">
          <span className={line}>{children.slice(last)}</span>
          <Arrow />
        </span>
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={linkClass}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
