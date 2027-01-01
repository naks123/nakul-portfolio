/*
 * A very small pixel art kit: a grid of named materials, drawing tools that never
 * antialias, and a PNG writer. Shared by make-scene.mjs and make-pictures.mjs.
 */
import { existsSync, readFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

/** 8x8 ordered dithering, as thresholds between 0 and 1. */
const BAYER = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    m = Array.from({ length: n * 2 }, (_, y) =>
      Array.from({ length: n * 2 }, (_, x) => 4 * m[y % n][x % n] + [[0, 2], [3, 1]][Math.floor(y / n)][Math.floor(x / n)]),
    );
  }
  return m.map((row) => row.map((v) => (v + 0.5) / 64));
})();
export const bayer = (x, y) => BAYER[((y % 8) + 8) % 8][((x % 8) + 8) % 8];

/** Seeded random numbers, so that a drawing comes out the same every time. */
export function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A grid of material names. null is empty. With `wrap`, x runs around, so that the drawing tiles. */
export class Art {
  constructor(w, h, { wrap = false, fill = null } = {}) {
    Object.assign(this, { w, h, wrap });
    this.px = new Array(w * h).fill(fill);
  }
  at(x, y) {
    const i = this.wrap ? ((x % this.w) + this.w) % this.w : x;
    return y < 0 || y >= this.h || i < 0 || i >= this.w ? -1 : y * this.w + i;
  }
  get(x, y) {
    return this.px[this.at(x, y)] ?? null;
  }
  set(x, y, c) {
    const i = this.at(Math.round(x), Math.round(y));
    if (i >= 0) this.px[i] = c;
  }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  dots(c, ...points) {
    for (const [x, y] of points) this.set(x, y, c);
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  poly(points, c) {
    const ys = points.map((p) => p[1]);
    const xs = points.map((p) => p[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let hit = false;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i];
          const [xj, yj] = points[j];
          if (yi > y + 0.5 !== yj > y + 0.5 && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) this.set(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  /** Copies another drawing on top, its bottom left corner at (x, bottom). */
  stamp(art, x, bottom) {
    for (let j = 0; j < art.h; j++) {
      for (let i = 0; i < art.w; i++) {
        const c = art.px[j * art.w + i];
        if (c !== null) this.set(x + i, bottom - art.h + 1 + j, c);
      }
    }
  }
  /**
   * Round masses lit from one side, for clouds and tree crowns: [x, y, radius] each.
   * `tones` runs from the darkest to the lightest. `grain` roughens the edges between them.
   * With `soft` (in pixels) neighboring masses melt into each other, with no crease between them.
   */
  puffs(list, tones, { light = [0.45, -0.72, 0.52], grain = 0.1, rough = 0, seed = 1, floor = Infinity, gain = 1, lift = 0, soft = 0 } = {}) {
    const rnd = random(seed);
    const noise = new Map();
    const rand = (x, y) => {
      const key = y * 4096 + x;
      if (!noise.has(key)) noise.set(key, rnd());
      return noise.get(key);
    };
    const x0 = Math.floor(Math.min(...list.map((p) => p[0] - p[2])));
    const x1 = Math.ceil(Math.max(...list.map((p) => p[0] + p[2])));
    const y0 = Math.floor(Math.min(...list.map((p) => p[1] - p[2])));
    const y1 = Math.min(floor, Math.ceil(Math.max(...list.map((p) => p[1] + p[2]))));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        let best = null;
        const near = [];
        for (const [cx, cy, r, z = 0] of list) {
          const dx = x - cx;
          const dy = y - cy;
          const d = r * r - dx * dx - dy * dy - (rough ? rand(x >> 1, y >> 1) * rough * r : 0);
          if (d <= 0) continue;
          const h = Math.sqrt(d) + z;
          const mass = { h, v: (dx * light[0] + dy * light[1] + Math.sqrt(d) * light[2]) / r };
          if (!best || h > best.h) best = mass;
          near.push(mass);
        }
        if (!best) continue;
        if (soft) {
          const share = near.map((m) => Math.exp((m.h - best.h) / soft));
          best.v = near.reduce((sum, m, i) => sum + m.v * share[i], 0) / share.reduce((sum, w) => sum + w, 0);
        }
        const v = (best.v * gain + lift + 1) / 2 + (bayer(x, y) - 0.5) * grain;
        this.set(x, y, tones[Math.max(0, Math.min(tones.length - 1, Math.floor(v * tones.length)))]);
      }
    }
  }
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Raw RGBA of a drawing. `colors` maps each material to a hex color, or to null for empty. */
export function rgba(art, colors) {
  const out = new Uint8Array(art.w * art.h * 4);
  art.px.forEach((c, i) => {
    if (c === null) return;
    if (!(c in colors)) throw new Error(`No color for "${c}"`);
    if (colors[c]) out.set([...rgb(colors[c]), 255], i * 4);
  });
  return out;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "latin1");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** An indexed PNG, which for a few flat colors is a few kilobytes at most. */
export function png(art, colors) {
  const pixels = rgba(art, colors);
  const palette = new Map([["0,0,0,0", 0]]);
  const index = new Uint8Array(art.w * art.h);
  for (let i = 0; i < index.length; i++) {
    const key = pixels.subarray(i * 4, i * 4 + 4).join();
    if (!palette.has(key)) palette.set(key, palette.size);
    index[i] = palette.get(key);
  }
  if (palette.size > 256) throw new Error("Too many colors");
  const bits = palette.size <= 2 ? 1 : palette.size <= 4 ? 2 : palette.size <= 16 ? 4 : 8;
  const stride = Math.ceil((art.w * bits) / 8);
  const raw = Buffer.alloc((stride + 1) * art.h);
  for (let y = 0; y < art.h; y++) {
    for (let x = 0; x < art.w; x++) {
      const at = x * bits;
      raw[y * (stride + 1) + 1 + (at >> 3)] |= index[y * art.w + x] << (8 - bits - (at & 7));
    }
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(art.w, 0);
  head.writeUInt32BE(art.h, 4);
  head.set([bits, 3, 0, 0, 0], 8);
  const keys = [...palette.keys()].map((k) => k.split(",").map(Number));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("PLTE", Buffer.from(keys.flatMap((k) => k.slice(0, 3)))),
    chunk("tRNS", Buffer.from(keys.map((k) => k[3]))),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Two PNGs hold the same picture, even if another zlib packed them differently. */
export function sameFile(path, bytes) {
  if (!existsSync(path)) return false;
  const open = (file) => {
    const parts = [];
    for (let at = 8; at < file.length; ) {
      const size = file.readUInt32BE(at);
      const data = file.subarray(at + 8, at + 8 + size);
      parts.push(file.toString("latin1", at + 4, at + 8) === "IDAT" ? inflateSync(data) : data);
      at += 12 + size;
    }
    return Buffer.concat(parts);
  };
  const old = readFileSync(path);
  return path.endsWith(".png") ? open(old).equals(open(bytes)) : old.equals(Buffer.from(bytes));
}
