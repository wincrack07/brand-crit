import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ICONS, ico, snippets } from "../skills/brand-crit/scripts/icons.mjs";
import { imageInfo } from "../skills/brand-crit/scripts/image-info.mjs";
import { png, project, svg } from "./helpers.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "brand-crit", "scripts", "icons.mjs");
const run = (args, cwd) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 90_000, cwd });

test("the ICO it writes holds each PNG with its size", () => {
  const file = ico([16, 32, 48].map((size) => ({ size, data: png(size, size, { alpha: true }) })));
  assert.deepEqual(imageInfo(file, ".ico").sizes, [[16, 16], [32, 32], [48, 48]]);
  assert.equal(file.readUInt32LE(6 + 12), 6 + 3 * 16, "the first image starts right after the directory");
});

test("the set covers what files.mjs asks for, and the maskable mark fits the safe circle", () => {
  const sizes = ICONS.map((i) => `${i.file} ${i.size}`);
  for (const wanted of ["favicon-16.png 16", "favicon-32.png 32", "apple-touch-icon.png 180", "icon-192.png 192", "icon-512.png 512", "icon-maskable-512.png 512"]) assert.ok(sizes.includes(wanted), wanted);
  const maskable = ICONS.find((i) => i.file === "icon-maskable-512.png");
  assert.ok(maskable.fill * Math.SQRT2 <= 0.8, "the mark's corners stay inside the circle of 80%");
  assert.ok(ICONS.find((i) => i.file === "apple-touch-icon.png").solid, "iOS shows transparency as black");
  const { head, manifest } = snippets("#fbecd0", true);
  assert.ok(head.includes('<meta name="theme-color" content="#fbecd0">'));
  assert.equal(manifest.icons.filter((i) => i.purpose === "maskable").length, 1);
});

test("the command line checks its input", () => {
  const dir = project({ "mark.svg": svg('<circle cx="20" cy="20" r="18"/>', 'viewBox="0 0 40 40"') });
  assert.match(run([]).stderr, /usage: node icons\.mjs/);
  assert.match(run([join(dir, "mark.svg"), "--out", dir, "--background", "white"]).stderr, /--background takes a hex color/);
  assert.match(run([join(dir, "nope.svg"), "--out", dir]).stderr, /file not found/);
});

// Rendering needs a real browser, so this skips on a machine without one.
test("with Playwright it renders every icon at its size", (t) => {
  const dir = project({ "mark.svg": svg('<circle cx="20" cy="20" r="18" fill="#b5602a"/>', 'viewBox="0 0 40 40"') });
  const out = mkdtempSync(join(tmpdir(), "brand-crit-icons-"));
  const result = run([join(dir, "mark.svg"), "--out", out, "--background", "#fbecd0"], process.env.PLAYWRIGHT_DIR);
  if (/Playwright is not installed|Executable doesn't exist/.test(result.stderr)) return t.skip("Playwright or Chromium is not installed here");
  assert.equal(result.status, 0, result.stderr);
  for (const icon of ICONS) {
    const info = imageInfo(readFileSync(join(out, icon.file)), ".png");
    assert.deepEqual([info.width, info.height], [icon.size, icon.size], icon.file);
  }
  assert.deepEqual(imageInfo(readFileSync(join(out, "favicon.ico")), ".ico").sizes, [[16, 16], [32, 32], [48, 48]]);
  assert.match(result.stdout, /rel="apple-touch-icon"/);
});
