import Feature, { Features } from "@/components/Feature";
import Figures from "@/components/Figures";
import { AppStill, DetectorResult, GemsPicture, RiskPicture } from "@/components/Pictures";
import TextLink from "@/components/TextLink";
import Words from "@/components/Words";
import { experience, experienceAnchor } from "@/content/experience";
import { getProject } from "@/content/projects";

const nbsp = (text: string) => text.replaceAll(" ", "\u00a0");

/** The work section of the home page. */
export default function Work() {
  const research = experience[0];
  const [litLabs, risk, gem] = ["lit-labs", "spt-risk-engine", "gem-hunters"].map((slug) => getProject(slug)!);
  const dates = (start: string, end: string) => nbsp(`${start} – ${end}`);

  return (
    <Features>
      <Feature
        title={research.role}
        href={`/experience#${experienceAnchor(research)}`}
        meta={[research.org, dates(research.start, research.end)]}
        links={<TextLink href={`/experience#${experienceAnchor(research)}`}>Research in detail</TextLink>}
        picture={<DetectorResult figures={research.result.figures} />}
      >
        <p>
          <Words>{research.summary}</Words>
        </p>
      </Feature>

      <Feature
        title={litLabs.name}
        href={`/projects/${litLabs.slug}`}
        meta={[litLabs.context?.replace(" · ", ", "), litLabs.dates && nbsp(litLabs.dates)]}
        links={
          <>
            <TextLink href={`/projects/${litLabs.slug}`}>How it was built</TextLink>
            <TextLink href={litLabs.demo!}>Live app ↗</TextLink>
          </>
        }
        picture={<AppStill still={litLabs.liveDemo!.still!} />}
      >
        <p>
          <Words>{litLabs.summary}</Words>
        </p>
        <p>
          <Figures {...litLabs.result} />
        </p>
      </Feature>

      <Feature
        title={risk.name}
        href={`/projects/${risk.slug}`}
        meta={[risk.tech.slice(0, 3).join(", ")]}
        links={
          <>
            <TextLink href={`/projects/${risk.slug}`}>Try the risk demo</TextLink>
            <TextLink href={risk.repo!}>Source on GitHub ↗</TextLink>
          </>
        }
        picture={<RiskPicture />}
      >
        <p>
          <Words>{risk.summary}</Words>
        </p>
        <p>
          <Figures {...risk.result} />
        </p>
      </Feature>

      <Feature
        title={gem.name}
        href={`/projects/${gem.slug}`}
        meta={[gem.context]}
        links={<TextLink href={`/projects/${gem.slug}`}>About the task</TextLink>}
        picture={<GemsPicture />}
      >
        <p>
          <Words>{gem.summary}</Words>
        </p>
        <p>
          <Figures {...gem.result} />
        </p>
      </Feature>
    </Features>
  );
}
