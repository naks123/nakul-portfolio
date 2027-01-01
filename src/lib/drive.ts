import type { Car, CarId } from "@/content/cars";
import { FIELD_HEIGHT, FIELD_LOOP, fieldTone } from "@/lib/field";
import { lampOf } from "@/lib/sprite";

/*
 * The moving version of the hero scene, on one small canvas.
 *
 * The canvas has one pixel per scene pixel (about 320 by 170 on a laptop) and
 * the browser scales it up without smoothing. Every frame redraws it from the
 * same pictures that the page shows without JavaScript, and scene.css places
 * both: the positions are read from the still layers, so the first frame is the
 * same picture and nothing jumps when the canvas takes over.
 *
 * Layers move by whole pixels at their own share of the speed of the road.
 */

/** The scene advances in steps of this many milliseconds, whatever the screen's refresh rate. */
const STEP = 1000 / 60;
/** After a busy moment, skip time instead of catching up. */
const MAX_STEPS = 4;

/** Scene pixels per step, as a share of the road's. The rest stands still: it is miles away. */
const SPEED: Record<string, number> = { ridge: 0.03, farms: 0.125, field: 0.75, poles: 0.8, road: 1, verge: 1.5 };
/** Layers in front of the sky, far to near. The car goes between the road and the verge. */
const MOVING = ["ridge", "farms", "field", "poles", "road", "verge"];

/** Steps until the car is at cruising speed. */
const START = 80;
/** Rows from the bottom of the scene to the road under the tires. Same as .scene-car in scene.css. */
const TIRES = 27;
/** Steps for the next car to drive in. */
const ARRIVE = 78;
/** How far the headlights reach. An arriving car starts that much farther out, also by day, in case the light changes meanwhile. */
const LIGHT = 112;
/** Milliseconds until pictures that did not arrive are asked for again. */
const RETRY = 4_000;
/** Steps for the sky to turn from day to night or back. */
const TURN = 54;

type Time = "day" | "night";
type Sources = Record<string, { day?: { src: string }; night: { src: string } }>;
type Picture = ImageBitmap | HTMLCanvasElement | HTMLImageElement;
/** `right` is where a tiled layer ends, in case that is before the edge of the window. */
type Placed = { name: string; x: number; y: number; w: number; h: number; tiled: boolean; right: number };
type Speck = { x: number; y: number; vx: number; vy: number; life: number; size: number };

const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);

function sheet(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  // Small pictures that are redrawn all the time are fastest in ordinary memory.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No canvas");
  return { canvas, context };
}

/** One car for one time of day: the body, and the wheels apart from it so that it can rock on them. */
function prepare(car: Car, time: Time) {
  const colors = time === "night" ? { ...car.palette, ...car.dark } : car.palette;
  const [w, h] = [car.rows[0].length, car.rows.length];
  const body = sheet(w, h);
  const onWheel = (x: number, y: number) => car.wheels.some((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= (c.r + 0.35) ** 2);
  // Above a wheel there may be a wing (dark inside) or, on the open car, only air.
  const covered = (x: number, y: number) => {
    const wheel = car.wheels.find((c) => (x - c.x) ** 2 + (y - c.y) ** 2 <= (c.r + 0.35) ** 2);
    if (!wheel) return false;
    const above = car.rows[Math.max(0, wheel.y - wheel.r - 1)][x];
    return above !== "." && y < wheel.y + 3;
  };
  const wheels = Array.from({ length: car.spin.length }, () => sheet(w, h));
  car.rows.forEach((row, y) => {
    for (let x = 0; x < w; x++) {
      const key = row[x];
      if (key === ".") continue;
      if (onWheel(x, y)) {
        for (const { context } of wheels) {
          context.fillStyle = colors[key];
          context.fillRect(x, y, 1, 1);
        }
        if (!covered(x, y)) continue;
        body.context.fillStyle = colors.o;
      } else body.context.fillStyle = colors[key];
      body.context.fillRect(x, y, 1, 1);
    }
  });
  wheels.forEach(({ context }, frame) => {
    for (const { x, y } of car.wheels) {
      const hub = car.spin[frame];
      const r = (hub.length - 1) / 2;
      hub.forEach((line, j) => {
        for (let i = 0; i < line.length; i++) {
          if (line[i] === ".") continue;
          context.fillStyle = colors[line[i]];
          context.fillRect(x - r + i, y - r + j, 1, 1);
        }
      });
    }
  });
  return { body: body.canvas, wheels: wheels.map((s) => s.canvas), w, h };
}

type Options = {
  canvas: HTMLCanvasElement;
  /** Holds the still layers, each with data-layer. */
  scene: HTMLElement;
  pictures: Sources;
  cars: Car[];
  car: CarId;
};

export class Drive {
  private readonly out: CanvasRenderingContext2D;
  private readonly still: HTMLElement;
  private readonly images: Record<Time, Record<string, Picture>> = { day: {}, night: {} };
  private readonly tones: Partial<Record<Time, Uint32Array>> = {};
  private readonly loading: Partial<Record<Time, Promise<void>>> = {};
  private readonly sprites = new Map<string, ReturnType<typeof prepare>>();
  private readonly stop = new AbortController();
  private readonly observers: { disconnect(): void }[] = [];

  private layout: Placed[] = [];
  private back: Partial<Record<Time, HTMLCanvasElement>> = {};
  private field?: { image: ImageData; canvas: HTMLCanvasElement; context: CanvasRenderingContext2D; center: number };
  private other?: ReturnType<typeof sheet>;
  private mask?: { image: ImageData } & ReturnType<typeof sheet>;
  private w = 0;
  private h = 0;
  private center = 0;

  private time: Time;
  /** Steps left of a change of light; the old light is `from`. */
  private turning = 0;
  private from: Time = "day";

  private car: Car;
  private next?: Car;
  /** Distance of the car from its place in the middle, and where it is in a change. */
  private offset = 0;
  private push = 0;
  /** Where an arriving car set out. */
  private origin = 0;
  private phase: "cruise" | "leave" | "arrive" = "cruise";
  private clock = 0;

  private moved = 0;
  private rolled = 0;
  private speed = 0;
  private ticks = 0;
  private lifted = 0;
  private specks: Speck[] = [];

  private frame = 0;
  private retry = 0;
  private last = 0;
  private owed = 0;
  private live = false;
  private paused = false;
  private seen = true;

  constructor(private readonly options: Options) {
    const { canvas, scene, cars, car } = options;
    const out = canvas.getContext("2d", { willReadFrequently: true });
    if (!out) throw new Error("No canvas");
    this.out = out;
    this.still = scene;
    this.car = cars.find((c) => c.id === car) ?? cars[0];
    this.time = this.now();
  }

  /** Loads the pictures, draws the first frame, and starts to drive. Resolves once the canvas shows the scene. */
  async start() {
    await this.load(this.time);
    if (this.stop.signal.aborted) return;
    const wanted = this.now();
    if (wanted !== this.time) {
      await this.load(wanted);
      if (this.stop.signal.aborted) return;
      this.time = wanted;
    }

    const size = new ResizeObserver(() => this.measure());
    size.observe(this.still);
    const view = new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    });
    view.observe(this.still);
    const theme = new MutationObserver(() => void this.turn());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    this.observers.push(size, view, theme);
    document.addEventListener("visibilitychange", () => this.wake(), { signal: this.stop.signal });

    this.measure();
    this.live = true;
    this.wake();
    // The theme may have changed back while the pictures were loading.
    void this.turn();
    // The other time of day, so that the switch has nothing to wait for.
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 800));
    idle(() => void this.load(this.time === "day" ? "night" : "day").catch(() => {}));
  }

  destroy() {
    this.stop.abort();
    this.observers.forEach((o) => o.disconnect());
    cancelAnimationFrame(this.frame);
    clearTimeout(this.retry);
    this.live = false;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    // Never stop on an empty road: the car that was asked for is there at once.
    if (paused && this.phase !== "cruise") this.settle(this.next ?? this.car);
    this.wake();
  }

  /** The car in the scene drives off, and this one drives in. */
  setCar(id: CarId) {
    const car = this.options.cars.find((c) => c.id === id);
    if (!car || car === (this.next ?? this.car)) return;
    this.next = car;
    if (!this.live || this.paused || !this.seen || !this.w) {
      // Standing still, or nobody is looking: just change it.
      return this.settle(car);
    }
    if (this.phase !== "leave") {
      this.phase = "leave";
      this.push = 0;
      this.clock = 0;
    }
    this.wake();
  }

  private settle(car: Car) {
    this.car = car;
    this.next = undefined;
    this.phase = "cruise";
    this.offset = 0;
    this.specks = [];
    if (this.live) this.draw();
  }

  private now(): Time {
    return document.documentElement.dataset.theme === "dark" ? "night" : "day";
  }

  private load(time: Time) {
    const all = (this.loading[time] ??= Promise.all(
      Object.entries(this.options.pictures).map(async ([name, source]) => {
        const src = source[time]?.src;
        if (!src) return;
        const image = new Image();
        image.src = src;
        await image.decode();
        const { canvas, context } = sheet(image.naturalWidth, image.naturalHeight);
        context.drawImage(image, 0, 0);
        this.images[time][name] = canvas;
        if (name === "field") {
          // Learn the color of each tone from the still field, so that the two always match.
          const { data, width } = context.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = new Uint32Array(data.buffer);
          const tones = new Uint32Array(7);
          for (let y = 0; y < FIELD_HEIGHT; y++) for (let x = 0; x < width; x += 3) tones[fieldTone(x - width / 2, y, 0)] = pixels[y * width + x];
          this.tones[time] = tones;
        }
      }),
    ).then(() => {}));
    // Not kept when it failed, so that the next try asks the network again.
    all.catch(() => {
      if (this.loading[time] === all) delete this.loading[time];
    });
    return all;
  }

  /** Reads where scene.css put each still layer, in scene pixels. */
  private measure() {
    const px = parseFloat(getComputedStyle(this.still).getPropertyValue("--px"));
    const box = this.still.getBoundingClientRect();
    if (!px || !box.width || !box.height) {
      this.w = 0;
      return;
    }
    this.w = Math.ceil(box.width / px);
    this.h = Math.ceil(box.height / px);
    this.center = Math.floor(box.width / 2 / px + 0.001);
    this.layout = [...this.still.querySelectorAll<HTMLElement>("[data-layer]")].flatMap((el) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width) return [];
      const style = el.style;
      const [w, h] = [Number(style.getPropertyValue("--w")), Number(style.getPropertyValue("--h"))];
      return [
        {
          name: el.dataset.layer!,
          x: Math.round((rect.left - box.left) / px),
          y: this.h - Math.round((box.bottom - rect.bottom) / px) - h,
          w,
          h,
          tiled: el.hasAttribute("data-tiled"),
          right: rect.right > box.right - 1 ? this.w : Math.round((rect.right - box.left) / px),
        },
      ];
    });
    const { canvas } = this.options;
    canvas.width = this.w;
    canvas.height = this.h;
    canvas.style.width = `${this.w * px}px`;
    canvas.style.height = `${this.h * px}px`;
    this.back = {};
    const field = this.layout.find((l) => l.name === "field");
    if (field) {
      const { canvas: own, context } = sheet(this.w, FIELD_HEIGHT);
      this.field = { canvas: own, context, image: context.createImageData(this.w, FIELD_HEIGHT), center: field.x + field.w / 2 };
    }
    this.other = sheet(this.w, this.h);
    const mask = sheet(this.w, this.h);
    this.mask = { ...mask, image: mask.context.createImageData(this.w, this.h) };
    if (this.live || this.images[this.time].sky) this.draw();
  }

  /** The sky and the clouds never move, so they are drawn once. */
  private backdrop(time: Time) {
    const done = this.back[time];
    if (done) return done;
    const { canvas, context } = sheet(this.w, this.h);
    for (const layer of this.layout) {
      if (MOVING.includes(layer.name) || layer.name === "beam") continue;
      const picture = this.images[time][layer.name];
      if (!picture) continue;
      if (layer.name.startsWith("sky")) {
        // Above the picture, the sky goes on in its topmost color.
        context.drawImage(picture, 0, 0, 1, 1, 0, 0, this.w, this.h);
      }
      this.place(context, picture, layer, 0);
    }
    return (this.back[time] = canvas);
  }

  private place(g: CanvasRenderingContext2D, picture: Picture, { x, y, w, h, tiled, right }: Placed, moved: number) {
    if (!tiled) return g.drawImage(picture, x, y);
    if (x > 0 || right < this.w) {
      // Only part of the sky: the stars beside the words.
      g.save();
      g.beginPath();
      g.rect(x, y, right - x, h);
      g.clip();
      for (let at = x; at < right; at += w) g.drawImage(picture, at, y);
      return g.restore();
    }
    for (let at = (((x - moved) % w) - w) % w; at < this.w; at += w) g.drawImage(picture, at, y);
  }

  private sprite(time: Time) {
    const key = `${this.car.id} ${time}`;
    let sprite = this.sprites.get(key);
    if (!sprite) this.sprites.set(key, (sprite = prepare(this.car, time)));
    return sprite;
  }

  private paint(g: CanvasRenderingContext2D, time: Time) {
    const images = this.images[time];
    g.drawImage(this.backdrop(time), 0, 0);
    for (const layer of this.layout) {
      if (!MOVING.includes(layer.name)) continue;
      const moved = Math.floor(this.moved * SPEED[layer.name]);
      if (layer.name === "field") this.paintField(g, time, layer.y, moved);
      else if (layer.name !== "verge") this.place(g, images[layer.name], layer, moved);
    }
    this.paintCar(g, time);
    const verge = this.layout.find((l) => l.name === "verge");
    if (verge) this.place(g, images.verge, verge, Math.floor(this.moved * SPEED.verge));
  }

  private paintField(g: CanvasRenderingContext2D, time: Time, top: number, moved: number) {
    const field = this.field;
    const tones = this.tones[time];
    if (!field || !tones) return;
    const pixels = new Uint32Array(field.image.data.buffer);
    const at = moved % FIELD_LOOP;
    for (let y = 0, i = 0; y < FIELD_HEIGHT; y++) for (let x = 0; x < this.w; x++, i++) pixels[i] = tones[fieldTone(x - field.center, y, at)];
    field.context.putImageData(field.image, 0, 0);
    g.drawImage(field.canvas, 0, top);
  }

  private paintCar(g: CanvasRenderingContext2D, time: Time) {
    const { body, wheels, w, h } = this.sprite(time);
    const left = this.center - Math.floor(w / 2) + Math.round(this.offset);
    const top = this.h - TIRES - h;
    if (left > this.w + 4 || left + w < -LIGHT) return;
    // Shadow on the road.
    g.fillStyle = time === "day" ? "#2c3250" : "#0d1330";
    g.fillRect(left + 3, top + h - 1, w - 6, 2);
    g.drawImage(body, left, top - (this.lifted > 0 ? 1 : 0));
    const step = (2 * Math.PI * this.car.wheels[0].r) / this.car.spokes;
    const turned = Math.floor((this.rolled / step) * wheels.length) % wheels.length;
    g.drawImage(wheels[(turned + wheels.length) % wheels.length], left, top);
    const beam = this.images[time].beam;
    if (beam) {
      const lamp = lampOf(this.car);
      g.drawImage(beam, left + lamp.x, top + lamp.y - 8);
    }
    g.fillStyle = time === "day" ? "#c9c4cf" : "#39457c";
    for (const s of this.specks) g.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
  }

  private draw() {
    if (!this.w || !this.images[this.time].sky) return;
    this.paint(this.out, this.time);
    if (!this.turning || !this.other || !this.mask) return;
    // The new light comes down from the top, pixel by pixel in ordered dots: the old one stays where the mask says so.
    const { image, canvas, context } = this.mask;
    const pixels = new Uint32Array(image.data.buffer);
    const done = 1 - this.turning / TURN;
    for (let y = 0, i = 0; y < this.h; y++) {
      const level = done * 1.7 - (y / this.h) * 0.7;
      for (let x = 0; x < this.w; x++, i++) pixels[i] = BAYER[(y & 7) * 8 + (x & 7)] < level ? 0 : 0xff000000;
    }
    context.putImageData(image, 0, 0);
    const g = this.other.context;
    g.globalCompositeOperation = "source-over";
    this.paint(g, this.from);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(canvas, 0, 0);
    this.out.drawImage(this.other.canvas, 0, 0);
  }

  private async turn() {
    const to = this.now();
    if (to === this.time) return;
    try {
      await this.load(to);
    } catch {
      // Offline, perhaps: keep the light that is there, and try again.
      if (!this.stop.signal.aborted) {
        clearTimeout(this.retry);
        this.retry = window.setTimeout(() => void this.turn(), RETRY);
      }
      return;
    }
    if (this.stop.signal.aborted || this.now() !== to || to === this.time) return;
    this.from = this.time;
    this.time = to;
    // Turned back halfway: carry on from the same point.
    this.turning = this.turning ? TURN - this.turning : TURN;
    this.wake();
  }

  /** Runs the loop only while there is something to see. */
  private wake() {
    const run = this.live && this.seen && !document.hidden && (!this.paused || this.turning > 0);
    cancelAnimationFrame(this.frame);
    this.last = 0;
    if (run) this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    if (!this.last) this.last = now - STEP;
    this.owed += now - this.last;
    this.last = now;
    // A hair of slack, so that a 60 Hz screen gets one step per frame and never none.
    const steps = Math.min(MAX_STEPS, Math.floor((this.owed + 1) / STEP));
    if (!steps) return;
    this.owed = steps === MAX_STEPS ? 0 : this.owed - steps * STEP;
    for (let i = 0; i < steps; i++) this.step();
    this.draw();
    if (this.paused && !this.turning) cancelAnimationFrame(this.frame);
  };

  private step() {
    if (this.turning) this.turning--;
    if (this.paused) return;
    this.ticks++;
    this.speed = Math.min(1, this.speed + 1 / START);
    const ease = this.speed * this.speed * (3 - 2 * this.speed);
    this.moved += ease;
    this.rolled += ease;

    if (this.phase === "leave") {
      this.clock++;
      // It squats for a moment, then goes.
      this.push = Math.min(7, this.push + (this.clock < 10 ? 0.01 : 0.11));
      this.offset += this.push;
      this.rolled += this.push;
      if (this.clock > 4 && this.clock % 2) this.dust(this.clock < 50 ? 2 : 1);
      if (this.center + this.offset - this.car.rows[0].length / 2 > this.w + 6) {
        this.car = this.next ?? this.car;
        this.next = undefined;
        this.phase = "arrive";
        this.clock = 0;
        // Measured once, so that neither a wider window nor the headlights can throw it back.
        this.origin = this.offset = -(this.center + this.car.rows[0].length / 2 + LIGHT);
      }
    } else if (this.phase === "arrive") {
      this.clock++;
      const left = 1 - this.clock / ARRIVE;
      const before = this.offset;
      this.offset = this.origin * left ** 3;
      if (this.clock > 1) this.rolled += this.offset - before;
      if (this.clock >= ARRIVE) {
        this.phase = "cruise";
        this.offset = 0;
      }
    } else if (this.ticks % 14 === 0) this.dust(1);

    // The road is not quite even: now and then the body lifts by a pixel.
    if (this.lifted) this.lifted--;
    else if (this.speed === 1 && (this.ticks * 7919) % 97 < 3) this.lifted = 5;

    for (const s of this.specks) {
      s.x += s.vx - ease * 0.9;
      s.y += s.vy;
      s.vx *= 0.94;
      s.life--;
    }
    this.specks = this.specks.filter((s) => s.life > 0);
  }

  /** A little dust behind the rear tire. */
  private dust(count: number) {
    const rear = this.car.wheels[0];
    const left = this.center - Math.floor(this.car.rows[0].length / 2) + this.offset;
    for (let i = 0; i < count; i++) {
      this.specks.push({
        x: left + rear.x - rear.r - 1 + Math.random() * 3,
        y: this.h - TIRES - 2 - Math.random() * 2,
        vx: -0.2 - Math.random() * 0.5,
        vy: -0.05 - Math.random() * 0.14,
        life: 12 + Math.random() * 16,
        size: Math.random() < 0.3 ? 2 : 1,
      });
    }
  }
}
