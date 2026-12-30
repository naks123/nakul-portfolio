import { now } from "@/content/now";
import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer: what I am working on now";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Now",
    line: `What I am working on. Updated ${now.updated}.`,
    facts: [
      { value: "Research", label: "Deepfake detection" },
      { value: "Lit Labs", label: "Early-literacy app" },
      { value: "Sleep Pod", label: "Operations platform" },
    ],
  });
}
