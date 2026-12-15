# The Hollow Creek story archive

**This folder is the complete, permanent record of the Hollow Creek story**, every act, down to the smallest details: who is in it, what everyone says, every note, every radio line, every customer and their tell, every cutscene and card, every branch, every ending and cliffhanger, every twist, every date, and every decision Bobby Heard made along the way. It was assembled on Dec 14, 2026 from the repo's docs, the in-game code and data, the git history and PR bodies, and the notes of Bobby's conversations with Malik, his team lead. It is public by Bobby's choice and **contains every spoiler**.

*Hollow Creek* is a three.js horror game by Bobby Heard (**Bobbybangerr / Bangerr**). You are a night clerk at the Route 9 Gas-N-Go in the small, mostly Black Southern town of Hollow Creek, in October 2005. Live at https://grave-shift-3d.vercel.app. Source and docs: https://github.com/bobbybanger/HollowCreek.

## Start here (a newcomer's path)

1. **The one-paragraph story.** A night clerk takes a job nobody wants. The station has stayed open every night since 1971 because something under the town keeps accounts, and the families who live there have learned, quietly, to keep the same hours, paint their doors blue, leave the broom straws-up, and never dig. In October 1968 a clerk named Dennis Albright locked the doors and killed the lights; seven people were lost. In October 2005 you kept your first full week, and something that looks exactly like you has started to keep it for you. Over Acts I–III the clerk learns what is under the old foundation, who keeps count, and whose name is the seventh; Act IV (unwritten) asks whether the clerk is still a person or only a shift.
2. **Read the world:** [HISTORY.md](HISTORY.md) (the slavery-era and town history, handled with gravity, plus the story charter), then [CREATURES.md](CREATURES.md).
3. **Meet the people:** [CHARACTERS.md](CHARACTERS.md); the places: [LOCATIONS.md](LOCATIONS.md); the objects and habits: [ITEMS-AND-RULES.md](ITEMS-AND-RULES.md).
4. **Read the acts in order:** [ACT1.md](ACT1.md) → [ACT2.md](ACT2.md) → [ACT3.md](ACT3.md) → [ACT4-HOOKS.md](ACT4-HOOKS.md).
5. **Check the answers:** [MYSTERIES.md](MYSTERIES.md) (what is answered, where, and what is still open), [TIMELINE.md](TIMELINE.md) (every date), [DECISIONS.md](DECISIONS.md) (every decision and approval from Bobby, with dates).

## What is in this folder

| File | What it is |
|---|---|
| [README.md](README.md) | This index, the status table and the known source conflicts |
| [ACT1.md](ACT1.md) | **Act I "The Margin"** (Mon Oct 24 – Fri Oct 28, 2005). Built, live. As-built beats, notes, cutscenes, the SHIFT CHANGE cliffhanger and every ending, the ledger and flags, plus the verbatim design bible |
| [ACT1-CUSTOMERS-AND-EVENTS.md](ACT1-CUSTOMERS-AND-EVENTS.md) | All 31 Act I customers (13 monsters) with appearance, greeting, answers, purchase, tells and camera captions, and all 18 night events, verbatim from data/customers3d.json |
| [ACT2.md](ACT2.md) | **Act II "The Weekend Off"** (Sat Oct 29 – Mon Oct 31, 2005). Built, live. Hour-by-hour weekend, the three twists, THE THIN POINT as built, flags, notes 7–14, radio, H5–H8, the build history, the verbatim design bible, and the full in-game script (every townsperson's lines) |
| [ACT3.md](ACT3.md) | **Act III "Below the Line"** (Tue Nov 1 – Sat Nov 5, 2005). Written, **not built**. Chapter summary, cast, notes 15–22, H9–H12 (not yet reviewed), the cliffhanger "THE NAME ON THE CLOCK", branches, plus the verbatim design bible |
| [ACT4-HOOKS.md](ACT4-HOOKS.md) | Act IV is **not written**; every hook, constraint and open question it inherits |
| [CHARACTERS.md](CHARACTERS.md) | Every named person: role, age, family ties, acts |
| [LOCATIONS.md](LOCATIONS.md) | The valley and the line, the station, the ridge house, Main Street, the diner, Mt. Zion, the creek and foundation |
| [ITEMS-AND-RULES.md](ITEMS-AND-RULES.md) | The plate, the broom, haint blue, salt, the canopy, the till, the clock and cards, payroll, the record book and debt, the notes, radio, "Cool Water," knocks |
| [HISTORY.md](HISTORY.md) | The charter; 1820s–1860s, 1831, 1847, 1853, 1866–67, 1958, 1968, 1971; H1–H12 and their approval status |
| [TIMELINE.md](TIMELINE.md) | Every dated event across all eras, and the production timeline |
| [MYSTERIES.md](MYSTERIES.md) | 25 questions: where planted, answered, still open |
| [DECISIONS.md](DECISIONS.md) | Every decision and approval, with dates and sources |
| [CREATURES.md](CREATURES.md) | The Hollow's creatures from the lore, how each shows up in each act, and the 17 monster archetypes |

Older docs still in the repo and still valid: [../STORY-BIBLE.md](../STORY-BIBLE.md) (the original single-file bible: lore + Acts I–III), [../LORE.md](../LORE.md) and [../LOCKED-PLAN.md](../LOCKED-PLAN.md) (saved verbatim from Bobby's Dec 4, 2026 message), [../STORY.md](../STORY.md), [../ACT2.md](../ACT2.md), [../ACT3.md](../ACT3.md), [../ACT2-BUILD-SPEC.md](../ACT2-BUILD-SPEC.md), [../BUILD-ORDER.md](../BUILD-ORDER.md), [../PHASE1-SPEC.md](../PHASE1-SPEC.md), [../TRAILER.md](../TRAILER.md), [../CHANGELOG.md](../CHANGELOG.md), [../../CREDITS.md](../../CREDITS.md) and the progress logs in [../dev-logs/](../dev-logs/). The act files here embed verbatim snapshots of the design bibles (marked as snapshots) so each act is complete on its own.

## Status at a glance (Dec 14, 2026)

| Act | Title | Dates in the story | Written | Built and live | History texts |
|---|---|---|---|---|---|
| I | The Margin | Mon Oct 24 – Fri Oct 28, 2005 | yes | yes (Dec 4–5, 2026) | H1–H4 approved Dec 4, shipped |
| II | The Weekend Off | Sat Oct 29 – Mon Oct 31, 2005 | yes | yes (Part One Dec 7; complete Dec 14) | H5–H8 approved Dec 14, shipped |
| III | Below the Line | Tue Nov 1 – Sat Nov 5, 2005 | yes (design) | **no**; build spec merged (PR #12): [../ACT3-BUILD-SPEC.md](../ACT3-BUILD-SPEC.md) | H9–H12 drafted, **awaiting Bobby's review** |
| IV | (untitled) | after Sat Nov 5, 2005 | **no**, hooks only | no | — |

## Rules of this archive

- **Don't make up canon.** Everything here comes from the docs, the code and data, the git history, PR bodies and recorded decisions. Where sources disagree, the **as-built / latest** version is recorded and the disagreement is noted below.
- **(D)** marks design that is not built. **As built** means it is in the shipped game. Where as-built and design differ, as-built wins.
- Quotes of in-game text are verbatim, including punctuation, from the files named beside them (js/story.js, js/town/weekend.js, js/town/late.js, data/*.json, index.html).

## Known conflicts between sources

These are real inconsistencies across the repo. Each lists the sources and which version this archive follows. None is resolved by editing canon; they are recorded for Bobby's call.

1. **RESOLVED (Dec 14, 2026, 7:24 PM ET): Georgia is canon.** Bobby confirmed Georgia; every in-game Kentucky/Harlan County string was replaced (full log: docs/dev-logs/CREATURES-BATCH1.md, Georgia section). Original note: **Where is Hollow Creek, Georgia or Kentucky?** The lore (docs/LORE.md, Bobby's own message) and the memory of his Dec 4 approval say rural **Georgia**. In the game data (data/customers3d.json meta: "Route 9 Gas-N-Go, Hollow Creek, Kentucky") and in Walter Hale's lines ("Got a map of Kentucky?", "Lexington. A sales convention.") it is **Kentucky**. This archive follows the lore (Georgia) as canon and flags the in-game strings as unreconciled.
2. **Mt. Zion's denomination.** Act I and the lore: "Mt. Zion Missionary Baptist" and "the main Baptist church" (the bulletin, Deacon Alvin). As built in Act II: the sign, the program and the 1170 radio say **"Mt. Zion A.M.E."**. This archive records the as-built (A.M.E.) for Act II and flags it.
3. **Earl Dukes's age.** The bible: 71, clerk 1974–2003. The Act I customer file (data/customers3d.json, original art notes): "Stocky Black man in his late fifties." As-built text for the customer is the late-fifties description; the bible's 71 is used for the character.
4. **Who carried the letters (Act II twist 3).** docs/ACT2.md ("As built") says Bernie "carried Mrs. Albright's Sunday letters to the post office." The code (data/town-npcs.json, Bernie's h4) says every Sunday in '68 there was a letter "addressed to Dayton, in his hand," and "I put them in the box." This archive follows the code: the letters were Dennis's (the copy's) letters to Dayton.
5. **"Silas Luke."** docs/ACT2.md says "Silas Luke kept Albright on the books until Christmas." The code (Mr. Luke's call): "In '68 Daddy carried Dennis Albright on the books till Christmas." Daddy = **Silas Hargrove**, Mr. Luke's father. Follows the code.
6. **The station's owner in 1968 vs 1971.** The lore says the chain failed in 1971 and "a local owner connected to one of the Black station families bought it." The Act I bible has Silas and Lucius Hargrove restoring the old routines at the station already in 1968. The relationship (managers, family owners before 1971) is not stated.
7. **Act I cliffhanger design vs as-built.** The design has a ledger-keyed copy accuracy split, "Cool Water" under the exhale, and two Bernie variants (bossServed, uneaten plate); as built, the wrong-detail caption keys off mistakes/served counters, the exhale uses low tones and noise, and the Bernie variants are not coded. See [ACT1.md](ACT1.md).
8. **The Thin Point.** Design: Boone says "looked fine" for high copy accuracy; as built the threshold is 0.5. Design: with `ruthPushed` "no Bernie line in step 3"; as built Bernie says "Baby, you home?" and hangs up. Design: trunk-or-treat at 3:00; as built 2:30–5:30 PM (the sign says "TRUNK-OR-TREAT 3:00").
9. **The Gentleman arrives** "after 4:00" in the Act I design; the data says 3:45 AM.
10. **The Act II design lists Red Mooney and Sol Reyes buying from the Second Shift** (Saturday night, through the glass); that cameo is not in the code.
11. **Part One card.** Dec 7 (PR #4) ended Saturday on "END OF ACT II, PART ONE — Saturday, October 29, 2005" with a Part Two teaser; as built since M5 the card's CONTINUE button starts Sunday at 8:10 AM, and the weekend now runs through Halloween night.
12. **Pew rows.** The M5 log and PR #7 say 10 rows of pews; a later progress report to Bobby mentioned 20. This archive uses the log (10 rows).
13. **Number of Act I note ids.** The design numbers notes 1–6 plus H1–H4; the code has nine note objects with ids n1a–n5a. Mapped in [ACT1.md](ACT1.md) section 4.

## Provenance and how to update this folder

Generated Dec 14, 2026, from commit 9554e87 (main) of bobbybanger/HollowCreek. The verbatim appendices were extracted by script from the files named beside each; if the game's text changes, re-extract and update. The "design bible" snapshots in the act files are copies of docs/STORY.md, docs/ACT2.md and docs/ACT3.md; if those change, update the snapshots too. Add new decisions to [DECISIONS.md](DECISIONS.md) with a date, and move answered questions in [MYSTERIES.md](MYSTERIES.md).
