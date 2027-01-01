import type { Car, CarId } from "@/content/cars";

/*
 * The pixel car hero, on a plain 2D canvas.
 *
 * Every sprite pixel is split into small square particles. A particle is in one
 * of three states: loose (thrown, falling, lying on the road), traveling (along
 * the road, then up into the car), or home (its place in the car, held by a
 * spring so that the pointer can push it aside). The set of particles never
 * changes; a new car only gives them new homes and colors.
 *
 * Once every particle is home and nothing disturbs it, the car is drawn from
 * small prepared images instead, which costs almost nothing per frame and is
 * pixel for pixel the same picture.
 *
 * All positions are device pixels. Time is in seconds.
 */

const LOOSE = 0;
const TRAVEL = 1;
const HOME = 2;

/** The simulation always advances in steps of this length, so it behaves the same at any frame rate. */
const STEP = 1 / 120;
/** After a long gap (a busy page), skip time instead of trying to catch up. */
const MAX_STEPS = 5;

/** Spring that holds a particle at home: stiffness and damping, per second. */
const STIFFNESS = 190;
const DAMPING = Math.exp(-17 * STEP);

/** CSS pixels per second, per second. */
const GRAVITY = 2600;

/** Road speed, in sprite pixels per second. The wheels turn to match. */
const ROAD_SPEED = 24;
/** Road markings, in sprite pixels: painted length, and painted plus gap. cars.css repeats these for the still version. */
const DASH = 7;
const DASH_PERIOD = 16;

/** Seconds between two puffs of exhaust, and how long one lasts. */
const PUFF_EVERY = 0.3;
const PUFF_LIFE = 1.1;

/** How many groups the particles travel in when they gather. */
const STREAMS = 26;

/** Seconds for the push of a pointer that has stopped to fade to about a third. */
const PUSH_FADE = 0.16;

/** The pixel places of one car, ready to hand out to particles. */
type Layout = {
  count: number;
  x: Int16Array;
  y: Int16Array;
  size: Uint8Array;
  /** Index into `colors`. */
  color: Uint16Array;
  /** 1 for pixels of a wheel, which stay put while the body bobs. */
  wheel: Uint8Array;
  /** Position in a hub frame, or -1. */
  hub: Int16Array;
  /** Color index of each hub position in each frame; -1 keeps the tire. */
  spin: Int16Array[];
  left: number;
  top: number;
  right: number;
  /** Radians between two hub frames. */
  spinStep: number;
  body: HTMLCanvasElement;
  wheels: HTMLCanvasElement[];
};

type Options = {
  cars: Car[];
  car: CarId;
  /** Called when the visitor presses the car and the next one starts to form. */
  onCarChange: (id: CarId) => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class CarEngine {
  private ctx: CanvasRenderingContext2D;
  private cars: Car[];
  private car: CarId;
  private onCarChange: (id: CarId) => void;

  private width = 0;
  private height = 0;
  private dpr = 1;
  /** Size of one sprite pixel, and the y of the road surface. */
  private cell = 0;
  private ground = 0;
  private layouts = new Map<CarId, Layout>();
  private colors: string[] = [];
  private lineStrong = "";
  private smoke = "";
  private dark = false;

  private n = 0;
  private x = new Float32Array(0);
  private y = new Float32Array(0);
  /** Velocity: of the particle while loose, of its offset otherwise. */
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  /** Offset from the planned position, from the pointer. */
  private ox = new Float32Array(0);
  private oy = new Float32Array(0);
  /** Where the trip to the car began. */
  private sx = new Float32Array(0);
  private sy = new Float32Array(0);
  private startAt = new Float32Array(0);
  private duration = new Float32Array(0);
  /** How easily the pointer moves it. Uneven, so that a push looks like loose grain and not a punched hole. */
  private give = new Float32Array(0);
  /** How high it can fly: 0 is just below the top edge, 1 a little over a quarter of the way up from the road. */
  private peak = new Float32Array(0);
  /** How far the pointer reaches it, as a share of the full radius. */
  private reach = new Float32Array(0);
  /** Where on the road this particle comes to rest. */
  private floor = new Float32Array(0);
  /** Which place in the current layout the particle belongs to. */
  private place = new Uint16Array(0);
  private state = new Uint8Array(0);
  private size = new Uint8Array(0);
  /** Draw batch: a color, plus `colors.length` for wheel pixels so that they come last. */
  private batch = new Uint16Array(0);
  private order = new Uint16Array(0);
  private orderStale = true;

  private clock = 0;
  private settled = true;
  /** True while the car is drawn from the prepared images. */
  private resting = true;
  /** 0 parked, 1 at full speed. */
  private drive = 1;
  private roadAt = 0;
  private wheelAngle = 0;
  private frame = 0;
  private idleTime = 0;
  private puffs: { age: number; rise: number }[] = [];
  private nextPuff = 0;

  private pointer: { x: number; y: number } | null = null;
  /** 1 while the pointer moves, fading to 0 once it stops, so that the car closes under a still pointer. */
  private push = 0;
  private paused = false;
  private onScreen = true;
  private raf = 0;
  private last = 0;
  private intersection: IntersectionObserver;
  private resizing: ResizeObserver;
  /** Matches while the screen keeps the pixel ratio that the canvas was sized for. */
  private ratio: MediaQueryList | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    { cars, car, onCarChange }: Options,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser has no 2D canvas.");
    this.ctx = ctx;
    this.cars = cars;
    this.car = car;
    this.onCarChange = onCarChange;

    this.refreshTheme();
    this.resize();
    this.watchRatio();

    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerdown", this.onPointerMove);
    canvas.addEventListener("pointerleave", this.onPointerGone);
    canvas.addEventListener("pointercancel", this.onPointerGone);
    canvas.addEventListener("pointerup", this.onPointerUp);
    canvas.addEventListener("click", this.onClick);
    document.addEventListener("visibilitychange", this.wake);
    this.resizing = new ResizeObserver(() => this.resize());
    this.resizing.observe(canvas);
    this.intersection = new IntersectionObserver((entries) => {
      this.onScreen = entries[entries.length - 1].isIntersecting;
      this.wake();
    });
    this.intersection.observe(canvas);
    this.wake();
  }

  /** The opening: an empty road, then the grains run in from both edges of the window and build the car. */
  intro() {
    if (this.paused || !this.width) return;
    this.scatter(null);
    const { n, width } = this;
    for (let i = 0; i < n; i++) {
      // Wait outside the window, on the side nearer to the grain's place in the car.
      const fromLeft = this.layout.x[this.place[i]] < width / 2;
      const outside = (0.02 + Math.random() * 0.1) * width;
      this.x[i] = fromLeft ? -outside : width + outside;
      this.y[i] = this.floor[i];
      this.vx[i] = this.vy[i] = 0;
      this.startAt[i] -= 0.2;
      this.duration[i] += 0.25;
    }
    this.drive = 0;
    this.draw();
  }

  setCar(id: CarId) {
    if (id === this.car) return;
    this.change(id, null);
  }

  /** Paused shows the finished, parked car. Nothing moves until it is resumed. */
  setPaused(paused: boolean) {
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) {
      this.pointer = null;
      this.puffs.length = 0;
      this.snapHome();
    }
    this.draw();
    this.wake();
  }

  /** Reads the theme colors again. Call after the theme changes. */
  refreshTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    if (dark !== this.dark) {
      this.dark = dark;
      // Same places in the same order, so particles on their way keep their place and only change color.
      if (this.width) this.layAll();
    }
    const style = getComputedStyle(this.canvas);
    this.lineStrong = style.getPropertyValue("--color-line-strong").trim();
    this.smoke = style.getPropertyValue("--color-ink-subtle").trim();
    if (this.width) this.draw();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.onScreen = false;
    this.intersection.disconnect();
    this.resizing.disconnect();
    this.ratio?.removeEventListener("change", this.onRatio);
    document.removeEventListener("visibilitychange", this.wake);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerdown", this.onPointerMove);
    this.canvas.removeEventListener("pointerleave", this.onPointerGone);
    this.canvas.removeEventListener("pointercancel", this.onPointerGone);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("click", this.onClick);
    this.canvas.style.cursor = "";
  }

  /* ─────────────── Setup ─────────────── */

  /** Moving to another screen or zooming can change the pixel ratio without changing the canvas's size. */
  private watchRatio() {
    this.ratio?.removeEventListener("change", this.onRatio);
    this.ratio = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    this.ratio.addEventListener("change", this.onRatio);
  }

  private onRatio = () => {
    this.watchRatio();
    this.resize();
  };

  /**
   * Fits everything to the canvas. In print, or inside something hidden, the canvas has no
   * size: then `width` stays 0, nothing is laid out, and nothing runs until it gets one.
   */
  private resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(this.canvas.clientWidth * dpr);
    const height = Math.round(this.canvas.clientHeight * dpr);
    if (!width || !height) return;
    const style = getComputedStyle(this.canvas);
    const cell = Math.round(parseFloat(style.getPropertyValue("--car-px")) * dpr);
    const ground = height - Math.round(parseFloat(style.getPropertyValue("--road-depth")) * dpr);
    if (width === this.width && height === this.height && cell === this.cell && ground === this.ground) return;

    this.canvas.width = width;
    this.canvas.height = height;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.cell = cell;
    this.ground = ground;

    this.layAll();
    this.allocate(Math.max(...[...this.layouts.values()].map((l) => l.count)));
    this.snapHome();
    this.draw();
    this.wake();
  }

  private layAll() {
    this.colors = [];
    for (const car of this.cars) this.layouts.set(car.id, this.lay(car));
  }

  private allocate(n: number) {
    if (n === this.n) return;
    this.n = n;
    const floats = () => new Float32Array(n);
    this.x = floats();
    this.y = floats();
    this.vx = floats();
    this.vy = floats();
    this.ox = floats();
    this.oy = floats();
    this.sx = floats();
    this.sy = floats();
    this.startAt = floats();
    this.duration = floats();
    this.floor = floats();
    this.give = floats().map(() => 0.5 + Math.random() ** 3 * 3.2);
    this.peak = floats().map(() => Math.sqrt(Math.random()));
    this.reach = floats().map(() => 0.4 + Math.random() * 0.6);
    this.place = new Uint16Array(n);
    this.state = new Uint8Array(n);
    this.size = new Uint8Array(n);
    this.batch = new Uint16Array(n);
    this.order = new Uint16Array(n);
  }

  /** Works out where every particle of a car goes, and paints the images used at rest. */
  private lay(car: Car): Layout {
    const { cell } = this;
    const rows = car.rows.length;
    const cols = car.rows[0].length;
    // Rounded to a whole CSS pixel, as cars.css does for the still car.
    const left = Math.round(Math.round((this.width - cols * cell) / 2 / this.dpr) * this.dpr);
    const top = this.ground - rows * cell;
    const half = cell >> 1;
    // Small cars split only every other pixel, which leaves about 40% fewer particles for a phone to move.
    const sparse = cell / this.dpr <= 4;

    const base = this.colors.length;
    const keys = Object.keys(car.palette);
    this.colors.push(...keys.map((k) => (this.dark && car.dark[k]) || car.palette[k]));
    const index = (key: string) => base + keys.indexOf(key);

    const hubRadius = (car.spin[0].length - 1) / 2;
    const spin = car.spin.map((frame) =>
      Int16Array.from([...frame.join("")], (key) => (key === "." ? -1 : index(key))),
    );

    const image = () => {
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      return c;
    };
    const body = image();
    const wheels = spin.map(image);
    const bodyCtx = body.getContext("2d")!;
    const wheelCtx = wheels.map((c) => c.getContext("2d")!);

    const places: { x: number; y: number; size: number; color: number; wheel: number; hub: number }[] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const key = car.rows[j][i];
        if (key === ".") continue;
        const color = index(key);
        const on = car.wheels.find((w) => Math.hypot(i - w.x, j - w.y) <= w.r + 0.35);
        const dx = on ? i - on.x + hubRadius : -1;
        const dy = on ? j - on.y + hubRadius : -1;
        const span = hubRadius * 2 + 1;
        const inHub = dx >= 0 && dy >= 0 && dx < span && dy < span && spin[0][dy * span + dx] >= 0;
        const hub = inHub ? dy * span + dx : -1;

        if (on) {
          wheelCtx.forEach((c, f) => {
            c.fillStyle = this.colors[inHub ? spin[f][hub] : color];
            c.fillRect(i, j, 1, 1);
          });
        } else {
          bodyCtx.fillStyle = this.colors[color];
          bodyCtx.fillRect(i, j, 1, 1);
        }

        const x = left + i * cell;
        const y = top + j * cell;
        const common = { color, wheel: on ? 1 : 0, hub };
        if (sparse && (i + j) % 2) places.push({ x, y, size: cell, ...common });
        else {
          for (const [ax, ay] of [[0, 0], [half, 0], [0, half], [half, half]]) {
            places.push({ x: x + ax, y: y + ay, size: cell - half, ...common });
          }
        }
      }
    }
    // Left to right, so that particles can be matched to places by how far along the road they are.
    places.sort((a, b) => a.x - b.x || a.y - b.y);

    return {
      count: places.length,
      x: Int16Array.from(places, (p) => p.x),
      y: Int16Array.from(places, (p) => p.y),
      size: Uint8Array.from(places, (p) => p.size),
      color: Uint16Array.from(places, (p) => p.color),
      wheel: Uint8Array.from(places, (p) => p.wheel),
      hub: Int16Array.from(places, (p) => p.hub),
      spin,
      left,
      top,
      right: left + cols * cell,
      spinStep: (Math.PI * 2) / car.spokes / spin.length,
      body,
      wheels,
    };
  }

  private get layout() {
    return this.layouts.get(this.car)!;
  }

  /** Puts every particle in its place at once. */
  private snapHome() {
    if (!this.width) return;
    const l = this.layout;
    for (let i = 0; i < this.n; i++) {
      const p = Math.floor((i * l.count) / this.n);
      this.place[i] = p;
      this.arrive(i, l, p);
      this.x[i] = l.x[p];
      this.y[i] = l.y[p];
      this.vx[i] = this.vy[i] = this.ox[i] = this.oy[i] = 0;
      this.state[i] = HOME;
    }
    this.settled = true;
    this.resting = true;
    this.drive = this.paused ? 0 : 1;
  }

  /** Takes on the look of a place in the car. */
  private arrive(i: number, l: Layout, p: number) {
    const hub = l.hub[p];
    const color = hub >= 0 ? l.spin[this.frame][hub] : l.color[p];
    this.batch[i] = color + (l.wheel[p] ? this.colors.length : 0);
    this.size[i] = l.size[p];
    this.orderStale = true;
  }

  /* ─────────────── Changing cars ─────────────── */

  private change(id: CarId, from: { x: number; y: number } | null) {
    this.car = id;
    if (!this.width) return;
    if (this.paused) {
      this.snapHome();
      this.draw();
    } else this.scatter(from);
  }

  /**
   * Throws every particle onto the road and plans its way into the current car.
   * `from` is where the visitor pressed; without it the car simply falls apart.
   */
  private scatter(from: { x: number; y: number } | null) {
    const { n, dpr, width } = this;
    const l = this.layout;

    // Match particles to places by position along the road, so that the two halves don't cross.
    const jitter = this.cell * 10;
    const key = Float32Array.from(this.x, (x) => x + (Math.random() - 0.5) * jitter);
    const sorted = Uint16Array.from({ length: n }, (_, i) => i).sort((a, b) => key[a] - key[b]);

    const rows = this.ground - l.top;
    const delays = Array.from({ length: STREAMS }, () => Math.random() * 0.24);
    const reach = width * 0.34;
    for (let rank = 0; rank < n; rank++) {
      const i = sorted[rank];
      const p = Math.floor((rank * l.count) / n);
      this.place[i] = p;
      if (this.state[i] !== LOOSE) this.vx[i] = this.vy[i] = 0;
      this.state[i] = LOOSE;

      // Spread over the whole road, a little denser near the car.
      const along = (rank + Math.random()) / n - 0.5;
      const landing = width / 2 + along * width * (0.8 + Math.random() * 0.24);
      const spread = (landing - this.x[i]) * (from ? 2.6 : 3.4);
      this.vx[i] += spread * (0.6 + Math.random() * 0.5);
      this.vy[i] -= Math.random() * 260 * dpr;
      if (from) {
        const dx = this.x[i] - from.x;
        const dy = this.y[i] - from.y;
        const d = Math.hypot(dx, dy) || 1;
        const kick = Math.max(0, 1 - d / reach) ** 1.5 * (40 + Math.random() * 150) * this.cell;
        this.vx[i] += (dx / d) * kick;
        this.vy[i] += (dy / d) * kick - kick * 0.25;
      }
      // Each grain turns back at a height of its own, always the same one, all below the top edge,
      // where the canvas would cut them off. So however fast the visitor presses, the cloud thins out upward.
      const headroom = Math.max(0, this.y[i] - this.ground * (0.06 + this.peak[i] * 0.66));
      this.vy[i] = Math.max(this.vy[i], -Math.sqrt(2 * GRAVITY * dpr * headroom));
      // Most grains lie near the surface line, a few further into the road, a few on top of others.
      // Products of random numbers thin out toward both ends, so the crowd has no straight edge.
      const into = Math.random() * Math.random() * Math.random() * 46;
      const pile = Math.random() * Math.random() * Math.random() * 20;
      this.floor[i] = this.ground - this.size[i] + (into - pile) * dpr;

      // The car builds from the wheels up, nearest grains first. Neighbors on the road leave
      // together, which makes the crowd arrive in streams instead of as one sheet.
      const up = (this.ground - l.y[p]) / rows;
      const far = Math.abs(along) * 2;
      const stream = clamp(Math.floor((along + 0.5) * STREAMS), 0, STREAMS - 1);
      this.startAt[i] = this.clock + 0.24 + up * 0.38 + far * 0.2 + delays[stream] + Math.random() * 0.1;
      this.duration[i] = 0.72 + far * 0.18 + Math.random() * 0.1;
    }
    this.settled = false;
    this.resting = false;
    this.puffs.length = 0;
    this.wake();
  }

  /* ─────────────── Simulation ─────────────── */

  private step() {
    this.clock += STEP;
    const { n, x, y, vx, vy, ox, oy, sx, sy, state, place, floor, clock, cell, dpr, pointer } = this;
    const l = this.layout;
    const gravity = GRAVITY * dpr * STEP;
    const drag = Math.exp(-5 * STEP);
    const radius = Math.max(44 * dpr, cell * 8);
    this.push *= Math.exp(-STEP / PUSH_FADE);
    if (this.push < 0.02) this.push = 0;
    const force = STIFFNESS * radius * STEP * this.push;
    // Three waves around the pointer that turn as it moves: lobes instead of a circle.
    const turn = pointer ? (pointer.x + pointer.y) / radius : 0;
    let traveling = false;
    let moved = false;

    for (let i = 0; i < n; i++) {
      if (state[i] === LOOSE) {
        traveling = true;
        vy[i] += gravity;
        x[i] += vx[i] * STEP;
        y[i] += vy[i] * STEP;
        if (y[i] >= floor[i]) {
          y[i] = floor[i];
          vy[i] = vy[i] > 120 * dpr ? vy[i] * -0.28 : 0;
          vx[i] *= drag;
        }
        if (clock < this.startAt[i]) continue;
        state[i] = TRAVEL;
        sx[i] = x[i];
        sy[i] = y[i];
        vx[i] = vy[i] = ox[i] = oy[i] = 0;
        this.arrive(i, l, place[i]);
      }

      const p = place[i];
      let baseX = l.x[p];
      let baseY = l.y[p];
      if (state[i] === TRAVEL) {
        const t = (clock - this.startAt[i]) / this.duration[i];
        if (t >= 1) state[i] = HOME;
        else {
          traveling = true;
          // Along the road first; the climb starts late and ends softly.
          const run = 1 - (1 - t * t * (3 - 2 * t)) * (1 - t);
          const c = clamp((t - 0.42) / 0.58, 0, 1);
          const climb = c * c * (3 - 2 * c);
          baseX = sx[i] + (baseX - sx[i]) * run;
          baseY = sy[i] + (baseY - sy[i]) * climb;
        }
      }

      if (pointer && force) {
        const dx = baseX + ox[i] - pointer.x;
        const dy = baseY + oy[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < radius * radius) {
          const d = Math.sqrt(d2) || 1;
          const a = Math.atan2(dy, dx);
          const lobe = 0.78 + 0.13 * Math.sin(a * 3 + turn) + 0.09 * Math.sin(a * 5 - turn * 2);
          const near = 1 - d / (radius * lobe * this.reach[i]);
          if (near > 0) {
            const f = (near * force * this.give[i]) / d;
            vx[i] += dx * f;
            vy[i] += dy * f;
          }
        }
      }
      if (ox[i] || oy[i] || vx[i] || vy[i]) {
        vx[i] = (vx[i] - ox[i] * STIFFNESS * STEP) * DAMPING;
        vy[i] = (vy[i] - oy[i] * STIFFNESS * STEP) * DAMPING;
        ox[i] += vx[i] * STEP;
        oy[i] += vy[i] * STEP;
        if (Math.abs(ox[i]) + Math.abs(oy[i]) < 0.3 && Math.abs(vx[i]) + Math.abs(vy[i]) < 4) {
          ox[i] = oy[i] = vx[i] = vy[i] = 0;
        } else moved = true;
      }
      x[i] = baseX + ox[i];
      // Pushed grains pile up on the road, they don't fall through it.
      y[i] = Math.min(baseY + oy[i], Math.max(baseY, this.ground - this.size[i]));
    }
    this.settled = !traveling;
    this.resting = !traveling && !moved;
  }

  private pointerNearCar() {
    if (!this.pointer || !this.push) return false;
    const { x, y } = this.pointer;
    const l = this.layout;
    const r = Math.max(44 * this.dpr, this.cell * 8);
    return x > l.left - r && x < l.right + r && y > l.top - r && y < this.ground + r;
  }

  /** Everything that happens around a finished car: road, wheels, bob, exhaust. */
  private idle(dt: number) {
    const l = this.layout;
    this.drive += ((this.settled ? 1 : 0) - this.drive) * (1 - Math.exp(-dt * (this.settled ? 2.2 : 7)));
    const travel = ROAD_SPEED * this.drive * dt;
    this.roadAt = (this.roadAt + travel) % DASH_PERIOD;
    this.idleTime += dt * this.drive;

    // Rolling without slipping: the distance along the road sets the angle.
    this.wheelAngle += travel / (this.cars.find((c) => c.id === this.car)!.wheels[0].r + 0.5);
    const frame = Math.floor(this.wheelAngle / l.spinStep) % l.spin.length;
    if (frame !== this.frame) {
      this.frame = frame;
      if (!this.resting) {
        for (let i = 0; i < this.n; i++) {
          if (this.state[i] === LOOSE) continue;
          const hub = l.hub[this.place[i]];
          if (hub >= 0) this.batch[i] = l.spin[frame][hub] + this.colors.length;
        }
        this.orderStale = true;
      }
    }

    for (const puff of this.puffs) puff.age += dt;
    this.puffs = this.puffs.filter((p) => p.age < PUFF_LIFE);
    this.nextPuff -= dt;
    if (this.settled && this.drive > 0.5 && this.nextPuff <= 0) {
      this.nextPuff = PUFF_EVERY;
      this.puffs.push({ age: 0, rise: 1.5 + Math.random() * 2 });
    }
  }

  /* ─────────────── Drawing ─────────────── */

  private draw() {
    if (!this.width) return;
    const { ctx, width, height, cell, ground, dpr } = this;
    const l = this.layout;
    ctx.clearRect(0, 0, width, height);

    // Road: one surface line from edge to edge, and the dashes scrolling under it.
    ctx.fillStyle = this.lineStrong;
    ctx.fillRect(0, ground, width, dpr);
    const period = DASH_PERIOD * cell;
    const thick = Math.max(2 * dpr, cell >> 1);
    const dashY = ground + Math.round(24 * dpr);
    for (let x = -Math.round(this.roadAt * cell); x < width; x += period) ctx.fillRect(x, dashY, DASH * cell, thick);

    // Exhaust: soft squares that grow, slow down and fade on their way back from the tail pipe.
    // They stop short of the edge of a narrow screen, so none is ever cut off.
    const trail = Math.min(8 * cell, l.left - 3 * cell);
    ctx.fillStyle = this.smoke;
    for (const puff of trail > 2 * cell ? this.puffs : []) {
      const t = puff.age / PUFF_LIFE;
      const s = Math.round(cell * (1 + t * 1.5));
      const back = trail * (1 - (1 - t) ** 1.6);
      ctx.globalAlpha = 0.3 * Math.min(1, t * 8) * (1 - t) ** 1.2;
      ctx.fillRect(Math.round(l.left - back - s), Math.round(ground - cell * (3.5 + puff.rise * t) - s / 2), s, s);
    }
    ctx.globalAlpha = 1;

    // The body dips by a pixel or so. Only ever down: lifting it would open a gap above the wheels.
    const wave = Math.sin(this.idleTime * 9) + 0.6 * Math.sin(this.idleTime * 5.3);
    const bob = this.drive > 0.3 && wave > 0.5 ? Math.max(1, Math.round(cell / 6)) : 0;

    if (this.resting) {
      const w = l.body.width * cell;
      const h = l.body.height * cell;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(l.body, l.left, l.top + bob, w, h);
      ctx.drawImage(l.wheels[this.frame], l.left, l.top, w, h);
      return;
    }

    if (this.orderStale) this.sortByBatch();
    const { order, batch, x, y, size, n } = this;
    const firstWheel = this.colors.length;
    let current = -1;
    for (let k = 0; k < n; k++) {
      const i = order[k];
      if (batch[i] !== current) {
        current = batch[i];
        ctx.fillStyle = this.colors[current % firstWheel];
      }
      ctx.fillRect(Math.round(x[i]), Math.round(y[i]) + (current < firstWheel ? bob : 0), size[i], size[i]);
    }
  }

  /** Counting sort, so that each color is set once per frame. */
  private sortByBatch() {
    const { batch, order, n } = this;
    const starts = new Uint16Array(this.colors.length * 2 + 1);
    for (let i = 0; i < n; i++) starts[batch[i] + 1]++;
    for (let b = 1; b < starts.length; b++) starts[b] += starts[b - 1];
    for (let i = 0; i < n; i++) order[starts[batch[i]]++] = i;
    this.orderStale = false;
  }

  /* ─────────────── Loop and input ─────────────── */

  private wake = () => {
    const run = this.width > 0 && this.onScreen && !this.paused && !document.hidden;
    if (run && !this.raf) {
      this.last = 0;
      this.raf = requestAnimationFrame(this.tick);
    } else if (!run && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  };

  private leftover = 0;

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = this.last ? Math.min((now - this.last) / 1000, 0.1) : 1 / 60;
    this.last = now;

    // Some browsers skip the media query's event, so look here too.
    if (Math.min(2, window.devicePixelRatio || 1) !== this.dpr) this.onRatio();
    if (!this.resting || this.pointerNearCar()) {
      this.leftover += dt;
      let steps = Math.floor(this.leftover / STEP);
      this.leftover -= steps * STEP;
      steps = Math.min(steps, MAX_STEPS);
      while (steps--) this.step();
    }
    this.idle(dt);
    this.draw();
  };

  private locate(event: MouseEvent) {
    const box = this.canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) * this.dpr, y: (event.clientY - box.top) * this.dpr };
  }

  private overCar({ x, y }: { x: number; y: number }) {
    const l = this.layout;
    const slack = 8 * this.dpr;
    return x > l.left - slack && x < l.right + slack && y > l.top - slack && y < this.ground + slack;
  }

  private onPointerMove = (event: PointerEvent) => {
    const at = this.locate(event);
    this.canvas.style.cursor = this.overCar(at) ? "pointer" : "";
    if (this.paused) return;
    const moved = this.pointer ? Math.hypot(at.x - this.pointer.x, at.y - this.pointer.y) : 0;
    this.push = Math.min(1, this.push + moved / (30 * this.dpr));
    this.pointer = at;
  };

  private onPointerGone = () => {
    this.pointer = null;
    this.push = 0;
  };

  /** A finger that lifts is gone; a mouse is still there. */
  private onPointerUp = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") this.pointer = null;
  };

  /** A click, not pointerdown, so that a swipe that scrolls the page never changes the car. */
  private onClick = (event: MouseEvent) => {
    const at = this.locate(event);
    if (!this.overCar(at)) return;
    const next = this.cars[(this.cars.findIndex((c) => c.id === this.car) + 1) % this.cars.length].id;
    this.change(next, at);
    this.onCarChange(next);
  };
}
