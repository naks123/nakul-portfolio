import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer: projects, including Lit Labs, a risk engine, and Gem Hunters";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Projects",
    line: "An app, a risk engine, and a research experiment.",
    facts: [
      { value: "Lit Labs", label: "Early-literacy app" },
      { value: "Risk engine", label: "Monte Carlo VaR" },
      { value: "Gem Hunters", label: "Learning experiment" },
    ],
  });
}
