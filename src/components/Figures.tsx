import Words from "@/components/Words";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Text with the given figures emphasized, so that results stand out when someone skims. */
export default function Figures({ text, figures }: { text: string; figures: string[] }) {
  if (!figures.length) return <Words>{text}</Words>;
  // split() with one capture group puts the matches at odd indexes. Digits on either side would make it another number.
  const pattern = new RegExp(`(?<![\\d.,])(${figures.map(escape).join("|")})(?![\\d]|[.,]\\d)`);
  return text.split(pattern).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-bold whitespace-nowrap text-ink">
        {part}
      </strong>
    ) : (
      <Words key={i}>{part}</Words>
    ),
  );
}
