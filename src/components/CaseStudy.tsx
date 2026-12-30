import Figures from "@/components/Figures";
import MasterEquationFigure from "@/components/MasterEquationFigure";
import type { CaseStudy as CaseStudyData, CaseStudyBlock } from "@/content/projects";

const FIGURES = { "master-equation": MasterEquationFigure };

/* From lg up the section heading has its own column. Text and lists sit beside
   it; figures take the whole card. */
function Block({ block }: { block: CaseStudyBlock }) {
  if (block.kind === "figure") {
    const Figure = FIGURES[block.figure];
    return (
      <div className="min-w-0 lg:col-span-2">
        <Figure {...block} />
      </div>
    );
  }

  if (block.kind === "list") {
    return (
      <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2 lg:col-start-2">
        {block.items.map((item) => (
          <div key={item.term} className="border-t border-line-strong pt-4">
            <dt className="font-medium text-ink">{item.term}</dt>
            <dd className="mt-2 max-w-measure text-ink-muted">
              <Figures text={item.text} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <p className="max-w-measure text-ink-muted lg:col-start-2">
      <Figures text={block.text} />
    </p>
  );
}

/** A longer project write-up: one card per one-word heading. */
export default function CaseStudy({ study }: { study: CaseStudyData }) {
  return (
    <div className="flex flex-col gap-6">
      {study.sections.map((section) => (
        <section
          key={section.heading}
          data-reveal
          aria-labelledby={`case-${section.heading.toLowerCase()}`}
          className="grid content-start gap-6 rounded-card border border-line bg-surface p-(--space-card) lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-x-16"
        >
          <h2
            id={`case-${section.heading.toLowerCase()}`}
            className="self-start text-h3 font-medium lg:col-start-1 lg:row-start-1"
          >
            {section.heading}
          </h2>
          {section.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </section>
      ))}
    </div>
  );
}
