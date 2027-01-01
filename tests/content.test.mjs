// Checks on src/content that TypeScript can't make. Run: npm test
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { about } from "../src/content/about.ts";
import { education } from "../src/content/education.ts";
import { experience } from "../src/content/experience.ts";
import { navigation } from "../src/content/navigation.ts";
import { now } from "../src/content/now.ts";
import { profile } from "../src/content/profile.ts";
import { projects } from "../src/content/projects.ts";

const root = path.resolve(import.meta.dirname, "..");
const SHORT = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const LONG =
  "January February March April May June July August September October November December".split(" ");

/** "Aug 2026" as a number that sorts by month. Throws on any other format. */
function month(text, names = SHORT) {
  const [name, year, ...extra] = text.split(" ");
  const index = names.indexOf(name);
  assert.ok(index >= 0 && /^20\d\d$/.test(year) && !extra.length, `Bad date: "${text}"`);
  return Number(year) * 12 + index;
}

test("dates parse, and each start is before its end", () => {
  for (const { start, end } of [...experience, education]) {
    const from = month(start);
    if (end !== "Present") assert.ok(from <= month(end), `${start} is after ${end}`);
  }
  for (const { slug, dates } of projects) {
    if (!dates) continue;
    const [start, end, ...extra] = dates.split(" \u2013 ");
    assert.ok(!extra.length, `Bad dates on ${slug}: "${dates}"`);
    if (end && end !== "Present") assert.ok(month(start) <= month(end), `Bad dates on ${slug}`);
    else month(start);
  }
  month(now.updated, LONG);
});

test("experience is ordered most recent first", () => {
  const starts = experience.map((item) => month(item.start));
  assert.deepEqual(starts, starts.toSorted((a, b) => b - a));
});

test("project slugs are unique and URL-safe", () => {
  const slugs = projects.map((project) => project.slug);
  assert.equal(new Set(slugs).size, slugs.length, `Duplicate slug in: ${slugs}`);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test("internal links and files in the content exist", () => {
  for (const { href } of navigation) {
    assert.ok(existsSync(path.join(root, "src/app", href, "page.tsx")), `No page for ${href}`);
  }
  const routes = new Set([
    ...navigation.map((item) => item.href),
    ...projects.map((project) => `/projects/${project.slug}`),
  ]);
  for (const { href } of now.items) {
    if (href?.startsWith("/")) assert.ok(routes.has(href.split("#")[0]), `No page for ${href}`);
  }
  // Any other path written into these, such as a button under a role or a screenshot.
  const strings = (value) =>
    typeof value === "string" ? [value] : Object.values(value ?? {}).flatMap(strings);
  const links = strings([about, profile, projects, experience.map((item) => item.links)]);
  for (const href of links.filter((text) => text.startsWith("/"))) {
    const found = routes.has(href.split("#")[0]) || existsSync(path.join(root, "public", href));
    assert.ok(found, `No page or file for ${href}`);
  }
  const files = projects.flatMap((p) => [...(p.images ?? []), ...(p.liveDemo?.still ? [p.liveDemo.still] : [])]).map((i) => i.src);
  for (const file of files) {
    assert.ok(existsSync(path.join(root, "public", file)), `Missing public${file}`);
  }
});

test("figures to emphasize are spelled as in their text", () => {
  const marked = [
    ...[...experience, ...projects].map(({ result }) => result),
    ...experience.flatMap(({ bullets }) => bullets.filter((b) => b.figure).map((b) => ({ text: b.text, figures: [b.figure] }))),
  ];
  for (const { text, figures } of marked) {
    for (const figure of figures) assert.ok(text.includes(figure), `"${figure}" is not in "${text}"`);
  }
});

test("cars.ts matches the script that draws it", () => {
  const run = spawnSync(process.execPath, [path.join(root, "scripts/make-cars.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
});

test("no em dashes in src or the README", () => {
  const sources = readdirSync(path.join(root, "src"), { recursive: true })
    .filter((file) => /\.(tsx?|css|svg)$/.test(file))
    .map((file) => path.join("src", file));
  const hits = [...sources, "README.md"].flatMap((file) =>
    readFileSync(path.join(root, file), "utf8")
      .split("\n")
      .flatMap((line, i) => (/\u2014|&mdash;|&#8212;|\\u2014/i.test(line) ? [`${file}:${i + 1}`] : [])),
  );
  assert.deepEqual(hits, []);
});

test("the risk engine's test count is stated exactly once", () => {
  const pages = readdirSync(path.join(root, "src"), { recursive: true })
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => readFileSync(path.join(root, "src", file), "utf8"));
  const readme = readFileSync(path.join(root, "README.md"), "utf8");
  const text = [JSON.stringify([projects, experience, now, about, profile]), readme, ...pages].join("\n");
  const counts = text.match(/\b\d[\d,]*\+?[ -](?:\w+ ){0,3}tests?\b/g) ?? [];
  assert.equal(counts.length, 1, `Found: ${counts.join(", ") || "none"}`);
  const engine = projects.find((project) => project.slug === "spt-risk-engine");
  assert.ok(JSON.stringify(engine).includes(counts[0]), "The count is not on the risk engine");
});
