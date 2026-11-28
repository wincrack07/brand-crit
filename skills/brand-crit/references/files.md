# The project's brand files

`node <skill folder>/scripts/files.mjs <project folder> [--json out.json]` lists the logo files, icons and brand colors of a project, and what is wrong with them. It only needs Node and changes nothing.

## What it looks at

- **Logo files**: images whose name says logo, wordmark, lockup, symbol, isotipo or similar, images in a logo folder, and images in a brand folder whose name carries the project's name. Logos of other brands, in folders like `partners`, `payments` or `clients`, are counted and left out.
- **Icons**: favicons, apple-touch-icon, web manifest icons, link preview images, the iOS and Android app icons, and the files Next.js and SvelteKit pick up by their place, like `app/icon.png`.
- **The page head**: icon links, theme-color, og:image and the manifest link, in HTML and in framework code.
- **Brand colors**: the colors inside each logo SVG, against the colors in the project's styles, tokens and theme files.
- **Dark mode**: whether the product has one, from its styles.

Each finding is a candidate. Open the file before fixing it: a build step, a CDN or a design file can explain what looks missing.

## What a product needs

### Web

| File | Size | Notes |
|---|---|---|
| `favicon.ico` | 16, 32 and 48 inside | at the root of the site. Old browsers and tools still ask for it |
| `icon.svg` | vector | `<link rel="icon" href="/icon.svg" type="image/svg+xml">`. Sharp at every size, and can switch to a light version with `@media (prefers-color-scheme: dark)` inside the SVG |
| `apple-touch-icon.png` | 180×180 | a solid background, since iOS fills transparent parts with black. The mark with about 10% of padding |
| Web manifest icons | 192×192 and 512×512 | and one with `"purpose": "maskable"`, with the mark inside the middle 80% |
| `theme-color` | | `<meta name="theme-color" content="#...">`, the color of the header or the brand |
| Link preview image | 1200×630 | `og:image`, with the logo away from the edges so no app crops it |

Draw the icons from the small version of the symbol, never by shrinking the full logo.

### iOS

- One 1024×1024 icon in `AppIcon.appiconset`, **without an alpha channel**. The App Store rejects icons with transparency.
- No rounded corners drawn in: the system masks them.

### Android

- An adaptive icon in `mipmap-anydpi-v26/ic_launcher.xml`, with a foreground and a background layer. The canvas is 108 dp and only the middle 66 dp circle is always visible, so keep the mark inside it.
- The legacy `mipmap-*/ic_launcher.png` files for old versions.

### Flutter and React Native

The icons live in the `ios/` and `android/` folders, and tools like `flutter_launcher_icons` generate them from one master. Check the master: square, at least 1024 px, and for iOS without transparency (`remove_alpha_ios: true`).

## The logo files themselves

- **One source per lockup and color version**: symbol, wordmark, horizontal, stacked, each in color, black and white. Every other copy in the repository points to these or is removed.
- **SVG health**: a `viewBox`, text converted to outlines, no picture pasted inside, no editor data, colors as `fill` attributes. Classes like `.cls-1` inside a `<style>` collide when two SVGs are inlined on one page, and repaint each other.
- **PNG**: transparent wherever it sits on a color, and at least twice the size it is shown at.
- **Colors**: the logo's colors are the same values as the brand tokens in the styles. Two colors a ΔE of 1 to 5 apart are one color that someone picked by eye. Keep the one in the logo master unless the user says otherwise, and change the other.
- **Dark mode**: a reversed logo for dark backgrounds, or an SVG that uses `currentColor` and takes the text color.

## Fixing

- Fix the files without asking: sizes, transparency, the manifest, the tags and the color values. Keep a list of every file changed.
- `node <skill folder>/scripts/icons.mjs <small version> --out <folder> [--background "#hex"]` renders the whole web set from the symbol: `favicon.ico` with 16, 32 and 48 inside, `icon.svg`, `apple-touch-icon.png` on the background color, `icon-192.png`, `icon-512.png` and `icon-maskable-512.png` with the mark inside the safe circle. It prints the head tags and the manifest entries. Look at the 16 px icon before using it. It needs Playwright.
- Ask before removing a logo file. "Nothing in the code uses it" may only mean it is used outside the code, in emails, docs or the app stores.
- Run the repository's own checks after changing files, and do not commit unless the user asks.
