# Brand crit · Miga · level med

A made-up neighborhood bakery, with a first-draft logo written the way they often come out of a prompt. Everything here is invented: the brand, its competitors and their logos.

Brief: a neighborhood bakery in Panama City, sourdough and sandwich bread, open from 6 am · warm, generous, a little old-fashioned · Pan del Valle, La Espiga Dorada, Dulce Hogar · WhatsApp profile, delivery apps, the storefront sign, paper bags, receipts from the till · From: assumed for the example

Critiqued: [`before.svg`](before.svg) and its tile [`before-mark.svg`](before-mark.svg), vector, live text · Panel: 3 personas (passerby, regular customer, skeptic), Claude Haiku 5.5, launched with the Agent tool · Round 2: the proposal [`after.svg`](after.svg), same personas, new testers

## Verdict

**Rethink.** The first draft says "app", not "bakery". The panel only knew it was a bakery because of the tagline, which nobody can read at any real size, and it stands out among its neighbors because of a violet-pink gradient that belongs to a tech product. The one change that matters: a mark that shows bread on its own, at 16 px and in one ink.

## Nine checks · the first draft

| Check | Result | What I saw | Where |
|---|---|---|---|
| 1. Idea | fails | "A wheat sprig in a gradient tile." The category's cliché, inside the template of an app icon. Three of three described it as "una ramita con hojitas" | first look, panel 6 |
| 2. Fit | fails | Brief says warm and a little old-fashioned. The panel said "moderno", "un poco de app", "de agencia", "como una app o una tienda en internet, no como algo de barrio" | panel 2, 3, 5 |
| 3. Distinctiveness | weak | It stands out in the lineup, but for the gradient, not for anything about bread. All three paired the two wheat logos with each other | lineup, panel 9 and 10 |
| 4. Small sizes | fails | The sprig's stroke is 1.6 units in a 100-unit tile: at 16 px it is gone and the favicon is an orange square. The tagline is a gray smear in a 24 px header | pixels, sizes |
| 5. One color | fails | Black from its shape is a solid square: the drawing only exists in the gradient. On the thermal receipt the tile prints as a gray blob | one color, where it lives |
| 6. Silhouette | weak | Blurred, a rounded square. Could be any app | squint |
| 7. Construction | weak | The sprig's grains are seven loose ellipses of different angles, two sparkles float apart, the wordmark is spaced at 6 units in caps without optical correction | first look at 256 px |
| 8. Type and color | fails | Live text in Montserrat, which falls back to another font where it is not installed. Navy `MIGA` disappears on dark backgrounds. A violet-pink palette nobody would expect from a bakery | surfaces, where it lives |
| 9. Risks | weak | Generic, no look-alike found. Gradient tile with sparkles is the most common tell of a generated logo, which matters if the bakery wants to register it | tells |

Tells found: gradient tile with sparkles, the category's picture drawn like everyone draws it, tagline locked into the logo, the wordmark in the font of the moment in spaced capitals, no small version, no version for dark backgrounds.

## What the panel read · first draft against proposal

| Question | First draft | Proposal | Against the brief |
|---|---|---|---|
| What business | 3 of 3 bakery, because of the text: "según dice el texto" | 3 of 3 bakery, from the drawing: "por la rebanada de pan" | better: the mark says it, not the tagline |
| Three words | cálido ×2, moderno, alegre, bonito, limpio, "un poco de app" | cálido ×3, sencillo ×3, amigable, amable, tranquilo | better: warm, and "de barrio" twice |
| Price | normal, normal to expensive ×2 ("de agencia") | normal ×3 | better for a neighborhood bakery |
| Trust | yes ×2, the skeptic no | yes ×2, the skeptic no | same: "un logo no me dice qué hay detrás" |
| Reminds them of | wheat ×3, "app de celular", "brillitos", "cosmética" | pan de molde ×3 | better |
| Small | color and "una rayita blanca", no letters | the slice, the crust and the crumb, no letters | better |
| Look-alikes | the two wheat logos ×3 | the two wheat logos ×3 | same, never paired with Miga |
| Spot it | ×3, "el único con degradado" | ×3, "el único con rebanada de pan" | better: found for the right reason |

> *"El logo parece de app o de agencia más que de panadería."* Rogelio, the skeptic, round 1
>
> *"Es el que más rápido encuentro porque es el único con dibujo de pan."* Daniela, the passerby, round 2

Full answers, word for word: [`panel/answers.md`](panel/answers.md).

## Changes

| # | What to change | Why | Applied? |
|---|---|---|---|
| 1 | A new symbol: a slice of sandwich bread showing its crumb, "la miga", with a thick crust that survives at 16 px | checks 1, 2, 4, 5 | drawn as a proposal, [`after.svg`](after.svg) |
| 2 | The name in lowercase Fraunces Bold, a soft serif under the SIL Open Font License, converted to outlines | checks 2, 8 | yes, in the proposal |
| 3 | A small version with a thicker crust and two holes, for 16 to 32 px | check 4 | [`after-small.svg`](after-small.svg) |
| 4 | A one-color version where the crumb is a gap, and a reversed one for dark backgrounds | checks 5, 8 | [`after-one-color.svg`](after-one-color.svg), [`after-reversed.svg`](after-reversed.svg) |
| 5 | The tagline out of the logo, used only where it can be read | check 4 | yes |
| 6 | Two colors from the oven: crust `#b5602a` and crumb `#fbecd0`, with the name in `#3b2416` | checks 2, 8 | yes |
| 7 | The web icon set from the small version, on the crumb color | check 4 | [`icons/`](icons), made with `icons.mjs` |

Before and after, side by side, in every section: [`sheet/`](sheet).

## Not changed

- **"Un logo así lo puede hacer cualquiera"** (the skeptic, round 2): a bread slice is a common icon outside this lineup too. A designer should give it one detail only Miga has, like the crumb's holes drawn by hand instead of as ellipses. Needs a designer.
- **Trust** did not move. Two of three trust it, and the skeptic waits to taste the bread, with either logo. A logo cannot fix that, and it should not try to.
- **Trademark**: none of the drawings was searched. Before using the name and the mark, search the WIPO Global Brand Database and Panama's trademark office.

## Limits

- The panel is a simple model reading pictures, not customers of the bakery. Three testers per version is enough for a hint, not a measure.
- In round 1 the testers answered each part in a separate message and only the last one came back. They were asked to repeat answers 1 to 8 word for word. The brief now asks for all of them in the last message.
- The competitors are invented and drawn for the example, with live text in Georgia and Arial.
- The proposal is a sketch made in this run, to show the loop. The final mark is drawn by a designer.
