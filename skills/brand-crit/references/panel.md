# The panel

The panel tells you what strangers read in the mark at a glance. They are not designers, so their taste does not matter. Their reading does. A simple model that looks at a picture literally behaves a lot like a stranger: it names what it sees, not what the designer meant.

## The personas

Each persona uncovers a different problem. Give each one in full, with the real job, place and language from the brief.

1. **The passerby**: sees the mark for a second, on a phone in a delivery app, or on a sign from a moving car. Reports what they caught and what they missed.
2. **The typical customer**: the person the brief describes, about to choose this kind of business. Says whether it looks like what they are looking for.
3. **The skeptic**: compares before buying and has been let down by businesses that looked better than they were. Reports what reads cheap, fake or as trying too hard.
4. **Tired eyes**: over 60, sees things small on a phone. Reports what they cannot make out.
5. **The outsider**: from another country or language than the brand, like a tourist or a new neighbor. Reports readings and associations the locals miss.

On `med`, use 1, 2 and 3. On `high`, all five. If the brief's audience makes one impossible, like a business that never meets tourists, swap that character for one the user describes, and say so in the report.

**Which models.** If the session can reach several providers or accounts, as in T3 Code, ask the user which ones to use before launching, with the simple model you suggest for each. Spread the personas across them, since different models notice different things. In `compare`, keep each persona on the same model for every version, so a difference comes from the mark.

**How to launch.** In Claude Code, the Agent tool with `model: "haiku"`. In Codex, a subagent on the smallest model with low reasoning effort. In T3 Code, the session's own subagent tool when the model belongs to the same provider, or its delegate tool for another provider's model. Launch all testers at once, in parallel.

## What they see

`sheet.mjs` writes one folder per version, `panel/<letter>/`:

- `1.png`: the mark alone, at a medium size, on white.
- `2.png`: a browser tab, a phone home screen and avatars, at their real size, with the brand's name.
- `3.png`: the lineup with the competitors, numbered and shuffled. Only when there are competitors.

Give the tester the full paths of those PNGs and nothing else. Never the SVG, which a subagent reads as text with its file names, ids and colors. Never `sheet.html`, `key.json`, the brief or your crit. If a path says logo, old, new, final or the brand's name, copy the pictures to a neutral folder first.

In Claude Code the subagent opens each PNG with its Read tool. Elsewhere, attach the pictures or give the paths as that agent allows. A subagent that cannot see images cannot be a tester. Say so in the report and skip the panel, instead of describing the logo to it in words.

## The brief

Copy it and fill in the braces. Leave out the lines marked as optional when they do not apply.

```
The user asked for a first impression test of a few pictures, and you are one of the people asked.
You are {persona, in full}. Nobody explained anything to you, and there are no right answers.

Open the pictures one at a time, in order, and answer each part before you open the next one.
Look at each picture once, the way you would in passing, and answer with your first impression.
Answer as your persona, in {language of the audience}, in plain words. If you do not see something,
say so: that is a useful answer. Do not open any file other than these pictures.

Part 1. Open {path to 1.png}.
1. What kind of business do you think this is? What does it sell or do?
2. Three words for how it feels to you.
3. Does it look cheap, normal or expensive? What makes you say that?
4. Would you trust this business? Why or why not?
5. What does it remind you of? Do you see any shape, letter or word in it?
6. Describe it so that a friend who has never seen it could draw it.
7. (Optional, when it has a name) The business is called "{name}". Does the name go with the picture? Why?

Part 2. Open {path to 2.png}. The same business appears here, small, the way it would on a computer and a phone.
8. Did you find it right away? At that size, what can you make out: the shape, the colors, any letters?

Part 3. (Optional, with competitors) Open {path to 3.png}. These are several businesses of the same kind.
9. Which two look most alike? Give their numbers.
10. Is the business from before here? Which number? Was it easy to spot among the others?
11. Which one looks the most expensive, and which one the cheapest?

Write your answers as you go. Then, in your last message, put all of them together, numbered and
short, because only your last message reaches me. End with one sentence: what you would tell a friend
about this business from what you saw.
```

## The description relay

On `high`, after the testers answer, launch one more subagent per tester on the same simple model, which has never seen the mark:

```
Someone described a logo to you. You have never seen it. Draw it as a simple SVG with
viewBox="0 0 200 200" and flat colors, from this description only. Add letters only if the
description mentions them. Hand in only the SVG.

"{the tester's answer to question 6}"
```

Save each drawing, then render them beside the mark, for example with `sheet.mjs` taking the mark and the drawings as versions and `--no-shots`, and look at the surfaces section. What every drawing keeps is what people remember. What none of them keeps is a detail nobody notices.

## Reading the answers

Mark each version's letter from `key.json` only after reading every answer. Then compare:

| Question | Read it against | What it tells you |
|---|---|---|
| 1. Business | the brief's product | right, near, or wrong category |
| 2. Three words | the brief's feel words | close, neutral, or the opposite |
| 3. Price | where the brand sits | whether the mark says the right price |
| 4. Trust | | each reason not to trust is a finding to check |
| 5. Reminds them of | known marks and readings | any brand they name goes into the look-alikes, any awkward reading is a finding even once |
| 6. Description | the mark | what they mention first carries the mark, what nobody mentions is a dead detail |
| 7. Name | | why the name and the picture do or do not go together |
| 8. Small | the sizes section | what is lost when small |
| 9. Alike | the lineup key | if the brand is in a pair, distinctiveness is weak |
| 10. Spot it | the lineup key | a wrong number means it cannot be told apart |
| 11. Price | the brief | where it sits among its neighbors |

- What several personas say is real. One person's association is a hint, except a rude or awkward reading of a shape or the name, which counts even once.
- When the panel and your crit disagree, report both. A meaning you see and nobody on the panel sees is not in the mark.
- In the lineup, the testers already know the brand's mark from Part 1, so a fast spot proves little. A slow spot, or a wrong number, proves a lot.
- Write the panel's words in the report as they said them, in their language.
- Only a subagent's last message comes back. If a tester's answers stop at Part 3, ask that same tester to repeat its earlier answers word for word, without opening the pictures again, instead of launching a new one.
