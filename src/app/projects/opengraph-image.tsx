import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer: projects, including Lit Labs, a risk engine, and Gem Hunters";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Projects",
    line: "An app, a risk engine, and a research experiment.",
    car: "rally",
  });
}
