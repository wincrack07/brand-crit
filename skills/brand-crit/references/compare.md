# Compare versions

Read this with `compare` (`comparar`), when the user wants to choose between logo proposals, or to know whether a new logo is better than the one it replaces.

## What is compared

- **Proposals**: two or more files the user names. None is the original.
- **A rebrand**: the old logo against the new one. The old one is what `--before` (`--antes`) names: a file, a URL, or a commit with the path of the logo in it. Take a file out of a commit with `git show <commit>:<path> > <scratch folder>/<neutral name>`, never by switching branches or stashing in the user's checkout.
- Compare like with like: full lockup with full lockup, symbol with symbol. If one version lacks a lockup the other has, that is a finding.

## Same conditions

- Every version goes through one run of `sheet.mjs`, so they share the sizes, surfaces, brand color and competitors. Pass each version as its own argument, with its symbol after a comma when it has one.
- `sheet.mjs` gives each version a random letter and its own panel folder, and writes which is which only in `key.json`. Read the key after reading the answers.
- The same brief, personas, questions and competitors for every version, and each persona on the same model for every version.

## The crit, side by side

Run the nine checks on each version and put them in one table, with one verdict per check: **better**, **same** or **worse**. Look at each section of the sheet across versions, row against row, before writing.

## The panel, one version per tester

- When the panel already saw one version in this session, with the same personas, models, questions and competitors, keep those answers and launch testers only for the versions not seen yet.
- Launch each persona once per version, all in parallel. Each tester sees only their version's folder and does not know another exists. Someone who already saw one version reads the second one with the first in mind.
- Compare question by question: the business they guessed, the three words against the feel, the price, the look-alikes, what survived at small sizes, and whether they could spot it in the lineup.
- One tester per persona and version is little. A difference in one persona is a hint, and the same difference across several is a finding.

## A rebrand

- **What the new version loses goes first**: a check that was better in the old one, a feel word that moved the wrong way, a size where it stopped reading.
- **Recognition.** People who already know the old logo recognize it, and the panel cannot measure that. Say it in the limits. When the old mark has years of use, recommend keeping something people recognize, like the color, a shape or the way the name is set, unless the brief says the break is the point.
- **The new version's files.** Run `files.mjs` after the new logo is in the repository, to catch places still using the old one.

## Report

```
# Brand crit · compare · {brand} · level {level}
Versions: {A: file, B: file} · Original: {which one, or "proposals"} · Panel: {n personas per version, their models}
Brief: {four lines}

## Verdict
{Which one to use, or what to take from each, and what the new one loses.}

## Check by check
| Check | {A} | {B} | Verdict |
| 1. Idea | {…} | {…} | {better / same / worse} |

## What the panel read
| Question | {A} | {B} |
| Business | {…} | {…} |

## What the new version loses
- {…}

## Limits
- {recognition of the old logo not measured; one tester per persona and version; where the competitors came from}
```
