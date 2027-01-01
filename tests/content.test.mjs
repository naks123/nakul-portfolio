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
import { COLORS } from "../scripts/make-scene.mjs";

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
  const files = projects.flatMap((p) => p.liveDemo?.still ?? []).map((i) => i.src);
  for (const file of files) {
    assert.ok(existsSync(path.join(root, "public", file)), `Missing public${file}`);
  }
});

test("figures to emphasize are spelled as in their text", () => {
  const marked = [
    ...[...experience, ...projects].map(({ result }) => result),
    ...experience.flatMap(({ bullets }) => bullets.filter((b) => b.figure).map((b) => ({ text: b.text, figures: [b.figure] }))),
  ];
  // On a project page: at most one per paragraph, and bars that only repeat what the text says.
  const blocks = projects.flatMap((p) => [...(p.bullets ?? []), ...(p.caseStudy?.sections ?? []).flatMap((s) => s.blocks.flatMap((b) => b.items ?? (b.text ? [b] : [])))]);
  assert.ok(blocks.length > 20, "No project text found");
  for (const { text, figure, bars = [] } of blocks) {
    if (figure) marked.push({ text, figures: [figure] });
    for (const { label, value } of bars) {
      assert.ok(text.includes(value), `The bar "${label}" shows ${value}, which is not in "${text}"`);
    }
  }
  for (const { text, figures } of marked) {
    for (const figure of figures) assert.ok(text.includes(figure), `"${figure}" is not in "${text}"`);
  }
});

for (const script of ["make-cars", "make-scene", "make-pictures"]) {
  test(`the files written by ${script}.mjs are up to date`, () => {
    const run = spawnSync(process.execPath, ["--no-warnings", path.join(root, "scripts", `${script}.mjs`), "--check"], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
  });
}

/** Contrast of two hex colors, as in WCAG. AA asks for 4.5 for text. */
function contrast(a, b) {
  const light = (hex) => {
    assert.match(hex ?? "", /^#[0-9a-f]{6}$/i, `Not a color: ${hex}`);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [low, high] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

test("every text color passes AA on every background it is used on, in both themes", () => {
  const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
  /** The custom properties in the blocks that start with this text. */
  const block = (...starts) =>
    Object.fromEntries(
      starts.flatMap((start) => {
        const from = css.indexOf(start);
        assert.ok(from >= 0, `No "${start}" in globals.css`);
        return [...css.slice(from + start.length, css.indexOf("}", from)).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]);
      }),
    );
  const day = { ...block("\n@theme {", "\n:root {"), ...block("\n  .panel {") };
  const themes = { day, night: { ...day, ...block('\nhtml[data-theme="dark"] {', 'html[data-theme="dark"] .panel {') } };
  for (const [theme, tokens] of Object.entries(themes)) {
    const color = (name) => {
      let value = name.startsWith("#") ? name : tokens[name];
      for (let i = 0; value?.startsWith("var("); i++) {
        assert.ok(i < 5, name);
        value = tokens[value.slice(4, -1)];
      }
      return value;
    };
    const check = (text, back) => {
      const ratio = contrast(color(text), color(back));
      assert.ok(ratio >= 4.5, `${text} on ${back}, ${theme}: ${ratio.toFixed(2)}`);
    };
    const page = ["--color-bg", "--color-surface", "--color-surface-2"];
    for (const text of ["--color-ink", "--color-ink-muted", "--color-ink-subtle", "--color-accent"]) for (const back of page) check(text, back);
    check("--color-bg", "--color-ink"); // buttons
    check("--color-ink", "--panel");
    const sky = block(".on-sky {");
    for (const name of ["--color-ink", "--color-ink-muted", "--color-ink-subtle", "--color-accent"]) check(sky[name], "--sky");
    check("#ffffff", "--grass");
    check("--on-grass", "--grass");
  }
  // Panels that have their own white text.
  for (const start of [".merge-caption {", 'html[data-theme="dark"] .merge-caption {', ".merge-sign {", 'html[data-theme="dark"] .merge-sign {', ".paths {"]) {
    const from = css.indexOf(`\n  ${start}`) >= 0 ? css.indexOf(`\n  ${start}`) : css.indexOf(start);
    const [, back] = css.slice(from).match(/background: (#\w{6});/);
    assert.ok(contrast("#ffffff", back) >= 4.5, `white in ${start} ${back}`);
  }
});

test("white text is readable on the part of the sky that is behind it", () => {
  // The bands of the deep sky. Everything lighter stays below the words: see "nothing in the scene comes near the words" in the smoke test.
  for (const name of ["s0", "s1", "s2"]) {
    COLORS[name].forEach((hex, i) => {
      const ratio = contrast("#ffffff", hex);
      assert.ok(ratio >= 4.5, `${name} ${["by day", "at night"][i]}: ${ratio.toFixed(2)}`);
    });
  }
});

test("the detector chart shows the result as it is written", () => {
  const { text, figures } = experience[0].result;
  assert.deepEqual(figures.slice(1), ["0.978", "0.54 to 0.64"]);
  for (const words of ["5 published audio models", "The best reached 0.978 AUC on In-the-Wild", "soundtracks of 2 video datasets"]) assert.ok(text.includes(words), words);
});

test("the chart of flagged videos shows the finding as it is written", () => {
  const [finding, ...more] = experience[0].bullets.filter((b) => b.text?.includes("AltFreezing"));
  assert.equal(more.length, 0);
  assert.equal(finding.figure, "53% to 92%");
  assert.match(finding.text, /authors' 0\.04 cutoff, AltFreezing \(CVPR 2023\) flagged 53% to 92% of real videos across 3 face-swap datasets/);
  assert.equal(experience[0].stats[0].value, "201,670");
});

test("the picture for Hack the Future says what the entry says", () => {
  const hack = experience.find((item) => item.org === "Hack the Future");
  const claim = "the platform is meant to replace scattered WhatsApp, email, and spreadsheet workflows.";
  assert.ok(hack.bullets.some((b) => (b.text ?? b).includes(claim)));
  const picture = readFileSync(path.join(root, "src/components/Pictures.tsx"), "utf8");
  assert.ok(picture.includes(claim.replace("the", "The")));
});

test("the home page says what the detectors' low scores are close to", () => {
  assert.ok(experience[0].result.text.endsWith("0.54 to 0.64 on the soundtracks of 2 video datasets, where 0.5 is guessing."));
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
