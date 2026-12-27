import type { CommandItem } from "@/components/CommandMenu";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

/** Words people might search for that aren't in a page's name. */
const PAGE_KEYWORDS: Record<string, string> = {
  "/": "home start",
  "/experience": "work jobs roles research VIP EPICS Hack the Future Purdue",
  "/projects": "portfolio work code",
  "/now": "current working on today",
  "/about": "education Purdue school skills contact phone",
};

/** Everything the ⌘K menu can jump to, built from the content files so it never drifts from the site. */
export const searchItems: CommandItem[] = [
  ...navigation.map(({ href, label }) => ({ label, group: "Page", href, keywords: PAGE_KEYWORDS[href] })),
  ...projects.map((project) => ({
    label: project.name,
    group: "Project",
    href: `/projects/${project.slug}`,
    keywords: `${project.slug.replace(/-/g, " ")} ${project.tech.join(" ")} ${project.summary}`,
  })),
  { label: "Resume", group: "Link", href: profile.resume, keywords: "cv pdf" },
  { label: "Email", group: "Link", href: `mailto:${profile.email}`, keywords: `contact ${profile.email}` },
  { label: "GitHub", group: "Link", href: profile.github, keywords: "code repositories" },
  { label: "LinkedIn", group: "Link", href: profile.linkedin },
  { label: "Devpost", group: "Link", href: profile.devpost, keywords: "hackathons" },
];
