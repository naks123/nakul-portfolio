import { education } from "@/content/education";
import { profile } from "@/content/profile";
import type { Project } from "@/content/projects";
import { siteDescription, siteUrl } from "@/lib/site";

/* schema.org data for search engines. State only what the pages already say.
   Phone and email stay out on purpose: this format exists to be scraped. */

const personId = `${siteUrl}/#person`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: profile.name,
  url: siteUrl,
  description: siteDescription,
  // A current student, so affiliation rather than alumniOf.
  affiliation: { "@type": "CollegeOrUniversity", name: education.school },
  sameAs: [profile.github, profile.linkedin, profile.devpost],
};

/** Home page: names the site and says whose it is. */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: profile.name,
      url: siteUrl,
      publisher: { "@id": personId },
    },
    person,
  ],
};

/** About page. */
export const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${siteUrl}/about`,
  mainEntity: person,
};

/** Project page: a breadcrumb, plus the source code entry when the repo is public. */
export function projectJsonLd(project: Project) {
  const url = `${siteUrl}/projects/${project.slug}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projects", item: `${siteUrl}/projects` },
          { "@type": "ListItem", position: 2, name: project.name, item: url },
        ],
      },
      ...(project.repo
        ? [
            {
              "@type": "SoftwareSourceCode",
              name: project.name,
              description: project.summary,
              url,
              codeRepository: project.repo,
              // "contributor", not "author": some of these are team projects.
              contributor: { "@type": "Person", "@id": personId, name: profile.name, url: siteUrl },
            },
          ]
        : []),
    ],
  };
}
