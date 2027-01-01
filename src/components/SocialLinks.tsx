import HoverCard from "@/components/HoverCard";
import { linkClass } from "@/components/TextLink";
import { profile } from "@/content/profile";

const links = [
  { label: "Email", href: `mailto:${profile.email}` },
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "Devpost", href: profile.devpost },
];

export default function SocialLinks({
  githubPreview,
  className = "",
  linkClassName = linkClass,
}: {
  /** Shown as a hover/focus card on the GitHub link. Desktop only: touch
      devices have no hover, so there it is just a link. */
  githubPreview?: React.ReactNode;
  className?: string;
  linkClassName?: string;
}) {
  return (
    <ul className={`flex flex-wrap items-center gap-x-5 max-[23rem]:gap-x-4 ${className}`}>
      {links.map(({ label, href }) => {
        const link = (
          <a
            href={href}
            className={linkClassName}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {label}
          </a>
        );

        return label === "GitHub" && githubPreview ? (
          <HoverCard key={label} trigger={link}>
            {githubPreview}
          </HoverCard>
        ) : (
          <li key={label}>{link}</li>
        );
      })}
    </ul>
  );
}
