import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chroma, deltaE, imageInfo, lightness, normalizeColor } from "./image-info.mjs";

// Lists a project's logo files, favicons, app icons and brand colors, and
// what is missing or does not match: icons at the wrong size, a logo SVG that
// needs a font, a PNG logo without transparency, three different files all
// called logo.svg, or a logo green that is almost, but not quite, the green in
// the styles. It only needs Node and changes nothing.

const usage = "usage: node files.mjs [project folder] [--json out.json]";

const SKIP = new Set(["node_modules", ".git", "dist", "build", "out", ".next", ".nuxt", ".svelte-kit", ".output", "coverage", "vendor", "Pods", ".dart_tool", "DerivedData", ".turbo", ".vercel", ".cache", "target", "bin", "obj", ".gradle", ".idea", ".vscode", ".expo", "storybook-static", "__pycache__", ".venv", "venv"]);
const MAX_FILES = 60000;
const MAX_TEXT = 1_000_000;
const IMAGE = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".avif"]);
const SOURCE = new Set([".ai", ".eps", ".psd", ".fig", ".sketch", ".afdesign", ".pdf"]);
const TEXT = new Set([".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".vue", ".svelte", ".astro", ".php", ".erb", ".hbs", ".ejs", ".njk", ".liquid", ".twig", ".css", ".scss", ".sass", ".less", ".styl", ".json", ".webmanifest", ".md", ".mdx", ".yml", ".yaml", ".xml", ".dart", ".swift", ".kt", ".java", ".py", ".rb", ".go", ".cs", ".razor", ".cshtml", ".plist", ".toml"]);
const STYLE = new Set([".css", ".scss", ".sass", ".less", ".styl"]);
// A file is a logo when its name says so, when it sits in a logo folder, or
// when it sits in a brand folder and carries the project's name. Photos and
// boards that only live in a brand folder are left out.
const LOGO_NAME = /(^|[_.\s-])(logo|logos|logotipo|logotype|wordmark|lettermark|monogram|isotipo|isologo|imagotipo|brandmark|lockup|emblem|emblema|symbol|simbolo|símbolo)([_.@\s-]|\d|$)/;
const LOGO_DIR = /(^|[_\s-])(logo|logos|logotipo|logotipos|logotype|lockups?)([_\s-]|$)/;
const BRAND_DIR = /(^|[_\s-])(brand|branding|marca|identity|identidad)([_\s-]|$)/;
// Names that say the background is meant to be there.
const ON_PURPOSE = /(^|[-_ .])(paper|bg|background|fondo|on-dark|on-light|on-color|board|tile|app-?icon|icono|icon|appstore|store|social|avatar|profile|og|cover|banner)([-_ .@]|\d|$)/;
const THIRD_PARTY = /^(partners|clients|clientes|brands|marcas|payments?|pagos|payment-methods|integrations|integraciones|sponsors|patrocinadores|customers|social|socials|social-icons|redes|banks|bancos|providers|vendors|stores|badges|flags|cards)$/;
const VARIANT = /(^|[-_ .])(dark|light|white|black|blanco|negro|mono|inverse|inverted|reversed|negativo|currentcolor)([-_ .@]|$)/;
const STALE = /(^|[-_ .(])(old|final|copy|copia|backup|bak|viejo|antiguo|nuevo|new|v\d+|\d)([-_ .)]|$)/;
const WEB_DEPS = /^(next|react-dom|vue|svelte|astro|vite|nuxt|@angular\/core|gatsby|@remix-run\/react|solid-js|preact|@sveltejs\/kit)$/;
const DARK = /prefers-color-scheme:\s*dark|\bdark:[a-z][\w-]*|darkMode|data-theme=["']dark|\.dark\s*[{,.]|Brightness\.dark|ThemeMode\.dark|colorScheme\s*==\s*\.dark|isSystemInDarkTheme/;

function walk(root) {
  const files = [];
  const stack = [root];
  let truncated = false;
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP.has(entry.name) || (entry.name.startsWith(".") && entry.name !== ".github" && entry.name !== ".well-known")) continue;
        stack.push(join(dir, entry.name));
      } else if (entry.isFile()) {
        if (files.length >= MAX_FILES) {
          truncated = true;
          break;
        }
        files.push(join(dir, entry.name));
      }
    }
  }
  return { files: files.sort(), truncated };
}

const posix = (path) => path.split(sep).join("/");
const read = (path) => {
  try {
    const stat = statSync(path);
    return stat.size <= MAX_TEXT ? readFileSync(path, "utf8") : "";
  } catch {
    return "";
  }
};
const iconKind = (rel) => {
  const name = basename(rel).toLowerCase();
  if (rel.includes("AppIcon.appiconset/")) return "ios";
  if (/(^|\/)(mipmap|drawable)[^/]*\/ic_launcher/.test(rel)) return "android";
  if (name.startsWith("favicon")) return "favicon";
  if (/^apple-(touch-)?icon/.test(name)) return "apple";
  if (/^(opengraph|twitter)-image|^og[-_]?image|^og\.(png|jpe?g|webp)$|^social[-_]?(card|image|preview)/.test(name)) return "social";
  if (/^(android-chrome-|icon-\d|icon\.(png|svg|ico)$|pwa-|maskable|logo\d{2,3}\.png$)/.test(name)) return "app";
  if (/^(mstile-|safari-pinned-tab)/.test(name)) return "legacy";
  return null;
};
// Files whose names differ only by words like old, final, copy or v2 are
// meant to be the same logo. Sizes and color variants are not.
const familyOf = (rel) =>
  basename(rel, extname(rel))
    .toLowerCase()
    .replace(/[-_ .(]+(old|final|copy|copia|backup|bak|viejo|antiguo|nuevo|new|v\d+|\d)\)?(?=$|[-_ .@])/g, "")
    .replace(/[-_ ]+$/, "");
const svgFingerprint = (text) =>
  text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
    .replace(/<\?xml[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
const referenced = (text, name) => new RegExp(`(^|[^\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(text);
const hash = (data) => createHash("sha1").update(data).digest("hex").slice(0, 12);

export function audit(rootArg = ".") {
  const root = resolve(rootArg);
  if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`${rootArg}: not a folder\n${usage}`);
  const { files, truncated } = walk(root);
  const rels = files.map((f) => posix(relative(root, f)));
  const pkg = existsSync(join(root, "package.json")) ? (() => { try { return JSON.parse(readFileSync(join(root, "package.json"), "utf8")); } catch { return {}; } })() : {};
  const projectWords = String(pkg.name ?? basename(root)).replace(/^@[^/]+\//, "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  // A browser extension has pages too, but no favicon or home screen icon.
  const extensions = rels.filter((r) => basename(r) === "manifest.json" && /"manifest_version"/.test(read(join(root, r)))).map((r) => dirname(r) + "/");
  const platforms = {
    web: rels.some((r) => /\.html?$/.test(r) && !extensions.some((d) => d === "./" || r.startsWith(d))) || deps.some((d) => WEB_DEPS.test(d)) || rels.some((r) => /(^|\/)(public|static|wwwroot)\//.test(r)),
    ios: rels.some((r) => r.includes("AppIcon.appiconset/") || /\.xcodeproj\//.test(r)),
    android: rels.some((r) => r.endsWith("AndroidManifest.xml")),
  };

  const logos = [];
  const icons = [];
  const sources = [];
  let thirdParty = 0;
  const manifests = [];
  const textFiles = [];
  for (let i = 0; i < files.length; i++) {
    const rel = rels[i];
    const ext = extname(rel).toLowerCase();
    const lower = rel.toLowerCase();
    if (IMAGE.has(ext)) {
      const kind = iconKind(rel);
      const dirs = lower.split("/").slice(0, -1);
      const name = basename(lower);
      const isLogo = !kind && (LOGO_NAME.test(name) || dirs.some((d) => LOGO_DIR.test(d)) || (dirs.some((d) => BRAND_DIR.test(d)) && projectWords.some((w) => name.includes(w))));
      if (!kind && !isLogo) continue;
      if (isLogo && dirs.some((d) => THIRD_PARTY.test(d)) && !projectWords.some((w) => basename(lower).includes(w))) {
        thirdParty++;
        continue;
      }
      const buf = readFileSync(files[i]);
      const info = ext === ".avif" ? { kind: "avif", width: null, height: null, alpha: null } : imageInfo(buf, ext);
      const entry = { file: rel, ext, bytes: buf.length, info, hash: hash(ext === ".svg" ? svgFingerprint(buf.toString("utf8")) : buf) };
      if (kind) icons.push({ ...entry, kind });
      else logos.push(entry);
    } else if (SOURCE.has(ext) && (LOGO_NAME.test(basename(lower)) || lower.split("/").slice(0, -1).some((d) => LOGO_DIR.test(d) || BRAND_DIR.test(d)))) {
      sources.push(rel);
    }
    if (TEXT.has(ext) || /(^|\/)(manifest\.json|site\.webmanifest|manifest\.webmanifest|Contents\.json)$/.test(rel)) textFiles.push(i);
  }

  // Head tags, manifests, dark mode, style colors and where each logo is used.
  const signals = { iconLink: null, appleLink: null, themeColor: null, ogImage: null, manifestLink: null, dark: null };
  const styleColors = new Map();
  const assetNames = [...logos, ...icons].map((e) => basename(e.file));
  const used = new Set();
  const iosSets = [];
  for (const i of textFiles) {
    const rel = rels[i];
    const ext = extname(rel).toLowerCase();
    const text = read(files[i]);
    if (!text) continue;
    const name = basename(rel);
    if (/^(manifest\.json|site\.webmanifest|manifest\.webmanifest)$/.test(name)) {
      try {
        const json = JSON.parse(text);
        if (Array.isArray(json.icons)) manifests.push({ file: rel, json });
      } catch {}
    }
    if (name === "Contents.json" && rel.includes("AppIcon.appiconset/")) {
      try {
        iosSets.push({ file: rel, json: JSON.parse(text) });
      } catch {}
    }
    const code = !/\.(md|mdx|ya?ml|toml)$/.test(ext);
    const note = (key, test) => {
      if (code && !signals[key] && test) signals[key] = rel;
    };
    note("iconLink", /rel=["'](shortcut )?icon["']|rel:\s*["']icon["']|icons\s*:\s*[{["']/.test(text));
    note("appleLink", /apple-touch-icon|apple:\s*["'[]/.test(text));
    note("themeColor", /name=["']theme-color["']|themeColor\s*:|"theme_color"\s*:/.test(text));
    note("ogImage", /property=["']og:image["']|openGraph\s*:\s*{[\s\S]{0,400}images|og:image/.test(text));
    note("manifestLink", /rel=["']manifest["']|manifest\s*:\s*["']/.test(text));
    note("dark", DARK.test(text));
    const isStyle = STYLE.has(ext) || /(^|\/)(tailwind\.config\.[a-z]+|(theme|tokens|colors|colours|palette|brand)\.[a-z]+|colors\.xml)$/.test(rel);
    if (isStyle) {
      for (const m of text.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
        const color = normalizeColor(m[0]);
        if (color) styleColors.set(color, (styleColors.get(color) ?? []).concat(rel));
      }
      for (const m of text.matchAll(/0x[Ff]{2}([0-9a-fA-F]{6})\b/g)) {
        const color = "#" + m[1].toLowerCase();
        styleColors.set(color, (styleColors.get(color) ?? []).concat(rel));
      }
    }
    for (const asset of assetNames) if (!used.has(asset) && text.includes(asset) && referenced(text, asset)) used.add(asset);
  }
  // A Next.js or SvelteKit icon file is used by its place, not by a reference.
  const conventional = (rel) => /AppIcon\.appiconset\/|(mipmap|drawable)[^/]*\/ic_launcher/.test(rel) || /(^|\/)app\/(icon|apple-icon|favicon|opengraph-image|twitter-image)\.[a-z]+$/.test(rel) || /(^|\/)(public|static)\/favicon\.ico$/.test(rel);

  const findings = [];
  const add = (level, what, where = [], kind = what) => findings.push({ level, kind, what, where: [].concat(where).filter(Boolean) });

  // Web
  if (platforms.web) {
    const favicons = icons.filter((e) => e.kind === "favicon" || (e.kind === "app" && /^icon\./.test(basename(e.file))));
    if (!favicons.length && !signals.iconLink) add("high", "No favicon: the browser tab shows a blank page icon and bookmarks have no picture.");
    const ico = icons.filter((e) => e.ext === ".ico");
    if (favicons.length && !ico.length) add("low", "No favicon.ico. Some browsers, tools and old links still ask for /favicon.ico.");
    for (const e of ico) {
      const sizes = (e.info.sizes ?? []).map(([w]) => w);
      if (sizes.length && !sizes.includes(16) && !sizes.includes(32)) add("medium", `favicon.ico only holds ${sizes.join(", ")} px, so the browser shrinks it and it blurs. Put 16, 32 and 48 inside, drawn from the small version.`, e.file);
    }
    if (favicons.length && !icons.some((e) => e.kind !== "social" && e.ext === ".svg")) add("low", "No SVG favicon. One SVG stays sharp at every size and can switch to a light version in dark mode with prefers-color-scheme inside it.");
    const apple = icons.filter((e) => e.kind === "apple");
    if (!apple.length && !signals.appleLink) add("medium", "No apple-touch-icon: saving the site to an iPhone home screen shows a shrunken screenshot of the page.");
    for (const e of apple) {
      if (e.info.width && (e.info.width !== 180 || e.info.height !== 180)) add("low", `apple-touch-icon is ${e.info.width}×${e.info.height}. Use 180×180.`, e.file);
      if (e.info.alpha) add("low", "apple-touch-icon can be transparent. iOS shows transparent parts on black: give it a solid background.", e.file);
    }
    if (!manifests.length && signals.manifestLink) add("medium", `A page links a web manifest that is not in the repository.`, signals.manifestLink);
    for (const m of manifests) {
      const entries = m.json.icons.filter((icon) => icon && typeof icon.src === "string");
      const declared = new Set(entries.flatMap((icon) => String(icon.sizes ?? "").split(/\s+/)));
      for (const size of ["192x192", "512x512"]) if (!declared.has(size)) add("medium", `The web manifest has no ${size} icon, which Android needs to install the site as an app.`, m.file);
      if (!entries.some((icon) => String(icon.purpose ?? "").includes("maskable"))) add("low", "No maskable icon in the web manifest, so Android puts the icon on a white plate. Add one with the mark inside the middle 80%.", m.file);
      for (const icon of entries) {
        const clean = icon.src.replace(/^\.?\//, "").split(/[?#]/)[0];
        const target = rels.find((r) => r === posix(join(dirname(m.file), clean)) || r.endsWith("/" + clean) || r === clean);
        if (!target) {
          add("medium", `The web manifest lists ${icon.src}, which is not in the repository. If the build makes it, ignore this.`, m.file);
          continue;
        }
        used.add(basename(target));
        const real = icons.find((e) => e.file === target) ?? logos.find((e) => e.file === target);
        const info = real?.info ?? imageInfo(readFileSync(join(root, target)), extname(target));
        const sizes = String(icon.sizes ?? "").split(/\s+/).filter((s) => /^\d+x\d+$/.test(s));
        if (info.width && sizes.length && !sizes.includes(`${info.width}x${info.height}`) && extname(target) !== ".svg") {
          add("high", `The web manifest says ${icon.src} is ${sizes.join(" ")}, but the file is ${info.width}×${info.height}. Browsers pick icons by the size declared and scale the wrong one.`, [m.file, target]);
        }
      }
    }
    if (!signals.themeColor) add("low", "No theme-color, so mobile browsers color their bar with their own gray instead of the brand's.");
    const social = icons.filter((e) => e.kind === "social");
    if (!social.length && !signals.ogImage) add("low", "No image for link previews (og:image). A link shared in WhatsApp, Slack or social posts shows no picture.");
    for (const e of social) {
      const { width: w, height: h } = e.info;
      if (w && h && (w < 1200 || Math.abs(w / h - 1.91) > 0.1)) add("low", `The link preview image is ${w}×${h}. Use 1200×630, with the logo inside the middle, so no app crops it.`, e.file);
    }
  }
  // iOS and Android apps
  for (const set of iosSets) {
    const images = (set.json.images ?? []).filter((im) => im.filename);
    // A macOS icon set is shaped with transparency on purpose, and its 1024 is 512@2x.
    if (!images.some((im) => im.idiom !== "mac")) continue;
    const marketing = images.find((im) => im.idiom === "ios-marketing" || (im.size === "1024x1024" && im.idiom !== "mac"));
    if (!marketing) add("high", "The iOS app icon set has no 1024×1024 icon, which the App Store requires.", set.file);
    else {
      const file = posix(join(dirname(set.file), marketing.filename));
      const e = icons.find((x) => x.file === file);
      if (e?.info.alpha) add("high", "The 1024×1024 iOS icon has an alpha channel. The App Store rejects it: export it without transparency.", file);
    }
  }
  if (platforms.android) {
    if (!icons.some((e) => e.kind === "android")) add("medium", "An Android app with no launcher icon (mipmap ic_launcher). It shows the default Android robot.");
    else if (!rels.some((r) => /mipmap-anydpi(-v26)?\/ic_launcher\.xml$/.test(r))) add("low", "No adaptive icon (mipmap-anydpi-v26/ic_launcher.xml). Android masks the old icon into a circle or squircle and can cut the mark.");
  }

  // Logo files
  for (const e of logos) {
    const s = e.info.svg;
    const onPurpose = ON_PURPOSE.test(basename(e.file).toLowerCase());
    if (s) {
      if (s.texts) add("high", "The logo SVG uses live text, so on a machine without that font it shows in another one. Convert the text to outlines.", e.file, "svg-text");
      if (s.images) add("high", "The logo SVG has a picture pasted inside it. It is not really vector: it blurs when it grows. Redraw it, or use the real vector file.", e.file, "svg-image");
      if (!s.viewBox) add("medium", "The logo SVG has no viewBox, so it does not scale: in a smaller or larger box it gets cut or floats. Add a viewBox.", e.file, "svg-viewbox");
      if (s.classes.length) add("medium", `The logo SVG styles its shapes with classes (${s.classes.slice(0, 3).map((c) => "." + c).join(", ")}). Put two such SVGs inline on one page and their rules collide and repaint each other. Use fill attributes or prefixed ids.`, e.file, "svg-classes");
      if (s.editor.length) add("low", `The logo SVG still carries ${s.editor.join(" and ")} data (${Math.round(e.bytes / 1024)} KB). Run it through SVGO or export it clean.`, e.file, "svg-editor");
      if (s.nodes > 1000) add("medium", `The logo SVG has ${s.nodes} path points. Logos usually need a few hundred: this looks traced from an image or too detailed. It weighs more and fills in at small sizes.`, e.file, "svg-nodes");
      if (s.background && !onPurpose) add("medium", "The logo SVG has a solid rectangle behind it. On any other background it shows as a box. Remove the rectangle.", e.file, "svg-background");
    } else if (e.info.width) {
      const square = e.info.width === e.info.height && e.info.width >= 512;
      if (e.info.alpha === false && !onPurpose)
        add(square ? "low" : "medium", `The logo ${e.ext.slice(1).toUpperCase()} has no transparency, so on any other background it sits in a box${square ? ", unless it is the master for an app icon" : ""}.`, e.file, "raster-opaque");
      const side = Math.max(e.info.width, e.info.height);
      if (side < 400) add("low", `The logo image is only ${e.info.width}×${e.info.height}. On a high density screen it blurs when shown wider than ${Math.round(e.info.width / 2)} px.`, e.file, "raster-small");
    }
  }
  if (logos.length && !logos.some((e) => e.ext === ".svg")) add("medium", `No vector version of the logo in the repository${sources.length ? `, only ${sources.join(", ")} as a design file` : ""}. Export an SVG for screens.`);
  const families = new Map();
  for (const e of logos) {
    const key = `${familyOf(e.file)}${e.ext}`;
    families.set(key, (families.get(key) ?? []).concat(e));
  }
  for (const [key, group] of families) {
    const distinct = new Set(group.map((e) => e.hash));
    if (distinct.size < 2) continue;
    if (key.endsWith(".svg")) add("medium", `${distinct.size} different SVGs that all look like ${key}. Pick the current one with the owner of the brand and replace the rest.`, group.map((e) => e.file), "family");
    else add("low", `${distinct.size} files that look like ${key} differ byte for byte. Open them: the same picture exported twice, or two versions of the logo.`, group.map((e) => e.file), "family-raster");
  }
  for (const e of logos) if (STALE.test(basename(e.file).toLowerCase()) && !used.has(basename(e.file))) add("low", "Looks like a leftover version and nothing in the code uses it.", e.file, "stale");
  if (signals.dark && logos.length) {
    const adapts = logos.some((e) => VARIANT.test(basename(e.file).toLowerCase()) || e.info.svg?.currentColor || e.info.svg?.darkAware);
    if (!adapts) add("medium", "The product has a dark mode but no logo version for it (no file named dark, white or inverse, and no SVG that uses currentColor). A dark logo disappears on a dark background.", signals.dark);
  }

  // Colors
  const logoColors = new Map();
  for (const e of logos) for (const c of e.info.svg?.colors ?? []) logoColors.set(c, (logoColors.get(c) ?? []).concat(e.file));
  const chromatic = (c) => chroma(c) > 12 && lightness(c) > 8 && lightness(c) < 95;
  const colors = [];
  for (const [color, where] of logoColors) {
    if (!chromatic(color)) continue;
    let near = null;
    if (styleColors.has(color)) near = { color, delta: 0 };
    else
      for (const other of styleColors.keys()) {
        const d = deltaE(color, other);
        if (d < 5 && (!near || d < near.delta)) near = { color: other, delta: d };
      }
    colors.push({ color, logos: [...new Set(where)], style: near ? { ...near, where: [...new Set(styleColors.get(near.color))].slice(0, 3) } : null });
    if (near && near.delta > 0) add("medium", `The logo uses ${color} and the styles use ${near.color}, almost the same color (ΔE ${near.delta.toFixed(1)}). Someone picked it by eye: make them one.`, [...new Set(where)].concat(styleColors.get(near.color)[0]));
  }
  const listed = [...logoColors.keys()].filter(chromatic);
  for (let i = 0; i < listed.length; i++)
    for (let j = i + 1; j < listed.length; j++) {
      const d = deltaE(listed[i], listed[j]);
      if (d > 0 && d < 5) add("medium", `Two logo files use ${listed[i]} and ${listed[j]}, almost the same color (ΔE ${d.toFixed(1)}). One of them was re-exported or picked by eye.`, [...new Set([...logoColors.get(listed[i]), ...logoColors.get(listed[j])])]);
    }

  const order = { high: 0, medium: 1, low: 2 };
  findings.sort((a, b) => order[a.level] - order[b.level]);
  return {
    tool: "brand-crit-files",
    root,
    truncated,
    platforms,
    darkMode: signals.dark,
    signals,
    logos: logos.map(({ file, ext, bytes, info }) => ({ file, ext, bytes, info, used: used.has(basename(file)) || conventional(file) })),
    icons: icons.map(({ file, kind, bytes, info }) => ({ file, kind, bytes, info, used: used.has(basename(file)) || conventional(file) })),
    sources,
    thirdParty,
    colors,
    findings,
  };
}

const size = (info) => {
  if (info.kind === "ico") return info.sizes.map(([w, h]) => `${w}×${h}`).join(", ");
  if (!info.width) return info.error ?? "?";
  const dims = `${+info.width.toFixed(1)}×${+info.height.toFixed(1)}`;
  return info.svg ? `${dims} vector, ${info.svg.nodes} points` : dims;
};
// When one kind of finding repeats, the report says it once and lists the files.
const GENERIC = {
  "svg-text": "Logo SVGs that use live text and show in another font where it is not installed. Convert the text to outlines.",
  "svg-image": "Logo SVGs with a picture pasted inside, so they blur when they grow.",
  "svg-viewbox": "Logo SVGs without a viewBox, which get cut or float when resized.",
  "svg-classes": "Logo SVGs styled with classes that collide when two are inlined on one page.",
  "svg-editor": "Logo SVGs that still carry editor data. Run them through SVGO.",
  "svg-nodes": "Logo SVGs with more than 1000 path points, traced or too detailed.",
  "svg-background": "Logo SVGs with a solid rectangle behind them.",
  "raster-opaque": "Logo images without transparency, which sit in a box on other backgrounds.",
  "raster-small": "Logo images too small for high density screens.",
  family: "SVGs with the same name and different drawings.",
  "family-raster": "Images with the same name that differ byte for byte.",
  stale: "Leftover versions that nothing in the code uses.",
};
const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

export function report(result) {
  const out = [];
  const on = Object.entries(result.platforms).filter(([, v]) => v).map(([k]) => ({ web: "web", ios: "iOS", android: "Android" })[k]);
  out.push(`# Brand files · ${basename(result.root)}`);
  out.push(`Platforms: ${on.join(", ") || "none detected"} · Dark mode: ${result.darkMode ? "yes" : "not found"}`);
  out.push(`Found ${result.logos.length} logo files (${result.logos.filter((l) => l.ext === ".svg").length} vector), ${result.icons.length} icons${result.sources.length ? `, ${result.sources.length} design files` : ""}${result.thirdParty ? `, and ${result.thirdParty} logos of other brands that were left out` : ""}.`);
  if (result.truncated) out.push(`Stopped after ${MAX_FILES} files: run it on the app's own folder.`);
  out.push("", "## Findings");
  if (!result.findings.length) out.push("Nothing to fix in what was checked.");
  else {
    out.push("| | What | Where |", "|---|---|---|");
    const counts = {};
    for (const f of result.findings) counts[f.kind] = (counts[f.kind] ?? 0) + 1;
    const merged = new Set();
    for (const f of result.findings) {
      const level = f.level[0].toUpperCase() + f.level.slice(1);
      if (counts[f.kind] > 4 && GENERIC[f.kind]) {
        if (merged.has(f.kind)) continue;
        merged.add(f.kind);
        const where = result.findings.filter((g) => g.kind === f.kind).flatMap((g) => g.where);
        out.push(`| ${level} | ${cell(`${GENERIC[f.kind]} (${counts[f.kind]} times)`)} | ${cell(where.slice(0, 6).join(", ") + (where.length > 6 ? `, and ${where.length - 6} more` : ""))} |`);
      } else out.push(`| ${level} | ${cell(f.what)} | ${cell(f.where.join(", "))} |`);
    }
  }
  if (result.logos.length) {
    out.push("", "## Logo files", "| File | Size | Transparent | Colors | Used in the code |", "|---|---|---|---|---|");
    for (const l of result.logos) out.push(`| ${cell(l.file)} | ${size(l.info)} | ${l.info.alpha == null ? "?" : l.info.alpha ? "yes" : "no"} | ${(l.info.svg?.colors ?? []).slice(0, 5).join(", ") || "—"} | ${l.used ? "yes" : "not found"} |`);
  }
  if (result.icons.length) {
    out.push("", "## Icons", "| File | Kind | Size | Used in the code |", "|---|---|---|---|");
    for (const i of result.icons) out.push(`| ${cell(i.file)} | ${i.kind} | ${size(i.info)} | ${i.used ? "yes" : "not found"} |`);
  }
  if (result.colors.length) {
    out.push("", "## Logo colors in the styles", "| Logo color | In the styles |", "|---|---|");
    for (const c of result.colors) out.push(`| ${c.color} | ${c.style ? (c.style.delta === 0 ? `yes, in ${c.style.where.join(", ")}` : `${c.style.color} is close, ΔE ${c.style.delta.toFixed(1)}`) : "no"} |`);
  }
  out.push("", "Each finding is a candidate. Open the file before fixing it: a design file, a build step or a CDN can explain what looks missing.");
  return out.join("\n") + "\n";
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let json;
  const folders = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") json = args[++i];
    else if (args[i].startsWith("--json=")) json = args[i].slice(7);
    else if (args[i] === "-h" || args[i] === "--help") {
      console.log(usage);
      process.exit(0);
    } else if (args[i].startsWith("--")) {
      console.error(`unknown option ${args[i]}\n${usage}`);
      process.exit(1);
    } else folders.push(args[i]);
  }
  if (args.includes("--json") && !json) {
    console.error(`--json needs a file\n${usage}`);
    process.exit(1);
  }
  try {
    const result = audit(folders[0] ?? ".");
    if (json) writeFileSync(json, JSON.stringify(result, null, 1));
    process.stdout.write(report(result));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
