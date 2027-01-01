import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cars } from "@/content/cars";
import { profile } from "@/content/profile";

/* Shared renderer for every page's social preview card (1200x630). Colors
   mirror the tokens in globals.css; ImageResponse can't read CSS variables.
   Chat apps show these about 300px wide, a quarter of full size, so nothing
   here is set below 36px. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const BG = "#fcfcfa";
const INK = "#16161a";
const INK_MUTED = "#55555c";
const LINE = "rgba(22, 22, 26, 0.32)";
const ACCENT = "#c2310f";

export type OgFact = { value: string; label: string };

/* ImageResponse only bundles Geist Regular, so the title weight has to be
   loaded. Static cuts of the same Geist the site uses (it can't read woff2). */
/* The renderer measures a word without kerning but draws it with kerning, so the
   gaps between words come out uneven. Renaming the kerning table in this copy of
   the font hides it, and both then agree. */
function withoutKerning(font: Buffer) {
  const tables = font.readUInt16BE(4);
  for (let i = 0; i < tables; i++) {
    const at = 12 + i * 16;
    if (font.toString("latin1", at, at + 4) === "GPOS") font.write("XPOS", at, "latin1");
  }
  return font;
}

const fontDir = join(process.cwd(), "src/assets/fonts");
const fonts = Promise.all([
  readFile(join(fontDir, "Geist-Regular.ttf")),
  readFile(join(fontDir, "Geist-SemiBold.ttf")),
]).then(([regular, semibold]) => [
  { name: "Geist", data: withoutKerning(regular), weight: 400 as const, style: "normal" as const },
  { name: "Geist", data: withoutKerning(semibold), weight: 600 as const, style: "normal" as const },
]);

/* The first car, drawn from the same pixel rows as the one on the site, at a
   whole number of pixels per sprite pixel so that no seams show. */
function carImage(scale: number) {
  const { rows, palette } = cars[0];
  const [width, height] = [rows[0].length * scale, rows.length * scale];
  const pixels = rows
    .flatMap((row, y) =>
      [...row].map((key, x) =>
        palette[key] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[key]}"/>` : "",
      ),
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length} ${rows.length}" width="${width}" height="${height}" shape-rendering="crispEdges">${pixels}</svg>`;
  return { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, width, height };
}

export async function renderOgImage({
  title,
  line,
  facts = [],
  home = false,
}: {
  title: string;
  /** One sentence. Aim for 50 characters (one line); 100 is the limit (two). */
  line: string;
  /** Up to three facts along the bottom, on one line each: about 20 characters. */
  facts?: OgFact[];
  /** The home card's title is already his name, so the top line leaves it out. */
  home?: boolean;
}) {
  // Longer names step down so the title never pushes the facts off the card.
  const titleSize = home ? 156 : title.length > 24 ? 84 : title.length > 12 ? 104 : 120;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: BG,
          color: INK,
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {/* Parked top right, clear of the text. */}
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...carImage(2)} style={{ position: "absolute", top: 58, right: 72 }} />

        <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
          <div style={{ width: 20, height: 20, marginRight: 20, background: ACCENT }} />
          {home ? null : <div style={{ fontWeight: 600, marginRight: 20 }}>{profile.name}</div>}
          <div style={{ color: INK_MUTED }}>
            {home ? "Computer Engineering, Purdue University" : "Computer Engineering, Purdue"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              maxWidth: 1056,
              fontSize: titleSize,
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: titleSize * -0.035,
            }}
          >
            {title}
          </div>
          <div style={{ marginTop: 22, fontSize: 40, lineHeight: 1.25, color: INK_MUTED }}>
            {line}
          </div>
        </div>

        {facts.length ? (
          <div style={{ display: "flex", borderTop: `2px solid ${LINE}`, paddingTop: 26, gap: 40 }}>
            {facts.map((fact) => (
              <div key={fact.label} style={{ display: "flex", flexDirection: "column", whiteSpace: "nowrap" }}>
                <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.1, letterSpacing: -1 }}>{fact.value}</div>
                <div style={{ marginTop: 4, fontSize: 36, lineHeight: 1.2, color: INK_MUTED }}>{fact.label}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    ),
    { ...ogSize, fonts: await fonts },
  );
}
