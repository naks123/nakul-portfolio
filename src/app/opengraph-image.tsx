import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer · Computer Engineering, Purdue University";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Computer Engineering · Purdue University",
    title: "Nakul Iyer",
    subtitle: "Computer vision researcher, EPICS design lead, and software developer.",
  });
}
