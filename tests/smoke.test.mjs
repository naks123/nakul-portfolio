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

test("the home page survives a car canvas that has no size at first", async () => {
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
          sheet.replaceSync(".car-stage { display: none !important }");
          document.adoptedStyleSheets = [sheet];
        });
      }
      await page.goto(base, { waitUntil: "load" });
      await page.locator(".car-stage[data-live]").waitFor({ state: "attached" });
      assert.ok(await page.locator("h1").isVisible(), how);

      // A car picked meanwhile is the one that shows once there is room.
      await page.locator('[role="radio"]', { hasText: "Van" }).evaluate((el) => el.click());
      if (how === "print") await page.emulateMedia({ media: "screen" });
      else await page.evaluate(() => (document.adoptedStyleSheets = []));
      await page.waitForFunction(() => {
        const canvas = document.querySelector(".car-canvas");
        const { data } = canvas.getContext("2d").getImageData(canvas.width / 2, canvas.height / 2, 1, 1);
        return data[3] === 255;
      });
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

test("the still car shows whenever the animation can't or shouldn't run", async () => {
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
      await page.locator(".car-still-body").waitFor({ state: "visible", timeout: 2_000 });
      assert.ok(await page.locator(".car-canvas").isHidden(), name);
    } finally {
      await context.close();
    }
  }
});

test("the car opens on an empty road, then the canvas takes over", async () => {
  const page = await browser.newPage();
  try {
    await page.goto(base, { waitUntil: "load" });
    await page.locator(".car-canvas").waitFor({ state: "visible" });
    assert.ok(await page.locator(".car-still-body").isHidden());
  } finally {
    await page.close();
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
