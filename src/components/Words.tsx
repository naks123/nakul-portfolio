/** Names and ranges that read wrong when a line breaks inside them. */
const WHOLE = /(In-the-Wild|[Ff]ace-swap|[Ll]ip-sync|Team of \d+|Ages \d+ to \d+|[Vv]alue-at-risk|Celeb-DF(?: v\d)?|FaceForensics\+\+|SSL-AASIST|Nes2Net-X|XLSR-Mamba|\$?[\d.,]+%? to \$?[\d.,]*\d%?)/;

/** Plain text that keeps such a name or range on one line. */
export default function Words({ children }: { children: string }) {
  return children.split(WHOLE).map((part, i) =>
    // split() with one capture group puts the matches at odd indexes.
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
