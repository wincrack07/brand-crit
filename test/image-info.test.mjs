import { test } from "node:test";
import assert from "node:assert/strict";
import { deltaE, imageInfo, normalizeColor } from "../skills/brand-crit/scripts/image-info.mjs";
import { ico, jpg, png, svg } from "./helpers.mjs";

test("a PNG gives its size and whether it can be transparent", () => {
  assert.deepEqual(imageInfo(png(180, 180), ".png"), { kind: "png", width: 180, height: 180, alpha: false });
  assert.equal(imageInfo(png(32, 32, { alpha: true }), ".png").alpha, true);
  assert.equal(imageInfo(png(32, 32, { trns: true }), ".png").alpha, true);
});

test("JPG, WebP, GIF and ICO sizes are read from their headers", () => {
  assert.deepEqual(imageInfo(jpg(1200, 630), ".jpg"), { kind: "jpg", width: 1200, height: 630, alpha: false });
  const vp8x = Buffer.alloc(30);
  vp8x.write("RIFF", 0, "latin1");
  vp8x.write("WEBPVP8X", 8, "latin1");
  vp8x[20] = 0x10;
  vp8x.writeUIntLE(511, 24, 3);
  vp8x.writeUIntLE(255, 27, 3);
  assert.deepEqual(imageInfo(vp8x, ".webp"), { kind: "webp", width: 512, height: 256, alpha: true });
  const gif = Buffer.from("GIF89a\x40\x00\x20\x00", "latin1");
  assert.deepEqual(imageInfo(gif, ".gif"), { kind: "gif", width: 64, height: 32, alpha: null });
  const icon = imageInfo(ico(16, 32, 256), ".ico");
  assert.deepEqual(icon.sizes, [[16, 16], [32, 32], [256, 256]]);
  assert.equal(icon.width, 256);
});

test("an unreadable file says so instead of guessing", () => {
  assert.match(imageInfo(Buffer.from("not an image"), ".png").error, /could not read/);
});

test("an SVG reports what makes it fragile as a logo", () => {
  const text = svg(
    `<style>.cls-1{fill:#1F5F4A}.st0 { fill: rgb(232, 176, 75) }</style><metadata>x</metadata><rect width="120" height="40" fill="#fff"/><path class="cls-1" d="M0 0L10 10L20 0Z"/><text x="30" y="30">Acme</text><image href="a.png"/>`,
    'viewBox="0 0 120 40" xmlns:sodipodi="x"',
  );
  const { width, height, alpha, svg: s } = imageInfo(Buffer.from(text), ".svg");
  assert.deepEqual([width, height, alpha], [120, 40, false]);
  assert.equal(s.viewBox, true);
  assert.equal(s.texts, 1);
  assert.equal(s.images, 1);
  assert.deepEqual(s.classes, ["cls-1", "st0"]);
  assert.deepEqual(s.editor, ["Inkscape"]);
  assert.equal(s.nodes, 3);
  assert.equal(s.background, true);
  assert.deepEqual(s.colors.sort(), ["#1f5f4a", "#e8b04b", "#ffffff"]);
});

test("an SVG without a viewBox is flagged as fixed size, and a rounded tile is not a background", () => {
  const { svg: s, width } = imageInfo(Buffer.from(svg('<rect width="64" height="64" rx="14" fill="#123456"/>', 'width="64px" height="64"')), ".svg");
  assert.equal(width, 64);
  assert.equal(s.viewBox, false);
  assert.equal(s.fixedSize, true);
  assert.equal(s.background, false);
});

test("colors are normalized and compared the way people see them", () => {
  assert.equal(normalizeColor("#ABC"), "#aabbcc");
  assert.equal(normalizeColor("#1f5f4aff"), "#1f5f4a");
  assert.equal(normalizeColor("rgb(100%, 0%, 0%)"), "#ff0000");
  assert.equal(normalizeColor("white"), "#ffffff");
  assert.equal(normalizeColor("currentColor"), null);
  assert.ok(deltaE("#1f5f4a", "#1e5f4b") < 2);
  assert.ok(deltaE("#1f5f4a", "#e8b04b") > 50);
});
