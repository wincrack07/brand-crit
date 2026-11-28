import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { audit, report } from "../skills/brand-crit/scripts/files.mjs";
import { ico, jpg, png, project, svg } from "./helpers.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "brand-crit", "scripts", "files.mjs");
const find = (result, pattern) => result.findings.filter((f) => pattern.test(f.what));

const shop = () =>
  project({
    "package.json": JSON.stringify({ name: "@acme/shop", dependencies: { next: "15.0.0" } }),
    "app/layout.tsx": `export const metadata = { title: "Acme" };\nimport logo from "../public/logo.svg";`,
    "app/globals.css": `:root { --brand: #1e5f4b; --accent: #e8b04b }\n@media (prefers-color-scheme: dark) { :root { --bg: #111 } }`,
    "public/logo.svg": svg(`<style>.cls-1{fill:#1f5f4a}</style><path class="cls-1" d="M0 0L10 10Z"/><text x="20" y="30" fill="#e8b04b">Acme</text>`),
    "src/assets/logo.svg": svg(`<path fill="#1f5f4a" d="M0 0L12 12Z"/>`),
    "public/logo-old.png": png(200, 80),
    "public/partners/visa-logo.svg": svg(`<text>VISA</text>`),
    "public/site.webmanifest": JSON.stringify({ icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }] }),
    "public/icon-192.png": png(180, 180, { alpha: true }),
    "public/favicon.ico": ico(256),
    "ios/Runner/Assets.xcassets/AppIcon.appiconset/Contents.json": JSON.stringify({ images: [{ idiom: "ios-marketing", size: "1024x1024", scale: "1x", filename: "Icon-1024.png" }] }),
    "ios/Runner/Assets.xcassets/AppIcon.appiconset/Icon-1024.png": png(1024, 1024, { alpha: true }),
  });

test("a web project with broken brand files gets each problem once, worst first", () => {
  const result = audit(shop());
  assert.deepEqual(result.platforms, { web: true, ios: true, android: false });
  assert.equal(result.thirdParty, 1, "the partner logo is left out");
  assert.deepEqual(result.logos.map((l) => l.file).sort(), ["public/logo-old.png", "public/logo.svg", "src/assets/logo.svg"]);
  assert.equal(result.findings[0].level, "high");
  assert.equal(find(result, /uses live text/)[0].where[0], "public/logo.svg");
  assert.equal(find(result, /says \/icon-192\.png is 192x192, but the file is 180×180/).length, 1);
  assert.equal(find(result, /alpha channel. The App Store rejects it/).length, 1);
  assert.equal(find(result, /no 512x512 icon/).length, 1);
  assert.equal(find(result, /No maskable icon/).length, 1);
  assert.equal(find(result, /only holds 256 px/).length, 1);
  assert.equal(find(result, /No apple-touch-icon/).length, 1);
  assert.equal(find(result, /styles its shapes with classes \(\.cls-1\)/).length, 1);
  assert.deepEqual(find(result, /2 different SVGs that all look like logo\.svg/)[0].where, ["public/logo.svg", "src/assets/logo.svg"]);
  assert.equal(find(result, /leftover version/)[0].where[0], "public/logo-old.png");
  assert.equal(find(result, /has no transparency/)[0].where[0], "public/logo-old.png");
  assert.equal(find(result, /dark mode but no logo version/).length, 1);
  const drift = find(result, /The logo uses #1f5f4a and the styles use #1e5f4b/);
  assert.equal(drift.length, 1);
  assert.equal(find(result, /#e8b04b and the styles/).length, 0, "an exact match is not a finding");
});

test("the report lists findings, files, icons and colors", () => {
  const text = report(audit(shop()));
  assert.match(text, /^# Brand files · brand-crit-/);
  assert.match(text, /\| High \| The logo SVG uses live text/);
  assert.match(text, /\| public\/logo\.svg \| 120×40 vector, 2 points \| yes \| #1f5f4a, #e8b04b \| yes \|/);
  assert.match(text, /\| public\/logo-old\.png \| 200×80 \| no \| — \| not found \|/);
  assert.match(text, /\| #1f5f4a \| #1e5f4b is close, ΔE/);
  assert.match(text, /\| #e8b04b \| yes, in app\/globals\.css \|/);
});

test("the same finding on many files becomes one line", () => {
  const files = { "index.html": '<link rel="icon" href="/favicon.ico"><meta name="theme-color" content="#000">' };
  for (let i = 0; i < 6; i++) files[`brand/logos/mark-${"abcdef"[i]}.svg`] = svg(`<text>${i}</text>`);
  const text = report(audit(project(files)));
  assert.match(text, /\| High \| Logo SVGs that use live text .*\(6 times\) \| brand\/logos\/mark-a\.svg, brand\/logos\/mark-b\.svg, .*mark-f\.svg \|/);
  assert.equal(text.match(/uses live text/g)?.length ?? 0, 0);
});

test("a background the file name asks for is not a finding", () => {
  const result = audit(
    project({
      "index.html": "<p></p>",
      "brand/logo-on-dark.png": png(800, 300),
      "brand/logo-icon.svg": svg('<rect width="120" height="40" fill="#123456"/>'),
      "brand/logo-square.jpg": jpg(1024, 1024),
    }),
  );
  assert.equal(find(result, /solid rectangle/).length, 0);
  const opaque = find(result, /has no transparency/);
  assert.deepEqual(opaque.map((f) => [f.level, f.where[0]]), [["low", "brand/logo-square.jpg"]]);
  assert.match(opaque[0].what, /unless it is the master for an app icon/);
});

test("macOS icon sets and browser extensions are not judged as iOS apps or sites", () => {
  const result = audit(
    project({
      "Mac/Assets.xcassets/AppIcon.appiconset/Contents.json": JSON.stringify({ images: [{ idiom: "mac", size: "512x512", scale: "2x", filename: "a.png" }] }),
      "Mac/Assets.xcassets/AppIcon.appiconset/a.png": png(1024, 1024, { alpha: true }),
      "extension/manifest.json": JSON.stringify({ manifest_version: 3, icons: { 128: "icon-128.png" } }),
      "extension/popup.html": "<p></p>",
    }),
  );
  assert.equal(result.platforms.web, false);
  assert.equal(result.findings.length, 0, JSON.stringify(result.findings));
});

test("a project with no favicon at all is told so", () => {
  const result = audit(project({ "index.html": "<title>Hi</title>" }));
  assert.equal(find(result, /No favicon:/)[0].level, "high");
});

test("the command line prints the report and fails on a missing folder", () => {
  const ok = spawnSync(process.execPath, [script, shop()], { encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /## Findings/);
  const bad = spawnSync(process.execPath, [script, "/no/such/folder"], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /not a folder/);
  const flag = spawnSync(process.execPath, [script, "--nope"], { encoding: "utf8" });
  assert.equal(flag.status, 1);
  assert.match(flag.stderr, /unknown option --nope/);
});
