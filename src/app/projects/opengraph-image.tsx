import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Projects · Nakul Iyer";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Projects", subtitle: "Lit Labs, a Stochastic Portfolio Theory risk engine, and Gem Hunters." });
}
