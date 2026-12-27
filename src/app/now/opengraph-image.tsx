import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Now · Nakul Iyer";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Now", subtitle: "What I am working on right now." });
}
