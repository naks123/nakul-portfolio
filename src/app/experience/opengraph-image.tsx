import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer: experience at Purdue VIP, Purdue EPICS, and Hack the Future";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Experience",
    line: "Three roles in research and software.",
    car: "pickup",
  });
}
