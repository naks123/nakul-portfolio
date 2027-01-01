import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer, Computer Engineering at Purdue University. Undergraduate researcher and software developer.";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    home: true,
    title: "Nakul Iyer",
    line: "Undergraduate researcher and software developer.",
  });
}
