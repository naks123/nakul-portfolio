"use client";

import { useEffect, useId, useRef, useState } from "react";
import Band from "@/components/Band";
import {
  equalCovariance,
  histogram,
  simulateLosses,
  standardNormals,
  varEs,
  varInterval,
} from "@/lib/risk-demo";

const VALUE = 100_000;
const WEIGHTS = [1 / 3, 1 / 3, 1 / 3];
const STOCKS = WEIGHTS.length;
const MAX_DAYS = 21;
const PATH_CHOICES = [1_000, 5_000, 10_000];
const MAX_PATHS = PATH_CHOICES[PATH_CHOICES.length - 1];
const BINS = 48;
// The axis snaps to these, so a small change in risk visibly widens the shape
// instead of rescaling the chart under it.
const AXIS_LIMITS = [2, 3, 5, 7.5, 10, 15, 20, 30, 50, 75, 100, 150, 250].map((k) => k * 1000);

type Settings = {
  /** Percent a year. */
  volatility: number;
  /** Percent. */
  correlation: number;
  days: number;
  paths: number;
  alpha: number;
};

const DEFAULTS: Settings = { volatility: 25, correlation: 30, days: 10, paths: 10_000, alpha: 0.99 };

function run(settings: Settings, normals: Float64Array) {
  const losses = simulateLosses({
    covariance: equalCovariance(STOCKS, settings.volatility / 100, settings.correlation / 100),
    growth: WEIGHTS.map(() => 0),
    weights: WEIGHTS,
    value: VALUE,
    days: settings.days,
    paths: settings.paths,
    normals,
    normalDays: MAX_DAYS,
  }).sort();
  const widest = Math.max(-losses[0], losses[losses.length - 1]);
  const limit = AXIS_LIMITS.find((l) => l >= widest) ?? widest;
  return {
    settings,
    limit,
    counts: histogram(losses, limit, BINS),
    interval: varInterval(losses, settings.alpha),
    ...varEs(losses, settings.alpha),
  };
}

type Result = ReturnType<typeof run>;

const dollars = (n: number) => `${n < 0 ? "−" : ""}$${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
const axisDollars = (n: number) => `$${(Math.abs(n) / 1000).toLocaleString("en-US")}k`;
const plural = (n: number) => `${n} trading day${n === 1 ? "" : "s"}`;

function describe({ settings, valueAtRisk, expectedShortfall, interval }: Result) {
  const range = interval ? `, 95% confidence interval ${dollars(interval[0])} to ${dollars(interval[1])}` : "";
  return `${settings.alpha * 100}% VaR over ${plural(settings.days)}: ${dollars(valueAtRisk)}${range}. Expected shortfall: ${dollars(expectedShortfall)}.`;
}

/** A small, in-browser version of the engine's Gaussian backend and VaR estimate. */
export default function RiskDemo() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [seed, setSeed] = useState(1);
  const [result, setResult] = useState<Result | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const draws = useRef<{ seed: number; normals: Float64Array } | null>(null);
  const announced = useRef(false);

  // After paint, so a dragged slider keeps moving while the paths are recomputed.
  // The draws are kept until a new set is asked for: when a setting changes, the
  // chart moves because of the setting and not because of fresh noise.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (draws.current?.seed !== seed) {
        draws.current = { seed, normals: standardNormals(MAX_PATHS * MAX_DAYS * STOCKS, seed) };
      }
      setResult(run(settings, draws.current.normals));
    }, 0);
    return () => clearTimeout(timer);
  }, [settings, seed]);

  // Tell screen readers once the visitor settles, not on every slider step or on page load.
  useEffect(() => {
    if (!result) return;
    if (!announced.current) {
      announced.current = true;
      return;
    }
    const timer = setTimeout(() => setAnnouncement(describe(result)), 700);
    return () => clearTimeout(timer);
  }, [result]);

  const set = (change: Partial<Settings>) => setSettings((s) => ({ ...s, ...change }));
  const percent = settings.alpha * 100;

  return (
    <Band headingId="risk-demo" heading="Try it" tone="surface">
      <p className="max-w-[44rem] text-lead">
        How much could $100,000 in three stocks lose?{" "}
        <span className="print:hidden">
          Change the settings and the simulation reruns in your browser.
        </span>
      </p>
      {/* Paper has no sliders, so it states what they were set to. */}
      <p className="needs-js hidden text-label text-ink-muted print:block">
        {`Simulated with ${settings.volatility}% volatility a year for each stock, ${(settings.correlation / 100).toFixed(2)} correlation, a horizon of ${plural(settings.days)}, and ${settings.paths.toLocaleString("en-US")} paths.`}
      </p>

      <div className="needs-js mt-6">
        {/* Results come first, so that the chart shows above the sliders that move it. */}
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] items-end gap-x-6 gap-y-4 sm:grid-cols-[5fr_5fr_9fr] sm:gap-x-4">
          <Stat term={`${percent}% VaR`} value={result && dollars(result.valueAtRisk)} />
          <Stat term="Expected shortfall" value={result && dollars(result.expectedShortfall)} />
          <Stat
            wide
            term="95% interval on VaR"
            value={
              result &&
              (result.interval ? (
                // Each amount stays whole; the range may wrap around "to".
                <>
                  <span className="whitespace-nowrap">{dollars(result.interval[0])}</span> to{" "}
                  <span className="whitespace-nowrap">{dollars(result.interval[1])}</span>
                </>
              ) : (
                "Too few paths"
              ))
            }
          />
        </dl>
        <Chart result={result} />
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 sm:items-end lg:gap-x-12 print:hidden">
          <Slider
            label="Volatility of each stock"
            value={settings.volatility}
            min={10}
            max={60}
            text={`${settings.volatility}% a year`}
            onChange={(volatility) => set({ volatility })}
          />
          <Slider
            label="Correlation between them"
            value={settings.correlation}
            min={0}
            max={95}
            step={5}
            text={(settings.correlation / 100).toFixed(2)}
            onChange={(correlation) => set({ correlation })}
          />
          <Slider
            label="Horizon"
            value={settings.days}
            min={1}
            max={MAX_DAYS}
            text={plural(settings.days)}
            onChange={(days) => set({ days })}
          />
          <Choice
            label="Simulated paths"
            options={PATH_CHOICES}
            value={settings.paths}
            format={(n) => n.toLocaleString("en-US")}
            onChange={(paths) => set({ paths })}
          />
          <Choice
            label="Confidence level"
            options={[0.95, 0.99]}
            value={settings.alpha}
            format={(a) => `${a * 100}%`}
            onChange={(alpha) => set({ alpha })}
          />
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="min-h-11 self-end justify-self-start rounded-card border border-line-strong px-5 text-sm font-bold text-ink transition-colors duration-(--duration-hover) hover:border-ink hover:bg-surface-2"
          >
            Draw new random paths
          </button>
        </div>
      </div>

      <p className="needs-js mt-8 min-h-[7em] max-w-measure text-sm text-ink-muted sm:min-h-[4.5em]">
        {result
          ? `${result.tailCount.toLocaleString("en-US")} of the ${result.settings.paths.toLocaleString("en-US")} simulated outcomes lost ${dollars(result.valueAtRisk)} or more. Expected shortfall is their average loss. Fewer paths make the interval wider, because the estimate is less certain.`
          : null}
      </p>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <details className="mt-4 text-sm text-ink-muted">
        <summary className="w-fit cursor-pointer py-1 font-bold text-ink pointer-coarse:py-3">
          What is simplified here
        </summary>
        <ul className="mt-2 flex max-w-measure list-disc flex-col gap-2 pl-5">
          <li>
            The three stocks are made up. They share one volatility and one correlation, start at equal
            weights rebalanced daily, and have a log growth rate of zero. No market data is used.
          </li>
          <li>
            This is a TypeScript rewrite of one part of the Python engine: the Gaussian backend with
            Cholesky-correlated daily steps. The bootstrap, Atlas and volatility-stabilized backends are
            only in the Python version.
          </li>
          <li>
            VaR, expected shortfall and the interval use the engine&apos;s definitions. VaR is one of the
            sorted losses, and the interval is two others chosen from binomial quantiles.
          </li>
          <li>
            The interval covers simulation error only. It says nothing about whether normal returns are
            the right model, and real markets have more extreme days than this one.
          </li>
          <li>Educational, not investment advice.</li>
        </ul>
      </details>
    </Band>
  );
}

/** `wide` takes a whole row on a phone, where a range does not fit in half of one. */
function Stat({ term, value, wide }: { term: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-full sm:col-span-1" : undefined}>
      <dt className="text-sm text-ink-muted">{term}</dt>
      <dd className="text-h2 font-extrabold text-ink tabular-nums">
        {value ?? <span aria-label="Calculating">…</span>}
      </dd>
    </div>
  );
}

function Slider({
  label,
  text,
  value,
  onChange,
  ...range
}: {
  label: string;
  /** The value in words, shown and read out. */
  text: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-4 pb-1 text-sm">
        <label htmlFor={id} className="text-ink-muted">
          {label}
        </label>
        <span aria-hidden="true" className="font-semibold text-ink tabular-nums">
          {text}
        </span>
      </div>
      <input
        id={id}
        type="range"
        value={value}
        aria-valuetext={text}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="slider"
        style={{ "--at": (value - range.min) / (range.max - range.min) } as React.CSSProperties}
        {...range}
      />
    </div>
  );
}

function Choice({
  label,
  options,
  value,
  format,
  onChange,
}: {
  label: string;
  options: number[];
  value: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm text-ink-muted">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="relative choice inline-flex min-h-11 cursor-pointer items-center rounded-card border border-line-strong px-3.5 text-sm text-ink tabular-nums has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
          >
            <input
              type="radio"
              name={name}
              checked={option === value}
              onChange={() => onChange(option)}
              className="absolute inset-0 size-full cursor-pointer appearance-none rounded-card outline-none"
            />
            {format(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Histogram of losses, gains on the left. Everything is placed in percent, so it needs no measuring. */
function Chart({ result }: { result: Result | null }) {
  const x = (loss: number) => (result ? ((loss + result.limit) / (2 * result.limit)) * 100 : 0);
  const width = 100 / BINS;
  const tallest = result ? Math.max(...result.counts) : 1;
  const cut = result ? x(result.valueAtRisk) : 100;

  return (
    <div
      role="img"
      aria-label={
        result
          ? `Histogram of simulated losses, from a gain of ${axisDollars(result.limit)} to a loss of ${axisDollars(result.limit)}. ${describe(result)}`
          : "Histogram of simulated losses"
      }
      className="mt-5 sm:mt-8"
    >
      <div className="relative h-7 text-sm text-ink">
        {result ? (
          <span
            className="absolute whitespace-nowrap"
            // Hang the label to the left once it would run off the right edge.
            style={cut > 60 ? { right: `${100 - cut}%` } : { left: `${cut}%` }}
          >
            VaR {dollars(result.valueAtRisk)}
          </span>
        ) : null}
      </div>
      <div className="relative h-40 border-b border-line-strong sm:h-64">
        {result ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {result.interval ? (
              <rect
                className="chart-interval"
                x={x(result.interval[0])}
                width={x(result.interval[1]) - x(result.interval[0])}
                height="100"
                fill="var(--color-accent)"
                fillOpacity="0.16"
                stroke="var(--color-accent)"
                strokeOpacity="0.55"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
            {result.counts.map((count, i) => {
              if (!count) return null;
              const left = i * width;
              const right = left + width * 0.86;
              const height = (count / tallest) * 100;
              const split = Math.min(right, Math.max(left, cut));
              return (
                <g key={i}>
                  <rect
                    x={left}
                    width={split - left}
                    y={100 - height}
                    height={height}
                    fill="var(--bars)"
                  />
                  <rect
                    x={split}
                    width={right - split}
                    y={100 - height}
                    height={height}
                    fill="var(--tail)"
                  />
                </g>
              );
            })}
            <line
              className="chart-cut"
              x1={cut}
              x2={cut}
              y1="0"
              y2="100"
              stroke="var(--color-ink)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ) : null}
      </div>
      <div className="mt-2 flex justify-between text-xs text-ink-muted tabular-nums">
        <span>{result ? `${axisDollars(result.limit)} gain` : "Gain"}</span>
        <span>$0</span>
        <span>{result ? `${axisDollars(result.limit)} loss` : "Loss"}</span>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-muted">
        <li className="flex items-center gap-2">
          <span className="swatch size-3 bg-(--tail)" /> Losses at or beyond VaR
        </li>
        <li className="flex items-center gap-2">
          <span className="swatch swatch-interval size-3 border border-accent/55 bg-accent/16" /> 95% interval on VaR
        </li>
      </ul>
    </div>
  );
}
