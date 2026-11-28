import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { brandColor, build, loadImage, shuffle } from "../skills/brand-crit/scripts/sheet.mjs";
import { png, project, svg } from "./helpers.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "brand-crit", "scripts", "sheet.mjs");
const run = (args, cwd) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 90_000, cwd });

const files = () =>
  project({
    "acme-logo-final.svg": svg('<rect width="40" height="40" rx="8" fill="#1f5f4a"/><path fill="#ffffff" d="M10 20L20 10L30 20Z"/><path fill="#1d1c1a" d="M50 10h60v20H50Z"/>', 'viewBox="0 0 120 40"'),
    "acme-symbol.svg": svg('<rect width="40" height="40" rx="8" fill="#1f5f4a"/>', 'viewBox="0 0 40 40"'),
    "acme-logo-old.png": png(300, 100, { alpha: true }),
    "rivals/zeta-corp.svg": svg('<circle cx="20" cy="20" r="18" fill="#b91c1c"/>', 'viewBox="0 0 40 40"'),
    "rivals/omega-inc.svg": svg('<rect width="80" height="40" fill="#1d4ed8"/>', 'viewBox="0 0 80 40"'),
  });

test("the sheet has every section, and the lineup only with competitors", () => {
  const dir = files();
  const alone = build({ versions: [join(dir, "acme-logo-final.svg")] });
  assert.deepEqual(alone.sections, ["sizes", "pixels", "surfaces", "one-color", "squint", "color-vision", "contexts"]);
  for (const id of alone.sections) assert.match(alone.sheet, new RegExp(`<section id="${id}">`));
  const withRivals = build({ versions: [join(dir, "acme-logo-final.svg")], competitors: [join(dir, "rivals/zeta-corp.svg"), join(dir, "rivals/omega-inc.svg")] });
  assert.equal(withRivals.sections.at(-1), "lineup");
  assert.match(withRivals.sheet, /Yours is number [123]\./);
});

test("the brand color comes from the logo, and a small version is used where space is short", () => {
  const dir = files();
  const result = build({ versions: [`${join(dir, "acme-logo-final.svg")},${join(dir, "acme-symbol.svg")}`], name: "Acme" });
  assert.equal(result.key.versions[0].brandColor, "#1f5f4a");
  assert.equal(result.key.versions[0].small, join(dir, "acme-symbol.svg"));
  assert.match(result.panels.a[2], /data-src="v0s" width="16" height="16"/);
  assert.match(result.panels.a[2], />Acme</);
  assert.equal(brandColor([loadImage(join(dir, "acme-logo-old.png"))]), "#3d3a35");
});

test("a version drawn for dark backgrounds is used on the dark surfaces", () => {
  const dir = files();
  const result = build({ versions: [`${join(dir, "acme-logo-final.svg")},,${join(dir, "acme-logo-old.png")}`] });
  assert.equal(result.key.versions[0].small, join(dir, "acme-logo-final.svg"), "an empty slot keeps the logo");
  assert.equal(result.key.versions[0].dark, join(dir, "acme-logo-old.png"));
  assert.match(result.sheet, /near black, dark version/);
  assert.match(result.sheet, /background:#141414[^"]*"><img data-src="v0d"/);
});

test("panel pages give away no file names, no other version and no answer", () => {
  const dir = files();
  const versions = [join(dir, "acme-logo-final.svg"), join(dir, "acme-logo-old.png")];
  const competitors = [join(dir, "rivals/zeta-corp.svg"), join(dir, "rivals/omega-inc.svg")];
  const result = build({ versions, competitors });
  assert.deepEqual(Object.keys(result.panels).sort(), ["a", "b"]);
  const svgData = loadImage(versions[0]).uri;
  const pngData = loadImage(versions[1]).uri;
  for (const [letter, pages] of Object.entries(result.panels)) {
    const own = result.key.versions.find((v) => v.letter === letter).file;
    for (const html of Object.values(pages)) {
      assert.doesNotMatch(html, /acme|zeta|omega|rivals|final|old|logo|version|Yours/i);
      assert.ok(!html.includes(own === versions[0] ? pngData : svgData), "a page holds only its own version");
    }
    assert.ok(pages[3], "the lineup page exists when there are competitors");
  }
  for (const v of result.key.versions) assert.ok(v.lineupPosition >= 1 && v.lineupPosition <= 3);
});

test("the same files always give the same letters and lineup", () => {
  const dir = files();
  const options = { versions: [join(dir, "acme-logo-final.svg"), join(dir, "acme-logo-old.png")], competitors: [join(dir, "rivals/zeta-corp.svg")] };
  assert.deepEqual(build(options).key, build(options).key);
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], "00ff00ff"), shuffle([1, 2, 3, 4, 5], "00ff00ff"));
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], "00ff00ff").sort(), [1, 2, 3, 4, 5]);
});

test("the command line checks its input", () => {
  const dir = files();
  assert.match(run([]).stderr, /usage: node sheet\.mjs/);
  assert.match(run([join(dir, "nope.svg"), "--out", dir]).stderr, /file not found/);
  assert.match(run([join(dir, "package.json"), "--out", dir]).stderr, /use an SVG, PNG/);
  assert.match(run([join(dir, "acme-symbol.svg"), "--out", dir, "--color", "green"]).stderr, /--color takes a hex color/);
  assert.match(run([join(dir, "acme-symbol.svg"), "--out", dir, "--competitors", join(dir, "acme-symbol.svg")]).stderr, /not a folder/);
  assert.match(run([join(dir, "acme-symbol.svg"), "--out", dir, "--wat"]).stderr, /unknown option --wat/);
});

test("without screenshots it writes the sheet, the panel pages and the key apart", () => {
  const dir = files();
  const out = join(mkdtempSync(join(tmpdir(), "brand-crit-out-")), "sheet");
  const result = run([join(dir, "acme-logo-final.svg"), "--out", out, "--competitors", join(dir, "rivals"), "--no-shots"]);
  assert.equal(result.status, 0, result.stderr);
  for (const file of ["sheet.html", "key.json", "panel/a/1.html", "panel/a/2.html", "panel/a/3.html"]) assert.ok(existsSync(join(out, file)), file);
  assert.equal(JSON.parse(readFileSync(join(out, "key.json"), "utf8")).competitors.length, 2);
});

// Screenshots need a real browser, so this skips on a machine without one.
test("with Playwright it saves every section and every panel page as a PNG", (t) => {
  const dir = files();
  const out = join(mkdtempSync(join(tmpdir(), "brand-crit-out-")), "sheet");
  const result = run([`${join(dir, "acme-logo-final.svg")},${join(dir, "acme-symbol.svg")}`, "--out", out, "--competitors", join(dir, "rivals"), "--scale", "1"], process.env.PLAYWRIGHT_DIR);
  if (/Playwright is not installed|did not start/.test(result.stderr)) return t.skip("Playwright or Chromium is not installed here");
  assert.equal(result.status, 0, result.stderr);
  for (const file of ["sheet.png", "shots/sizes.png", "shots/contexts.png", "shots/lineup.png", "panel/a/1.png", "panel/a/2.png", "panel/a/3.png"]) {
    assert.ok(statSync(join(out, file)).size > 1000, file);
  }
});
