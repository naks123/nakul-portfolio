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

for (const theme of ["dark", "light"]) {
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
          theme: document.documentElement.dataset.theme ?? "dark",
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
    // The server sends the label for the dark theme. With light saved, the label
    // changes once React has hydrated, which is when the shortcut starts to work.
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto(base, { waitUntil: "load" });
    const dialog = page.locator("dialog[open]");
    await page.locator('button[aria-label="Switch to dark theme"]').first().waitFor({ state: "attached" });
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
    await page.addInitScript(() => localStorage.setItem("theme", "light"));
    await page.goto(base, { waitUntil: "load" });
    await page.locator('button[aria-label="Switch to dark theme"]').first().waitFor({ state: "attached" });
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

test("an unknown page returns 404", async () => {
  assert.equal((await fetch(`${base}/no-such-page`)).status, 404);
});
