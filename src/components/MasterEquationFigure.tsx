import type { CaseStudyBlock } from "@/content/projects";
import { masterEquation as data } from "@/content/master-equation";

/* Line style as well as color tells the three series apart. */
const SERIES = [
  { key: "actual", label: "Lead over the market", joiner: null, stroke: "var(--color-accent)", width: 3, dash: undefined },
  { key: "drift", label: "Drift", joiner: "=", stroke: "var(--color-ink-muted)", width: 2, dash: undefined },
  { key: "diversityChange", label: "Change in diversity", joiner: "+", stroke: "var(--color-ink-muted)", width: 2, dash: "6 5" },
] as const;

const TICKS = [0, 0.1, 0.2];
const TOP = 0.25; // top of the vertical axis
const height = (value: number) => (1 - value / TOP) * 100;
const points = (values: number[]) =>
  values.map((v, i) => `${(data.year[i] / data.years) * 100},${height(v)}`).join(" ");

type Props = Omit<Extract<CaseStudyBlock, { kind: "figure" }>, "kind" | "figure">;

/** One simulated path: the portfolio's lead over the market and the two parts that add up to it. */
export default function MasterEquationFigure({ title, intro, alt, caption }: Props) {
  return (
    <figure className="border-t border-line pt-6 sm:rounded-card sm:border sm:bg-bg sm:p-(--space-card)">
      <h3 className="text-lead font-medium">{title}</h3>
      <p className="mt-3 max-w-measure text-ink-muted">{intro}</p>

      {/* The legend doubles as the result: where each line ends, written as the sum. */}
      <ul className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:gap-x-4">
        {SERIES.map((series) => (
          <li key={series.key} className="flex items-end gap-4">
            {series.joiner ? (
              <span className="w-4 text-center text-2xl leading-8 text-ink-subtle">{series.joiner}</span>
            ) : null}
            <span className={series.joiner ? undefined : "pl-8 sm:pl-0"}>
              <span className="flex items-center gap-2 text-sm text-ink-muted">
                <svg aria-hidden="true" width="24" height="4" className="shrink-0">
                  <line x1="0" x2="24" y1="2" y2="2" stroke={series.stroke} strokeWidth={series.width} strokeDasharray={series.dash} />
                </svg>
                {series.label}
              </span>
              <span className="block text-2xl font-medium text-ink tabular-nums">
                {data[series.key].at(-1)?.toFixed(3)}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-8 grid grid-cols-[2rem_minmax(0,1fr)] text-xs text-ink-muted tabular-nums">
        <div aria-hidden="true" className="relative">
          {TICKS.map((tick) => (
            <span key={tick} className="absolute -translate-y-1/2" style={{ top: `${height(tick)}%` }}>
              {tick.toFixed(1)}
            </span>
          ))}
        </div>
        <svg
          role="img"
          aria-label={alt}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-56 w-full overflow-visible sm:h-80"
        >
          {TICKS.map((tick) => (
            <line key={tick} x1="0" x2="100" y1={height(tick)} y2={height(tick)} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}
          {SERIES.map((series) => (
            <polyline
              key={series.key}
              points={points(data[series.key])}
              fill="none"
              stroke={series.stroke}
              strokeWidth={series.width}
              strokeDasharray={series.dash}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        <div aria-hidden="true" className="col-start-2 mt-3 flex justify-between">
          <span>Year 0</span>
          <span>Year {data.years / 2}</span>
          <span>Year {data.years}</span>
        </div>
      </div>

      <figcaption className="mt-6 max-w-measure text-ink-muted">{caption}</figcaption>

      <details className="mt-4 text-sm text-ink-muted">
        <summary className="w-fit cursor-pointer py-2 font-medium text-ink pointer-coarse:py-3">Yearly values</summary>
        <table className="mt-2 w-full max-w-measure text-right tabular-nums">
          <thead className="text-ink-subtle">
            <tr>
              {["Year", "Lead", "Drift", "Diversity"].map((heading) => (
                <th key={heading} scope="col" className="py-1 font-normal first:text-left">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.year.map((year, i) =>
              Number.isInteger(year) ? (
                <tr key={year} className="border-t border-line">
                  <th scope="row" className="py-1 text-left font-normal">
                    {year}
                  </th>
                  {SERIES.map((series) => (
                    <td key={series.key}>{data[series.key][i].toFixed(3)}</td>
                  ))}
                </tr>
              ) : null,
            )}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
