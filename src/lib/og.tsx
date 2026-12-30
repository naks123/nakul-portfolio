import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

/* Shared renderer for every page's social preview card (1200x630). Colors
   mirror the tokens in globals.css; ImageResponse can't read CSS variables.
   Chat apps show these about 300px wide, a quarter of full size, so nothing
   here is set below 36px. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#ffffff";
const INK_MUTED = "rgba(255, 255, 255, 0.78)";
const LINE = "rgba(255, 255, 255, 0.28)";
const YELLOW = "#fbff3e";

export type OgFact = { value: string; label: string };

/* ImageResponse only bundles Geist Regular, so the title weight has to be
   loaded. Static cuts of the same Geist the site uses (it can't read woff2). */
const fontDir = join(process.cwd(), "src/assets/fonts");
const fonts = Promise.all([
  readFile(join(fontDir, "Geist-Regular.ttf")),
  readFile(join(fontDir, "Geist-SemiBold.ttf")),
]).then(([regular, semibold]) => [
  { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
  { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const },
]);

function orb(color: string, size: number, position: { top?: number; right?: number; bottom?: number }) {
  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size,
        backgroundImage: `radial-gradient(circle, rgba(${color},0.6), rgba(${color},0) 68%)`,
        ...position,
      }}
    />
  );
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
          background: "#000000",
          color: INK,
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {/* Soft accent orbs, echoing the hero blobs. Kept to the top right,
            clear of the text. */}
        {orb("251,255,62", 520, { right: -60, top: -260 })}
        {orb("255,77,61", 440, { right: 250, top: -330 })}
        {orb("59,77,255", 520, { right: -290, top: 40 })}

        <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
          <div style={{ width: 20, height: 20, borderRadius: 20, marginRight: 20, background: YELLOW }} />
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
          <div style={{ display: "flex", borderTop: `2px solid ${LINE}`, paddingTop: 26, gap: 48 }}>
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
