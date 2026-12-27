import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Experience · Nakul Iyer";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Experience", subtitle: "Research and software roles at Purdue VIP, Purdue EPICS, and Hack the Future." });
}
