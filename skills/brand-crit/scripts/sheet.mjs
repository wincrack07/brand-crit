import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { IMAGE_TYPES, chroma, imageInfo, lightness } from "./image-info.mjs";

// Builds a contact sheet that shows a logo where it will really live: at
// small sizes, at one pixel per pixel, on light, dark and busy surfaces, in
// one color, blurred, through color blind eyes, in a browser tab, on a phone,
// as an avatar, in a header, on a receipt and next to its competitors.
// It also builds the panel's images: one folder per version under a random
// letter, with nothing in them that names the brand's files or says which
// version is which. The answer key goes beside the panel folder, not in it.
// With Playwright installed it saves every section as a PNG. Without it,
// open sheet.html and the panel pages in the browser the session has.

const usage = `usage: node sheet.mjs <logo>[,<small version>[,<dark background version>]] [<another version> ...] --out <folder>
  [--name "Brand name"] [--color "#1f5f4a"] [--competitors <folder>] [--scale 2] [--no-shots]

Each file is one version. When the full logo is too wide for a browser tab
or an app icon, add the symbol after a comma, and the version drawn for dark
backgrounds after another: logo.svg,symbol.svg,logo-reversed.svg`;

export const SECTIONS = ["sizes", "pixels", "surfaces", "one-color", "squint", "color-vision", "contexts", "lineup"];
const MAX_BYTES = 15e6;
const MAX_COMPETITORS = 7;

class UsageError extends Error {}

export function loadImage(path) {
  const ext = extname(path).toLowerCase();
  const type = IMAGE_TYPES[ext];
  if (!type) throw new UsageError(`${path}: use an SVG, PNG, JPG, WebP, GIF or ICO file`);
  const stat = statSync(path, { throwIfNoEntry: false });
  if (!stat?.isFile()) throw new UsageError(`${path}: file not found`);
  if (stat.size > MAX_BYTES) throw new UsageError(`${path}: larger than 15 MB, export a smaller copy`);
  const buf = readFileSync(path);
  const info = imageInfo(buf, ext);
  const ratio = info.width > 0 && info.height > 0 ? info.width / info.height : 1;
  return { path, name: basename(path), type, buf, uri: `data:${type};base64,${buf.toString("base64")}`, info, ratio };
}

// A seeded shuffle, so the same files always give the same lineup and letters.
function random(seed) {
  let a = parseInt(seed.slice(0, 8), 16) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, seed) {
  const next = random(seed);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function brandColor(images) {
  for (const image of images) {
    for (const color of image.info.svg?.colors ?? []) {
      const l = lightness(color);
      if (chroma(color) > 20 && l > 15 && l < 90) return color;
    }
  }
  return "#3d3a35";
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fit = (ratio, maxW, maxH) => {
  const w = Math.min(maxW, maxH * ratio);
  return [Math.max(1, Math.round(w)), Math.max(1, Math.round(w / ratio))];
};

// Every page keeps each image once, in a script, and points to it by key.
function page({ title, css = "", body, sources }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f6f5f1;color:#1d1c1a;font:13px/1.4 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
img{display:block}
.mono{font:11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;color:#77756f}
.sk{display:inline-block;height:8px;border-radius:4px;background:currentColor;opacity:.22}
.tabs{display:flex;align-items:flex-end;gap:2px;width:560px;height:42px;padding:8px 8px 0;border-radius:10px 10px 0 0}
.tabs.light{background:#dfe1e5;color:#1f1f1f}
.tabs.dark{background:#202124;color:#e8eaed}
.tab{display:flex;align-items:center;gap:8px;width:220px;height:34px;padding:0 12px;border-radius:8px 8px 0 0;font-size:12px;white-space:nowrap;overflow:hidden}
.tabs.light .tab.on{background:#fff}
.tabs.dark .tab.on{background:#35363a}
.tab .t{flex:1;overflow:hidden;text-overflow:ellipsis}
.tab .x{opacity:.6}
.dot{width:16px;height:16px;border-radius:50%;background:currentColor;opacity:.3;flex:none}
.home{display:grid;grid-template-columns:repeat(4,60px);gap:22px 26px;padding:28px 30px;border-radius:28px;width:max-content}
.home.light{background:#e7e2d8;color:#1d1c1a}
.home.dark{background:#1c1c1e;color:#f2f2f2}
.app{display:flex;flex-direction:column;align-items:center;gap:6px;width:60px}
.app .i{width:60px;height:60px;border-radius:13.5px;display:grid;place-items:center;overflow:hidden}
.app .n{font-size:11px;max-width:72px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;min-height:14px}
.shape{width:26px;height:26px;background:rgba(255,255,255,.85)}
.avatars{display:flex;align-items:center;gap:20px;padding:20px;background:#fff;border-radius:12px;width:max-content}
.av{border-radius:50%;display:grid;place-items:center;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
</style>
<style>${css}</style>
</head>
<body>
${body}
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="protan"><feColorMatrix type="matrix" values="0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0 0 0 0 1 0"/></filter>
<filter id="deutan"><feColorMatrix type="matrix" values="0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0 0 0 0 1 0"/></filter>
<filter id="tritan"><feColorMatrix type="matrix" values="1.255528 -0.076749 -0.178779 0 0 -0.078411 0.930809 0.147602 0 0 0.004733 0.691367 0.303900 0 0 0 0 0 1 0"/></filter>
</defs></svg>
<script>
const SRC = ${JSON.stringify(sources)};
const cache = {};
const load = (key) => (cache[key] ??= new Promise((done) => {
  const image = new Image();
  image.onload = () => done(image);
  image.onerror = () => done(null);
  image.src = SRC[key];
}));
const waits = [];
for (const img of document.querySelectorAll("img[data-src]")) {
  img.src = SRC[img.dataset.src];
  waits.push(img.decode().catch(() => {}));
}
for (const canvas of document.querySelectorAll("canvas[data-src]")) {
  waits.push(load(canvas.dataset.src).then((image) => {
    const w = Number(canvas.dataset.w), h = Number(canvas.dataset.h);
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    if (canvas.dataset.bg) { g.fillStyle = canvas.dataset.bg; g.fillRect(0, 0, w, h); }
    if (image) g.drawImage(image, 0, 0, w, h);
  }));
}
Promise.all(waits).then(() => document.fonts.ready).then(() => { document.body.dataset.ready = "1"; });
</script>
</body>
</html>
`;
}

const img = (key, ratio, maxW, maxH, style = "") => {
  const [w, h] = fit(ratio, maxW, maxH);
  return `<img data-src="${key}" width="${w}" height="${h}" alt=""${style ? ` style="${style}"` : ""}>`;
};
const SILHOUETTE = "filter:brightness(0)";
const WHITE = "filter:brightness(0) invert(1)";
const THERMAL = "filter:grayscale(1) contrast(12)";

const OTHER_APPS = [
  ["#c9b79c", "border-radius:50%"],
  ["#8aa39b", "clip-path:polygon(50% 0,100% 100%,0 100%)"],
  ["#9aa7c7", "border-radius:4px"],
  ["#d3a38f", "border-radius:50% 50% 4px 4px"],
  ["#a3a39a", "clip-path:polygon(0 0,100% 0,100% 30%,0 30%,0 70%,100% 70%,100% 100%,0 100%)"],
  ["#b8a9c9", "border-radius:50%;width:18px;height:18px"],
  ["#93b0c4", "clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)"],
];

function tabs(v, name, theme) {
  const title = name ? `<span class="t">${esc(name)}</span>` : `<span class="t"><span class="sk" style="width:90px"></span></span>`;
  return `<div class="tabs ${theme}"><div class="tab on">${img(v.smallKey, v.small.ratio, 16, 16, "flex:none")}${title}<span class="x">×</span></div><div class="tab"><span class="dot"></span><span class="t"><span class="sk" style="width:70px"></span></span></div></div>`;
}
function appIcon(v, color, theme) {
  const inside = theme === "light" ? img(v.smallKey, v.small.ratio, 40, 40) : img(v.smallKey, v.small.ratio, 40, 40, WHITE);
  return `<div class="i" style="background:${theme === "light" ? "#ffffff" : color}">${inside}</div>`;
}
function home(v, name, color, theme) {
  const apps = OTHER_APPS.map(([bg, shape]) => `<div class="app"><div class="i" style="background:${bg}"><span class="shape" style="${shape}"></span></div><span class="n"><span class="sk" style="width:38px"></span></span></div>`);
  const label = name ? esc(name) : `<span class="sk" style="width:38px"></span>`;
  apps.splice(1, 0, `<div class="app">${appIcon(v, color, theme)}<span class="n">${label}</span></div>`);
  return `<div class="home ${theme}">${apps.join("")}</div>`;
}
function avatars(v, color, reversed = true) {
  const circle = (d, bg, style) => `<div class="av" style="width:${d}px;height:${d}px;background:${bg}">${img(v.smallKey, v.small.ratio, d * 0.62, d * 0.62, style)}</div>`;
  const plain = [96, 40, 32].map((d) => circle(d, "#fff", "")).join("");
  return `<div class="avatars">${plain}${reversed ? [96, 40, 32].map((d) => circle(d, color, WHITE)).join("") : ""}</div>`;
}
function header(v, theme) {
  const dark = theme === "dark";
  const nav = [54, 48, 62].map((w) => `<span class="sk" style="width:${w}px"></span>`).join("");
  return `<div style="display:flex;align-items:center;justify-content:space-between;width:720px;height:64px;padding:0 24px;background:${dark ? "#141414" : "#ffffff"};color:${dark ? "#f2f2f2" : "#1d1c1a"};border-bottom:1px solid ${dark ? "#2a2a2a" : "#e6e3dc"}">${dark ? img(v.darkKey, v.dark.ratio, 220, 28) : img(v.key, v.main.ratio, 220, 28)}<div style="display:flex;align-items:center;gap:22px">${nav}<span style="width:84px;height:32px;border-radius:8px;background:currentColor;opacity:.85"></span></div></div>`;
}
function receipt(v) {
  const lines = [70, 100, 85, 100, 60].map((w) => `<div style="display:flex;justify-content:space-between;margin:7px 0"><span class="sk" style="width:${w}px;opacity:.5"></span><span class="sk" style="width:34px;opacity:.5"></span></div>`).join("");
  return `<div style="width:232px;padding:18px 16px 22px;background:#fbfaf6;color:#222;box-shadow:0 1px 3px rgba(0,0,0,.12)"><div style="display:grid;place-items:center;padding-bottom:12px;border-bottom:1px dashed #999">${img(v.key, v.main.ratio, 180, 56, THERMAL)}</div>${lines}</div>`;
}
function lineupRows(entries, small) {
  const cell = (e, i) =>
    `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;width:${small ? 120 : 200}px;height:${small ? 70 : 120}px;background:#fff;border:1px solid #ebe8e1">${img(e.key, e.ratio, small ? 96 : 168, small ? 24 : 56)}<span class="mono">${i + 1}</span></div>`;
  return `<div style="display:flex;flex-wrap:wrap;gap:10px;max-width:${small ? 1000 : 1260}px">${entries.map(cell).join("")}</div>`;
}

export function build({ versions: specs, competitors: competitorPaths = [], name = "", color }) {
  if (!specs.length) throw new UsageError(usage);
  const versions = specs.map((spec) => {
    const [mainPath, smallPath, darkPath] = spec.split(",").map((p) => p.trim());
    if (!mainPath) throw new UsageError(`"${spec}": the logo comes first\n${usage}`);
    const main = loadImage(mainPath);
    const small = smallPath ? loadImage(smallPath) : main;
    const dark = darkPath ? loadImage(darkPath) : main;
    return { main, small, dark };
  });
  const competitors = competitorPaths.slice(0, MAX_COMPETITORS).map(loadImage);
  const hash = createHash("sha256");
  for (const v of versions) hash.update(v.main.buf).update(v.small.buf);
  for (const c of competitors) hash.update(c.buf);
  const seed = hash.digest("hex");
  const letters = shuffle("abcdefghijklmnopqrstuvwxyz".slice(0, versions.length).split(""), seed);
  const sources = {};
  versions.forEach((v, i) => {
    v.key = `v${i}`;
    v.smallKey = v.small === v.main ? v.key : `v${i}s`;
    v.darkKey = v.dark === v.main ? v.key : `v${i}d`;
    v.letter = letters[i];
    v.brand = color ?? brandColor([v.main, v.small]);
    sources[v.key] = v.main.uri;
    sources[v.smallKey] = v.small.uri;
    sources[v.darkKey] = v.dark.uri;
  });
  competitors.forEach((c, i) => {
    c.key = `c${i}`;
    sources[c.key] = c.uri;
  });
  const lineupOf = (v) => {
    if (!competitors.length) return null;
    const entries = shuffle([{ key: v.key, ratio: v.main.ratio, own: true }, ...competitors.map((c) => ({ key: c.key, ratio: c.ratio }))], seed + v.letter);
    return { entries, position: entries.findIndex((e) => e.own) + 1 };
  };
  versions.forEach((v) => (v.lineup = lineupOf(v)));

  const tile = (bg, inner, extra = "") => `<div style="display:grid;place-items:center;width:340px;height:170px;background:${bg};${extra}">${inner}</div>`;
  const busy = `radial-gradient(circle at 18% 28%,#c9a77c 0 16%,transparent 17%),radial-gradient(circle at 72% 62%,#5d7a8c 0 21%,transparent 22%),radial-gradient(circle at 44% 88%,#e8d9c0 0 14%,transparent 15%),repeating-linear-gradient(35deg,#8f6b4e 0 6px,#a88566 6px 13px,#6f5642 13px 17px)`;
  const captioned = (inner, caption) => `<figure style="margin:0;display:flex;flex-direction:column;gap:6px">${inner}<figcaption class="mono">${esc(caption)}</figcaption></figure>`;
  const block = (v, inner) => `<div class="version">${versions.length > 1 ? `<p class="mono vname">${esc(v.main.name)}${v.small !== v.main ? ` · small: ${esc(v.small.name)}` : ""}${v.dark !== v.main ? ` · dark: ${esc(v.dark.name)}` : ""}</p>` : ""}${inner}</div>`;
  const row = (items) => `<div class="row">${items.join("")}</div>`;
  const heights = [16, 24, 32, 48, 64, 96, 128];

  const sections = {
    sizes: [
      "Sizes",
      versions.map((v) => {
        const strip = (bg, fg, image) => `<div class="strip" style="background:${bg};color:${fg}">${heights.map((h) => captioned(img(image.key, image.ratio, 640, h), `${h}px`)).join("")}</div>`;
        const small = v.small !== v.main ? strip("#ffffff", "#77756f", { key: v.smallKey, ratio: v.small.ratio }) + strip("#141414", "#9a978f", { key: v.smallKey, ratio: v.small.ratio }) : "";
        return block(v, strip("#ffffff", "#77756f", { key: v.key, ratio: v.main.ratio }) + strip("#141414", "#9a978f", { key: v.darkKey, ratio: v.dark.ratio }) + small);
      }),
    ],
    pixels: [
      "One pixel per pixel, enlarged 4×, as a standard screen draws it",
      versions.map((v) => {
        const px = (key, ratio, maxW, maxH, bg, caption) => {
          const [w, h] = fit(ratio, maxW, maxH);
          return captioned(`<canvas data-src="${key}" data-w="${w}" data-h="${h}" data-bg="${bg}" style="width:${w * 4}px;height:${h * 4}px;image-rendering:pixelated;box-shadow:0 0 0 1px #e2dfd8"></canvas>`, caption);
        };
        return block(
          v,
          row([
            px(v.smallKey, v.small.ratio, 16, 16, "#ffffff", "favicon 16"),
            px(v.smallKey, v.small.ratio, 16, 16, "#35363a", "16, dark tab"),
            px(v.smallKey, v.small.ratio, 32, 32, "#ffffff", "32"),
            px(v.key, v.main.ratio, 160, 24, "#ffffff", "header, 24 tall"),
          ]),
        );
      }),
    ],
    surfaces: [
      "Surfaces",
      versions.map((v) => {
        const logo = img(v.key, v.main.ratio, 290, 84);
        return block(
          v,
          row([
            captioned(tile("#ffffff", logo), "white"),
            captioned(tile("#f1ede4", logo), "paper"),
            captioned(tile("#8c8c88", logo), "mid gray"),
            captioned(tile("#141414", img(v.darkKey, v.dark.ratio, 290, 84)), v.dark === v.main ? "near black" : "near black, dark version"),
            captioned(tile(v.brand, logo), `brand color ${v.brand}`),
            captioned(tile(`${busy},#7a6a58`, logo), "busy photo"),
          ]),
        );
      }),
    ],
    "one-color": [
      "One color",
      versions.map((v) =>
        block(
          v,
          row([
            captioned(tile("#ffffff", img(v.key, v.main.ratio, 290, 84, SILHOUETTE)), "black, from its shape"),
            captioned(tile("#141414", img(v.key, v.main.ratio, 290, 84, WHITE)), "white, from its shape"),
            captioned(tile(v.brand, img(v.key, v.main.ratio, 290, 84, WHITE)), "white on the brand color"),
            captioned(tile("#ffffff", img(v.key, v.main.ratio, 290, 84, "filter:grayscale(1)")), "grayscale"),
            captioned(tile("#fbfaf6", img(v.key, v.main.ratio, 290, 84, THERMAL)), "thermal printer"),
          ]),
        ),
      ),
    ],
    squint: [
      "Squint",
      versions.map((v) => block(v, row([0, 2, 4, 8].map((b) => captioned(tile("#ffffff", img(v.key, v.main.ratio, 290, 110, b ? `filter:blur(${b}px)` : "")), b ? `blur ${b}px` : "sharp"))))),
    ],
    "color-vision": [
      "Color vision",
      versions.map((v) =>
        block(
          v,
          row(
            [
              ["", "typical"],
              ["filter:url(#protan)", "protanopia"],
              ["filter:url(#deutan)", "deuteranopia"],
              ["filter:url(#tritan)", "tritanopia"],
              ["filter:grayscale(1)", "no color"],
            ].map(([style, caption]) => captioned(tile("#ffffff", img(v.key, v.main.ratio, 290, 110, style)), caption)),
          ),
        ),
      ),
    ],
    contexts: [
      "Where it lives",
      versions.map((v) =>
        block(
          v,
          `<div class="row">${captioned(tabs(v, name, "light") + tabs(v, name, "dark"), "browser tab")}${captioned(avatars(v, v.brand), "avatar, as it is and reversed on the brand color")}</div>
<div class="row">${captioned(home(v, name, v.brand, "light"), "home screen")}${captioned(home(v, name, v.brand, "dark"), "home screen, reversed on the brand color")}${captioned(receipt(v), "receipt")}</div>
<div class="row">${captioned(header(v, "light") + header(v, "dark"), "site header")}</div>`,
        ),
      ),
    ],
  };
  if (competitors.length) {
    sections.lineup = [
      "Lineup",
      versions.map((v) => block(v, `<p class="mono">Yours is number ${v.lineup.position}.</p>${lineupRows(v.lineup.entries, false)}<div style="height:12px"></div>${lineupRows(v.lineup.entries, true)}`)),
    ];
  }

  const sheetCss = `
section{padding:22px 32px 26px;border-bottom:1px solid #dedbd3}
h2{font-size:13px;font-weight:600;margin:0 0 14px}
.version+.version{margin-top:22px}
.vname{margin:0 0 8px}
.row{display:flex;flex-wrap:wrap;align-items:flex-start;gap:18px}
.row+.row{margin-top:18px}
.strip{display:flex;align-items:flex-end;gap:26px;padding:18px 20px;width:max-content}
.strip figcaption{color:inherit}`;
  const sheet = page({
    title: "Logo sheet",
    css: sheetCss,
    sources,
    body: Object.entries(sections)
      .map(([id, [title, blocks]]) => `<section id="${id}"><h2>${esc(title)}</h2>${blocks.join("")}</section>`)
      .join("\n"),
  });

  // The panel's pages carry no file names, no title and no word about versions.
  const panelCss = `body{background:#e9e7e2}#canvas{background:#ffffff}`;
  const panels = {};
  for (const v of versions) {
    const own = Object.fromEntries(Object.entries(sources).filter(([key]) => key === v.key || key === v.smallKey || key === v.darkKey || key.startsWith("c")));
    const pages = {
      1: page({ title: "1", css: panelCss, sources: own, body: `<div id="canvas" style="display:grid;place-items:center;width:800px;height:480px">${img(v.key, v.main.ratio, 520, 200)}</div>` }),
      2: page({
        title: "2",
        css: panelCss,
        sources: own,
        body: `<div id="canvas" style="display:flex;flex-direction:column;gap:22px;width:800px;padding:32px">${tabs(v, name, "light")}${home(v, name, v.brand, "light")}${avatars(v, v.brand, false)}</div>`,
      }),
    };
    if (v.lineup) {
      pages[3] = page({
        title: "3",
        css: panelCss,
        sources: own,
        body: `<div id="canvas" style="display:flex;flex-direction:column;gap:14px;width:max-content;padding:24px">${lineupRows(v.lineup.entries, false)}${lineupRows(v.lineup.entries, true)}</div>`,
      });
    }
    panels[v.letter] = pages;
  }

  const key = {
    note: "Which panel letter is which file. Keep this out of what the testers see.",
    name: name || null,
    versions: versions.map((v) => ({ letter: v.letter, brandColor: v.brand, file: v.main.path, small: v.small.path, dark: v.dark.path, size: [v.main.info.width, v.main.info.height], lineupPosition: v.lineup?.position ?? null })),
    competitors: competitors.map((c) => c.path),
  };
  return { sheet, panels, key, sections: Object.keys(sections) };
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

async function shoot(out, sectionIds, panelPages, scale) {
  const kit = await browserKit();
  if (!kit) return "Playwright is not installed, so no PNGs were saved. Open sheet.html and each panel page in the browser the session has and take the screenshots there, or run `npm install -D playwright` and `npx playwright install chromium` in a scratch folder and run this from it.";
  const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
  let browser;
  try {
    browser = await kit.chromium.launch(chrome ? { executablePath: chrome } : {});
  } catch (error) {
    return `The browser did not start, so no PNGs were saved: ${error.message.split("\n")[0]}`;
  }
  try {
    const tab = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: scale });
    const open = async (file) => {
      await tab.goto(pathToFileURL(file).href);
      await tab.waitForSelector("body[data-ready]", { timeout: 20000 });
    };
    await open(join(out, "sheet.html"));
    mkdirSync(join(out, "shots"), { recursive: true });
    for (const id of sectionIds) await tab.locator(`#${id}`).screenshot({ path: join(out, "shots", `${id}.png`) });
    await tab.screenshot({ path: join(out, "sheet.png"), fullPage: true });
    for (const file of panelPages) {
      await open(file);
      await tab.locator("#canvas").screenshot({ path: file.replace(/\.html$/, ".png") });
    }
  } finally {
    await browser.close();
  }
  return null;
}

async function main(argv) {
  const versions = [];
  let out;
  let name = "";
  let color;
  let competitorsDir;
  let scale = 2;
  let shots = true;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const m = /^--(out|name|color|competitors|scale)(?:=(.*))?$/s.exec(arg);
    if (m) {
      const value = m[2] ?? argv[++i];
      if (value === undefined || value === "") throw new UsageError(`--${m[1]} needs a value\n${usage}`);
      if (m[1] === "out") out = resolve(value);
      else if (m[1] === "name") name = value;
      else if (m[1] === "color") {
        if (!/^#[0-9a-fA-F]{6}$/.test(value)) throw new UsageError(`--color takes a hex color like #1f5f4a, got "${value}"`);
        color = value.toLowerCase();
      } else if (m[1] === "competitors") competitorsDir = value;
      else {
        scale = Number(value);
        if (!(scale >= 1 && scale <= 4)) throw new UsageError(`--scale takes 1 to 4, got "${value}"`);
      }
    } else if (arg === "--no-shots") shots = false;
    else if (arg.startsWith("--")) throw new UsageError(`unknown option ${arg}\n${usage}`);
    else versions.push(arg);
  }
  if (!versions.length || !out) throw new UsageError(usage);
  let competitors = [];
  if (competitorsDir) {
    if (!statSync(competitorsDir, { throwIfNoEntry: false })?.isDirectory()) throw new UsageError(`--competitors ${competitorsDir}: not a folder`);
    competitors = readdirSync(competitorsDir)
      .filter((f) => IMAGE_TYPES[extname(f).toLowerCase()] && !f.startsWith("."))
      .sort()
      .map((f) => join(competitorsDir, f));
    if (!competitors.length) throw new UsageError(`--competitors ${competitorsDir}: no SVG, PNG, JPG, WebP or GIF files in it`);
    if (competitors.length > MAX_COMPETITORS) console.error(`using the first ${MAX_COMPETITORS} of ${competitors.length} competitors`);
  }
  const result = build({ versions, competitors, name, color });
  mkdirSync(out, { recursive: true });
  for (const owned of ["panel", "shots"]) rmSync(join(out, owned), { recursive: true, force: true });
  writeFileSync(join(out, "sheet.html"), result.sheet);
  writeFileSync(join(out, "key.json"), JSON.stringify(result.key, null, 2) + "\n");
  const panelPages = [];
  for (const [letter, pages] of Object.entries(result.panels)) {
    mkdirSync(join(out, "panel", letter), { recursive: true });
    for (const [n, html] of Object.entries(pages)) {
      const file = join(out, "panel", letter, `${n}.html`);
      writeFileSync(file, html);
      panelPages.push(file);
    }
  }
  console.log(`sheet: ${join(out, "sheet.html")}`);
  console.log(`panel: ${join(out, "panel")} (${Object.keys(result.panels).sort().join(", ")}) · key: ${join(out, "key.json")}`);
  if (shots) {
    const problem = await shoot(out, result.sections, panelPages, scale);
    if (problem) console.error(problem);
    else console.log(`shots: ${join(out, "sheet.png")} and ${join(out, "shots")}, panel PNGs beside their pages`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error instanceof UsageError ? error.message : error.stack);
    process.exit(1);
  });
}
