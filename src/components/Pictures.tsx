import Image, { type StaticImageData } from "next/image";
import gems from "@/assets/work/gems.png";
import mergeDay from "@/assets/work/merge-day.png";
import mergeNight from "@/assets/work/merge-night.png";
import paths from "@/assets/work/risk-paths.png";
import type { Project, ProjectImage } from "@/content/projects";
import { riskPaths } from "@/content/risk-paths";

/* The large pictures of the work. Each has something real in it: a result, the
   app itself, or the engine's own output. The gems and the roads are illustrations. */

const dollars = (n: number) => `$${n.toLocaleString("en-US")}`;
const count = (n: number) => n.toLocaleString("en-US");

function PixelPicture({ src, alt, className = "" }: { src: StaticImageData; alt: string; className?: string }) {
  // Unoptimized: resampling would blur the pixels, and the files are a few kilobytes.
  return <Image src={src} alt={alt} unoptimized className={`pixels ${className}`} />;
}

/* ───────────── Research ───────────── */
/** Every chart is this many squares wide. */
const SQUARES = 50;
type Axis = { from: number; to: number };

/** A row of squares with one value, or with the range between the lowest and the highest of several. */
function Squares({ axis, low, high }: { axis: Axis; low?: number; high: number }) {
  /** How many squares a value is from the left. Rounded, because 0.64 - 0.5 is a little more than 0.14 here. */
  const place = (value: number) => Number((((value - axis.from) / (axis.to - axis.from)) * SQUARES).toFixed(6));
  // Only whole squares: the one that each value falls in.
  const first = low === undefined ? 0 : Math.floor(place(low));
  const last = Math.ceil(place(high)) - 1;
  const gaps = [
    ...Array.from({ length: SQUARES }, (_, i) => `M${i + 0.86} 0h.14v4h-.14z`),
    ...[0, 1, 2, 3].map((i) => `M0 ${i + 0.86}h${SQUARES}v.14h-${SQUARES}z`),
  ];
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${SQUARES} 4`} className="mt-2 block w-full">
      <rect width={SQUARES} height="4" fill="var(--cell-empty)" />
      {low === undefined ? (
        <rect width={last + 1} height="4" fill="var(--cell-full)" />
      ) : (
        <>
          {/* The two ends are the results. What lies between them is only the span. */}
          <rect x={first} width={last + 1 - first} y="1" height="2" fill="var(--cell-span)" />
          <rect x={first} width="1" height="4" fill="var(--cell-full)" />
          <rect x={last} width="1" height="4" fill="var(--cell-full)" />
        </>
      )}
      <path d={gaps.join("")} fill="var(--panel)" />
    </svg>
  );
}

function Scale({ from, to }: { from: string; to: string }) {
  return (
    <p className="mt-2 flex justify-between gap-4 text-label font-semibold">
      <span>{from}</span>
      <span>{to}</span>
    </p>
  );
}

function Reading({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-4">
      <strong className="text-display font-extrabold tabular-nums">{value}</strong>
      <span className="text-label font-semibold sm:text-body">{children}</span>
    </p>
  );
}

/** The numbers come from the result line of the research entry in src/content/experience.ts. */
export function DetectorResult({ figures }: { figures: string[] }) {
  const [, best, range] = figures;
  const [low, high] = range.split(" to ").map(Number);
  const axis = { from: 0.5, to: 1 };
  return (
    <figure className="feature-picture panel auc">
      <figcaption className="text-label font-semibold sm:text-body">How well 5 published audio models tell real from fake, as AUC</figcaption>
      <div>
        <Reading value={best}>
          the best one (SLS), on <span className="whitespace-nowrap">In-the-Wild</span>
        </Reading>
        <Squares axis={axis} high={Number(best)} />
      </div>
      <div>
        <Reading value={range}>from the worst to the best of the 5, on the soundtracks of 2 video datasets</Reading>
        <Squares axis={axis} low={low} high={high} />
        <Scale from="0.5 is guessing" to="1.0 is perfect" />
      </div>
    </figure>
  );
}

/** `range` is the figure of the finding about AltFreezing in src/content/experience.ts. */
export function FlaggedResult({ range }: { range: string }) {
  const [low, high] = range.split(" to ").map((text) => parseFloat(text));
  return (
    <figure className="panel auc">
      <figcaption className="text-label font-semibold sm:text-body">
        Real videos that AltFreezing calls fake at its authors&apos; cutoff
      </figcaption>
      <div>
        <Reading value={range}>from the lowest to the highest across 3 <span className="whitespace-nowrap">face-swap</span> datasets</Reading>
        <Squares axis={{ from: 0, to: 100 }} low={low} high={high} />
        <Scale from="0% is none of them" to="100% is all" />
      </div>
    </figure>
  );
}

/* ───────────── Risk engine ───────────── */
/** An amount or a range that must not break, except on a screen that it does not fit on. */
function Whole({ children }: { children: string }) {
  return <span className="inline-block">{children}</span>;
}

export function RiskPicture({ wide = false }: { /** As a band across the window, not beside words. */ wide?: boolean }) {
  const { value, paths: runs, valueAtRisk, interval, stocks, days } = riskPaths;
  const tip = { "--tip": `${((riskPaths.high - value) / (riskPaths.high - riskPaths.low)) * 100}%` } as React.CSSProperties;
  return (
    <figure className={`feature-picture paths ${wide ? "paths-wide" : ""}`}>
      <div className="paths-fan">
        <PixelPicture
          src={paths}
          alt={`${count(runs)} simulated paths of a ${dollars(value)} portfolio over ${days} trading days, drawn as a fan that widens to the right. Most paths stay close to the start. A red band along the bottom marks the worst 1% on each day.`}
        />
        <span aria-hidden="true" className="paths-start" style={tip}>
          Start
        </span>
        <p aria-hidden="true" className="paths-end">
          1 year
          <span className="mt-1 block">
            <span className="swatch mr-1.5 inline-block size-3 bg-[#ff5f4a]" />
            the worst 1% on each day
          </span>
        </p>
      </div>
      <figcaption>
        <p className="paths-title">
          <strong className="block text-h2 font-extrabold">{count(runs)} simulated years</strong>
          <span>
            One example run of the Python engine: <br />
            <Whole>{dollars(value)}</Whole> in a made-up market of {stocks} stocks
          </span>
        </p>
        <p>
          <strong className="block text-h2 font-extrabold">
            About 1 in 100 ended <br />
            down <Whole>{dollars(valueAtRisk)}</Whole> or more
          </strong>
          95% range from simulation luck: <Whole>{`${dollars(interval[0])} to ${dollars(interval[1])}`}</Whole>
        </p>
      </figcaption>
    </figure>
  );
}

/* ───────────── The projects' own pictures ───────────── */
export function AppStill({ still }: { still: ProjectImage }) {
  return (
    <div className="feature-picture">
      <Image src={still.src} alt={still.alt} width={still.width} height={still.height} sizes="(min-width: 64rem) 60vw, 100vw" className="size-full object-cover" />
    </div>
  );
}

export function GemsPicture({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`feature-picture gems ${wide ? "gems-wide" : ""}`}>
      <PixelPicture src={gems} alt="Pixel illustration, not a screenshot: three made-up gems in the ground, a green hexagon, a purple one that comes to a point, and a pink triangle." />
    </div>
  );
}

/** The picture of any project, by what it has. */
export function ProjectPicture({ project, wide }: { project: Project; wide?: boolean }) {
  if (project.liveDemo?.still) return <AppStill still={project.liveDemo.still} />;
  if (project.riskDemo) return <RiskPicture wide={wide} />;
  return project.slug === "gem-hunters" ? <GemsPicture wide={wide} /> : null;
}

/* ───────────── Hack the Future ───────────── */
/** Three lanes that become one road. Drawn by merge() in scripts/make-pictures.mjs, which also leaves the posts for these signs. */
const SIGNS = [
  { name: "WhatsApp", x: 92, y: 31 },
  { name: "Email", x: 92, y: 64 },
  { name: "Spreadsheets", x: 92, y: 97 },
  { name: "One platform", x: 186, y: 61 },
];

/** Says what the platform is for, in the words of the entry in src/content/experience.ts. */
export function MergePicture() {
  return (
    <figure>
      <div role="img" aria-label="Pixel illustration: three lanes, signed WhatsApp, Email and Spreadsheets, run together into one road signed One platform." className="feature-picture merge">
        <div aria-hidden="true" className="merge-art">
          <PixelPicture src={mergeDay} alt="" className="by-day" />
          <PixelPicture src={mergeNight} alt="" className="at-night" />
          {SIGNS.map(({ name, x, y }) => (
            <span key={name} className="merge-sign" style={{ "--x": x, "--y": y } as React.CSSProperties}>
              {name}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="merge-caption">
        The platform is meant to replace scattered WhatsApp, email, and spreadsheet workflows.
      </figcaption>
    </figure>
  );
}
