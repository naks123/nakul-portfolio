/*
 * Renders text with its numbers emphasized (brighter and heavier than the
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

export default function Figures({ text }: { text: string }) {
  return (
    <>
      {text.split(FIGURE).map((part, i) =>
        // split() with one capture group puts the matches at odd indexes.
        // Bare years (CVPR 2023, since 2019) are dates, not results.
        i % 2 === 1 && !YEAR.test(part) ? (
          <strong key={i} className="font-semibold text-ink">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
