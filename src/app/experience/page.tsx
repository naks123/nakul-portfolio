import type { Metadata } from "next";
import Container from "@/components/Container";
import Feature, { Features } from "@/components/Feature";
import Figures from "@/components/Figures";
import { AppStill, DetectorResult, FlaggedResult, MergePicture } from "@/components/Pictures";
import Strip from "@/components/scene/Strip";
import TextLink from "@/components/TextLink";
import Words from "@/components/Words";
import { experience, experienceAnchor, type Experience } from "@/content/experience";
import { getProject } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Experience",
  description:
    "Nakul Iyer's roles: deepfake detection research at Purdue VIP, design lead work at Purdue EPICS, and software development at Hack the Future.",
  path: "/experience",
});

const meta = (item: Experience) => [item.org, `${item.start} – ${item.end}`.replaceAll(" ", "\u00a0")];

function Bullets({ items, className }: { items: Experience["bullets"]; className: string }) {
  return (
    <ul className={className}>
      {items.map((bullet) => {
        const { lead, text, figure } = typeof bullet === "string" ? { lead: undefined, text: bullet, figure: undefined } : bullet;
        return (
          <li key={text} className="text-ink-muted">
            {lead ? <span className="mb-2 block text-h3 font-extrabold text-balance text-ink"><Words>{lead}</Words></span> : null}
            <Figures text={text} figures={figure ? [figure] : []} />
          </li>
        );
      })}
    </ul>
  );
}

function Stats({ items }: { items: NonNullable<Experience["stats"]> }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-x-8 gap-y-4">
      {items.map((stat) => (
        // Label first in the DOM (dt before dd), value first on screen.
        <div key={stat.label} className="flex flex-col-reverse justify-end">
          <dt className="text-label text-balance">{stat.label}</dt>
          <dd className="text-[2.125rem] leading-[1.15] font-extrabold whitespace-nowrap text-ink tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ExperiencePage() {
  const [research, epics, hack] = experience;
  // The finding with a chart of its own stands beside it, after the others.
  const flagged = research.bullets.find((bullet) => typeof bullet !== "string" && bullet.text.includes("AltFreezing"));
  const findings = research.bullets.filter((bullet) => bullet !== flagged);

  return (
    <>
      <Strip view="experience" title="Experience" />

      {/* Research: the main result, then the findings. The second result stands beside its own. */}
      <div className="pt-14 sm:pt-20">
        <Features>
          <Feature
            id={experienceAnchor(research)}
            heading="h2"
            title={research.role}
            meta={meta(research)}
            picture={<DetectorResult figures={research.result.figures} />}
          >
            <p>
              <Words>{research.summary}</Words>
            </p>
            {/* The other key figures are in the two charts. */}
            <Stats items={research.stats!.slice(0, 1)} />
          </Feature>
        </Features>
      </div>
      <Container className="flex flex-col gap-12 pt-12 pb-16 sm:pt-16 sm:pb-24 lg:gap-20">
        <Bullets items={findings} className="grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-8 lg:grid-cols-3" />
        {typeof flagged === "object" && flagged.figure ? (
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-8 lg:grid-cols-2">
            <Bullets items={[flagged]} className="max-w-measure" />
            <FlaggedResult range={flagged.figure} />
          </div>
        ) : null}
      </Container>

      <div className="bg-surface py-16 sm:py-24">
        <Features>
          <Feature
            id={experienceAnchor(epics)}
            heading="h2"
            title={epics.role}
            meta={meta(epics)}
            picture={<AppStill still={getProject("lit-labs")!.liveDemo!.still!} />}
            links={epics.links?.map((link) => (
              <TextLink key={link.href} href={link.href}>
                {link.label}
              </TextLink>
            ))}
          >
            <p>
              <Words>{epics.summary}</Words>
            </p>
            <Stats items={epics.stats!} />
            <Bullets items={epics.bullets} className="flex flex-col gap-3" />
          </Feature>
          <Feature id={experienceAnchor(hack)} heading="h2" title={hack.role} meta={meta(hack)} picture={<MergePicture />}>
            <p>
              <Words>{hack.summary}</Words>
            </p>
            <Bullets items={hack.bullets} className="flex flex-col gap-3" />
          </Feature>
        </Features>
      </div>
    </>
  );
}
