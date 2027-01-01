"""Runs the risk engine and saves what the home page shows of it.

    cd ~/Stochastic-Portfolio-Theory-Engine
    uv run --no-sync python <this repo>/scripts/risk-paths.py

Writes scripts/data/risk-paths.json: 10,000 simulated one-year paths of $100,000
in the market portfolio of the engine's 20-stock Atlas model (the settings that
its app starts with), counted into a grid, plus the value at risk with its error
range. scripts/make-pictures.mjs draws the picture from that file. The seed is
fixed, so a second run gives the same numbers.
"""

import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, "app")
from pipeline import AtlasSettings  # noqa: E402  (the engine's own app settings)
from spt_engine.portfolios import MarketPortfolio  # noqa: E402
from spt_engine.risk import risk_report  # noqa: E402
from spt_engine.risk.evaluate import step_log_returns  # noqa: E402
from spt_engine.simulate import AtlasBackend  # noqa: E402

VALUE, PATHS, STEPS, ALPHA, SEED = 100_000, 10_000, 252, 0.99, 2026
COLUMNS, ROWS, LOW, HIGH = 126, 72, 76_000, 130_000  # two trading days by $750

settings = AtlasSettings()
backend = AtlasBackend(settings.params())
y0 = -np.log(np.arange(1, settings.n + 1, dtype=np.float64))
rng = np.random.default_rng(SEED)
logs = np.concatenate(
    [step_log_returns(MarketPortfolio(), backend.simulate(y0, STEPS, 1_000, rng)) for _ in range(PATHS // 1_000)]
)
total = logs.sum(axis=1)
report = risk_report("Market", total, total, ALPHA, VALUE)

worth = VALUE * np.exp(np.cumsum(logs, axis=1))[:, 1::2]  # after every second day
size = (HIGH - LOW) / ROWS
grid = [np.histogram(worth[:, c], bins=ROWS, range=(LOW, HIGH))[0][::-1].tolist() for c in range(COLUMNS)]
outside = int(((worth < LOW) | (worth > HIGH)).any(axis=1).sum())
# The value that only the worst 1% of paths are below, on each day shown.
floor = np.sort(worth, axis=0)[PATHS // 100 - 1].round().astype(int).tolist()

out = {
    "value": VALUE, "paths": PATHS, "days": STEPS, "stocks": settings.n, "alpha": ALPHA, "seed": SEED,
    "var": round(report.var), "interval": [round(v) for v in report.var_ci], "shortfall": round(report.es),
    "low": LOW, "high": HIGH, "cell": size, "pathsOutsideGrid": outside, "floor": floor, "grid": grid,
}
path = pathlib.Path(__file__).parent / "data" / "risk-paths.json"
path.write_text(json.dumps(out, separators=(",", ":")) + "\n")
print({k: v for k, v in out.items() if k not in ("grid", "floor")}, "median", np.median(worth[:, -1]), worth.min(), worth.max())
