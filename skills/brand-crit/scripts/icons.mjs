import { createRequire } from "node:module";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadImage } from "./sheet.mjs";

// Builds the icon set a site needs from the small version of a mark:
// favicon.ico with 16, 32 and 48 inside, an SVG favicon, the 180 px touch
// icon on a solid background, the 192 and 512 px manifest icons, and a
// maskable icon with the mark inside the safe circle. It prints the tags and
// the manifest entries to paste. Rendering needs Playwright.

const usage = `usage: node icons.mjs <small version> --out <folder> [--background "#ffffff"]

Pass the symbol drawn for small sizes, not the full logo with its name.`;

class UsageError extends Error {}

// Each icon: its size, how much of it the mark may fill, and whether it has a background.
export const ICONS = [
  { file: "favicon-16.png", size: 16, fill: 1, solid: false, ico: true },
  { file: "favicon-32.png", size: 32, fill: 0.94, solid: false, ico: true },
  { file: "favicon-48.png", size: 48, fill: 0.92, solid: false, ico: true },
  { file: "apple-touch-icon.png", size: 180, fill: 0.72, solid: true },
  { file: "icon-192.png", size: 192, fill: 0.86, solid: false },
  { file: "icon-512.png", size: 512, fill: 0.86, solid: false },
  // The maskable safe zone is a circle of 80% of the width: a square fits in about 56%.
  { file: "icon-maskable-512.png", size: 512, fill: 0.56, solid: true },
];

// An ICO file that holds PNGs, which every current browser reads.
export function ico(pngs) {
  const head = Buffer.alloc(6 + pngs.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head[at] = size >= 256 ? 0 : size;
    head[at + 1] = size >= 256 ? 0 : size;
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.data)]);
}

export function snippets(background, hasSvg) {
  const head = [
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    hasSvg ? '<link rel="icon" href="/icon.svg" type="image/svg+xml">' : null,
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="manifest" href="/site.webmanifest">',
    `<meta name="theme-color" content="${background}">`,
  ].filter(Boolean);
  const manifest = {
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return { head, manifest };
}

async function browserKit() {
  for (const kit of ["playwright", "playwright-core"]) {
    try {
      return await import(kit);
    } catch {}
    try {
      return createRequire(join(process.cwd(), "package.json"))(kit);
    } catch {}
  }
  return null;
}

async function main(argv) {
  let out;
  let background = "#ffffff";
  const files = [];
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(out|background)(?:=(.*))?$/s.exec(argv[i]);
    if (m) {
      const value = m[2] ?? argv[++i];
      if (!value) throw new UsageError(`--${m[1]} needs a value\n${usage}`);
      if (m[1] === "out") out = resolve(value);
      else if (!/^#[0-9a-fA-F]{6}$/.test(value)) throw new UsageError(`--background takes a hex color like #ffffff, got "${value}"`);
      else background = value.toLowerCase();
    } else if (argv[i].startsWith("--")) throw new UsageError(`unknown option ${argv[i]}\n${usage}`);
    else files.push(argv[i]);
  }
  if (files.length !== 1 || !out) throw new UsageError(usage);
  const mark = loadImage(files[0]);
  if (mark.info.kind !== "svg" && Math.max(mark.info.width ?? 0, mark.info.height ?? 0) < 512) {
    console.error(`${mark.name} is ${mark.info.width}×${mark.info.height}: the 512 px icons will be blurry. Use the SVG if there is one.`);
  }
  const kit = await browserKit();
  if (!kit) throw new UsageError("Playwright is not installed. In a scratch folder run `npm install -D playwright` and `npx playwright install chromium`, then run this from there.");
  const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
  const browser = await kit.chromium.launch(chrome ? { executablePath: chrome } : {});
  mkdirSync(out, { recursive: true });
  const rendered = [];
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 });
    for (const icon of ICONS) {
      const box = icon.size * icon.fill;
      const w = mark.ratio >= 1 ? box : box * mark.ratio;
      const h = mark.ratio >= 1 ? box / mark.ratio : box;
      await page.setViewportSize({ width: icon.size, height: icon.size });
      await page.setContent(
        `<html><body style="margin:0;background:${icon.solid ? background : "transparent"}"><div style="display:grid;place-items:center;width:${icon.size}px;height:${icon.size}px"><img src="${mark.uri}" style="display:block;width:${w}px;height:${h}px"></div></body></html>`,
      );
      await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode().catch(() => {}))));
      const data = await page.screenshot({ omitBackground: !icon.solid, clip: { x: 0, y: 0, width: icon.size, height: icon.size } });
      writeFileSync(join(out, icon.file), data);
      rendered.push({ ...icon, data });
    }
  } finally {
    await browser.close();
  }
  writeFileSync(join(out, "favicon.ico"), ico(rendered.filter((r) => r.ico)));
  const hasSvg = mark.info.kind === "svg";
  if (hasSvg) copyFileSync(mark.path, join(out, "icon.svg"));
  const { head, manifest } = snippets(background, hasSvg);
  console.log(`icons in ${out}: favicon.ico (16, 32, 48)${hasSvg ? ", icon.svg" : ""}, ${ICONS.filter((i) => !i.ico).map((i) => i.file).join(", ")}`);
  console.log("\nIn the page head:\n" + head.join("\n"));
  console.log("\nIn the web manifest:\n" + JSON.stringify(manifest, null, 2));
  console.log("\nLook at the 16 px icon before using it: if the mark does not read, it needs a simpler small version.");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof UsageError ? error.message : error.stack);
    process.exit(1);
  });
}
