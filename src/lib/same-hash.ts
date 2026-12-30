/**
 * The router does nothing when a link points at the hash already in the address
 * bar, even if the visitor has scrolled away. This scrolls there again.
 * Returns false when it is a real navigation, which the router should handle.
 */
export function scrollIfAlreadyThere(href: string): boolean {
  const url = new URL(href, window.location.href);
  const { pathname, hash } = window.location;
  if (!url.hash || url.pathname !== pathname || url.hash !== hash) return false;

  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return false;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  return true;
}
