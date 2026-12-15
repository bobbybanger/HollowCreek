# HOLLOW CREEK — Implementation handoff (start here)

Written Dec 14, 2026 (ET) for the second Grok Bot account that will continue the game. **Everything you need is in the repo.** You have no access to the earlier chat; where a decision belongs to Bobby, this folder says so explicitly. Do not guess at canon: read the sources listed below.

## 1. Reading order
1. This file (rules, state, plan).
2. [CODE-MAP.md](CODE-MAP.md) — how the code is laid out.
3. [TESTING.md](TESTING.md) — quality bar, suites, ship process.
4. [DOCUMENTATION-STANDARD.md](DOCUMENTATION-STANDARD.md) — what every change must document.
5. Work-item docs: [ACT3-REMAINING.md](ACT3-REMAINING.md) (pointer to the Act III spec/story), [CHARACTER-FIXES.md](CHARACTER-FIXES.md), [MECHANICS-POLISH.md](MECHANICS-POLISH.md), [PERFORMANCE.md](PERFORMANCE.md), [CREATURES.md](CREATURES.md), [ASSETS.md](ASSETS.md).
6. Story: [docs/story/README.md](../story/README.md) (archive, 13 known source conflicts), [docs/ACT3-BUILD-SPEC.md](../ACT3-BUILD-SPEC.md), [docs/ACT3.md](../ACT3.md), [docs/LORE.md](../LORE.md) (locked lore).

## 2. Current state (Dec 14, 2026)
- **Live:** https://grave-shift-3d.vercel.app (Vercel project `hollowcreek`, team `team_SpIYU1YistISmITeZLnFlzH0`, free tier). Repo: https://github.com/bobbybanger/HollowCreek (owner bobbybanger).
- **Act I "The Margin"** (5 nights at the Route 9 station, Oct 2005): live, complete.
- **Act II "The Weekend Off"** (Sat–Mon town, Mt. Zion, the creek, THE THIN POINT, END OF ACT II): live, complete; H5–H8 approved canon.
- **Act III "Below the Line"** (Tue Nov 1 – Sat Nov 5, 2005): **hidden from players behind test mode** (`?test`). Built: M1 (Tuesday night, Ray, payroll-envelope cash choice, Bernie line 1), M2 (Wednesday night, Toll Man, Quiet Accounting, Second Shift, habits, Miss Dess's cake, Bernie line 2, tools/qa), M3 (walkable Tue/Wed days, records room with Judith Boone Tate and Ray, 1853 map, 1968 form, letters, notes 16–18, H9 gate via "Show them").
- **Git:** `main` = 979bb0a (M2, PR #15). PR #16 (M3, branch `cursor/act3-m3-records`, bf9f820) is **open, awaiting Bobby's merge approval**; M3 is deployed to production (hidden). This handoff branch (`cursor/act3-handoff-plan`) is based on M3, so it contains #16's commits.
- **Production deploy:** the M3 build is live in production (hidden). Its deploy id is not yet written in the repo: look up the current production deploy of project hollowcreek in Vercel and add it to docs/dev-logs/ACT3-M3-PROGRESS.md. The recorded rollback for M3 is the M2 deploy dpl_HgYzNxFQ7UNJ9JA1yJ1JL5W4yqpD.
- **Act IV "What Stays Put"**: title approved; **not written**. Do not write it.
- **Approved canon:** H5–H12 as written; H10 uses the 11-name list (Peter, Sabra, Hester, Cato, Dinah, Moses, Rhody, Abram, Phillis, Isaac, Mourning); the hymn; Odom's lines; church sign "EST. 1867"; FULL Act III (no Lite cut); Bernie voice lines 3–4 via ElevenLabs (Bobby's Starter plan), voice Kelli LaShae.

## 3. Rules (always)
1. **Free and open-source tools only; free hosting only** (Vercel free tier). No paid assets or services beyond Bobby's existing ElevenLabs Starter plan.
2. **Quality bar "to perfection, no errors":** 0 console errors and 0 404s on desktop 1280x800 and phones 390x844 and 844x390 at `?q=low`; no clipping/overlaps; smooth on phones. Details: TESTING.md.
3. **Ship after each milestone:** release folder → record rollback deploy → prod deploy → verify live files (sha1) → PR → **merge only with Bobby's approval** → docs.
4. **Never** touch or merge PR #3. **Never** use or promote deploy `dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ`.
5. **Act III stays hidden** from players until M7.
6. **Everything goes to GitHub:** code, README progress table, docs/CHANGELOG.md, docs/story/ (every story detail, however small), dev logs. See DOCUMENTATION-STANDARD.md.
7. **Tone:** dread, history, twists, horror, existential dread. The slavery-era history is treated with gravity and respect, never as a cheap scare. Charter: docs/ACT3.md §0 and docs/story/HISTORY.md. The enslaved dead are never monsters.
8. **Bobby must approve before ship:** the narration of what's under the foundation; the register/quilt captions; Bernie lines 3–4 text; the creature roster (all of CREATURES.md is proposed canon). Mark drafts "DRAFT — REQUIRES BOBBY'S APPROVAL BEFORE SHIP".
9. **Usage:** Bobby's plan has a weekly usage limit (resets Fridays ~1:28 AM ET). Size each task before starting; when the limit is close, stop adding features, make sure everything works, and end on a polished state. Report % spent per milestone in the dev log.

## 4. Work items, dependencies and estimates
Estimates are percentage points of one weekly usage limit (calibrated on Act II/III actuals: a milestone that builds a new system ≈ 9%; content on existing systems ≈ 3–8%).

| ID | Work item | Doc | Depends on | Estimate |
|---|---|---|---|---|
| A | Act III M4–M7 | ACT3-REMAINING.md → ACT3-BUILD-SPEC.md | PR #16 merged (or branch from it) | 19–27% |
| B | Character fixes (beards, head spin, glitch sweep) | CHARACTER-FIXES.md | — | 3–5% |
| C | Mechanics polish | MECHANICS-POLISH.md | — (C §4/§9 integrate with E) | 6–10% |
| D | Performance pass | PERFORMANCE.md | — (do before E/F add load) | 5–8% |
| E | Creature systems (registry, planner/fairness, conceal/reveal state machine, reveal kit, dialogue pools) | CREATURES.md §2–§4, §7–§9 | B (head fix must not erase Wrong Angle logic), D (prewarm) | 3–4% (systems) + 5–8% (reveal kit/true forms) |
| F | Creature roster batches A/B/C (27 types) | CREATURES.md §5, §10 | E; Bobby approves roster | 9–16% (≈0.5–0.8% per type) |
| G | Docs upkeep | DOCUMENTATION-STANDARD.md | every item | inside each estimate |

Totals: creatures (E+F) 17–28% (= roster 12–20% + concealment/reveal 7–12% from the earlier estimate, minus shared overlap); polish 6–10%; performance 5–8%; character fixes 3–5%; Act III 19–27%. **All of it ≈ 50–78%, i.e. about two weekly limits.**

## 5. Recommended sequence
1. **Week 1:** B (character fixes) → D steps 1–4 (station merge, instancing, CCTV) → C §1–§3 (camera, conversations, logs) → Act III M4.
2. **Week 2:** E (creature systems, behind test mode; port 17 archetypes with zero visible change) → Act III M5 → creature Batch A (8 types) → C §4–§9.
3. **Week 3:** Act III M6 → M7 (enable Act III) → creature Batch B → D remaining → Batch C (Act III–tied creatures, only after Act III ships and Bobby approves).
Rule of thumb: polish and shared systems first, then creatures in batches of 6–8, interleaved with finishing Act III. Never leave main broken; each step is a separate PR with its own tests.

## 6. Things Bobby still needs to decide (collect his answers in docs/story/DECISIONS.md)
- Approve the creature roster (CREATURES.md §12), incl. The Slipped Skin (replaces "Skinwalker", for cultural reasons), The Haint framing, The Child.
- Creature reveals in Act III Story mode, or Endless/Graveyard only until Act III ships (recommended: the latter for new Act III–tied types).
- "Accuse in town" mechanic (yes/no).
- Foundation narration, register/quilt captions, Bernie lines 3–4 text (before ship).
- Optional: the 13 source conflicts in docs/story/README.md (e.g. Georgia vs Kentucky strings in data/customers3d.json — the lore says Georgia; the data says Kentucky/Harlan County; Mt. Zion Baptist vs A.M.E.).
- Whether the CAM 01/REC camcorder overlay should stay in town scenes (it is the approved look; it shows in Act II and Act III towns).

## 7. Files in this folder
| File | One line |
|---|---|
| README.md | This master plan: state, rules, estimates, sequence, decisions |
| ACT3-REMAINING.md | Short pointer: M4–M7 summary, sources of truth, approval items |
| CREATURES.md | 27-type creature bible, distortion kit, concealment/reveal state machine, randomization + fairness, dialogue variation, schemas, architecture |
| CHARACTER-FIXES.md | Beard rebuild, head-spin root causes and fix, body turning, NPC glitch sweep |
| MECHANICS-POLISH.md | Input/feel targets with ms values, approaches and acceptance tests |
| PERFORMANCE.md | 60 fps / 30 fps floor plan, budgets, mobile and desktop steps |
| CODE-MAP.md | Repo and js/ layout, systems, state, data formats, run locally |
| ASSETS.md | Budgets, needed assets, generated inventory |
| TESTING.md | Quality bar, suites (existing + new), regression matrix, ship process |
| DOCUMENTATION-STANDARD.md | Required docs per change, templates, PR checklist |
