import Band from "@/components/Band";
import Figures from "@/components/Figures";
import MasterEquationFigure from "@/components/MasterEquationFigure";
import type { CaseStudy as CaseStudyData, CaseStudyBlock, CaseStudyItem } from "@/content/projects";

const FIGURES = { "master-equation": MasterEquationFigure };
const marked = (figure?: string) => (figure ? [figure] : []);

function Bars({ bars }: { bars: NonNullable<CaseStudyItem["bars"]> }) {
  return bars.map(({ label, value }) => (
    <span key={label} className="mb-3 block">
      <span className="flex items-baseline justify-between gap-3 text-label font-semibold text-ink">
        {label} <span className="text-h3 font-extrabold tabular-nums">{value}</span>
      </span>
      <span className="mt-1 block h-4 bg-surface-2">
        <span className="bar block h-full" style={{ width: value }} />
      </span>
    </span>
  ));
}

function Block({ block, lead }: { block: CaseStudyBlock; lead: boolean }) {
  if (block.kind === "figure") {
    const Figure = FIGURES[block.figure];
    return <Figure {...block} />;
  }

  if (block.kind === "list") {
    return (
      <dl className="my-3 grid gap-x-12 gap-y-8 sm:grid-cols-2">
        {block.items.map((item) => (
          // Without bars of its own, a term next to ones that have them still lines up with its text.
          <div key={item.term}>
            <dt className="text-h3 font-extrabold text-balance text-ink">{item.term}</dt>
            <dd className="mt-2 text-ink-muted">
              {item.bars ? <Bars bars={item.bars} /> : null}
              <Figures text={item.text} figures={marked(item.figure)} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <p className={lead ? "max-w-[44rem] text-lead text-ink" : "max-w-[44rem] text-ink-muted"}>
      <Figures text={block.text} figures={marked(block.figure)} />
    </p>
  );
}

export const sectionId = (heading: string) => `case-${heading.toLowerCase()}`;

/** A longer project write-up: one band per one-word heading, each opening with its main sentence in larger type. */
export default function CaseStudy({ study }: { study: CaseStudyData }) {
  return study.sections.map((section, s) => (
    <Band key={section.heading} headingId={sectionId(section.heading)} heading={section.heading} tone={s % 2 ? "surface" : "page"}>
      <div className="flex flex-col gap-5">
        {section.blocks.map((block, i) => (
          <Block key={i} block={block} lead={i === 0} />
        ))}
      </div>
    </Band>
  ));
}
