/*
 * Draws the pixel cars and writes src/content/cars.ts.
 *
 *   node scripts/make-cars.mjs           write the file
 *   node scripts/make-cars.mjs --check   change nothing, fail if the file is out of date
 *
 * Each car is a few side-profile shapes rasterized without antialiasing, then
 * touched up by hand with single pixels. Coordinates are sprite pixels, y down,
 * with the car facing right. One letter is one color:
 *
 *   o outline   b body     l highlight   d shade    a second body color
 *   g glass     w glint and headlamp     t tire and black trim
 *   h metal     r tail lamp
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HELP = `Usage: node scripts/make-cars.mjs [--check]

Draws the pixel cars and writes src/content/cars.ts.

  --check   write nothing; exit with 1 if src/content/cars.ts is out of date
  --help    show this text`;

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(HELP);
  process.exit(0);
}
const unknown = args.filter((arg) => arg !== "--check");
if (unknown.length) {
  console.error(`Unknown option: ${unknown.join(" ")}\n\n${HELP}`);
  process.exit(2);
}

class Sprite {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = Array.from({ length: h }, () => Array(w).fill("."));
    this.wheels = [];
  }
  get(x, y) {
    return this.px[y]?.[x] ?? ".";
  }
  set(x, y, c) {
    if (y >= 0 && y < this.h && x >= 0 && x < this.w) this.px[y][x] = c;
  }
  /** Runs fn for every pixel whose center is inside the polygon. */
  inside(points, fn) {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const cx = x + 0.5;
        const cy = y + 0.5;
        let hit = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i];
          const [xj, yj] = points[j];
          if (yi > cy !== yj > cy && cx < ((xj - xi) * (cy - yi)) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) fn(x, y);
      }
    }
  }
  /** Fills a polygon, either everywhere or only over the letters in `over`. */
  fill(points, c, over) {
    this.inside(points, (x, y) => {
      if (!over || over.includes(this.get(x, y))) this.set(x, y, c);
    });
  }
  rect(x0, y0, x1, y1, c, over) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (!over || over.includes(this.get(x, y))) this.set(x, y, c);
    }
  }
  dots(c, ...points) {
    for (const [x, y] of points) this.set(x, y, c);
  }
  line(x0, y0, x1, y1, c, over) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      if (!over || over.includes(this.get(x, y))) this.set(x, y, c);
    }
  }
  disc(cx, cy, r, c, over) {
    for (let y = cy - Math.ceil(r); y <= cy + Math.ceil(r); y++) {
      for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r && (!over || over.includes(this.get(x, y)))) this.set(x, y, c);
      }
    }
  }
  /** A dark wheel arch, cut into the bodywork only. */
  arch(x, y, r) {
    this.disc(x, y, r, "o", "obldatrwh");
  }
  /** Turns empty pixels that touch the drawing into outline. */
  outline(c = "o") {
    const edge = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y) !== ".") continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => this.get(x + dx, y + dy) !== ".")) edge.push([x, y]);
      }
    }
    this.dots(c, ...edge);
  }
  /** Lights the top edge of every column of `from`, down to row `until`. */
  light(until, from = "b", to = "l") {
    for (let x = 0; x < this.w; x++) {
      for (let y = 0; y <= until; y++) {
        if (from.includes(this.get(x, y))) {
          if (!from.includes(this.get(x, y - 1)) && ".o".includes(this.get(x, y - 1))) this.set(x, y, to);
          break;
        }
      }
    }
  }
  wheel(x, y, r, hub) {
    this.disc(x, y, r + 0.35, "t");
    this.wheels.push({ x, y, r });
    stamp(this, x, y, hubFrame(hub, 0));
  }
}

const FRAMES = 4;

/**
 * One frame of a turning hub, as rows; "." leaves the tire alone. Frames cover
 * one step between spokes, so the last one runs on into the first.
 */
function hubFrame({ r, spokes, rim = false }, frame) {
  const turn = ((Math.PI * 2) / spokes) * (frame / FRAMES);
  const rows = [];
  for (let y = -r; y <= r; y++) {
    let row = "";
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.35) row += ".";
      else if (d < 1 || (rim && d > r - 0.6)) row += "h";
      else {
        const a = Math.atan2(y, x) + Math.PI / 2 - turn; // at frame 0 a spoke points up
        const step = (Math.PI * 2) / spokes;
        const off = Math.abs(a - Math.round(a / step) * step) * d;
        row += off < 0.72 ? "h" : "o";
      }
    }
    rows.push(row);
  }
  return rows;
}

function stamp(s, x, y, rows) {
  const r = (rows.length - 1) / 2;
  rows.forEach((row, j) => [...row].forEach((c, i) => c !== "." && s.set(x - r + i, y - r + j, c)));
}

/** A smooth curve through the points (Catmull-Rom), for roofs and fenders. */
function curve(points) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      out.push(
        [0, 1].map(
          (n) =>
            0.5 *
            (2 * p1[n] +
              (p2[n] - p0[n]) * t +
              (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * t * t +
              (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * t ** 3),
        ),
      );
    }
  }
  return [...out, points.at(-1)];
}

/* ───────────── Coupe: long hood, low roof, short tail ───────────── */
function coupe() {
  const s = new Sprite(78, 24);
  const hub = { r: 4, spokes: 5 };
  s.fill([[2, 19], [2, 11], ...curve([[2, 9], [7, 7.6], [13, 5.6], [20, 2.8], [27, 1.3], [34, 1.2], [39, 2.6], [48, 8], [57, 9], [67, 10.6], [74, 13.4], [76, 16.4]]), [76, 19], [74, 21], [5, 21]], "b");
  s.light(14);
  // Ducktail.
  s.rect(1, 8, 6, 8, "b");
  s.rect(1, 7, 4, 7, "l");
  // Lower body in shade, with a crease that catches light.
  s.rect(0, 17, 77, 20, "d", "b");
  s.rect(26, 13, 44, 13, "l", "b");
  s.rect(26, 14, 44, 14, "d", "b");
  // One long door window and a small quarter window: two doors, not four.
  s.fill([...curve([[13, 9], [20, 5], [27, 3.1], [34, 3], [38, 4.4], [45, 9]]), [46, 10], [13, 10]], "o", "bl");
  s.fill([[15.4, 9], [20, 5.8], [23, 4.6], [23, 9]], "g");
  s.fill([...curve([[25, 4], [30, 3.8], [34, 4], [38, 5.6], [43, 9]]), [25, 9]], "g");
  s.line(28, 8, 31, 5, "w", "g");
  s.line(29, 8, 32, 5, "w", "g");
  s.line(36, 8, 37, 7, "w", "g");
  // Door, handle, mirror, vents behind the front wheel.
  s.rect(24, 10, 24, 19, "o", "bld");
  s.rect(46, 10, 46, 19, "o", "bld");
  s.rect(26, 11, 28, 11, "o");
  s.rect(43, 8, 45, 9, "b");
  s.rect(43, 8, 45, 8, "l");
  s.rect(49, 11, 49, 14, "o", "bld");
  s.rect(51, 11, 51, 13, "o", "bld");
  // Hood shut line.
  s.line(52, 10, 68, 12, "d", "b");
  s.outline();
  // Lamps and bumpers.
  s.rect(1, 10, 3, 12, "r");
  s.rect(67, 12, 74, 12, "w", "bl");
  s.rect(69, 13, 74, 13, "w", "bl");
  s.rect(71, 14, 75, 14, "w", "bl");
  s.rect(73, 17, 76, 18, "t");
  s.rect(1, 17, 5, 19, "t");
  s.rect(2, 20, 5, 20, "h");
  s.arch(16, 17, 7.3);
  s.arch(61, 17, 7.3);
  s.wheel(16, 17, 6, hub);
  s.wheel(61, 17, 6, hub);
  return { s, hub };
}

/* ───────────── Rally: upright hatch, scoop, wing, mud flaps ───────────── */
function rally() {
  const s = new Sprite(72, 29);
  const hub = { r: 4, spokes: 6, rim: true };
  s.fill([[4, 23], [3, 16], [5, 13], ...curve([[9, 7], [12, 5.6], [22, 5], [36, 5.2], [41, 6.6], [49, 12.6], [58, 13.4], [65, 15], [68, 17.4]]), [69, 23], [67, 25], [6, 25]], "b");
  s.light(17);
  s.rect(0, 21, 71, 24, "d", "b");
  // Windows: one door and a stubby rear quarter, with a thick rear pillar.
  s.fill([[14, 13.6], [16, 7], [37, 7], [41, 8.6], [47, 13.6]], "o", "bl");
  s.fill([[16, 13], [17.6, 8], [23, 8], [23, 13]], "g");
  s.fill([[25, 8], [37, 8], [39.4, 9], [44.4, 13], [25, 13]], "g");
  s.line(18, 12, 21, 9, "w", "g");
  s.line(29, 12, 32, 9, "w", "g");
  s.line(30, 12, 33, 9, "w", "g");
  s.line(37, 12, 39, 10, "w", "g");
  // Door with a start number.
  s.rect(24, 14, 24, 23, "o", "bld");
  s.rect(46, 14, 46, 23, "o", "bld");
  s.rect(26, 15, 28, 15, "o");
  s.disc(36, 18, 4.3, "w", "bld");
  s.rect(34, 16, 38, 16, "o");
  s.dots("o", [38, 17], [37, 18], [36, 19], [36, 20]);
  s.rect(43, 12, 45, 13, "b");
  s.rect(43, 12, 45, 12, "l");
  // Roof scoop, open to the front.
  s.fill([[21, 5], [27, 2], [34, 2], [34, 5]], "b");
  s.rect(26, 2, 33, 2, "l");
  s.rect(33, 3, 33, 4, "o");
  s.rect(32, 3, 32, 4, "t");
  // Wing on the tail.
  s.rect(2, 4, 10, 4, "l");
  s.rect(2, 5, 10, 5, "b");
  s.rect(7, 6, 8, 7, "o");
  s.outline();
  s.rect(3, 15, 5, 18, "r");
  // Headlamp, then a pair of extra night lamps on the nose.
  s.rect(62, 16, 67, 16, "w");
  s.rect(64, 17, 68, 18, "w");
  s.rect(66, 20, 69, 20, "t");
  s.rect(65, 21, 69, 24, "t");
  s.rect(69, 17, 70, 20, "h");
  s.rect(3, 22, 7, 24, "t");
  s.arch(15, 22, 7.3);
  s.arch(56, 22, 7.3);
  s.wheel(15, 22, 6, hub);
  s.wheel(56, 22, 6, hub);
  // Mud flaps hang behind each wheel.
  s.rect(6, 23, 7, 27, "r");
  s.rect(47, 23, 48, 27, "r");
  return { s, hub };
}

/* ───────────── Pickup: cab forward, open bed, high ride ───────────── */
function pickup() {
  const s = new Sprite(80, 29);
  const hub = { r: 4, spokes: 4, rim: true };
  s.fill([[2, 20], [2, 11], [35, 11], [35, 10], ...curve([[36, 5], [38, 3.2], [42, 3], [51, 3], [54, 4.2], [60, 11], [70, 11.6], [76, 13], [77.4, 15.6]]), [78, 22], [2, 22]], "b");
  s.light(14);
  s.rect(0, 18, 79, 21, "d", "b");
  // Cab windows.
  s.fill([[37, 11.4], [38, 5], [51.6, 5], [53.6, 6], [58.4, 11.4]], "o", "bl");
  s.fill([[39, 11], [40, 6], [44, 6], [44, 11]], "g");
  s.fill([[46, 6], [51, 6], [52.6, 7], [56, 11], [46, 11]], "g");
  s.line(48, 10, 51, 7, "w", "g");
  s.line(49, 10, 52, 7, "w", "g");
  s.line(40, 9, 42, 7, "w", "g");
  // Bed: rail, gap to the cab, ribs.
  s.rect(2, 11, 33, 11, "l");
  s.rect(3, 13, 33, 13, "d");
  s.line(35, 11, 35, 21, "o", "bld");
  s.line(34, 12, 34, 21, "o", "bld");
  for (const x of [5, 28]) s.line(x, 14, x, 19, "d", "b");
  // Door.
  s.line(45, 12, 45, 20, "o", "bld");
  s.rect(58, 12, 58, 20, "o", "bld");
  s.rect(47, 13, 49, 13, "h");
  s.rect(55, 9, 57, 11, "t");
  s.line(36, 15, 57, 15, "l", "b");
  // Roll bar and a light bar over the cab.
  s.rect(31, 5, 33, 5, "h");
  s.line(31, 6, 27, 10, "h");
  s.line(33, 6, 33, 10, "h");
  s.outline();
  s.rect(43, 1, 50, 1, "t");
  s.rect(50, 1, 50, 1, "w");
  s.rect(1, 13, 2, 16, "r");
  s.rect(74, 14, 77, 16, "w");
  // Chrome bumpers and a dark sill step.
  s.rect(75, 20, 79, 22, "h");
  s.rect(0, 20, 4, 22, "h");
  s.rect(28, 23, 52, 23, "t");
  s.arch(17, 21, 8.3);
  s.arch(66, 21, 8.3);
  s.wheel(17, 21, 7, hub);
  s.wheel(66, 21, 7, hub);
  return { s, hub };
}

/* ───────────── Formula: open wheels, wings, driver in the open ───────────── */
function formula() {
  const s = new Sprite(80, 20);
  const hub = { r: 3, spokes: 5 };
  // Engine cover, cockpit side and a long nose.
  s.fill([[12, 15], [12, 12], ...curve([[16, 9.6], [24, 6.6], [31, 3.4], [34, 2.6]]), [37, 3], [38, 7], [49, 7], ...curve([[52, 7.6], [60, 8.8], [69, 11.4], [75, 14]]), [75, 15], [66, 15], [66, 16]], "b");
  s.light(15);
  // Sidepod with its inlet, a swoosh in the second color, and the nose tip.
  s.fill([[20, 17], [25, 10], [44, 10], [48, 12], [49, 17]], "d", "b");
  s.rect(26, 10, 43, 10, "l", "bd");
  s.rect(44, 10, 46, 13, "t");
  s.fill([[14, 13], [24, 8.6], [33, 5], [33, 8], [24, 11], [14, 15]], "a", "bl");
  s.fill([[68, 10], [79, 10], [79, 17], [68, 17]], "a", "b");
  // Airbox mouth and the driver's helmet.
  s.rect(35, 3, 36, 5, "t");
  s.fill([[40, 7], [40, 4.4], [41.4, 3], [44.6, 3], [46, 4.6], [46, 7]], "a");
  s.rect(43, 4, 45, 5, "g");
  s.rect(41, 6, 45, 6, "w");
  // Rear wing: the end plate is what shows from the side.
  s.rect(2, 2, 11, 6, "b");
  s.rect(2, 2, 11, 2, "l");
  s.rect(2, 5, 11, 6, "a");
  s.rect(9, 7, 10, 12, "t");
  s.outline();
  // Halo over the cockpit.
  s.rect(37, 1, 47, 1, "t");
  s.rect(36, 2, 37, 2, "t");
  s.line(47, 2, 51, 6, "t");
  s.rect(1, 10, 3, 11, "r");
  s.rect(3, 11, 6, 11, "t");
  // Plank, front wing and its end plate.
  s.rect(18, 15, 56, 15, "o");
  s.rect(20, 16, 56, 16, "t");
  s.rect(68, 16, 79, 16, "l");
  s.rect(68, 17, 79, 17, "o");
  s.rect(77, 13, 79, 15, "a");
  s.rect(77, 13, 79, 13, "l");
  s.rect(72, 15, 76, 15, "o");
  s.wheel(13, 12, 6, hub);
  s.wheel(61, 12, 6, hub);
  return { s, hub };
}

/* ───────────── Van: tall two-tone camper, pop-top, curtains ───────────── */
function van() {
  const s = new Sprite(76, 33);
  const hub = { r: 4, spokes: 6, rim: true };
  s.fill([[2, 26], [2, 10], ...curve([[3, 7], [7, 5.4], [30, 5], [54, 5.2], [59, 6.6], [66, 14.6], [71, 17], [73, 20]]), [73, 26], [71, 28], [3, 28]], "b");
  s.light(18);
  // Lower half in the second color, split by a light belt line.
  s.rect(0, 18, 75, 27, "a", "bl");
  s.rect(3, 17, 72, 17, "h", "bl");
  s.rect(0, 24, 75, 27, "d", "a");
  // Side windows with curtains, cab window.
  for (const [x0, x1] of [[6, 18], [22, 35]]) {
    s.rect(x0, 8, x1, 15, "o");
    s.rect(x0 + 1, 9, x1 - 1, 14, "g");
    s.rect(x0 + 1, 9, x0 + 2, 14, "a");
    s.rect(x1 - 2, 9, x1 - 1, 14, "a");
  }
  s.fill([[39, 16], [39, 8], [57.4, 8], [59.4, 9.4], [64.6, 16]], "o", "bl");
  s.fill([[41, 15], [41, 9], [50, 9], [50, 15]], "g");
  s.fill([[52, 9], [57, 9], [62, 15], [52, 15]], "g");
  s.line(10, 13, 13, 10, "w", "g");
  s.line(27, 13, 30, 10, "w", "g");
  s.line(43, 14, 47, 10, "w", "g");
  s.line(44, 14, 48, 10, "w", "g");
  s.line(55, 14, 57, 12, "w", "g");
  // Sliding door and its rail, cab door.
  s.line(20, 8, 20, 25, "o", "bhad");
  s.line(37, 8, 37, 25, "o", "bhad");
  s.line(51, 16, 51, 25, "o", "bhad");
  s.rect(5, 20, 18, 20, "d");
  s.rect(34, 20, 35, 20, "h");
  s.rect(40, 20, 41, 20, "h");
  // Pop-top with a rack.
  s.fill([[9, 5], [11, 2], [44, 2], [48, 5]], "b");
  s.rect(11, 2, 43, 2, "l");
  s.rect(10, 4, 46, 4, "a");
  s.outline();
  s.rect(1, 19, 2, 23, "r");
  s.rect(70, 19, 72, 21, "w");
  s.rect(71, 26, 74, 27, "h");
  s.rect(1, 26, 4, 27, "h");
  s.rect(65, 15, 66, 18, "t");
  s.arch(16, 26, 7.3);
  s.arch(59, 26, 7.3);
  s.wheel(16, 26, 6, hub);
  s.wheel(59, 26, 6, hub);
  return { s, hub };
}

// The last value of each car: a lighter outline for the night, where the thin
// dark one would sink into the dark, and tires a step darker than the road. Everything else but the lamps is dimmed below.
const list = [
  ["coupe", "Coupe", coupe(), { o: "#571a17", b: "#d8331f", l: "#f4705a", d: "#a32218", g: "#33475c", w: "#e9f3f7", t: "#3a3a44", h: "#b9bdc6", r: "#ff9a3d" }, { o: "#86302a", t: "#0c1129" }],
  ["rally", "Rally", rally(), { o: "#33204f", b: "#7a4fb0", l: "#ac87dc", d: "#573585", g: "#3b4c68", w: "#f3f1f5", t: "#3a3a44", h: "#a5dcc2", r: "#e2432e" }, { o: "#644a90", t: "#0c1129" }],
  ["pickup", "Pickup", pickup(), { o: "#1d3a2c", b: "#33875a", l: "#72ba8b", d: "#246243", g: "#3a5266", w: "#f3f0dc", t: "#3a3a44", h: "#b4b8bf", r: "#dd4a33" }, { o: "#3a6450", t: "#0c1129" }],
  ["formula", "Formula", formula(), { o: "#55430f", b: "#eeb211", l: "#ffdb63", d: "#b9800c", a: "#2f6fb5", g: "#26303c", w: "#f4f4ee", t: "#3a3a44", h: "#a9adb6", r: "#e2432e" }, { o: "#7d6420", t: "#0c1129" }],
  ["van", "Van", van(), { o: "#2c4a4c", b: "#efe4c8", l: "#fffaf0", d: "#1f7f7d", a: "#31a39c", g: "#3b5668", w: "#dcecef", t: "#3a3a44", h: "#b9bdc2", r: "#e0553a" }, { o: "#4b7072", t: "#0c1129" }],
];

/** A daylight color under the night sky: a quarter of the way to its blue. */
const dim = (hex) =>
  "#" + [1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.76 + [20, 32, 84][n] * 0.24).toString(16).padStart(2, "0")).join("");

const q = JSON.stringify;
const body = list
  .map(([id, name, { s, hub }, palette, night]) => {
    const dark = Object.fromEntries(Object.entries(palette).filter(([k]) => !"wr".includes(k)).map(([k, v]) => [k, night[k] ?? dim(v)]));
    const rows = s.px.map((r) => r.join(""));
    // Trim empty rows above and below, and empty columns either side, so the tires are the last row.
    const top = rows.findIndex((r) => /[^.]/.test(r));
    const bottom = rows.findLastIndex((r) => /[^.]/.test(r));
    const kept = rows.slice(top, bottom + 1);
    const left = Math.min(...kept.map((r) => (r.match(/^\.*/)[0].length)));
    const right = Math.min(...kept.map((r) => (r.match(/\.*$/)[0].length)));
    const out = kept.map((r) => r.slice(left, r.length - right));
    const used = new Set([...out.join("")]);
    const colors = Object.entries(palette).filter(([k]) => used.has(k));
    const wheels = s.wheels.map((w) => `{ x: ${w.x - left}, y: ${w.y - top}, r: ${w.r} }`).join(", ");
    const spin = Array.from({ length: FRAMES }, (_, f) => `      [${hubFrame(hub, f).map(q).join(", ")}],`);
    return `  {
    id: ${q(id)},
    name: ${q(name)},
    rows: [
${out.map((r) => `      ${q(r)},`).join("\n")}
    ],
    palette: { ${colors.map(([k, v]) => `${k}: ${q(v)}`).join(", ")} },
    dark: { ${Object.entries(dark).filter(([k]) => used.has(k)).map(([k, v]) => `${k}: ${q(v)}`).join(", ")} },
    wheels: [${wheels}],
    spokes: ${hub.spokes},
    spin: [
${spin.join("\n")}
    ],
  },`;
  })
  .join("\n");

const file = fileURLToPath(new URL("../src/content/cars.ts", import.meta.url));
const output = `/* Written by scripts/make-cars.mjs. Change the drawing there, not here. */
export type CarId = ${list.map(([id]) => q(id)).join(" | ")};

export type Car = {
  id: CarId;
  /** Generic body style, never a real make or model. */
  name: string;
  /** One string per pixel row. "." is empty; any other character is a key of \`palette\`. Faces right. */
  rows: string[];
  palette: Record<string, string>;
  /** Colors that replace the ones in \`palette\` at night. */
  dark: Record<string, string>;
  /** Wheel hubs and radius, in sprite pixels. */
  wheels: { x: number; y: number; r: number }[];
  spokes: number;
  /** Frames of a hub turning clockwise by one spoke, centered on each wheel. "." leaves the pixel below alone. */
  spin: string[][];
};

export const cars: Car[] = [
${body}
];
`;

if (!args.length) writeFileSync(file, output);
else if (readFileSync(file, "utf8") !== output) {
  console.error("src/content/cars.ts is out of date. Run: node scripts/make-cars.mjs");
  process.exit(1);
}
