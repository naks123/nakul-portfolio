import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "Nakul Iyer: experience at Purdue VIP, Purdue EPICS, and Hack the Future";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "Experience",
    line: "Three roles in research and software.",
    facts: [
      { value: "Purdue VIP", label: "Researcher" },
      { value: "Purdue EPICS", label: "Design Lead" },
      { value: "Hack the Future", label: "Developer" },
    ],
  });
}
