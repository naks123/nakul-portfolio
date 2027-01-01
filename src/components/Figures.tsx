/*
 * Renders text with its numbers, or only the given ones, emphasized (darker and a little heavier than the
 * surrounding muted text), so results stand out when someone skims. Matches
 * figures like 5, 1,000, 0.978, 63%, 10,000+, 95%/99%, 80/20, 3.5x, and $1.2M,
 * but not digits that are part of a name (Nes2Net, A100, Celeb-DF v1, UTF8) or
 * bare years.
 */
// A leading $ and a short unit (3.5x, 40ms, 1.2M, 10k) stay with the number.
// The lookarounds reject partial matches: a letter touching the number means
// it is part of a name (A100), and a digit after "." "," or "-" means it is
// part of a longer token (1.2.3, 1.5MB, 2023-24, GPT-4) that should stay plain.
const FIGURE =
  /((?<![\p{L}\d.$,]|[\p{L}\d]-)\$?\d+(?:,\d{3})*(?:\.\d+)?(?:%|\+|x|ms|[kKMB])?(?:\/\d+(?:,\d{3})*(?:\.\d+)?%?)?(?![\p{L}\d]|[.,-]\d))/u;
const YEAR = /^(?:19|20)\d\d$/;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `figures` lists the only ones to emphasize, for places where every number would be too many. */
export default function Figures({ text, figures }: { text: string; figures?: string[] }) {
  // An empty list matches nothing: [^\s\S] leaves the text whole.
  const pattern = figures ? new RegExp(`(${figures.map(escape).join("|") || "[^\\s\\S]"})`) : FIGURE;
  return (
    <>
      {text.split(pattern).map((part, i) =>
        // split() with one capture group puts the matches at odd indexes.
        // Bare years (CVPR 2023, since 2019) are dates, not results.
        i % 2 === 1 && (figures || !YEAR.test(part)) ? (
          <strong key={i} className="font-medium text-ink">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
