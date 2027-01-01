import Figures from "@/components/Figures";
import MasterEquationFigure from "@/components/MasterEquationFigure";
import Section from "@/components/Section";
import type { CaseStudy as CaseStudyData, CaseStudyBlock } from "@/content/projects";

const FIGURES = { "master-equation": MasterEquationFigure };

function Block({ block }: { block: CaseStudyBlock }) {
  if (block.kind === "figure") {
    const Figure = FIGURES[block.figure];
    return <Figure {...block} />;
  }

  if (block.kind === "list") {
    return (
      <dl className="flex max-w-measure flex-col gap-5">
        {block.items.map((item) => (
          <div key={item.term}>
            <dt className="font-medium text-ink">{item.term}</dt>
            <dd className="mt-1 text-ink-muted">
              <Figures text={item.text} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <p className="max-w-measure text-ink-muted">
      <Figures text={block.text} />
    </p>
  );
}

/** A longer project write-up: one section per one-word heading. */
export default function CaseStudy({ study }: { study: CaseStudyData }) {
  return (
    <>
      {study.sections.map((section) => (
        <Section
          key={section.heading}
          headingId={`case-${section.heading.toLowerCase()}`}
          heading={section.heading}
        >
          <div className="flex flex-col gap-5">
            {section.blocks.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
