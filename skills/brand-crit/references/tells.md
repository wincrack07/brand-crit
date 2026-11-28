# Generic and AI-made tells

Go through every group and note each tell you find, with the section of the sheet where it shows. Each line pairs the tell with its fix. A tell is not a verdict on its own: one cliché drawn with care can hold. Several together mean the mark says the category, not the brand.

## Generic shapes

- A swoosh or an orbit around the name or a globe → an idea from the business, or the wordmark alone
- Initials inside a circle, shield or hexagon and nothing else → a lettermark with a detail only this name has, or the full name as a wordmark
- The category's picture, drawn like everyone draws it: a tooth for dentists, a roof for real estate, a leaf for anything natural, a cross or a heart for health, a fork and knife for restaurants, a paw for pets, a shield for security, a chart arrow for finance, a gear for industry → keep the subject only if the drawing is the brand's own, or find the thing in the business nobody else shows
- A lightbulb for ideas, a puzzle piece for solutions, an infinity sign, a globe for "international", people holding hands in a circle for community → what the business actually does
- The first letter in a rounded square, the way a placeholder app icon looks → a symbol drawn for the brand
- Three dots, two overlapping circles, a check mark, a hexagon network → a shape with a reason
- A mark whose meaning only works once someone explains it → judge it as an abstract shape, and say so

## AI and template tells

- A gradient tile, usually violet to blue, with a sparkle or a glyph in white → a flat mark in one solid color
- A glossy orb, a gradient ball, a glow, a bevel, a reflection or a drop shadow on the mark → flat shapes, depth from nothing
- Letters that are almost letters, strokes that merge or split where they should not, a shape that should be symmetric and is not quite, stroke ends that differ → signs of a generated image. Redraw it as vector from the idea, and say so in risks
- A whole illustration, scene or shaded mascot as the logo, which becomes mush below 64 px → one element from it as the symbol, the illustration kept for larger places
- The mark on a white, gray or checkerboard box instead of a transparent background, a halo of light pixels around the edges from a bad cutout, or blocky JPEG noise → a vector with a transparent background
- A picture pasted inside an SVG, or an SVG traced from a PNG with hundreds of points and wobbly curves → a real redraw
- The wordmark typed in the font of the moment in bold capitals with nothing changed → spacing adjusted by eye and one detail drawn for this name
- A sparkle, a brain, a circuit, a robot or a neural network for anything with AI → what the product makes or does
- A tagline locked into the logo at a size that cannot be read in a header → the tagline set apart, used only where it can be read
- Each part in another color "to be playful" → one or two colors
- The mark only ever shown in mockups, embossed on paper or on a glass wall → judge it flat, at real sizes, in the sheet

## System tells

- No small version, so the favicon is the full logo shrunk to a smudge → a simplified symbol for 16 to 32 px
- No reversed version, so the dark mode header shows a dark logo on dark → a version for dark backgrounds
- Brand colors that drift: the logo's green, the site's green and the app's green are three slightly different greens → one value per color, in the tokens
- Three files called logo, logo-final and logo-final-2 in use in different places → one source per lockup, the rest removed

`files.mjs` finds the system tells in a repository.
