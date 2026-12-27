import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "About · Nakul Iyer";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "About", subtitle: "Computer Engineering at Purdue University. Education, skills, and contact." });
}
