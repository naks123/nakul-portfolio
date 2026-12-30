import type { CommandItem } from "@/components/CommandMenu";
import { experienceAnchor } from "@/components/ExperienceItem";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { navigation } from "@/content/navigation";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";

/** Words people might search for that aren't in an item's name. Keys are the item's href. */
const KEYWORDS: Record<string, string> = {
  "/": "start",
  "/experience": "work jobs roles research internships",
  "/projects": "portfolio work code builds",
  "/now": "current today",
  "/about": "who is Nakul Iyer bio education school university degree major courses coursework classes skills stack languages contact phone",
  "/projects/lit-labs": "reading phonics kids children education app offline Pip",
  "/projects/spt-risk-engine":
    "SPT quant quantitative finance trading math statistics probability simulation Monte Carlo value at risk VaR expected shortfall ES CVaR backtesting Kupiec Streamlit",
  "/projects/gem-hunters": "RL research experiment",
};

/** The same, for roles. Keys are the start of the org name in experience.ts. */
const ROLE_KEYWORDS: Record<string, string> = {
  "Purdue VIP": "Python ML AI machine deep learning audio voice fake spoofing PyTorch Slurm GPU",
  "Purdue Engineering Projects": "EPICS Lit Labs reading phonics kids children education",
  "Hack the Future": "Sleep Pod MERN MongoDB Express.js React Node.js JavaScript ECharts full stack fullstack charts dashboard",
};

const roleKeywords = (org: string) =>
  Object.entries(ROLE_KEYWORDS).find(([start]) => org.startsWith(start))?.[1] ?? "";

/** Only the About page lists every skill and course, so it is the fallback for those. */
const ABOUT_TEXT = [
  education.school,
  education.degree,
  ...education.coursework,
  ...skills.flatMap((group) => group.items),
  // Here rather than in KEYWORDS, so "cv" finds the resume itself first.
  "resume cv",
].join(" ");

/**
 * Everything the ⌘K menu can jump to, built from the content files so it never
 * drifts from the site. Order matters: it is the order of the unfiltered list,
 * and it breaks ties between equally good matches.
 */
export const searchItems: CommandItem[] = [
  ...navigation.map(({ href, label }) => ({
    label,
    group: "Page",
    href,
    keywords: KEYWORDS[href],
    text: href === "/about" ? ABOUT_TEXT : undefined,
  })),
  { label: "Contact", group: "Page", href: "/#contact", keywords: "email hire reach get in touch" },
  ...projects.map((project) => {
    const href = `/projects/${project.slug}`;
    return {
      label: project.name,
      group: "Project",
      href,
      detail: project.summary,
      keywords: `${KEYWORDS[href] ?? ""} ${project.tech.join(" ")}`,
      text: project.context,
    };
  }),
  ...experience.map((item) => ({
    label: item.org,
    group: "Experience",
    href: `/experience#${experienceAnchor(item)}`,
    detail: `${item.role}. ${item.summary}`,
    keywords: roleKeywords(item.org),
  })),
  { label: "Resume", group: "Link", href: profile.resume, keywords: "cv curriculum vitae pdf download" },
  { label: "Email", group: "Link", href: `mailto:${profile.email}`, keywords: `contact hire mail message ${profile.email}` },
  { label: "GitHub", group: "Link", href: profile.github, keywords: `code source repositories repos ${profile.githubUser}` },
  { label: "LinkedIn", group: "Link", href: profile.linkedin, keywords: "contact connect profile" },
  { label: "Devpost", group: "Link", href: profile.devpost, keywords: "hackathons" },
];
