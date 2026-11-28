---
name: brand-crit
description: Critiques a logo or visual identity the way a senior identity designer would, and tests it with subagents that act as people from its audience seeing it for the first time. Renders the mark where it will live (browser tab, app icon, avatar, receipt, one color, dark mode, blurred, next to competitors), judges its idea, fit, distinctiveness, small sizes, construction, type and color, flags generic or AI-made tells and look-alikes, and proposes or applies concrete fixes. Also checks a project's logo files, favicons, app icons and brand colors, and compares two versions or proposals blind. Levels light, med (default) and high. Use when asked to critique, review, roast or rate a logo, mark, wordmark, app icon or brand identity («critica este logo», «¿qué tal mi marca?», «¿este logo funciona?», «revisa la identidad»), to choose between logo proposals, or to check a rebrand against the old logo, even if they never say "skill". Not for screens or flows.
argument-hint: "[panel|compare|files] [light|med|high] [logo file, folder, URL or repo] [--competitors folder] [--report-only]"
---

# Brand crit: judge a logo where it lives

A logo is seen for a second, at sizes nobody designed it for, next to logos nobody chose. A critique on a white artboard at 800 px misses most of that. This skill shows the mark where it will live, asks people who have never seen it what it tells them, and only then says what to change.

It has two halves. You are the critic: you render the mark, judge it in nine checks and decide what to change. The panel is a set of subagents on the simplest model, each one a person from the audience, who only see pictures and say what they read in them. Where the two disagree is the most useful part of the report. If you like the idea and the panel cannot see it, the idea is not in the mark.

## Language

Talk to the user in their language. Write the panel's brief and questions in the language of the audience, because what a shape or a name suggests depends on it. For a Spanish speaking audience, the brief and the questions about the brand are in [references/brief-es.md](references/brief-es.md).

## Usage

`/brand-crit [mode] [level] [target]` (in Codex, `$brand-crit`), or in plain words ("critique this logo", «pásale el brand crit al logo nuevo»).

- **target**: a logo file (SVG is best, PNG, JPG and WebP work), the full logo and its symbol, a website (its logo, favicon and touch icon), or a repository (its logo files). With none, what the conversation is about, else the repository's logo.
- **mode**:
  - none: the crit, plus the panel from `med` up.
  - `panel` (`publico`): only the panel.
  - `compare` (`comparar`): two or more versions or proposals, blind. In a rebrand, `--before <file or commit>` (`--antes`) names the old logo. See "Compare versions".
  - `files` (`archivos`): only the check of the project's logo files, icons and brand colors.
- **level**: `light`, `med` (default) or `high`. `leve` means `light`.
- `--competitors <folder>` (`--competencia`): logos for the lineup. Without it, ask for two to four names and take their logos from their websites, or skip the lineup.
- `--report-only` (`--solo-reporte`): change nothing.
- `--no-questions` (`--sin-preguntas`): do not ask about the brand, work it out and say what you assumed.

## Levels

| | light | med (default) | high |
|---|---|---|---|
| Crit | the sheet and the nine checks | the same | the same, with the construction of the vector in detail |
| Panel | none | 3 personas: first look, small sizes, lineup | 5 personas, plus the description relay |
| Project files | in a repository, only what breaks | in a repository, all of it | all of it |
| What gets fixed | the files: icon sizes, transparency, manifest, tags | plus one-color, reversed and small versions | the same, plus drawn proposals for the mark, shown and never applied |
| Subagent runs | 0 | 3 | up to 10 |

A panel tester only looks at three pictures and answers, so a run is short. On `high`, say in one line how many subagents you are about to launch.

## Ask about the brand

Before the crit, ask once, in a single message:

1. **What it does and for whom**, in the user's words: "a bakery for the neighborhood", "accounting software for small shops".
2. **How it should feel**, in two or three words. Not clean, modern, minimal, premium or professional, which describe every logo. Words like "warm, old-fashioned, generous" or "exact, calm, a little technical".
3. **Who it sits next to**: two to four competitors, or the logos it shares a shelf, an app store page or a delivery app with.
4. **Where it lives most**: a browser tab and a phone, a storefront or a vehicle, packaging, uniforms, receipts, social avatars.

Offer your best guess for each answer, taken from the repository, the website or the files, so the user can say "yes" or correct one word. Use the session's tool for questions with options if it has one. Skip the questions when the user already answered them or passed `--no-questions`. On `light`, ask only what you cannot work out.

Write the answers as the **brief**, four lines that every check and the panel are read against: product, feel, neighbors, where it lives. Note where each line came from: the user, the repository or your assumption.

## Step 1: gather the mark

1. Read the repository's instructions (`AGENTS.md`, `CLAUDE.md`) if there is one. Their rules on what may be changed, committed or sent override this skill.
2. In a repository, run `node <skill folder>/scripts/files.mjs <repository>`. It lists the logo files, icons and brand colors and what is wrong with them. Read [references/files.md](references/files.md) for what each finding means and how to fix it.
3. From a website, save the header logo (the SVG when it is inline or linked), the favicon, the apple-touch-icon and the og:image into a scratch folder.
4. Find each lockup: the symbol alone, the wordmark alone, and both together, horizontal and stacked. Name what is missing. A brand with only a wide lockup has nothing to put in a browser tab.
5. Prefer the vector. A PNG under 512 px is enough to judge the idea and the color, not the drawing, so say so.

## Step 2: render it where it lives

```
node <skill folder>/scripts/sheet.mjs <logo>[,<symbol>[,<dark version>]] --out <scratch folder>/sheet --name "Brand" [--competitors <folder>] [--color "#1f5f4a"]
```

- Pass one file per version. When the full logo is wide, add its symbol after a comma, and the script uses it for the browser tab, the app icon and the avatar. When the brand has a version drawn for dark backgrounds, add it after another comma (`logo.svg,,logo-reversed.svg` without a symbol), and the dark surfaces use it.
- It writes `sheet.html`, one panel folder per version in `panel/<letter>/`, and the answer key `key.json` beside them. With Playwright it saves each section as a PNG in `shots/`, the whole sheet as `sheet.png`, and each panel page as a PNG. Without Playwright, open the pages in the session's browser and take the screenshots there, each panel page cropped to its `#canvas` element.
- The sections: sizes from 16 to 128 px on light and dark, one pixel per pixel (how a standard screen draws the favicon and a header logo), surfaces (white, paper, gray, near black, the brand color, a busy photo), one color (black, white, white on the brand color, grayscale, a thermal printer), squint (blurred), color vision, where it lives (browser tab, avatar, phone home screen, receipt, site header), and the lineup with the competitors.
- For the lineup, take each competitor's logo from its website, the header SVG or its touch icon, into a folder of its own. Use them only for this test and say in the report where each came from.
- Judge from the pictures, never from the SVG's code alone.

## Step 3: the crit

Go through the nine checks in order, each against the brief. Give each one **holds**, **weak** or **fails**, with what you saw and in which section of the sheet. How to judge each check, with sizes and examples, is in [references/crit.md](references/crit.md). The generic and AI-made tells are in [references/tells.md](references/tells.md): go through them during checks 1 and 3.

1. **Idea.** Say in one sentence what the mark shows and why it belongs to this business. "A letter in a circle" or "a swoosh" is not an idea yet. A well drawn wordmark with one detail of its own is.
2. **Fit.** Does it say the brief's product and feel to its audience? A neighborhood bakery that reads as a bank fails, and so does a law firm that reads as a toy.
3. **Distinctiveness.** In the lineup, sharp and blurred, can you tell it from its neighbors at a glance? Then the swap test: put a competitor's name under it. If it still fits, it is generic.
4. **Small sizes.** At 16 and 32 px, and one pixel per pixel, does the shape still read? Can the name be read in a header? A mark that fails here needs a small version, not a new logo.
5. **One color.** Black on white and white on dark, with no gradient or shadow. If it falls apart, the color was doing the drawing.
6. **Silhouette.** Blurred, is it one clear shape, with its weight where it belongs? Small parts that float apart vanish first.
7. **Construction.** Strokes, curves, optical alignment and overshoot, the spacing of the wordmark, how the symbol and the name sit together, and clear space. Judge it only on a vector at a large size.
8. **Type and color.** A typeface that fits the feel and is not the default of the moment, letters that cannot be misread, colors that hold on light and dark, and parts that still differ for color blind eyes.
9. **Risks.** Shapes or words it can be read as (rotate it, look at the empty space, read the name and the initials in the audience's languages), and resemblance to known marks. You cannot clear a trademark: list the look-alikes and say a trademark search is the next step.

Then give one verdict:

- **Keep**: it works. At most three small refinements, with exact values.
- **Refine**: the idea works and the drawing or the system does not. A small version, a one-color version, spacing, clear space, the files.
- **Rethink**: there is no idea, it is generic, or it says the wrong thing. Propose directions and do not apply them.

## Step 4: the panel

From `med` up, and with `panel`. Read [references/panel.md](references/panel.md) before launching. In short:

- One subagent per persona, all in parallel, on the simplest model available with the lowest reasoning effort. In Claude Code, the Agent tool with `model: "haiku"`. The panel needs a model that can see images. If the subagents cannot, say so and skip the panel, never replace it with descriptions of the logo.
- The personas come from the brief's audience. Keep the five characters (the passerby, the typical customer, the skeptic, tired eyes, the outsider) and give each the real job, place and language.
- A tester sees only the PNGs of one panel folder. Never the SVG, which a subagent reads as text with its names and colors, never the brief, your crit or the key.
- Three parts, in order. **First look**: the mark alone, and what business it seems to be, how it feels, its price, whether they would trust it, what it reminds them of, and a description someone could draw from. **Small**: the tab, the home screen and the avatar, and what they can make out. **Lineup**: which look alike, whether they can spot the one they saw, which looks cheapest and most expensive.
- On `high`, the description relay: give each tester's description to a new subagent that never saw the mark, ask it to draw what it hears, and put the drawings beside the mark. What survives is what people remember.
- Read the answers against the brief. What several say is real. One person's odd association is a hint, except a bad reading of a shape or the name, which counts even once.

## Step 5: fix (unless `--report-only`)

- **The files, without asking**: icons at the right sizes drawn from the small version, transparency, the web manifest and the tags, one value for each brand color. `node <skill folder>/scripts/icons.mjs <small version> --out <folder> [--background "#hex"]` renders favicon.ico, the touch icon and the manifest icons and prints the tags to paste. The sizes are in [references/files.md](references/files.md).
- **Derived versions, from the existing mark**: one-color, reversed for dark backgrounds, and a small version for 16 to 32 px with fewer details and thicker strokes. Keep the idea, the shapes and the colors, and put them through the sheet beside the original.
- **The mark itself, only when the user says so.** Never redraw it, rename the brand or change its colors on your own. With a **Rethink** verdict, write two or three directions, each with the idea in one sentence, the type, the color and why it fits the brief. If the user wants to see them, draw each as a simple SVG, put them through the sheet, and through the panel with `compare` if asked. Say they are sketches: a designer draws the final mark and outlines its text, and a trademark search comes before using it.
- **An image generation tool** gives mood references, never a logo. Its output is a raster, its letters are often broken, and nobody can check what it copied.
- Respect the repository's rules and run its checks after changing files. This skill does not commit, push or publish on its own.

## Compare versions

With `compare`, read [references/compare.md](references/compare.md) before Step 1. In short: every version goes through the same sheet and the same nine checks, each panel tester sees one version under a neutral letter with the same questions, and the report compares check by check and question by question, naming first what the new version loses. A logo people already know carries a recognition the panel cannot measure, so say so.

## Final report

```
# Brand crit · {brand} · level {level}
Brief: {product} · {feel} · {neighbors} · {where it lives} · From: {the user's answers / the repository / assumed}
Critiqued: {files and lockups, vector or not} · Panel: {n personas and each one's model, or "none"}

## Verdict
{Keep / Refine / Rethink, in one or two sentences: what works, what fails, and the one change that matters most.}

## Nine checks
| Check | Result | What I saw | Where |
| 1. Idea | holds / weak / fails | {…} | {section of the sheet} |

## What the panel read
| Question | What they said | Against the brief |
| What business | {2 of 3 said a bank} | {wrong: it is a bakery} |

## Changes
| # | What to change | Why | Applied? |

## Files
{the files.mjs findings that matter, fixed or not, or "not a repository"}

## Not changed
- {finding}: {why: needs the user's decision, a designer or a trademark search}

## Limits
- {the panel is a simple model, not real customers; recognition among current customers was not measured; where each competitor logo came from}
```

Hand in the sheet's PNG with the report, and the sheet of any versions you drew.

## Do not

- Do not judge a logo at one size, or from its code. Render it.
- Do not use taste words as findings, like clean, modern, dated, ugly or nice. Say what you saw, where and at what size.
- Do not take the designer's explanation as proof. If nobody on the panel sees the meaning, it is not in the mark.
- Do not ask the panel whether the logo is good, because then they answer like designers. Ask what they see.
- Do not say a logo is legally safe or that it infringes. List the look-alikes and recommend a trademark search.
- Do not redesign a brand that works just to make it different, and do not replace a known mark without weighing what people already recognize.
- Do not present a generated image as a finished logo.

## Checklist

- [ ] The brief has four lines, and each says where it came from
- [ ] Every lockup was found, and what is missing is named
- [ ] The mark was rendered in every section of the sheet and judged from the pictures
- [ ] Each of the nine checks has a result, what was seen and where
- [ ] The tells in [references/tells.md](references/tells.md) were gone through
- [ ] The panel saw only neutral pictures of one version, and their words were read against the brief
- [ ] Look-alikes are listed, with a trademark search as the next step and no legal verdict
- [ ] In a repository, `files.mjs` ran and each finding is fixed or reported
- [ ] Derived versions keep the mark's idea, shapes and colors, and went through the sheet
- [ ] Nothing about the mark, the name or the brand colors changed without the user saying so
- [ ] Nothing was committed, pushed or published by this skill
