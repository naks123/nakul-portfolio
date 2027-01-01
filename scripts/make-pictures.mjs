/*
 * Draws the pixel pictures of the work:
 *
 *   src/assets/work/risk-paths.png   from real output of the risk engine (scripts/risk-paths.py)
 *   src/assets/work/gems.png         an illustration for Gem Hunters, with no data and nothing from the study in it
 *   src/assets/work/merge-*.png      an illustration for Hack the Future, by day and at night: three lanes that become one road
 *
 * and writes the risk numbers shown beside the first one to src/content/risk-paths.ts.
 *
 *   node scripts/make-pictures.mjs           write the files
 *   node scripts/make-pictures.mjs --check   change nothing, fail if a file is out of date
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { barn, COLORS, tree } from "./make-scene.mjs";
import { Art, bayer, png, random, sameFile } from "./pixel.mjs";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const data = JSON.parse(readFileSync(at("data/risk-paths.json"), "utf8"));

/* ───────────── Risk engine: where 10,000 paths go ───────────── */
// One pixel is two trading days wide and data.cell dollars high. Its color says how many paths pass
// through it, in steps that double. Pixels below the worst 1% on that day are red instead.
const BLUES = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];
const riskColors = {
  p1: "#1d327c", p2: "#2649a3", p3: "#2f66cf", p4: "#5592ea", p5: "#8fbdf6", p6: "#c9e0fb", p7: "#ffffff",
  t1: "#b5303a", t2: "#ff5f4a",
};
function risk() {
  const rows = data.grid[0].length;
  const art = new Art(data.grid.length, rows);
  data.grid.forEach((column, x) => {
    column.forEach((count, y) => {
      if (!count) return;
      const middle = data.high - (y + 0.5) * data.cell;
      if (middle < data.floor[x]) art.set(x, y, count > 3 ? "t2" : "t1");
      else art.set(x, y, BLUES[Math.min(BLUES.length - 1, Math.floor(Math.log2(count) / 1.55))]);
    });
  });
  return art;
}

/* ───────────── Gem Hunters: three gems in the ground ───────────── */
// Made up for this page. Keep them that way: do not draw the gems of the study, neither their shapes nor their colors.
const gemColors = {
  sky0: "#2866d0", sky1: "#76acee", g0: "#17533a", g1: "#2c7a4c", g2: "#4b9b50", g3: "#86bd55",
  d0: "#2a1830", d1: "#3a2138", d2: "#4d2c3f", d3: "#653a44", d4: "#7d4a48", r0: "#8a7284", r1: "#b39aa4", r2: "#5d4560",
  ink: "#1d0f24", glint: "#ffffff",
  e0: "#0c5a48", e1: "#129a74", e2: "#3ccf9a", e3: "#b9f7d8",
  v0: "#43207f", v1: "#7440c4", v2: "#a577ee", v3: "#dcc8ff",
  p0: "#7c154f", p1: "#c92d80", p2: "#f067ab", p3: "#ffc4e0",
};
/** A cut gem: an outline, a flat table in the middle, and facets between the two, each in one tone. */
function gem(art, cx, cy, outline, table, [dark, mid, light, pale]) {
  const n = outline.length;
  const put = (list) => list.map(([x, y]) => [cx + x, cy + y]);
  art.poly(put(outline.map(([x, y]) => [x * 1.1, y * 1.1])), "ink");
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % n];
    const a = table[i];
    const b = table[(i + 1) % n];
    const nx = (p[0] + q[0]) / 2;
    const ny = (p[1] + q[1]) / 2;
    const lit = (nx * 0.55 - ny * 0.83) / (Math.hypot(nx, ny) || 1);
    art.poly(put([p, q, b, a]), lit > 0.72 ? pale : lit > 0.1 ? light : lit > -0.55 ? mid : dark);
  });
  art.poly(put(table), (x, y) => ((x - cx) * 0.55 - (y - cy) * 0.83 + (bayer(x, y) - 0.5) * 2 > 1 ? light : mid));
  table.forEach((p, i) => {
    const q = table[(i + 1) % n];
    art.line(cx + p[0], cy + p[1], cx + q[0], cy + q[1], dark);
    art.line(cx + p[0], cy + p[1], cx + outline[i][0], cy + outline[i][1], dark);
  });
}
const GEMS = [90, 140, 190];
/** Rows of open sky above the cut, for tall frames. */
const SKY = 31;
function gems() {
  // Wider than the three gems need, so that a wide window can show more earth on either side.
  const [W, H] = [280, 119];
  const art = new Art(W, H);
  const rnd = random(5);
  // A cut through the ground: sky, grass, topsoil, then darker and darker earth with uneven borders.
  const border = (x, k) => Math.sin(x / 17 + k * 2) * 2.2 + Math.sin(x / 7 + k) * 1.1;
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      const b = (k) => border(x, k);
      art.set(x, y, y < 12 + b(0) * 0.5 ? (bayer(x, y) < (y - 2) / 12 ? "sky1" : "sky0") : y < 17 + b(0) * 0.5 ? "g1" : y < 28 + b(1) ? "d4" : y < 48 + b(2) ? "d3" : y < 84 + b(3) ? "d2" : y < 104 + b(4) ? "d1" : "d0");
    }
    const top = Math.round(12 + border(x, 0) * 0.5);
    const blade = Math.floor(rnd() * 4);
    for (let i = 0; i < blade; i++) art.set(x, top - i, i === blade - 1 ? "g3" : "g2");
    if (rnd() > 0.5) art.set(x, top + 5, "g0");
  }
  // Stones and roots.
  for (let i = 0; i < 66; i++) {
    const [x, y, r] = [rnd() * W, 26 + rnd() * 90, 1 + rnd() * 2.6];
    if (GEMS.some((g) => Math.hypot(x - g, y - 66) < 30)) continue;
    for (let j = -3; j <= 3; j++) for (let k = -4; k <= 4; k++) if ((k / 1.5) ** 2 + j * j < r * r * 0.6) art.set(x + k, y + j, j < 0 && k > -1 ? "r1" : j < 1 ? "r0" : "r2");
  }
  for (const [x0, len, seed] of [[24, 22, 5], [67, 24, 1], [115, 17, 2], [167, 20, 3], [216, 26, 4], [258, 19, 6]]) {
    let x = x0;
    const turn = random(seed);
    for (let y = 16; y < 16 + len; y++) { x += Math.round((turn() - 0.5) * 2.2); art.set(x, y, "d1"); if (y < 22) art.set(x + 1, y, "d1"); }
  }
  // A dug-out hollow around each gem.
  for (const cx of GEMS) {
    for (let y = 38; y < 96; y++) for (let x = cx - 27; x < cx + 27; x++) {
      const d = Math.hypot((x - cx) / 25, (y - 67) / 27) + Math.sin(Math.atan2(y - 67, x - cx) * 7 + cx) * 0.035;
      if (d < 1) art.set(x, y, d > 0.93 ? "ink" : d > 0.84 && y < 62 ? "ink" : "d0");
    }
  }
  const hexagon = [[-11, -20], [11, -20], [22, 0], [11, 20], [-11, 20], [-22, 0]];
  gem(art, GEMS[0], 67, hexagon, hexagon.map(([x, y]) => [x * 0.54, y * 0.54]), ["e0", "e1", "e2", "e3"]);
  // Seen from the side: a flat top, a wide girdle, and a point below.
  const cut = [[-12, -19], [12, -19], [23, -6], [0, 24], [-23, -6]];
  gem(art, GEMS[1], 67, cut, [[-7, -12], [7, -12], [12, -5], [0, 10], [-12, -5]], ["v0", "v1", "v2", "v3"]);
  const triangle = [[-3, -22], [3, -22], [23, 13], [19, 18], [-19, 18], [-23, 13]];
  gem(art, GEMS[2], 67, triangle, triangle.map(([x, y]) => [x * 0.46, y * 0.46 + 2]), ["p0", "p1", "p2", "p3"]);
  // Glints.
  for (const [x, y, r] of [[99, 53, 3], [149, 53, 2], [196, 57, 3]]) for (let i = -r; i <= r; i++) { art.set(x + i, y, "glint"); art.set(x, y + i, "glint"); }
  const whole = new Art(W, H + SKY, { fill: "sky0" });
  whole.stamp(art, 0, H + SKY - 1);
  return whole;
}

/* ───────────── Hack the Future: three lanes become one road ───────────── */
// The names of the lanes are real text, set over the picture by MergePicture in
// src/components/Pictures.tsx. MERGE says where the signs stand.
export const MERGE = { width: 280, height: 150, lanes: [45, 78, 111], signs: 92, sign: 186 };
const vehicleColors = {
  ink: ["#1b2347", "#070c22"], tire: ["#23273a", "#05091c"], hub: ["#b9bdc6", "#6a75a4"], glass: ["#3b5668", "#1c2c5c"],
  red0: ["#a32218", "#6a1c33"], red1: ["#d8331f", "#8f2a38"], red2: ["#f4705a", "#b04c50"],
  cream0: ["#c9cfdd", "#6873a3"], cream1: ["#f6f4ec", "#98a1cb"], teal0: ["#1f7f7d", "#1b5069"], teal1: ["#31a39c", "#2a7480"],
  lampOn: ["#fff3c0", "#ffe59a"],
};
/** A small car, a mail van, and a truck with a sheet of cells on its side. All drive to the right. */
function vehicle(kind) {
  const art = new Art(30, 16);
  const box = (x, y, w, h, c) => { art.rect(x, y, w, h, "ink"); art.rect(x + 1, y + 1, w - 2, h - 2, c); };
  const wheel = (x) => { art.rect(x, 11, 5, 5, "tire"); for (const [i, j] of [[0, 11], [4, 11], [0, 15], [4, 15]]) art.set(x + i, j, null); art.rect(x + 2, 13, 1, 1, "hub"); art.dots("hub", [x + 1, 13], [x + 2, 12], [x + 3, 13], [x + 2, 14]); };
  if (kind === "car") {
    art.poly([[7, 2], [17, 2], [22, 8], [3, 8]], "ink");
    art.poly([[8, 3], [16, 3], [20, 8], [5, 8]], "glass");
    art.rect(8, 3, 9, 1, "red2"); art.rect(12, 3, 1, 5, "red1");
    box(1, 7, 27, 7, "red1"); art.rect(2, 8, 25, 1, "red2"); art.rect(2, 12, 25, 1, "red0");
    art.rect(26, 9, 1, 2, "lampOn");
    wheel(4); wheel(19);
  } else {
    // The cab, then the box behind it.
    art.poly([[19, 3], [24, 3], [28, 8], [28, 14], [19, 14]], "ink");
    const body = kind === "van" ? ["cream0", "cream1"] : ["teal0", "teal1"];
    art.poly([[20, 4], [24, 4], [27, 8], [27, 13], [20, 13]], body[1]);
    art.poly([[21, 5], [24, 5], [26, 8], [21, 8]], "glass");
    art.rect(20, 12, 7, 1, body[0]); art.rect(26, 10, 1, 1, "lampOn");
    box(0, 0, 20, 14, "cream1"); art.rect(1, 12, 18, 1, "cream0");
    if (kind === "van") {
      box(4, 2, 12, 8, "cream1");
      art.line(5, 3, 9, 6, "ink"); art.line(14, 3, 10, 6, "ink");
    } else {
      for (let x = 4; x < 19; x += 5) art.rect(x, 1, 1, 11, "teal0");
      for (let y = 3; y < 12; y += 3) art.rect(1, y, 18, 1, "teal0");
      art.rect(1, 1, 18, 2, "teal1");
    }
    wheel(3); wheel(21);
  }
  return art;
}
function merge() {
  const { width: W, height: H, lanes, signs, sign } = MERGE;
  const art = new Art(W, H);
  const rnd = random(9);
  const [FROM, TO] = [122, 172];
  const turn = (x) => { const t = Math.max(0, Math.min(1, (x - FROM) / (TO - FROM))); return t * t * (3 - 2 * t); };
  const middle = lanes[1];
  const center = (lane, x) => lanes[lane] + (middle - lanes[lane]) * turn(x);
  /** How far a pixel is outside the nearest road. Negative is on it. */
  const off = (x, y) => Math.min(...lanes.map((_, lane) => {
    const slope = center(lane, x + 0.5) - center(lane, x - 0.5);
    return Math.abs(y - center(lane, x)) / Math.hypot(1, slope) - (7 + 3 * turn(x));
  }));
  // Corn above, beans below, and grass along the roads. The rows lean, as from a hill beside them.
  const jag = Array.from({ length: W + H }, () => rnd() * 1.6);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = off(x, y);
      const edge = 7 + Math.sin(x / 9) * 1.2 + Math.sin(x / 23 + 2) * 1.5;
      const crop = d > edge && (y < lanes[0] - 7 || y > lanes[2] + 7 || x > 128);
      if (crop) {
        const u = (((x + y * 0.8 + jag[y]) % 9) + 9) % 9;
        const tone = u < 1.6 ? 0 : u < 3.4 ? 1 : u < 6.4 ? 2 : 3;
        art.set(x, y, (y < middle ? ["r1", "r2", "r5", "r3"] : ["q0", "q1", "q4", "q2"])[tone]);
      } else if (d > 0) {
        const n = rnd();
        art.set(x, y, d <= 1 ? "a3" : n < 0.1 ? "v4" : n < 0.24 ? "v2" : "v3");
      } else {
        art.set(x, y, d > -1.2 ? "a1" : d > -2.2 ? "line" : (x * 7 + y * 31) % 53 < 2 ? "a2" : "a1");
      }
    }
  }
  // One dashed line for one road.
  for (let x = TO + 6; x < W; x += 18) art.rect(x, middle, 9, 1, "dash");
  // Posts for the signs.
  for (const [x, y] of [...lanes.map((c) => [signs, c - 8]), [sign, middle - 11]]) for (const i of [-9, 8]) { art.rect(x + i, y - 6, 2, 7, "g1"); art.rect(x + i, y - 6, 1, 7, "g3"); }
  // Trees and a barn at the edge of the fields.
  for (const [x, y, s, seed] of [[130, 24, 17, 3], [146, 32, 14, 5], [20, 22, 15, 7], [248, 52, 15, 2], [262, 50, 19, 4], [134, 140, 18, 6], [232, 116, 16, 8], [30, 143, 17, 9]]) art.stamp(tree(s, seed), x, y);
  art.stamp(barn(), 176, 46);
  // On their way.
  const on = (kind, x, y) => art.stamp(vehicle(kind), x, y + 5);
  on("car", 112, lanes[0] + 1); on("van", 98, lanes[1]); on("truck", 106, lanes[2]);
  return art;
}
const mergeColors = (time) => Object.fromEntries(Object.entries({ ...COLORS, ...vehicleColors }).map(([name, pair]) => [name, pair[time]]));


const files = {
  "../src/assets/work/risk-paths.png": png(risk(), riskColors),
  "../src/assets/work/gems.png": png(gems(), gemColors),
  "../src/assets/work/merge-day.png": png(merge(), mergeColors(0)),
  "../src/assets/work/merge-night.png": png(merge(), mergeColors(1)),
  "../src/content/risk-paths.ts": `/**
 * What the risk engine returned for the picture on the home page. Written by
 * scripts/make-pictures.mjs from a real run (scripts/risk-paths.py). Do not edit by hand.
 */
export const riskPaths = {
  /** Dollars at the start of every path. */
  value: ${data.value},
  paths: ${data.paths},
  /** Trading days simulated. */
  days: ${data.days},
  stocks: ${data.stocks},
  /** Value at risk at this confidence level, and its 95% error range, in dollars. */
  level: ${data.alpha},
  valueAtRisk: ${data.var},
  interval: [${data.interval.join(", ")}],
  /** Vertical range of the picture, in dollars. */
  low: ${data.low},
  high: ${data.high},
};
`,
};

const args = process.argv.slice(2);
if (args.some((a) => a !== "--check")) {
  console.error(`Unknown option: ${args.filter((a) => a !== "--check").join(" ")}\nUsage: node scripts/make-pictures.mjs [--check]`);
  process.exit(2);
}
const stale = Object.entries(files).filter(([path, bytes]) => !sameFile(at(path), bytes));
if (!args.length) {
  for (const [path, bytes] of stale) {
    mkdirSync(dirname(at(path)), { recursive: true });
    writeFileSync(at(path), bytes);
  }
} else if (stale.length) {
  console.error(`Out of date: ${stale.map(([path]) => path.slice(3)).join(", ")}. Run: node scripts/make-pictures.mjs`);
  process.exit(1);
}
