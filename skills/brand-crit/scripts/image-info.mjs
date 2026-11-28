// Reads what matters about a logo or icon file without decoding it: its size
// in pixels, whether it can be transparent, and for an SVG what is inside it.
// It only needs Node. Used by sheet.mjs and files.mjs.

export const IMAGE_TYPES = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
};

export function imageInfo(buf, ext) {
  ext = ext.toLowerCase();
  if (ext === ".svg") return svgInfo(buf.toString("utf8"));
  const info = rasterInfo(buf);
  return info ?? { kind: ext.slice(1), width: null, height: null, alpha: null, error: "could not read the image size" };
}

function rasterInfo(b) {
  if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47 && b.toString("latin1", 12, 16) === "IHDR") {
    const colorType = b[25];
    let alpha = colorType === 4 || colorType === 6;
    for (let at = 8; !alpha && at + 8 <= b.length; ) {
      const length = b.readUInt32BE(at);
      const type = b.toString("latin1", at + 4, at + 8);
      if (type === "tRNS") alpha = true;
      if (type === "IDAT" || type === "IEND") break;
      at += 12 + length;
    }
    return { kind: "png", width: b.readUInt32BE(16), height: b.readUInt32BE(20), alpha };
  }
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    for (let at = 2; at + 9 < b.length; ) {
      if (b[at] !== 0xff) return null;
      const marker = b[at + 1];
      if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
        at += 2;
        continue;
      }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { kind: "jpg", width: b.readUInt16BE(at + 7), height: b.readUInt16BE(at + 5), alpha: false };
      }
      at += 2 + b.readUInt16BE(at + 2);
    }
    return null;
  }
  if (b.length >= 30 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
    const chunk = b.toString("latin1", 12, 16);
    if (chunk === "VP8X") {
      return { kind: "webp", width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), alpha: (b[20] & 0x10) !== 0 };
    }
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { kind: "webp", width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1, alpha: ((bits >>> 28) & 1) === 1 };
    }
    if (chunk === "VP8 ") {
      return { kind: "webp", width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, alpha: false };
    }
    return null;
  }
  if (b.length >= 10 && b.toString("latin1", 0, 4) === "GIF8") {
    return { kind: "gif", width: b.readUInt16LE(6), height: b.readUInt16LE(8), alpha: null };
  }
  if (b.length >= 6 && b.readUInt16LE(0) === 0 && b.readUInt16LE(2) === 1) {
    const count = b.readUInt16LE(4);
    if (count === 0 || b.length < 6 + count * 16) return null;
    const sizes = [];
    for (let i = 0; i < count; i++) {
      const at = 6 + i * 16;
      sizes.push([b[at] || 256, b[at + 1] || 256]);
    }
    const largest = sizes.reduce((a, s) => (s[0] * s[1] > a[0] * a[1] ? s : a));
    return { kind: "ico", width: largest[0], height: largest[1], alpha: true, sizes };
  }
  return null;
}

const NAMED = { white: "#ffffff", black: "#000000", red: "#ff0000", blue: "#0000ff", green: "#008000", yellow: "#ffff00", orange: "#ffa500", gray: "#808080", grey: "#808080" };

export function normalizeColor(raw) {
  const value = raw.trim().toLowerCase();
  if (NAMED[value]) return NAMED[value];
  let m = /^#([0-9a-f]{3,8})$/.exec(value);
  if (m) {
    const hex = m[1];
    if (hex.length === 3 || hex.length === 4) return "#" + [...hex.slice(0, 3)].map((c) => c + c).join("");
    if (hex.length === 6 || hex.length === 8) return "#" + hex.slice(0, 6);
    return null;
  }
  m = /^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)/.exec(value);
  if (m) {
    const channel = (n) => (n.endsWith("%") ? parseFloat(n) * 2.55 : Number(n));
    return "#" + m.slice(1, 4).map((n) => Math.max(0, Math.min(255, Math.round(channel(n)))).toString(16).padStart(2, "0")).join("");
  }
  return null;
}

const number = (value) => {
  if (value == null) return null;
  const m = /^\s*([\d.]+)\s*(px)?\s*$/.exec(value);
  return m ? Number(m[1]) : null;
};
const attr = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1] ?? null;

export function svgInfo(text) {
  const root = /<svg\b[^>]*>/i.exec(text)?.[0];
  if (!root) return { kind: "svg", width: null, height: null, alpha: true, error: "no <svg> element" };
  const viewBox = attr(root, "viewBox");
  const box = viewBox ? viewBox.trim().split(/[\s,]+/).map(Number) : null;
  const validBox = Boolean(box) && box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;
  const width = number(attr(root, "width"));
  const height = number(attr(root, "height"));
  const styles = [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  const classes = [...new Set([...styles.matchAll(/\.(-?[A-Za-z_][\w-]*)\s*(?=[{,:.\s])/g)].map((m) => m[1]))];
  const ds = [...text.matchAll(/\sd\s*=\s*["']([^"']*)["']/gi)].map((m) => m[1]);
  const points = [...text.matchAll(/\spoints\s*=\s*["']([^"']*)["']/gi)].map((m) => m[1]);
  const nodes =
    ds.reduce((sum, d) => sum + (d.match(/[MLHVCSQTAmlhvcsqta]/g)?.length ?? 0), 0) +
    points.reduce((sum, p) => sum + Math.floor((p.trim().split(/[\s,]+/).length || 0) / 2), 0);
  const colors = new Map();
  for (const m of text.matchAll(/(?:fill|stroke|stop-color|color|flood-color)\s*[:=]\s*["']?\s*(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|[a-zA-Z]+)/g)) {
    const color = normalizeColor(m[1]);
    if (color) colors.set(color, (colors.get(color) ?? 0) + 1);
  }
  const editor = [];
  if (/xmlns:(sodipodi|inkscape)|sodipodi:|inkscape:/i.test(text)) editor.push("Inkscape");
  if (/Adobe Illustrator|xmlns:x="adobe:ns:meta|i:pgf/i.test(text)) editor.push("Illustrator");
  if (/sketch:type|xmlns:sketch|Generator: Sketch/i.test(text)) editor.push("Sketch");
  if (/<metadata\b/i.test(text) && !editor.length) editor.push("metadata");
  const [bw, bh] = validBox ? [box[2], box[3]] : [width, height];
  const background = [...text.matchAll(/<rect\b[^>]*>/gi)].some(([tag]) => {
    const fill = (attr(tag, "fill") ?? /fill\s*:\s*([^;"']+)/i.exec(attr(tag, "style") ?? "")?.[1] ?? "#000").trim().toLowerCase();
    if (fill === "none" || fill === "transparent" || fill.startsWith("url(")) return false;
    const x = number(attr(tag, "x") ?? "0");
    const y = number(attr(tag, "y") ?? "0");
    const full = (value, size) => value === "100%" || (size != null && number(value) != null && Math.abs(number(value) - size) <= size * 0.01);
    const originX = validBox ? box[0] : 0;
    const originY = validBox ? box[1] : 0;
    return x === originX && y === originY && full(attr(tag, "width"), bw) && full(attr(tag, "height"), bh) && !attr(tag, "rx");
  });
  return {
    kind: "svg",
    width: bw,
    height: bh,
    alpha: !background,
    svg: {
      viewBox: validBox,
      fixedSize: !validBox && width != null && height != null,
      texts: text.match(/<text\b/gi)?.length ?? 0,
      images: text.match(/<image\b/gi)?.length ?? 0,
      classes,
      editor,
      paths: text.match(/<path\b/gi)?.length ?? 0,
      nodes,
      colors: [...colors].sort((a, b) => b[1] - a[1]).map(([color]) => color),
      gradients: text.match(/<(linear|radial)Gradient\b/gi)?.length ?? 0,
      filters: text.match(/<filter\b/gi)?.length ?? 0,
      masks: text.match(/<(mask|clipPath)\b/gi)?.length ?? 0,
      background,
      currentColor: /currentColor/i.test(text),
      darkAware: /prefers-color-scheme/i.test(text),
    },
  };
}

// Colors, compared the way people see them (CIE76 in Lab, good enough to
// tell "the same green exported twice" from "two different greens").
export function hexToLab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

export function deltaE(a, b) {
  const [la, lb] = [hexToLab(a), hexToLab(b)];
  return Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2]);
}

export function chroma(hex) {
  const [, a, b] = hexToLab(hex);
  return Math.hypot(a, b);
}

export function lightness(hex) {
  return hexToLab(hex)[0];
}
