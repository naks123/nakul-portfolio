/**
 * The maths behind RiskDemo: one slice of the Python risk engine, in the browser.
 * No React and no DOM, so it can be checked against the engine on its own.
 *
 * Ported from Stochastic-Portfolio-Theory-Engine/src/spt_engine:
 *   simulate/gaussian.py   Y <- Y + gamma dt + C sqrt(dt) Z,  C C' = a
 *   risk/evaluate.py       step gross return sum_i pi_i exp(dY_i); P&L = value * expm1(sum of logs)
 *   risk/measures.py       VaR, ES and the order-statistic interval on VaR
 *
 * Losses are positive numbers (loss = -P&L).
 */

export const TRADING_DAYS = 252;

/** Lower Cholesky factor, row-major. Throws if `a` is not positive definite. */
export function cholesky(a: number[][]): number[][] {
  const n = a.length;
  const c = a.map(() => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = a[i][j];
      for (let k = 0; k < j; k++) sum -= c[i][k] * c[j][k];
      if (i === j) {
        if (!(sum > 0)) throw new RangeError("covariance must be positive definite");
        c[i][i] = Math.sqrt(sum);
      } else {
        c[i][j] = sum / c[j][j];
      }
    }
  }
  return c;
}

/** Annual covariance of `n` stocks that share one volatility and one pairwise correlation. */
export function equalCovariance(n: number, volatility: number, correlation: number): number[][] {
  const variance = volatility * volatility;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? variance : correlation * variance)),
  );
}

/** Seeded standard normals: mulberry32 uniforms through Box-Muller. The same seed gives the same draws. */
export function standardNormals(count: number, seed: number): Float64Array {
  let state = seed >>> 0;
  const uniform = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; // in (0, 1), never 0
  };
  const out = new Float64Array(count);
  for (let i = 0; i < count; i += 2) {
    const radius = Math.sqrt(-2 * Math.log(uniform()));
    const angle = 2 * Math.PI * uniform();
    out[i] = radius * Math.cos(angle);
    if (i + 1 < count) out[i + 1] = radius * Math.sin(angle);
  }
  return out;
}

export type Simulation = {
  /** Annual covariance of log returns. */
  covariance: number[][];
  /** Annual growth rate of each stock's log price. */
  growth: number[];
  /** Portfolio weights, restored at the start of every day. */
  weights: number[];
  value: number;
  days: number;
  paths: number;
  /** Standard normals indexed [path][day][stock], flattened. */
  normals: Float64Array;
  /** Days stored per path in `normals`; at least `days`. A shorter horizon reads the first ones. */
  normalDays: number;
};

/** One loss per path. */
export function simulateLosses(s: Simulation): Float64Array {
  const n = s.weights.length;
  if (s.days > s.normalDays || s.normals.length < s.paths * s.normalDays * n) {
    throw new RangeError("not enough normal draws for this many paths and days");
  }
  const dt = 1 / TRADING_DAYS;
  const drift = s.growth.map((g) => g * dt);
  const scale = cholesky(s.covariance).map((row) => row.map((c) => c * Math.sqrt(dt)));
  const losses = new Float64Array(s.paths);

  for (let p = 0; p < s.paths; p++) {
    let logReturn = 0;
    for (let d = 0; d < s.days; d++) {
      const at = (p * s.normalDays + d) * n;
      let gross = 0;
      for (let i = 0; i < n; i++) {
        let step = drift[i];
        for (let j = 0; j <= i; j++) step += scale[i][j] * s.normals[at + j];
        gross += s.weights[i] * Math.exp(step);
      }
      logReturn += Math.log(gross);
    }
    losses[p] = -s.value * Math.expm1(logReturn);
  }
  return losses;
}

function checkAlpha(alpha: number) {
  if (!(alpha > 0 && alpha < 1)) throw new RangeError(`alpha must be in (0, 1), got ${alpha}`);
}

/**
 * VaR = L_(ceil(alpha N)), 1-indexed; ES = mean of the losses from there up.
 * `sorted` must be ascending. `tailCount` is how many losses ES averages.
 */
export function varEs(sorted: Float64Array, alpha: number) {
  checkAlpha(alpha);
  const n = sorted.length;
  if (n === 0) throw new RangeError("losses must not be empty");
  const i = Math.ceil(alpha * n - 1e-9) - 1; // same guard as the engine: 0.99 * 10,000 = 9900.000000000002
  let sum = 0;
  for (let k = i; k < n; k++) sum += sorted[k];
  return { valueAtRisk: sorted[i], expectedShortfall: sum / (n - i), tailCount: n - i };
}

/** Smallest k with P(B <= k) >= q, B ~ Binomial(n, p). Summed in log space, so p^n cannot underflow. */
export function binomialQuantile(q: number, n: number, p: number): number {
  const logOdds = Math.log(p) - Math.log1p(-p);
  let logPmf = n * Math.log1p(-p);
  let cdf = Math.exp(logPmf);
  let k = 0;
  while (cdf < q && k < n) {
    logPmf += Math.log((n - k) / (k + 1)) + logOdds;
    cdf += Math.exp(logPmf);
    k++;
  }
  return k;
}

/**
 * Distribution-free interval on VaR: (L_(j), L_(k)) with j and k from binomial
 * quantiles, so P(j <= B < k) is at least `level`. Null when there are too few
 * paths, where the engine raises.
 */
export function varInterval(sorted: Float64Array, alpha: number, level = 0.95): [number, number] | null {
  checkAlpha(alpha);
  const n = sorted.length;
  const tail = (1 - level) / 2;
  const j = binomialQuantile(tail, n, alpha);
  const k = binomialQuantile(1 - tail, n, alpha) + 1;
  return j < 1 || k > n ? null : [sorted[j - 1], sorted[k - 1]];
}

/** Counts in `bins` equal bins across [-limit, limit]. */
export function histogram(losses: Float64Array, limit: number, bins: number): number[] {
  const counts = new Array<number>(bins).fill(0);
  for (const loss of losses) {
    const bin = Math.floor(((loss + limit) / (2 * limit)) * bins);
    counts[Math.min(bins - 1, Math.max(0, bin))]++;
  }
  return counts;
}
