import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cars, type CarId } from "@/content/cars";
import { profile } from "@/content/profile";

/* Shared renderer for every page's social preview card (1200x630): the title in
   the sky over the landscape, which scripts/make-scene.mjs draws at this size,
   and the car of that page. Chat apps show these about 300px wide, a quarter of
   full size, so nothing here is set below 40px. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#ffffff";
const INK_MUTED = "#e3ecfd";

/* Static cuts of the same Overpass the site uses, because ImageResponse can't
   read woff2 or a variable font. */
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
  readFile(join(fontDir, "Overpass-Regular.ttf")),
  readFile(join(fontDir, "Overpass-ExtraBold.ttf")),
]).then(([regular, bold]) => [
  { name: "Overpass", data: withoutKerning(regular), weight: 400 as const, style: "normal" as const },
  { name: "Overpass", data: withoutKerning(bold), weight: 800 as const, style: "normal" as const },
]);

const landscape = readFile(join(process.cwd(), "src/assets/scene/card.png")).then((data) => `data:image/png;base64,${data.toString("base64")}`);

/** Screen pixels per pixel of the landscape. */
const SCALE = 3;

/* A car from the same pixel rows as the one on the site. */
function carImage(id: CarId) {
  const { rows, palette } = cars.find((car) => car.id === id) ?? cars[0];
  const [width, height] = [rows[0].length * SCALE, rows.length * SCALE];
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
  car = "coupe",
  home = false,
}: {
  title: string;
  /** One sentence. Aim for 50 characters (one line); 100 is the limit (two). */
  line: string;
  /** The car of the page. */
  car?: CarId;
  /** The home card's title is already his name, so the top line leaves it out. */
  home?: boolean;
}) {
  // Longer names step down, so that the text stays in the sky.
  const titleSize = home ? 150 : title.length > 24 ? 76 : title.length > 12 ? 100 : 120;

  const [background, loaded] = await Promise.all([landscape, fonts]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", color: INK, fontFamily: "Overpass" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={background} width={ogSize.width} height={ogSize.height} style={{ position: "absolute", top: 0, left: 0 }} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img {...carImage(car)} style={{ position: "absolute", bottom: 7 * SCALE, left: 150 * SCALE }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "44px 64px" }}>
          {home ? null : <div style={{ marginBottom: 14, fontSize: 40, fontWeight: 800 }}>{profile.name}</div>}
          <div style={{ maxWidth: 1072, fontSize: titleSize, fontWeight: 800, lineHeight: 1, letterSpacing: titleSize * -0.035 }}>{title}</div>
          <div style={{ marginTop: 16, maxWidth: 1000, fontSize: 42, lineHeight: 1.2, color: INK_MUTED }}>{line}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: loaded },
  );
}
