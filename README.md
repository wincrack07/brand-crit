<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img alt="brand-crit: judges a logo where it lives, with a panel of people who have never seen it." src="assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://skills.sh"><img alt="Agent skill" src="https://img.shields.io/badge/agent%20skill-brand%20%26%20logo-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
  <img alt="Works with Claude Code, Codex and T3 Code" src="https://img.shields.io/badge/works%20with-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20T3%20Code-dce7f5?style=flat-square&labelColor=2b1b0f">
  <img alt="Levels: light, med and high" src="https://img.shields.io/badge/levels-light%20%C2%B7%20med%20%C2%B7%20high-fdfcfa?style=flat-square&labelColor=2b1b0f">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.es.md">Español</a>
</p>

<p align="center">
  <b>A logo is seen for a second, at 16 px, next to logos nobody chose. Judge it there.</b>
</p>

```bash
npx skills add wincrack07/brand-crit
```

Then, in [Claude Code](https://claude.com/claude-code), Codex, or a [T3 Code](https://github.com/pingdotgg/t3code) thread: **"critique this logo"**, or `/brand-crit`.

---

## ✦ What it does

|   |   |
|---|---|
| **Renders the mark where it lives** | One sheet with the logo at 16 to 128 px, one pixel per pixel, on light, dark and busy surfaces, in one ink, blurred, through color blind eyes, in a browser tab, on a phone, as an avatar, in a header, on a receipt and next to its competitors. |
| **Asks about the brand** | Four short questions: what it does and for whom, how it should feel, who it sits next to, and where it lives most. It offers its own guess, so a "yes" is enough. |
| **Critiques in nine checks** | Idea, fit, distinctiveness, small sizes, one color, silhouette, construction, type and color, and risks. Each gets holds, weak or fails, with what it saw and where. |
| **Catches the generic and AI-made tells** | Gradient tiles with sparkles, the category's clip art, swooshes, initials in a circle, letters that are almost letters, illustrations that turn to mush below 64 px. |
| **Asks people who never saw it** | Subagents on the simplest model, one per persona from your audience, look only at neutral pictures and say what business it seems, how it feels, its price, what it reminds them of, and whether they can find it among its competitors. |
| **Checks the project's files** | Favicons, touch and app icons, the web manifest, link previews, logo SVGs that need a font, PNGs without transparency, three different `logo.svg`, and a logo green that is almost the green in your CSS. |
| **Fixes what is safe** | Icons, sizes, transparency and color values without asking. One-color, reversed and small versions drawn from your mark. The mark itself, only when you say so. |
| **Compares versions blind** | Proposals, or the old logo against the new one: each tester sees one version under a neutral letter, and the report names first what the new one loses. |

## ✦ A real run

A made-up neighborhood bakery with a first-draft logo written the way they often come out of a prompt. Level `med`: the crit, a panel of three, and a second round on one proposal.

<table>
<tr>
<td width="50%"><b>First draft</b><br><img src="examples/miga/before.svg" alt="The first draft: a violet-pink gradient tile with a thin white wheat sprig and two sparkles, MIGA in spaced navy capitals and a tiny tagline"></td>
<td width="50%"><b>Proposal</b><br><img src="examples/miga/after.svg" alt="The proposal: a slice of sandwich bread with a thick orange-brown crust and holes in its crumb, beside miga in a dark brown lowercase serif"></td>
</tr>
</table>

<img src="examples/miga/sheet/pixels.png" alt="Both versions one pixel per pixel: the first draft's favicon is an orange square, the proposal's is still a bread slice">

| The panel said | First draft | Proposal |
|---|---|---|
| What business | bakery, 3 of 3, *"según dice el texto"* | bakery, 3 of 3, *"por la rebanada de pan"* |
| How it feels | *"moderno"*, *"un poco de app"*, *"de agencia"* | *"cálido"* 3 of 3, *"sencillo"* 3 of 3 |
| At 16 px | *"un cuadrito naranja-rosa con una rayita blanca"* | the slice, the crust and the crumb |
| Among competitors | found, *"el único con degradado"* | found, *"el único con rebanada de pan"* |

The panel only knew the first draft was a bakery because of a tagline nobody can read at real size. Its gradient made it stand out for the wrong reason. The verdict was **rethink**. What the proposal did not fix is in the report too: *"un logo así lo puede hacer cualquiera"*.

The sheet, both versions, the panel's answers word for word and the full report are in [`examples/miga`](examples/miga).

## ✦ How a crit runs

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#fdfcfa','primaryTextColor':'#2b1b0f','primaryBorderColor':'#2b1b0f','lineColor':'#6f6259','edgeLabelBackground':'#fdfcfa','fontFamily':'Figtree, ui-sans-serif, system-ui, sans-serif','fontSize':'16px'}}}%%
flowchart TB
  subgraph prep [" "]
    direction LR
    A([1 · Brief<br/>product · feel · neighbors · where]) --> B([2 · Gather<br/>lockups · project files]) --> C([3 · Render<br/>the sheet])
  end
  subgraph judge [" "]
    direction LR
    D([4 · Crit<br/>nine checks]) --> E{{5 · Panel<br/>one tester per persona}} --> F([6 · Fix<br/>files · versions]) -.-> G([Report<br/>verdict · panel · limits])
  end
  prep --> judge

  classDef base fill:#fdfcfa,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef lead fill:#f1b82d,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef sky fill:#dce7f5,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  class A,B,D,F,G base;
  class E lead;
  class C sky;
  style prep fill:none,stroke:none;
  style judge fill:none,stroke:none;
```

## ✦ Levels and modes

| | `light` | `med` (default) | `high` |
|---|---|---|---|
| Crit | the sheet and the nine checks | the same | the same, with the vector's construction in detail |
| Panel | none | 3 personas | 5 personas, plus the description relay |
| What it fixes | the project's files | plus one-color, reversed and small versions | plus drawn proposals, never applied on its own |

```text
/brand-crit                                     level med, on the logo you are working on
/brand-crit light public/logo.svg
/brand-crit high brand/logo.svg --competitors brand/rivals
/brand-crit compare logo-a.svg logo-b.svg logo-c.svg
/brand-crit compare --before v1 brand/logo.svg  the logo in v1 against the new one
/brand-crit files                               only the project's logo files, icons and colors
```

In Codex it is `$brand-crit`. Other options: `--report-only`, `--no-questions`.

## ✦ The panel

| # | Persona | Uncovers |
|---|---|---|
| 1 | **The passerby**, a second in a delivery app or from a car | what reads at a glance, and what does not |
| 2 | **The typical customer**, about to choose this kind of business | whether it looks like what they are looking for |
| 3 | **The skeptic**, let down before by pretty packaging | what reads cheap, fake or trying too hard |
| 4 | **Tired eyes**, over 60, on a phone | what cannot be made out when small |
| 5 | **The outsider**, another country or language | readings and associations the locals miss |

They never see the SVG, the brief or the crit, only PNGs under neutral names. On `high`, each tester's description of the mark goes to a new subagent that never saw it and draws it: what survives is what people remember.

## ✦ The scripts

They only need Node. Playwright renders the PNGs.

```bash
node skills/brand-crit/scripts/sheet.mjs logo.svg,symbol.svg,logo-dark.svg --out sheet --name "Miga" --competitors rivals/
node skills/brand-crit/scripts/files.mjs path/to/project
node skills/brand-crit/scripts/icons.mjs symbol.svg --out public --background "#fbecd0"
```

`sheet.mjs` writes the sheet, one panel folder per version under a random letter, and the answer key beside them. `icons.mjs` renders favicon.ico, the touch icon and the manifest icons from the symbol, and prints the tags. `files.mjs` prints findings like these:

```text
| High   | The 1024×1024 iOS icon has an alpha channel. The App Store rejects it: export it without transparency. |
| High   | The web manifest says /icon-192.png is 192x192, but the file is 180×180. |
| Medium | The logo uses #1f5f4a and the styles use #1e5f4b, almost the same color (ΔE 0.6). Someone picked it by eye: make them one. |
| Low    | No maskable icon in the web manifest, so Android puts the icon on a white plate. |
```

## ✦ Install

<table>
<tr><td><b>skills CLI</b></td><td>

```bash
npx skills add wincrack07/brand-crit
```

</td></tr>
<tr><td><b>Manual</b></td><td>

Copy the `skills/brand-crit` folder into your agent's skills directory: `~/.claude/skills/`, `~/.codex/skills/` or `~/.agents/skills/`. To share it with a repository, into its `.claude/skills/` or `.agents/skills/`.

</td></tr>
</table>

**It also triggers on prompts like:**

> - *"Critique this logo."*
> - *"Does our app icon work?"*
> - *"Which of these three logo proposals should we pick?"*
> - *"Is the new logo better than the old one?"*
> - *«¿Qué tal mi marca?»*

The skill is written in English and works in the language of your audience: for a Spanish speaking one, the panel, its questions and the report are in Spanish.

<details>
<summary><b>Requirements</b></summary>

- Node 18 or later for the scripts. No packages.
- Playwright and Chromium to save the sheet as PNGs and to render icons. Without them, the agent opens the sheet in the browser it has and takes the screenshots there.
- For the panel, subagents that can see images: Claude Code (testers use `haiku`), Codex, or T3 Code with its delegation tools.

</details>

<details>
<summary><b>Notes and limitations</b></summary>

- A simple model is not your customers. The panel finds readings, associations and what is lost at small sizes. It does not measure what real people already recognize in a logo they have seen for years.
- The skill never says a logo is legally safe or that it infringes. It lists look-alikes and recommends a trademark search.
- Proposals it draws are sketches. The final mark is drawn by a designer.
- An image generator gives mood references, never a logo.

</details>

<details>
<summary><b>Files</b></summary>

```text
skills/brand-crit/
├── SKILL.md                  the flow, the nine checks and the report
├── agents/openai.yaml        name and description for Codex
├── scripts/
│   ├── sheet.mjs             renders the mark where it lives, and the panel's pictures
│   ├── files.mjs             checks the project's logo files, icons and brand colors
│   ├── icons.mjs             renders favicon.ico, the touch icon and the manifest icons
│   └── image-info.mjs        reads sizes, transparency and SVG contents without decoding
└── references/
    ├── crit.md               each check in detail, with sizes
    ├── tells.md              generic and AI-made tells, each with its fix
    ├── panel.md              personas, the brief, the relay and how to read answers
    ├── compare.md            proposals and rebrands, blind
    ├── files.md              what a product needs: favicons, app icons, manifest
    └── brief-es.md           the questions, personas and brief in Spanish
examples/miga/                the real run above: both versions, the sheet, icons, answers and report
test/                         node --test test/
```

</details>

---

<p align="center">
  <a href="https://juliosaldana.com"><img src="assets/made-by.png" width="56" alt="Julio Saldaña logo"></a><br>
  <sub>Made by <a href="https://juliosaldana.com"><b>Julio Saldaña</b></a> · <a href="LICENSE">MIT</a></sub>
</p>
