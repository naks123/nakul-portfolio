// Opens every page of a running production build in both themes.
// Run: npm run build && npm start, then npm run test:smoke in another terminal.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { navigation } from "../src/content/navigation.ts";
import { projects } from "../src/content/projects.ts";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const routes = [
  ...navigation.map((item) => item.href),
  ...projects.map((project) => `/projects/${project.slug}`),
];

let browser;
before(async () => {
  // Uses the Chrome already installed here and on GitHub's Ubuntu runners.
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });
});
after(() => browser?.close());

const backgrounds = {};
const links = new Set();

for (const theme of ["light", "dark"]) {
  for (const route of routes) {
    test(`${route} in ${theme}`, async () => {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      try {
        await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });

        const response = await page.goto(base + route, { waitUntil: "load" });
        assert.equal(response.status(), 200);
        // The toggle's label is only right once React has hydrated.
        const other = theme === "dark" ? "light" : "dark";
        await page.locator(`button[aria-label="Switch to ${other} theme"]`).first().waitFor({ state: "attached" });

        const seen = await page.evaluate(() => ({
          theme: document.documentElement.dataset.theme ?? "light",
          background: getComputedStyle(document.body).backgroundColor,
          headings: document.querySelectorAll("h1").length,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          links: [...document.querySelectorAll("a[href]")]
            .filter((a) => a.origin === location.origin)
            .map((a) => a.pathname + a.hash),
        }));
        assert.equal(seen.theme, theme);
        assert.equal(seen.headings, 1, "Expected one h1");
        assert.ok(seen.overflow <= 0, `Scrolls sideways by ${seen.overflow}px on a phone`);
        assert.deepEqual(errors, []);
        backgrounds[theme] = seen.background;
        seen.links.forEach((link) => links.add(link));
      } finally {
        await context.close();
      }
    });
  }
}

test("the two themes look different", () => {
  assert.ok(backgrounds.dark && backgrounds.light);
  assert.notEqual(backgrounds.dark, backgrounds.light);
});

test("every internal link resolves", async () => {
  assert.ok(links.size >= routes.length, "Too few links collected");
  for (const link of links) {
    const [pathname, id] = link.split("#");
    const response = await fetch(base + pathname);
    const body = await response.text();
    assert.equal(response.status, 200, link);
    if (id) assert.ok(body.includes(`id="${id}"`), `No element for ${link}`);
  }
});

test("only the list scrolls in the jump menu", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    // The server sends the label for the light theme. With dark saved, the label
    // changes once React has hydrated, which is when the shortcut starts to work.
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto(base, { waitUntil: "load" });
    const dialog = page.locator("dialog[open]");
    await page.locator('button[aria-label="Switch to light theme"]').first().waitFor({ state: "attached" });
    await page.keyboard.press("Control+k");
    await dialog.waitFor();
    const hidden = await dialog.evaluate((el) => el.scrollHeight - el.clientHeight);
    assert.ok(hidden <= 0, `The menu itself scrolls by ${hidden}px`);
  } finally {
    await page.close();
  }
});

test("the jump menu keeps the search while you use the mouse", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto(base, { waitUntil: "load" });
    await page.locator('button[aria-label="Switch to light theme"]').first().waitFor({ state: "attached" });
    await page.keyboard.press("Control+k");
    const dialog = page.locator("dialog[open]");
    const input = dialog.locator("input");
    await input.fill("ris");
    const box = await input.boundingBox();

    // Selecting the text and letting go outside the menu keeps it open.
    await page.mouse.move(box.x + 30, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(5, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    assert.equal(await input.inputValue(), "ris");

    // Clicking the search icon leaves the keyboard in the search box.
    await dialog.locator("svg").first().click();
    await page.keyboard.type("gem");
    assert.match(await input.inputValue(), /gem/);

    // A plain click outside still closes it.
    await page.mouse.click(5, 5);
    await dialog.waitFor({ state: "detached" });
  } finally {
    await page.close();
  }
});

test("nothing scrolls sideways on the narrowest touch phone, and the menu stays on one line", async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: "load" });
      const seen = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        rows: new Set([...document.querySelectorAll('nav[aria-label="Main"] a')].map((a) => a.getBoundingClientRect().top)).size,
      }));
      assert.ok(seen.width <= 320, `${route} is ${seen.width}px wide`);
      assert.equal(seen.rows, 1, `The menu wraps on ${route}`);
    }
  } finally {
    await context.close();
  }
});

test("on a phone held sideways, every page has its car in the first screen", async () => {
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const route of [...routes, "/no-such-page"]) {
      await page.goto(base + route, { waitUntil: "load" });
      const car = await page.locator(".scene-car").first().boundingBox();
      assert.ok(car && car.y > 0 && car.y + car.height <= 390, `${route}: the car ends at ${car && car.y + car.height}px of 390`);
    }
  } finally {
    await context.close();
  }
});

test("the header is one row from a tablet up", async () => {
  const context = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  try {
    const page = await context.newPage();
    for (const route of ["/", "/experience"]) {
      await page.goto(base + route, { waitUntil: "load" });
      const { height } = await page.locator(".site-header").boundingBox();
      assert.ok(height < 72, `${route}: ${height}px`);
    }
  } finally {
    await context.close();
  }
});

/** How many pixels of this color the canvas of the scene holds. */
const countColor = (rgb) => {
  const canvas = document.querySelector(".scene-canvas");
  if (!canvas.width) return 0;
  const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  let n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i] === rgb[0] && data[i + 1] === rgb[1] && data[i + 2] === rgb[2]) n++;
  return n;
};
const VAN_TEAL = [0x31, 0xa3, 0x9c];
/** Polls with evaluate, because the content security policy blocks waitForFunction. */
async function untilVan(page) {
  for (const end = Date.now() + 5_000; Date.now() < end; await page.waitForTimeout(50)) {
    if ((await page.evaluate(countColor, VAN_TEAL)) > 200) return;
  }
  assert.fail("The van did not arrive");
}

test("the home page survives a scene that has no size at first", async () => {
  for (const how of ["hidden", "print"]) {
    const page = await browser.newPage();
    try {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      if (how === "print") await page.emulateMedia({ media: "print" });
      else {
        await page.addInitScript(() => {
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(".drive { display: none !important }");
          document.adoptedStyleSheets = [sheet];
        });
      }
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".drive[data-live]").waitFor({ state: "attached" });
      assert.ok(await page.locator("h1").isVisible(), how);

      // A car picked meanwhile is the one that shows once there is room.
      await page.locator('[role="radio"]', { hasText: "Van" }).evaluate((el) => el.click());
      if (how === "print") await page.emulateMedia({ media: "screen" });
      else await page.evaluate(() => (document.adoptedStyleSheets = []));
      await untilVan(page);
      assert.deepEqual(errors, [], how);
    } finally {
      await page.close();
    }
  }
});

test("two letters in the jump menu match names, not the start of a keyword", async () => {
  const page = await browser.newPage();
  try {
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto(base, { waitUntil: "load" });
    await page.locator('button[aria-label="Switch to light theme"]').first().waitFor({ state: "attached" });
    await page.keyboard.press("Control+k");
    const dialog = page.locator("dialog[open]");
    const results = async (query) => {
      await dialog.locator("input").fill(query);
      return (await dialog.locator('[role="option"]').allInnerTexts()).join("\n");
    };
    assert.equal(await results("cv"), "");
    assert.match(await results("cvar"), /Risk Engine/);
    assert.match(await results("li"), /Lit Labs[^]*LinkedIn/);
  } finally {
    await page.close();
  }
});

test("the risk engine page says that the demo needs JavaScript", async () => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(`${base}/projects/spt-risk-engine`, { waitUntil: "load" });
    assert.match(await page.locator("main").innerText(), /The risk demo needs JavaScript/);
  } finally {
    await context.close();
  }
});

test("the still scene shows whenever the animation can't or shouldn't run", async () => {
  const noCanvas = () => {
    HTMLCanvasElement.prototype.getContext = () => null;
  };
  const cases = { "no JavaScript": { javaScriptEnabled: false }, "reduced motion": { reducedMotion: "reduce" }, "no canvas": {} };
  for (const [name, options] of Object.entries(cases)) {
    const context = await browser.newContext(options);
    try {
      if (name === "no canvas") await context.addInitScript(noCanvas);
      const page = await context.newPage();
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".scene-still .scene-car").waitFor({ state: "visible", timeout: 2_000 });
      assert.ok(await page.locator(".scene-canvas").isHidden(), name);
      assert.ok(await page.locator(".scene-pause").isHidden(), name);
    } finally {
      await context.close();
    }
  }
});

test("the canvas takes over from the still scene with the same picture", async () => {
  // By day in a window that no pixel size divides evenly, and at night with stars only beside the words.
  for (const [width, height, theme] of [[1281, 803, "light"], [1683, 607, "dark"], [390, 844, "dark"]]) {
    const shots = [];
    for (const moving of [false, true]) {
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: moving ? "no-preference" : "reduce" });
      try {
        const page = await context.newPage();
        await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
        // Hold the first frame: everything runs but the loop of the scene.
        await page.addInitScript(() => {
          const real = window.requestAnimationFrame;
          window.requestAnimationFrame = (run) => (/owed/.test(run.toString()) ? 0 : real(run));
        });
        await page.goto(base, { waitUntil: "networkidle" });
        if (moving) await page.locator(".drive[data-live]").waitFor({ state: "attached" });
        await page.addStyleTag({ content: ".hero-words, .scene-controls, .scene-press { visibility: hidden !important }" });
        shots.push(await page.locator(".drive").screenshot());
      } finally {
        await context.close();
      }
    }
    assert.ok(shots[0].equals(shots[1]), `The first frame of the canvas differs from the still scene at ${width}x${height}`);
  }
});

/**
 * Runs in the page. Lists what is too close to the words in the sky: closer than 16px under them for
 * everything that moves, whichever part of its loop is in view, and than 12px on any side for the rest.
 */
async function tooClose() {
  const pictures = (window.pictures ??= new Map());
  const opaque = async (layer) => {
    const url = getComputedStyle(layer).backgroundImage.slice(5, -2);
    if (!pictures.has(url)) {
      const image = new Image();
      image.src = url;
      await image.decode();
      const [w, h] = [image.naturalWidth, image.naturalHeight];
      const g = Object.assign(document.createElement("canvas"), { width: w, height: h }).getContext("2d");
      g.drawImage(image, 0, 0);
      const { data } = g.getImageData(0, 0, w, h);
      const at = (x, y) => data[(y * w + x) * 4 + 3] > 0;
      let top = 0;
      while (top < h && !Array.from({ length: w }, (_, x) => at(x, top)).some(Boolean)) top++;
      pictures.set(url, { w, h, at, top });
    }
    return pictures.get(url);
  };
  const found = [];
  for (const words of document.querySelectorAll(".sky-words")) {
    const text = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
    const boxes = [...words.querySelectorAll("button")].map((el) => el.getBoundingClientRect());
    const range = document.createRange();
    while (text.nextNode()) {
      const parent = text.currentNode.parentElement;
      if (parent.closest(".sr-only") || !parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      range.selectNodeContents(text.currentNode);
      boxes.push(...range.getClientRects());
    }
    const shown = boxes.filter((box) => box.width && box.height);
    if (!shown.length) found.push("no words");
    const end = Math.max(...shown.map((box) => box.bottom));
    for (const layer of words.closest(".on-sky").querySelectorAll(".scene-still .layer")) {
      const { layer: name } = layer.dataset;
      const area = layer.getBoundingClientRect();
      if (!area.width || name.startsWith("sky") || getComputedStyle(layer).backgroundImage === "none") continue;
      const picture = await opaque(layer);
      const px = area.height / picture.h;
      // Star fields are cut to their part of the sky and stand still; the rest of the tiled layers move.
      if (layer.hasAttribute("data-tiled") && !name.startsWith("stars")) {
        const gap = area.top + picture.top * px - end;
        if (gap < 16) found.push(`${name} passes ${Math.round(gap)}px under the words`);
        continue;
      }
      const near = shown.some((box) => {
        const [x0, x1] = [Math.max(box.left - 12, area.left), Math.min(box.right + 12, area.right)];
        const [y0, y1] = [Math.max(box.top - 12, area.top), Math.min(box.bottom + 12, area.bottom)];
        for (let y = Math.floor((y0 - area.top) / px); y * px + area.top < y1 && y < picture.h; y++) {
          for (let x = Math.floor((x0 - area.left) / px); x * px + area.left < x1; x++) {
            if (y >= 0 && x >= 0 && picture.at(x % picture.w, y)) return true;
          }
        }
        return false;
      });
      if (near) found.push(`${name} is beside the words`);
    }
  }
  return found;
}

test("nothing in the scene comes near the words, at any size of the window", async () => {
  const widths = [320, 360, 375, 390, 430, 560, 639, 640, 667, 767, 768, 844, 900, 1023, 1024, 1100, 1280, 1366, 1440, 1600, 1679, 1680, 1920, 2240, 2400, 2560, 3440];
  const heights = [375, 480, 481, 600, 703, 704, 800, 896, 1000, 1120, 1440];
  await Promise.all(
    ["light", "dark"].flatMap((theme) =>
      ["/", "/about", "/projects/spt-risk-engine", "/now"].map(async (route) => {
        // The still scene. The next two tests tie the canvas to it.
        const context = await browser.newContext({ reducedMotion: "reduce" });
        try {
          await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
          const page = await context.newPage();
          await page.goto(base + route, { waitUntil: "load" });
          for (const width of widths) {
            for (const height of heights) {
              await page.setViewportSize({ width, height });
              assert.deepEqual(await page.evaluate(tooClose), [], `${route} in ${theme} at ${width}x${height}`);
            }
          }
        } finally {
          await context.close();
        }
      }),
    ),
  );
});

test("the sky behind the words stays the same for a whole loop of the land", async () => {
  await Promise.all(
    [[320, 700], [375, 667], [844, 390], [1280, 720], [1366, 768], [1680, 600]].map(async ([width, height]) => {
      const context = await browser.newContext({ viewport: { width, height } });
      try {
        const page = await context.newPage();
        // Frames come as fast as they can be drawn, each a tenth of a second after the last.
        await page.addInitScript(() => {
          let now = 0;
          const waiting = [];
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = () => waiting.shift()?.((now += 100));
          window.requestAnimationFrame = (run) => (waiting.push(run), port2.postMessage(0), 0);
        });
        await page.goto(base, { waitUntil: "load" });
        await page.locator(".drive[data-live]").waitFor({ state: "attached" });
        const changed = await page.evaluate(async () => {
          const canvas = document.querySelector(".scene-canvas");
          const area = canvas.getBoundingClientRect();
          const px = area.width / canvas.width;
          const words = document.querySelector(".hero-words").getBoundingClientRect();
          const g = canvas.getContext("2d");
          const part = [0, 0, Math.floor((words.right - area.left + 12) / px), Math.floor((words.bottom - area.top + 16) / px)];
          const sky = () => g.getImageData(...part).data;
          const first = sky();
          let checks = 0;
          // The land comes around every 6,144 steps, and no frame takes more than four of them.
          const land = () => g.getImageData(0, canvas.height - 100, canvas.width, 40).data.join();
          const before = land();
          let moved = false;
          for (let frame = 0; frame < 1600; frame++) {
            await new Promise((done) => requestAnimationFrame(done));
            if (frame % 4) continue;
            checks++;
            moved ||= land() !== before;
            const now = sky();
            for (let i = 0; i < now.length; i++) if (now[i] !== first[i]) return `row ${Math.floor(i / 4 / part[2])} after frame ${frame}`;
          }
          return moved && checks === 400 ? "" : "nothing moved";
        });
        assert.equal(changed, "", `${width}x${height}`);
      } finally {
        await context.close();
      }
    }),
  );
});

test("the names of the cars and the pause button fit on a phone held sideways", async () => {
  for (const viewport of [{ width: 844, height: 390 }, { width: 667, height: 375 }, { width: 740, height: 360 }]) {
    const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true });
    try {
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".drive[data-live]").waitFor({ state: "attached" });
      for (const el of [page.locator(".scene-controls"), page.locator(".scene-pause svg")]) {
        const box = await el.boundingBox();
        assert.ok(box.y >= 0 && box.y + box.height <= viewport.height, `${viewport.width}x${viewport.height}: ends at ${box.y + box.height}`);
      }
    } finally {
      await page.close();
    }
  }
});

test("the car changes by press and by keyboard, and the scene pauses", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(base, { waitUntil: "load" });
    await page.locator(".drive[data-live]").waitFor({ state: "attached" });
    const picked = () => page.locator('[role="radio"][aria-checked="true"]').innerText();
    await page.locator(".scene-press").click();
    assert.equal(await picked(), "Rally");
    await page.locator('[role="radio"][aria-checked="true"]').focus();
    await page.keyboard.press("End");
    assert.equal(await picked(), "Van");
    // The old car drives off and the new one drives in.
    await untilVan(page);

    await page.getByRole("button", { name: "Pause animation" }).click();
    await page.waitForTimeout(100);
    const frame = () => page.evaluate(() => document.querySelector(".scene-canvas").toDataURL());
    const before = await frame();
    await page.waitForTimeout(300);
    assert.ok(before === (await frame()), "The scene moves while paused");
  } finally {
    await page.close();
  }
});

/** Where the teal of the van starts and ends on the canvas, and how wide that is. */
const vanOnCanvas = ([r, g, b]) => {
  const canvas = document.querySelector(".scene-canvas");
  const { data, width } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
  let [from, to] = [Infinity, -1];
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] !== r || data[i + 1] !== g || data[i + 2] !== b) continue;
    from = Math.min(from, (i / 4) % width);
    to = Math.max(to, (i / 4) % width);
  }
  return { from, to, width };
};

test("an arriving car keeps coming when the window widens or night falls, and stands still in view when paused", async () => {
  for (const event of ["wider", "night", "pause", "pause at once"]) {
    const page = await browser.newPage({ viewport: { width: 900, height: 800 } });
    try {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".drive[data-live]").waitFor({ state: "attached" });
      await page.locator('[role="radio"]', { hasText: "Van" }).click();
      if (event !== "pause at once") {
        // Wait until the front of the van shows.
        for (const end = Date.now() + 8_000; (await page.evaluate(vanOnCanvas, VAN_TEAL)).to < 0; ) assert.ok(Date.now() < end, "The van did not arrive");
      }
      if (event === "wider") await page.setViewportSize({ width: 1900, height: 800 });
      if (event === "night") await page.getByRole("button", { name: "Switch to dark theme" }).click();
      if (event.startsWith("pause")) await page.getByRole("button", { name: "Pause animation" }).click();
      if (event === "wider") await untilVan(page);
      if (event === "night") {
        // Back to day, where its color is known. It must be in place by then, and not on its way again.
        await page.waitForTimeout(1_500);
        await page.getByRole("button", { name: "Switch to light theme" }).click();
        await page.waitForTimeout(600);
      }
      if (event.startsWith("pause")) await page.waitForTimeout(100);
      const van = await page.evaluate(vanOnCanvas, VAN_TEAL);
      if (event !== "wider") assert.ok(Math.abs((van.from + van.to) / 2 - van.width / 2) < 14, `${event}: the van is at ${JSON.stringify(van)}`);
      assert.deepEqual(errors, [], event);
    } finally {
      await page.close();
    }
  }
});

test("night comes even if its pictures fail to load the first time", async () => {
  const page = await browser.newPage();
  try {
    let refused = 0;
    let until = Infinity;
    await page.route(/-night[^/]*\.png/, (route) => (Date.now() < until ? (refused++, route.abort()) : route.continue()));
    await page.goto(base, { waitUntil: "load" });
    await page.locator(".drive[data-live]").waitFor({ state: "attached" });
    const sky = () => page.evaluate(() => document.querySelector(".scene-canvas").getContext("2d").getImageData(2, 2, 1, 1).data.join());
    const day = await sky();
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await page.waitForTimeout(500);
    assert.ok(refused > 0, "Nothing was refused");
    assert.equal(await sky(), day);
    until = 0;
    for (const end = Date.now() + 8_000; (await sky()) === day; await page.waitForTimeout(100)) assert.ok(Date.now() < end, "It stays day");
  } finally {
    await page.close();
  }
});

test("browsers without round() get the car in the middle, and can press it", async () => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1277, height: 800 } });
  try {
    const page = await context.newPage();
    await page.route(/\.css/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replaceAll("round(", "unknown(") });
    });
    await page.goto(base, { waitUntil: "load" });
    const box = await page.locator(".scene-still .scene-car").boundingBox();
    assert.ok(Math.abs(box.x + box.width / 2 - 1277 / 2) < 8, `The car is at ${box.x}`);
    await page.locator(".scene-press").click();
    assert.equal(await page.locator('[role="radio"][aria-checked="true"]').innerText(), "Rally");
    await page.goto(`${base}/projects/gem-hunters`, { waitUntil: "load" });
    assert.ok((await page.locator(".gems img").boundingBox()).width >= 1277, "The picture of the gems is too narrow");
  } finally {
    await context.close();
  }
});

test("the home page does not shift while it loads", async () => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport });
    try {
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".drive[data-live]").waitFor({ state: "attached" });
      const shift = await page.evaluate(
        () =>
          new Promise((done) => {
            let sum = 0;
            new PerformanceObserver((list) => list.getEntries().forEach((entry) => (sum += entry.value))).observe({ type: "layout-shift", buffered: true });
            setTimeout(() => done(sum), 300);
          }),
      );
      assert.equal(shift, 0, `${viewport.width}px wide`);
    } finally {
      await page.close();
    }
  }
});

test("names and amounts stay on one line, and the pictures keep their subject in view", async () => {
  const page = await browser.newPage();
  try {
    for (const route of ["/", "/projects/lit-labs", "/experience", "/projects", "/projects/spt-risk-engine", "/projects/gem-hunters"]) {
      await page.goto(base + route, { waitUntil: "load" });
      for (const width of [320, 390, 430, 560, 640, 768, 900, 1024, 1280, 1366, 1440, 1680, 1920, 2560]) {
        await page.setViewportSize({ width, height: 900 });
        const bad = await page.evaluate(() => {
          const out = [];
          const text = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
          const range = document.createRange();
          while (text.nextNode()) {
            const node = text.currentNode;
            if (!node.parentElement.checkVisibility()) continue;
            for (const match of node.data.matchAll(/Ages 4 to 7|[Ff]ace-swap|lip-sync|Team of 8|\$[\d,]+(?: to \$[\d,]+)?/g)) {
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) out.push(`"${match[0]}" breaks`);
            }
          }
          // The columns of the gems in their picture, and every sign over the roads.
          for (const image of document.querySelectorAll(".gems img")) {
            const cell = image.getBoundingClientRect().width / 280;
            const { left, right } = image.parentElement.getBoundingClientRect();
            const at = image.getBoundingClientRect().left;
            if (at + 66 * cell < left || at + 214 * cell > right) out.push("a gem is cut off");
          }
          for (const sign of document.querySelectorAll(".merge-sign")) {
            const box = sign.getBoundingClientRect();
            const frame = sign.closest(".merge").getBoundingClientRect();
            if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) out.push(`${sign.textContent} is cut off`);
          }
          return out;
        });
        assert.deepEqual(bad, [], `${route} at ${width}px`);
      }
    }
  } finally {
    await page.close();
  }
});

test("text twice as large does not make a phone scroll sideways", async () => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    for (const route of routes) {
      await page.goto(base + route, { waitUntil: "load" });
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(over <= 0, `${route}: ${over}px`);
    }
  } finally {
    await page.close();
  }
});

test("the home page prints on white, on at most four pages", async () => {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage();
    try {
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      await page.goto(base, { waitUntil: "load" });
      await page.emulateMedia({ media: "print" });
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), "rgb(255, 255, 255)", theme);
      const pdf = (await page.pdf({ format: "Letter", printBackground: true, margin: { top: "0.4in", right: "0.4in", bottom: "0.4in", left: "0.4in" } })).toString("latin1");
      assert.ok(pdf.match(/\/Type\s*\/Page\b/g).length <= 4, theme);
    } finally {
      await page.close();
    }
  }
});

test("light is the default, and every page sends the content security policy", async () => {
  const context = await browser.newContext({ colorScheme: "dark" });
  try {
    const page = await context.newPage();
    const response = await page.goto(base, { waitUntil: "load" });
    assert.ok(response.headers()["content-security-policy"]);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme ?? "light"), "light");
  } finally {
    await context.close();
  }
});

test("an unknown page returns 404", async () => {
  assert.equal((await fetch(`${base}/no-such-page`)).status, 404);
});
