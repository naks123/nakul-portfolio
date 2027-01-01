/*
 * Draws the landscape that the cars drive through, and writes one PNG per layer
 * and time of day to src/assets/scene.
 *
 *   node scripts/make-scene.mjs           write the files
 *   node scripts/make-scene.mjs --check   change nothing, fail if a file is out of date
 *
 * Everything is authored here as pixels on one grid, the same grid as the cars.
 * Each drawing is made of named materials; COLORS gives every material a day and
 * a night color. Night is its own palette with its own lights, not a dark filter.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FIELD_HEIGHT, fieldTone } from "../src/lib/field.ts";
import { Art, bayer, png, random, sameFile } from "./pixel.mjs";

/* ───────────── Colors: [day, night] ───────────── */
// The words lie on s0 to s2: white on each of them has at least 4.5:1.
export const COLORS = {
  s0: ["#1a4bb0", "#0b1338"], s1: ["#2058c2", "#0f1a4a"], s2: ["#2866d0", "#14245e"], s3: ["#4787e2", "#1b3075"],
  s4: ["#76acee", "#24408c"], s5: ["#a9d0f6", "#3152a0"], s6: ["#d6ebf8", "#4468b2"], s7: ["#fdf3c4", "#6284c4"],
  // Clouds, dark to light.
  c0: ["#7fa9e0", "#1b2f70"], c1: ["#a8c8ef", "#203680"], c2: ["#d3e4f8", "#284190"], c3: ["#f4f9ff", "#33509f"], c4: ["#ffffff", "#4565b4"],
  star0: [null, "#5a6eae"], star1: [null, "#dfe8ff"],
  m0: [null, "#c3c9e6"], m1: [null, "#e8ebfa"], m2: [null, "#ffffff"],
  // Far ridges, hazy.
  h0: ["#7ba7cf", "#1f3779"], h1: ["#5c8db6", "#1a2e68"], h2: ["#3f7691", "#152655"], h3: ["#4f8a9c", "#1a2e62"],
  // Trees, dark to light.
  t0: ["#123f3b", "#0a1534"], t1: ["#1b5a46", "#0e1d42"], t2: ["#2c7a4c", "#142852"], t3: ["#4b9b50", "#1d3766"], t4: ["#86bd55", "#2f4f86"],
  trunk: ["#4a3340", "#0b142f"],
  // Distant fields behind the crop rows.
  f0: ["#3f8f4d", "#172c58"], f1: ["#74b04e", "#20396a"],
  // Crop rows, in the order of fieldTone().
  r0: ["#9c5a1e", "#121f48"], r1: ["#c97f1c", "#1c2f60"], r2: ["#eeab24", "#2b457c"], r3: ["#ffcf4a", "#42609c"],
  r4: ["#d39125", "#233a6c"], r5: ["#eab237", "#2e4980"], r6: ["#fccf5c", "#3b5890"],
  // The same rows planted with beans, for the other pages.
  q0: ["#1b5a46", "#0d2440"], q1: ["#2c7a4c", "#153555"], q2: ["#4b9b50", "#215070"], q3: ["#86bd55", "#3a7488"],
  q4: ["#3f8f4d", "#1a4060"], q5: ["#5ba653", "#26546f"], q6: ["#74b04e", "#33677f"],
  // Road closed.
  o0: ["#8c3d12", "#4a2233"], o1: ["#f27a1a", "#b8562c"],
  // The van from above.
  n0: ["#2c4a4c", "#1b2950"], n1: ["#efe4c8", "#a8a9b8"], n2: ["#fffaf0", "#c3c9e6"], n3: ["#31a39c", "#2a7480"], n4: ["#3b5668", "#14204a"],
  // Barn.
  b0: ["#6d1a1c", "#160f2c"], b1: ["#a82a22", "#2c1738"], b2: ["#d03f2b", "#41203f"], trim: ["#f6efe2", "#7f88b4"],
  roof0: ["#2f3a5e", "#0d1533"], roof1: ["#4b5a86", "#1b2a58"], roof2: ["#7f90ba", "#33477f"],
  // Painted steel: silos and grain bins.
  g0: ["#5c78a6", "#16234e"], g1: ["#93aed3", "#273a72"], g2: ["#cfe0f2", "#4a61a0"], g3: ["#f7fbff", "#8398cf"],
  // Water tower.
  w0: ["#16306a", "#0a1130"], w1: ["#21488f", "#111c46"], w2: ["#2e62b4", "#1a2a60"], w3: ["#3a72c4", "#2c4282"],
  beacon: ["#b3362c", "#d63a2e"], beaconglow: [null, "#7a2c4c"],
  // Lit at night.
  lamp: ["#3a4c78", "#ffd15c"], lampglow: [null, "#8a6a52"],
  // Farmhouse.
  p0: ["#9fb3d2", "#1d2c5c"], p1: ["#eef4fc", "#33467e"],
  // Power line.
  pole: ["#3a2f45", "#080f2a"], poleLight: ["#6f5560", "#1f2d5c"], wire: ["#1d3a72", "#0a1230"],
  // Road.
  a0: ["#3b4262", "#131a3c"], a1: ["#464e71", "#182047"], a2: ["#525b80", "#1e2853"], a3: ["#2c3250", "#0d1330"],
  line: ["#f3f6fb", "#8d9bd0"], dash: ["#ffc62e", "#c99a35"], gravel: ["#a89a86", "#2b3766"],
  // Grass along the road.
  v0: ["#0f3a2c", "#062022"], v1: ["#17533a", "#0b302f"], v2: ["#23734a", "#12453f"], v3: ["#43985a", "#1f5f54"], v4: ["#8cc55f", "#3b8068"],
  fl0: ["#f5f7ff", "#8c9ccf"], fl1: ["#5f8df0", "#3b52a4"], fl2: ["#ffcf3f", "#a98a48"],
  // The car at the end of the page, from behind.
  k0: ["#571a17", "#33101f"], k1: ["#d8331f", "#8f2430"], k2: ["#33475c", "#1b2950"], k3: ["#ff9a3d", "#ff5a48"],
  beam0: ["#fff3c0", "#ffe59a"], beam1: [null, "#c9b27c"],
};

/* ───────────── Sky ───────────── */
/** Flat bands with a short dithered edge between them. `steps` runs from the top: [color, rows, rows of dither into the next]. */
function sky(steps) {
  const h = steps.reduce((n, [, rows]) => n + rows, 0);
  const art = new Art(8, h);
  let y = 0;
  steps.forEach(([c, rows, soft = 0], i) => {
    const next = steps[i + 1]?.[0] ?? c;
    for (let j = 0; j < rows; j++) {
      const into = soft ? Math.max(0, (j - (rows - soft) + 0.5) / soft) : 0;
      for (let x = 0; x < 8; x++) art.set(x, y + j, bayer(x, y + j) < into ? next : c);
    }
    y += rows;
  });
  return art;
}

/* ───────────── Clouds ───────────── */
const CLOUD = ["c0", "c1", "c2", "c3", "c4"];

/**
 * One towering summer cloud with a flat base. By day the sun cuts its billows out sharply. At night
 * they would look like rocks, so there they melt into each other and the tones lie closer together.
 */
function tower({ night = false } = {}) {
  const art = new Art(230, 104);
  const puffs = [
    // The far bank on the left, lower and flatter.
    [22, 92, 11], [38, 86, 14], [56, 88, 13], [10, 96, 8],
    // Main tower, building to the right.
    [72, 78, 19, 2], [92, 84, 22, 4], [84, 60, 17, 3], [102, 46, 18, 4], [96, 66, 20, 6], [118, 62, 22, 6],
    [112, 30, 13, 4], [126, 36, 15, 6], [122, 20, 10, 5], [136, 48, 18, 8], [140, 72, 24, 8], [116, 82, 22, 10],
    // Shoulder behind it, running off to the right.
    [162, 78, 20, 4], [158, 62, 13, 5], [180, 86, 18, 4], [198, 82, 15, 3], [210, 89, 13, 2], [172, 70, 11, 7],
  ];
  // Smaller billows along the lit side of each mass break up the round outlines.
  const rnd = random(3);
  for (const [x, y, r, z = 0] of puffs.slice()) {
    for (let a = -2.9; a < 0.5; a += 0.5 + rnd() * 0.35) {
      const s = r * (0.24 + rnd() * 0.2);
      puffs.push([x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, s, z + r * 0.16]);
    }
  }
  art.puffs(puffs, CLOUD, { floor: 99, grain: 0.09, light: [0.62, -0.66, 0.42], gain: night ? 1.3 : 1.12, lift: night ? -0.12 : 0, soft: night ? 4 : 0 });
  // The base: shade, cut flat, with a few torn ends.
  for (let x = 0; x < art.w; x++) {
    for (let y = 88; y < 100; y++) {
      const c = art.get(x, y);
      if (!c) continue;
      const deep = (y - 88) / 11 + (bayer(x, y) - 0.5) * 0.35;
      if (deep > 0.62) art.set(x, y, "c0");
      else if (deep > 0.25 && CLOUD.indexOf(c) > 1) art.set(x, y, CLOUD[CLOUD.indexOf(c) - 1]);
    }
  }
  for (let x = 0; x < art.w; x++) {
    const cut = Math.floor(rnd() * 2.4);
    for (let k = 0; k < cut; k++) if (Math.floor(x / 5) % 2) art.set(x, 99 - k, null);
  }
  return art;
}

/** Small flat clouds close to the horizon, smaller the farther away they are. */
function cloudlets() {
  const art = new Art(384, 20, { wrap: true });
  const flat = (x, y, w, tones = ["c1", "c2", "c3"]) => {
    const h = Math.max(2, Math.round(w / 7));
    const list = [];
    for (let i = 0; i < w; i += Math.max(2, h * 0.8)) {
      const t = i / w;
      list.push([x + i, y, Math.max(1.5, h * (0.55 + 0.75 * Math.sin(Math.PI * (0.12 + t * 0.8)) * (0.8 + 0.35 * Math.sin(i * 1.7))))]);
    }
    art.puffs(list, tones, { floor: y, grain: 0, lift: 0.2 });
    art.rect(x + 1, y, w - 3, 1, tones[0]);
  };
  flat(8, 9, 34); flat(66, 15, 18); flat(104, 11, 26); flat(150, 17, 14); flat(196, 8, 40); flat(262, 15, 20); flat(300, 12, 30); flat(352, 16, 16);
  return art;
}

/** Dim stars for the sky beside the words: most of them high up. */
function stars() {
  const art = new Art(256, 150, { wrap: true });
  const rnd = random(11);
  for (let i = 0; i < 74; i++) art.set(Math.floor(rnd() * 256), Math.floor(rnd() * rnd() * 150), "star0");
  return art;
}

/** The same for the band under the words, between them and the land. */
function starsLow() {
  const art = new Art(256, LAND_TOP, { wrap: true });
  const rnd = random(12);
  for (let i = 0; i < 22; i++) art.set(Math.floor(rnd() * 256), Math.floor(rnd() * LAND_TOP), "star0");
  return art;
}

/** Nearly full, lit like everything else from the upper right. */
function moon() {
  const art = new Art(24, 24);
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 24; x++) {
      if (Math.hypot(x - 11.5, y - 11.5) < 11) art.set(x, y, (x - 11) * 0.5 - (y - 11) * 0.7 + (bayer(x, y) - 0.5) * 3 > -2 ? "m2" : "m1");
    }
  }
  for (const [x, y, r] of [[7, 8, 2.4], [14, 16, 3], [8, 17, 1.5], [16, 7, 1.6]]) {
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.hypot(i, j) < r && art.get(x + i, y + j)) art.set(x + i, y + j, "m0");
  }
  return art;
}

/** The only bright stars, around the big cloud. */
function glints() {
  const art = new Art(96, 64);
  for (const [x, y, big] of [[8, 12, 1], [20, 44, 0], [72, 8, 0], [84, 30, 1], [66, 52, 0], [30, 4, 0], [90, 58, 0], [4, 58, 0]]) {
    art.set(x, y, "star1");
    if (big) art.dots("star0", [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]);
  }
  return art;
}

/* ───────────── Land, far to near ───────────── */
/** Two hazy lines of woods, so the country runs on behind the farms. */
function ridge() {
  const art = new Art(512, 16, { wrap: true });
  const wave = (x, terms) => terms.reduce((n, [k, a, p]) => n + a * Math.sin((x / 512) * Math.PI * 2 * k + p), 0);
  const rnd = random(21);
  const bumps = Array.from({ length: 512 }, () => rnd());
  for (let x = 0; x < 512; x++) {
    const far = Math.round(9 + wave(x, [[2, 2.4, 0.4], [5, 1.2, 2], [11, 0.6, 1]]));
    for (let y = 16 - far; y < 16; y++) art.set(x, y, y === 16 - far ? "h0" : "h0");
    const near = Math.round(4.4 + wave(x, [[3, 1.6, 2.1], [7, 1, 0.3]]) + (bumps[Math.floor(x / 3)] > 0.5 ? 1 : 0) + (bumps[Math.floor(x / 7) + 99] > 0.6 ? 1 : 0));
    for (let y = 16 - near; y < 16; y++) art.set(x, y, y === 16 - near ? "h3" : y < 16 - near + 2 && bayer(x, y) < 0.5 ? "h1" : "h2");
  }
  return art;
}

/** A tree: crown of three or more round masses on a short trunk. `s` is its height. */
export function tree(s, seed, tones = ["t0", "t1", "t2", "t3", "t4"]) {
  const r = s * 0.3;
  const w = Math.ceil(r * 4.4);
  const art = new Art(w, s);
  const c = w / 2;
  const rnd = random(seed);
  art.rect(Math.round(c) - (s > 14 ? 1 : 0), Math.round(s * 0.72), s > 14 ? 2 : 1, Math.ceil(s * 0.28), "trunk");
  const j = () => (rnd() - 0.5) * r * 0.35;
  art.puffs(
    [[c + j(), r + 0.6, r * 0.95, 1], [c - r * 0.85 + j(), r * 1.75, r * 0.9], [c + r * 0.9 + j(), r * 1.6, r * 0.92, 1], [c + j(), r * 1.95, r * 1.02, 2]],
    tones,
    { grain: 0.2, rough: 0.5, seed, gain: 1.05, lift: -0.08 },
  );
  return art;
}

/** A belt of trees along a field, of uneven height. */
function belt(art, x0, x1, bottom, high, seed) {
  const rnd = random(seed);
  const list = [];
  for (let x = x0; x < x1; x += 3 + rnd() * 3.5) {
    const ends = Math.min(1, (x - x0 + 5) / 14, (x1 - x + 5) / 14);
    const r = (2.6 + rnd() * 2.6) * (0.65 + 0.35 * ends);
    list.push([x, bottom - high * ends * (0.35 + rnd() * 0.5), r, rnd() * 2], [x + 2, bottom - 1, 3.2, 1]);
  }
  art.puffs(list, ["t0", "t1", "t2", "t3"], { floor: bottom, grain: 0.22, rough: 0.45, seed, lift: -0.16 });
  for (let x = x0 - 3; x < x1 + 3; x++) if (art.get(x, bottom)) art.set(x, bottom, "t0");
}

export function barn() {
  const art = new Art(46, 24);
  // Long side, in shade, and the gambrel roof over it.
  art.rect(17, 11, 27, 13, "b1");
  for (let x = 19; x < 44; x += 3) art.rect(x, 12, 1, 12, "b0");
  art.poly([[9, 0], [36, 0], [40, 4], [13, 4]], "roof2");
  art.poly([[13, 4], [40, 4], [45, 12], [18, 12]], "roof1");
  art.rect(18, 11, 27, 1, "roof0");
  for (let x = 17; x < 42; x += 6) art.line(x, 5, x + 4, 11, "roof0");
  // Gable end, in the light.
  art.poly([[0, 24], [0, 11], [4, 4], [9, 0], [14, 4], [18, 11], [18, 24]], "b2");
  for (const x of [3, 15]) art.rect(x, 10, 1, 14, "b1");
  art.line(0, 11, 4, 4, "trim"); art.line(4, 4, 9, 0, "trim"); art.line(9, 0, 14, 4, "trim"); art.line(14, 4, 18, 11, "trim");
  // Loft door, and the big doors with their crossed boards.
  art.rect(7, 6, 5, 4, "trim"); art.rect(8, 7, 3, 3, "lamp");
  art.rect(4, 13, 11, 11, "trim"); art.rect(5, 14, 4, 10, "b1"); art.rect(10, 14, 4, 10, "b1");
  art.line(5, 14, 8, 23, "trim"); art.line(13, 14, 10, 23, "trim");
  // Windows in the long side.
  for (const x of [24, 33]) { art.rect(x, 15, 4, 4, "trim"); art.rect(x + 1, 16, 2, 2, "lamp"); }
  return art;
}

function silo(h, w = 8) {
  const art = new Art(w, h);
  const tone = (x) => (x < w * 0.35 ? "g0" : x < w * 0.5 ? "g1" : x < w * 0.7 ? "g1" : x < w * 0.9 ? "g2" : "g1");
  for (let x = 0; x < w; x++) {
    const top = Math.round(4 - Math.sqrt(Math.max(0, 1 - ((x - (w - 1) / 2) / (w / 2)) ** 2)) * 4);
    for (let y = top; y < h; y++) art.set(x, y, y < 5 ? ["g0", "g1", "g2", "g3"][Math.min(3, Math.floor((x / w) * 4))] : tone(x));
  }
  for (let y = 5; y < h; y += 4) for (let x = 0; x < w; x++) art.set(x, y, "g0");
  return art;
}

/** A squat corrugated grain bin with a cone on top. */
function bin(w, h) {
  const art = new Art(w, h);
  art.poly([[w / 2 - 1, 0], [w / 2 + 1, 0], [w, 4], [0, 4]], (x) => (x < w * 0.55 ? "g1" : "g3"));
  for (let y = 4; y < h; y++) for (let x = 0; x < w; x++) art.set(x, y, x < w * 0.25 ? "g0" : x < w * 0.55 ? "g1" : x < w * 0.85 ? "g2" : "g1");
  for (let y = 6; y < h; y += 3) for (let x = 0; x < w; x++) if (x % 2 === 0) art.set(x, y, "g0");
  return art;
}

function house() {
  const art = new Art(24, 18);
  art.rect(17, 1, 2, 6, "b1");
  art.rect(9, 9, 14, 9, "p0");
  art.poly([[6, 3], [19, 3], [24, 9], [11, 9]], "roof1");
  art.rect(10, 8, 14, 1, "roof0");
  art.poly([[0, 18], [0, 8], [5.5, 2], [11, 8], [11, 18]], "p1");
  art.line(0, 8, 5, 2, "roof0"); art.line(6, 2, 11, 8, "roof0");
  art.rect(4, 6, 3, 3, "lamp"); art.rect(2, 12, 2, 3, "lamp"); art.rect(7, 12, 2, 6, "roof1");
  art.rect(14, 11, 2, 3, "lamp"); art.rect(19, 11, 2, 3, "lamp");
  return art;
}

/**
 * How many rows above the horizon the land may reach. The sky over that line belongs to the words:
 * scene.css ends them a few rows above it (--glow), at every size of the window.
 */
export const LAND_TOP = 34;

/** The town's water tower: a flattened ball on legs, seen against the light. The tallest thing on land. */
function waterTower() {
  const art = new Art(26, LAND_TOP);
  const foot = LAND_TOP - 1;
  // Legs and braces.
  art.line(6, 16, 3, foot, "w0"); art.line(19, 16, 22, foot, "w0");
  art.line(10, 17, 9, foot, "w1"); art.line(15, 17, 16, foot, "w1");
  art.rect(12, 17, 2, foot - 16, "w0");
  art.line(5, 23, 20, 23, "w0");
  art.line(5, 24, 11, foot, "w1"); art.line(20, 24, 14, foot, "w1");
  // Tank.
  for (let y = 3; y < 20; y++) {
    for (let x = 0; x < 26; x++) {
      const dx = (x - 12.5) / 12.4;
      const dy = (y - 11) / (y < 11 ? 7.6 : 8.4);
      if (dx * dx + dy * dy > 1) continue;
      const v = dx * 0.62 - dy * 0.55 + Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) * 0.42 + (bayer(x, y) - 0.5) * 0.16;
      art.set(x, y, v > 0.62 ? "w3" : v > 0.22 ? "w2" : v > -0.2 ? "w1" : "w0");
    }
  }
  // Walkway with its rail, and the cap.
  art.rect(0, 13, 26, 1, "w0");
  for (let x = 1; x < 26; x += 3) art.set(x, 12, "w0");
  art.rect(11, 2, 4, 2, "w1"); art.rect(12, 1, 2, 1, "w0"); art.rect(12, 0, 2, 1, "beacon");
  return art;
}

/** The farms and the small town behind the crop rows. Objects stand on the last row. */
function farms() {
  const H = LAND_TOP + 2;
  const W = 768;
  const art = new Art(W, H, { wrap: true });
  const base = H - 3;
  // Distant fields, as long strips of two greens, which suit the corn and the beans in front.
  for (const [a, b, c] of [[0, 130, "f1"], [130, 250, "f0"], [250, 420, "f1"], [420, 610, "f0"], [610, 700, "f1"], [700, 768, "f0"]]) {
    art.rect(a, H - 4, b - a, 2, c);
    art.rect(a, H - 2, b - a, 2, "f0");
  }
  // First acre: a house among trees.
  belt(art, -6, 62, base - 1, 6, 31);
  art.stamp(tree(20, 5), 52, base); art.stamp(house(), 66, base); art.stamp(tree(16, 8), 86, base);
  belt(art, 104, 156, base - 1, 5, 32);
  // The barn and its silos.
  art.stamp(tree(17, 12), 160, base);
  art.stamp(silo(25), 180, base); art.stamp(silo(21, 7), 189, base);
  art.stamp(barn(), 197, base);
  art.stamp(tree(14, 15), 244, base); 
  // The town: roofs, trees, and the water tower over them.
  belt(art, 262, 300, base - 1, 4, 33);
  art.stamp(waterTower(), 278, base);
  art.stamp(tree(13, 17), 259, base);
  for (const [x, w, c] of [[296, 11, "roof1"], [312, 9, "b1"], [324, 12, "roof1"]]) {
    art.rect(x + 1, base - 5, w - 2, 6, "p0");
    art.poly([[x, base - 5], [x + 2, base - 8], [x + w - 2, base - 8], [x + w, base - 5]], c);
    art.rect(x + 3, base - 3, 1, 2, "lamp"); art.rect(x + w - 4, base - 3, 1, 2, "lamp");
  }
  art.stamp(tree(15, 19), 334, base);
  belt(art, 350, 436, base - 1, 9, 34);
  // Grain bins.
  art.stamp(bin(15, 15), 452, base); art.stamp(bin(15, 15), 468, base); art.stamp(bin(11, 11), 484, base);
  art.stamp(tree(18, 23), 500, base);
  belt(art, 524, 590, base - 1, 6, 35);
  art.stamp(house(), 612, base); art.stamp(tree(21, 25), 594, base); art.stamp(tree(15, 27), 634, base);
  art.stamp(silo(20, 7), 656, base);
  belt(art, 682, 752, base - 1, 7, 36);
  return art;
}

/** The field at rest. The moving one is drawn live from the same function. */
function field() {
  const art = new Art(1200, FIELD_HEIGHT);
  for (let y = 0; y < art.h; y++) for (let x = 0; x < art.w; x++) art.set(x, y, `r${fieldTone(x - 600, y, 0)}`);
  return art;
}

/** The same field with beans in it. */
function beans() {
  const art = field();
  art.px = art.px.map((c) => c.replace("r", "q"));
  return art;
}

/** Where the road ends, for the page that does not exist. Its feet stand on the last row. */
function barrier() {
  const art = new Art(40, 24);
  for (const x of [6, 32]) {
    art.rect(x, 4, 2, 19, "a3");
    art.rect(x - 4, 22, 10, 2, "a3");
    art.rect(x - 1, 0, 4, 1, "o0"); art.rect(x - 1, 1, 4, 3, "k3"); art.set(x, 1, "line");
  }
  for (const y of [5, 11, 17]) {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 40; i++) art.set(i, y + j, (i + j) % 10 < 5 ? "o1" : "line");
    art.rect(0, y + 4, 40, 1, "o0");
  }
  return art;
}

/** The van from above, driving down the page. */
function vanTop() {
  const art = new Art(17, 32);
  for (const y of [5, 21]) { art.rect(0, y, 2, 6, "a3"); art.rect(15, y, 2, 6, "a3"); }
  art.rect(2, 0, 13, 32, "n0"); art.rect(1, 2, 15, 28, "n0");
  art.rect(2, 2, 13, 28, "n1"); art.rect(3, 1, 11, 30, "n1");
  art.rect(2, 3, 1, 26, "n3"); art.rect(14, 3, 1, 26, "n3");
  art.rect(4, 2, 9, 2, "n4");
  // The roof, with its rack.
  art.rect(4, 5, 9, 15, "n2"); art.rect(4, 19, 9, 1, "n0");
  for (const y of [7, 11, 15]) art.rect(4, y, 9, 1, "n1");
  art.rect(5, 6, 1, 12, "n3"); art.rect(11, 6, 1, 12, "n3");
  // Windscreen, hood and lamps.
  art.poly([[4, 20], [13, 20], [14, 25], [3, 25]], "n4"); art.line(5, 24, 8, 21, "n2");
  art.rect(5, 26, 7, 1, "n0");
  art.rect(3, 30, 2, 1, "beam0"); art.rect(12, 30, 2, 1, "beam0");
  art.rect(3, 1, 2, 1, "k1"); art.rect(12, 1, 2, 1, "k1");
  return art;
}

/** Power poles beside the road, with the wires hanging between them. */
function poles() {
  const art = new Art(232, 50, { wrap: true });
  const x = 30;
  const wires = [[0, 4], [0, 13]];
  for (const [dx, y] of wires) {
    for (let i = 0; i < 232; i++) {
      const t = i / 232;
      art.set(x + dx + i, y + Math.round(4 * t * (1 - t) * 7), "wire");
    }
  }
  art.rect(x, 2, 2, 48, "pole");
  art.rect(x + 1, 6, 1, 44, "poleLight");
  art.rect(x - 8, 5, 18, 1, "pole"); art.rect(x - 6, 13, 14, 1, "pole");
  art.line(x - 5, 6, x, 10, "pole"); art.line(x + 6, 6, x + 1, 10, "pole");
  for (const [dx, y] of [[-7, 4], [-3, 4], [4, 4], [8, 4], [-5, 12], [6, 12]]) art.set(x + dx, y, "pole");
  art.rect(x + 2, 16, 3, 5, "a1"); art.rect(x + 2, 16, 1, 5, "a2");
  return art;
}

function road() {
  const art = new Art(192, 25, { wrap: true });
  const rnd = random(51);
  // Far verge, then the far edge line.
  for (let x = 0; x < 192; x++) {
    art.rect(x, 0, 1, 3, "v2");
    if (rnd() > 0.55) art.set(x, 0, "v3");
    if (rnd() > 0.7) art.set(x, 1, "v3");
    art.set(x, 2, "v1");
  }
  art.rect(0, 3, 192, 22, "a1");
  art.rect(0, 3, 192, 1, "a3");
  art.rect(0, 5, 192, 1, "line");
  // Two lanes worn pale by tires, flat and quiet.
  for (const [y, h] of [[7, 2], [15, 3]]) art.rect(0, y, 192, h, "a2");
  for (let k = 0; k < 4; k++) art.rect(k * 48 + 8, 11, 17, 1, "dash");
  // A seam and a few patches of tar.
  for (const [x, y, w] of [[30, 9, 9], [78, 19, 13], [126, 13, 7], [150, 20, 10]]) art.rect(x, y, w, 1, "a0");
  art.rect(0, 22, 192, 2, "line");
  return art;
}

/** Rough grass in front of the road. The lower part stays plain: the controls stand on it. */
function verge() {
  const art = new Art(320, 31, { wrap: true });
  const rnd = random(61);
  const top = 9;
  art.rect(0, top + 1, 320, 30, "v1");
  const edge = (x) => Math.sin((x / 320) * Math.PI * 6) * 1.2 + Math.sin((x / 320) * Math.PI * 16 + 1) * 0.9;
  const blade = (x, y, h, lean, c) => { for (let i = 0; i < h; i++) art.set(x + Math.round((i / h) ** 2 * lean), y - i, c); };
  for (let x = 0; x < 320; x += 1) blade(x, top + 4, 3 + Math.floor(rnd() * 3 + edge(x)), 0, "v1");
  // Three rows of tufts, darker to the front.
  for (let x = 0; x < 320; x += 2) blade(x, top + 3, 3 + Math.floor(rnd() * 4 + edge(x)), Math.round((rnd() - 0.3) * 3), rnd() > 0.35 ? "v2" : "v3");
  for (const c of [12, 47, 71, 118, 133, 171, 205, 224, 262, 301]) {
    for (let i = -4; i <= 4; i++) blade(c + i, top + 4, 8 - Math.abs(i) + Math.floor(rnd() * 3), i * 0.9 + rnd(), ["v3", "v4", "v2"][Math.floor(rnd() * 3)]);
  }
  for (let x = 0; x < 320; x += 3) blade(x + Math.floor(rnd() * 2), top + 8, 3 + Math.floor(rnd() * 4), Math.round((rnd() - 0.5) * 3), rnd() > 0.5 ? "v2" : "v0");
  // Queen Anne's lace, chicory and black-eyed Susans.
  const lace = (x, h) => { blade(x, top + 4, h, 0, "v3"); const y = top + 4 - h; art.rect(x - 2, y, 5, 1, "fl0"); art.rect(x - 1, y - 1, 3, 1, "fl0"); };
  const chicory = (x, h) => { blade(x, top + 4, h, 0, "v2"); art.dots("fl1", [x, top + 4 - h], [x - 1, top + 4 - h], [x + 1, top + 5 - h], [x, top + 6 - h]); };
  const susan = (x, h) => { blade(x, top + 4, h, 0, "v3"); const y = top + 4 - h; art.dots("fl2", [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]); art.set(x, y, "trunk"); };
  lace(20, 9); lace(26, 7); lace(140, 10); lace(212, 8); lace(218, 10); lace(280, 7);
  chicory(60, 8); chicory(64, 6); chicory(98, 7); chicory(184, 8); chicory(250, 7); chicory(254, 9);
  susan(84, 7); susan(89, 5); susan(156, 6); susan(236, 7); susan(310, 6);
  return art;
}

/** Headlights: a cone of light thinning out with distance, in ordered dots. Its left edge, at row 8, is the lamp. */
function beam() {
  const art = new Art(112, 26);
  for (let x = 0; x < 112; x++) {
    const t = x / 112;
    const up = 2 + t * 6;
    const down = 2 + Math.min(t * 34, 13 + t * 4);
    for (let y = 0; y < 26; y++) {
      const dy = y - 8;
      if (dy < -up || dy > down) continue;
      const edge = 1 - Math.abs(dy < 0 ? dy / up : dy / down) ** 3;
      // Brightest where it meets the road.
      const pool = dy > 7 ? 0.22 * Math.sin(Math.PI * Math.min(1, t * 1.3)) : 0;
      const v = (1 - t) ** 1.25 * (0.18 + 0.62 * edge) + pool * (1 - t);
      if (bayer(x, y) < v) art.set(x, y, v > 0.55 ? "beam0" : "beam1");
    }
  }
  return art;
}

/* ───────────── The end of the page: looking down the road ───────────── */
const OUT_HORIZON = 62;
function out() {
  const art = new Art(720, OUT_HORIZON + 67);
  const c = 360;
  const base = OUT_HORIZON;
  // Woods and a small town on the horizon, open where the road goes.
  for (const [a, b, high, seed] of [[-4, 96, 5, 71], [120, 214, 7, 72], [232, 300, 4, 73], [306, 344, 3, 74], [376, 420, 3, 75], [470, 560, 6, 76], [590, 724, 7, 77]]) belt(art, a, b, base, high, seed);
  art.stamp(barn(), 180, base + 1); art.stamp(silo(21, 7), 171, base + 1);
  art.stamp(waterTower(), 426, base + 1);
  art.stamp(tree(15, 79), 412, base + 1); art.stamp(tree(12, 80), 452, base + 1); art.stamp(tree(17, 81), 222, base + 1);
  art.stamp(house(), 566, base + 1); art.stamp(tree(19, 82), 592, base + 1);
  const jag = random(83);
  const teeth = Array.from({ length: 4096 }, () => (jag() - 0.5) * 0.12);
  for (let j = 0; j < 67; j++) {
    const y = base + j;
    const s = (j + 1.5) / 67.5;
    const half = 58 * s;
    for (let x = 0; x < 720; x++) {
      const d = x + 0.5 - c;
      const a = Math.abs(d);
      if (a > half * 1.42 + 0.5) {
        // Crop rows that run away with the road: corn on the left, beans on the right.
        const at = a / s / 44;
        const row = Math.floor(at);
        const u = at - row + teeth[(row * 31 + Math.floor(3 / s) * 7) % 4096];
        const left = d < 0;
        // Too far to tell the rows apart: plain bands.
        if (j < 12) art.set(x, y, (left ? ["r5", "r2", "r6", "r5", "r2"] : ["f1", "v3", "f1", "t3", "v3"])[[0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4][j]]);
        else if (left) art.set(x, y, u < 0.2 ? "r3" : u < 0.58 ? "r2" : u < 0.74 ? "r1" : "r0");
        else art.set(x, y, u < 0.2 ? "t4" : u < 0.55 ? "t3" : u < 0.76 ? "t2" : "t1");
      } else if (a > half + 0.5) art.set(x, y, a > half * 1.34 ? "v1" : jag() < 0.12 ? "v3" : "v2");
      else {
        const edge = half * 0.93;
        const wide = Math.max(1, 3 * s);
        const far = 3 / s + 0.7;
        art.set(x, y, a < edge && a > edge - wide ? "line" : a > half * 0.965 ? "a3" : a > half * 0.28 && a < half * 0.62 ? "a2" : "a1");
        if (a < Math.max(0.6, 1.9 * s) && far % 2.4 < 1.15) art.set(x, y, "dash");
      }
    }
  }
  // Poles along the right side, getting smaller, and two wires from one to the next.
  const posts = [1.05, 0.56, 0.34, 0.225, 0.155, 0.11].map((s) => ({ s, x: c + 58 * 1.6 * s, y: base + 67.5 * s - 1.5, h: 84 * s }));
  posts.forEach(({ s, x, y, h }, i) => {
    const next = posts[i + 1];
    if (next && i < 4) {
      for (const k of [-1, 1]) {
        const from = [x + k * 11 * s, y - h * 0.93];
        const to = [next.x + k * 11 * next.s, next.y - next.h * 0.93];
        for (let t = 0; t <= 1; t += 0.004) art.set(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + 4 * t * (1 - t) * (i ? 1.5 : 5), "wire");
      }
    }
    const w = Math.max(1, Math.round(3 * s));
    art.rect(Math.round(x - w / 2), Math.round(y - h), w, Math.round(h) + 1, "pole");
    if (w > 1) art.rect(Math.round(x - w / 2) + w - 1, Math.round(y - h) + 2, 1, Math.round(h) - 1, "poleLight");
    art.rect(Math.round(x - 11 * s), Math.round(y - h * 0.93), Math.round(22 * s) + 1, Math.max(1, Math.round(1.6 * s)), "pole");
  });
  // The car, already some way ahead.
  const rear = ["...kkkkkkk...", "..kgggggggk..", ".kgggggggggk.", "kbbbbbbbbbbbk", "krrbbbbbbbrrk", "krrbbhhhbbrrk", "kbbbbbbbbbbbk", "kkkkkkkkkkkkk", ".tt.......tt."];
  const mats = { k: "k0", g: "k2", b: "k1", r: "k3", h: "g2", t: "a3" };
  rear.forEach((row, j) => [...row].forEach((k, i) => mats[k] && art.set(c + 2 + i, base + 17 + j, mats[k])));
  for (let i = 0; i < 11; i++) art.set(c + 3 + i, base + 26, "a3");
  return art;
}

/* ───────────── Files ───────────── */
const both = {
  // Under text, only the three deepest steps show; the light ones stay close to the horizon.
  sky: sky([["s0", 34, 8], ["s1", 30, 10], ["s2", 26, 4], ["s3", 5, 3], ["s4", 5, 3], ["s5", 5, 3], ["s6", 5, 3], ["s7", 8]]),
  "sky-tall": sky([["s0", 50, 12], ["s1", 44, 14], ["s2", 30, 6], ["s3", 11, 6], ["s4", 11, 6], ["s5", 11, 6], ["s6", 10, 5], ["s7", 11]]),
  cloud: tower(),
  cloudlets: cloudlets(),
  ridge: ridge(),
  farms: farms(),
  field: field(),
  poles: poles(),
  road: road(),
  verge: verge(),
  out: out(),
  beans: beans(),
  barrier: barrier(),
  "van-top": vanTop(),
};
/** The landscape behind the share cards (src/lib/og.tsx), which can't stack or scale layers. Three times its size. */
const CARD = { scale: 3, w: 400, h: 210, ground: 46 };
function card() {
  const art = new Art(CARD.w * CARD.scale, CARD.h * CARD.scale);
  const small = new Art(CARD.w, CARD.h, { fill: "s0" });
  const { h, ground } = CARD;
  const horizon = h - ground;
  const lay = (layer, x, bottom) => { for (let at = x; at < CARD.w; at += layer.wrap || layer.w === 8 ? layer.w : CARD.w) small.stamp(layer, at, bottom); };
  lay(both["sky-tall"], 0, horizon);
  lay(both.cloudlets, -30, horizon - 3);
  lay(both.cloud, 262, horizon + 36); // sunk, so that it stays clear of the words
  lay(both.ridge, 0, horizon + 1);
  lay(both.farms, -12, horizon + 1);
  small.stamp(both.field, 200 - 600, horizon + FIELD_HEIGHT);
  lay(both.poles, -190, horizon + 22);
  lay(both.road, 0, h - 1);
  for (let y = 0; y < art.h; y++) for (let x = 0; x < art.w; x++) art.px[y * art.w + x] = small.get(Math.floor(x / CARD.scale), Math.floor(y / CARD.scale));
  return art;
}
/** Drawn differently at night, not only in other colors. */
const atNight = { cloud: tower({ night: true }) };
const nightOnly = { stars: stars(), "stars-low": starsLow(), moon: moon(), glints: glints(), beam: beam() };

const column = (i) => Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, v[i]]));
export const files = [
  ...Object.entries(both).flatMap(([name, art]) => [[`${name}-day.png`, art, 0], [`${name}-night.png`, atNight[name] ?? art, 1]]),
  ...Object.entries(nightOnly).map(([name, art]) => [`${name}-night.png`, art, 1]),
  ["card.png", card(), 0],
].map(([name, art, i]) => [name, png(art, column(i))]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const unknown = args.filter((a) => a !== "--check");
  if (unknown.length) {
    console.error(`Unknown option: ${unknown.join(" ")}\nUsage: node scripts/make-scene.mjs [--check]`);
    process.exit(2);
  }
  const dir = fileURLToPath(new URL("../src/assets/scene/", import.meta.url));
  mkdirSync(dir, { recursive: true });
  const stale = files.filter(([name, bytes]) => !sameFile(dir + name, bytes));
  if (!args.length) for (const [name, bytes] of stale) writeFileSync(dir + name, bytes);
  else if (stale.length) {
    console.error(`Out of date: ${stale.map(([name]) => name).join(", ")}. Run: node scripts/make-scene.mjs`);
    process.exit(1);
  }
}
