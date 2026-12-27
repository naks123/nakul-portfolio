import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

/* Shared renderer for every page's social preview card (1200x630). Colors
   mirror the tokens in globals.css; ImageResponse can't read CSS variables. */
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const INK = "#ffffff";
const INK_MUTED = "rgba(255, 255, 255, 0.7)";
const YELLOW = "#fbff3e";

export function renderOgImage({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  // Long project names need a smaller size to stay on three lines or fewer.
  const titleSize = title.length > 28 ? 68 : 96;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#000000",
          color: INK,
          position: "relative",
        }}
      >
        {/* Soft accent orbs, echoing the hero blobs. */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -160,
            width: 620,
            height: 620,
            borderRadius: 620,
            backgroundImage: "radial-gradient(circle, rgba(251,255,62,0.55), rgba(251,255,62,0) 68%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 140,
            bottom: -260,
            width: 560,
            height: 560,
            borderRadius: 560,
            backgroundImage: "radial-gradient(circle, rgba(255,77,61,0.45), rgba(255,77,61,0) 68%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -200,
            bottom: -120,
            width: 520,
            height: 520,
            borderRadius: 520,
            backgroundImage: "radial-gradient(circle, rgba(59,77,255,0.55), rgba(59,77,255,0) 68%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: INK_MUTED }}>
          <div style={{ width: 14, height: 14, borderRadius: 14, background: YELLOW }} />
          {eyebrow ?? profile.name}
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <div style={{ fontSize: titleSize, fontWeight: 600, lineHeight: 1.02, letterSpacing: -2 }}>
            {title}
          </div>
          {subtitle ? (
            <div style={{ marginTop: 28, fontSize: 32, lineHeight: 1.35, color: INK_MUTED }}>
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    ),
    ogSize,
  );
}
