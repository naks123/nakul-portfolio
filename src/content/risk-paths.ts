/**
 * What the risk engine returned for the picture on the home page. Written by
 * scripts/make-pictures.mjs from a real run (scripts/risk-paths.py). Do not edit by hand.
 */
export const riskPaths = {
  /** Dollars at the start of every path. */
  value: 100000,
  paths: 10000,
  /** Trading days simulated. */
  days: 252,
  stocks: 20,
  /** Value at risk at this confidence level, and its 95% error range, in dollars. */
  level: 0.99,
  valueAtRisk: 12392,
  interval: [11992, 12890],
  /** Vertical range of the picture, in dollars. */
  low: 76000,
  high: 130000,
};
