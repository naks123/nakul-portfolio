import { ogContentType, ogSize, renderOgImage } from "@/lib/og";

export const alt = "About Nakul Iyer, Computer Engineering student at Purdue University";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    title: "About",
    line: "Coursework, technical skills, resume, and contact.",
    facts: [
      { value: "Python, TypeScript", label: "Languages" },
      { value: "PyTorch, NumPy", label: "Libraries" },
      { value: "Resume", label: "Email and links" },
    ],
  });
}
