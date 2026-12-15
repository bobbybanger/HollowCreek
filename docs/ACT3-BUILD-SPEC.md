# HOLLOW CREEK — Act III build spec: "Below the Line"

Status: **approved plan (Dec 14, 2026, 3:26 PM ET): full act.** M1 is built (see section 11 M1). Based on `main` @ `9554e87` (Act II complete and live; H7 and H8 final). Story canon: `docs/ACT3.md` (Tue Nov 1 – Sat Nov 5, 2005) and the Act III part of `docs/STORY-BIBLE.md`. Style follows `docs/ACT2-BUILD-SPEC.md`. Written Dec 14, 2026 (ET).

**Size unit.** Every milestone has an estimated **weekly-usage % range** (percentage points of the weekly limit, low–high). The low end assumes the Act II patterns carry over cleanly. The high end assumes a screenshot-and-fix loop on new art or on phone perf.

**Calibration (what Act II actually cost).** M3 (Main Street, the NPC talk system) 9.7%. M4 (diner) 8.6%. M5 (Mt. Zion, choir) 8.9%. M6, M7 and M8 together about 10%. The pattern: the first milestone that builds a new system costs about 9%. Once the zone, NPC and beat machinery exist, a new zone or set piece is cheaper. Act III reuses that machinery, but it adds four full night shifts, which Act II did not have.

---

## 0. One-paragraph summary
Act II built the town (seven zones, ~40 named NPCs, the weekend clock, the Records, the Thin Point). Act III needs both halves of the game at once: **four required night shifts at the station (Tue–Fri)** and **four town days** that matter (the county records room, the church register and quilt, the foundation at the line). The shift loop (`game.js` / `story.js`) is hard-wired to nights 1–5, so the first job is to generalize it to an "act" with its own night list. Everything else is content on existing systems: new data files (`data/story3.json`, additions to `data/town-npcs.json` and `data/customers3d.json`), two small new interiors, one set-piece variant of the creek zone, a skippable cliffhanger on the Act II pattern, and an Act IV "Coming Soon" screen.

---

## 1. What already exists (verified against main)

| Need | Existing piece | Notes for Act III |
|---|---|---|
| Town zones | `js/town/weekend.js` (1449 lines), `zones.js`, `mainstreet.js`, `diner.js`, `church.js`, `creek.js`, `late.js` (the Sunday-night and Monday module) | Zones: house, road, main, diner, church, creek, lot. Reuse all. Add 2 small interiors. |
| Day/night calendar | `Weekend.day` returns sat/sun/mon; HUD day/date; sky via `skyAt` and a day preset | Extend to tue–fri. |
| NPC talk system | `js/town/npcs.js` + `data/town-npcs.json` (lines with `once`, `req`, `h` history refs, `ask`/`pick` choices) | Add Judith, Corinne, Mother Ruth (fuller), Ray in the station. |
| History gate | `hist(id)` reads `history.hN.reviewed`; `tools/release.sh` blanks any unreviewed text | H9–H12 ship as `reviewed:false` until Bobby signs off (see `docs/ACT3-REVIEW.md`). |
| Station night loop | `Game.startNight(n)`, `G.cfg = D.nights.find(...)`, customers in `data/customers3d.json` (5 nights, 31 customers, 18 events), `Story` beats keyed `n, at, kind` | **Hard-coded to 1–5**: `day(n)` clamps 1..5, `last = G.night >= 5`, report shows "SHIFTS KEPT x/5". Must be generalized (M1). |
| Records | `Ledger.d.act2` (debt 0..6, `copyAccuracy`, flags, notes 7–14) and the **handoff** `Ledger.d.act2.act3` written by `finishAct2()` | Act III reads it and opens `Ledger.d.act3`. |
| Cliffhanger machinery | `#cliff` overlay, `cliffMonday()`, grayscale stills, camera overrides, SKIP | Template for "THE NAME ON THE CLOCK". |
| End screens | `#act2-end`, `#act3-soon` and their wiring (BACK TO TITLE / REPLAY …) | Template for `#act3-end` and `#act4-soon`. |
| Creatures | Second Shift clone, Echo Trucker, Static Man, Plat-Eye, Rider, Shelf Crawler, Cold Caller (archetypes in `data/monsters.json`, 8 rigs in `p2rt.js`) | The Toll Man (Quiet Accounting) is the one new archetype; it reuses a rig. |
| Foundation | `creek.js`: frost margin, foundation walls, eleven bare places, chimney, doorsill, warm ground | Friday's set piece is a variant of this zone, not a new one. |
| Perf tooling | `perfz.js` (draw calls, triangles, shader programs per zone) | Town zones are 27–89 draw calls on phone/low. The station lot is **424–859** (Act I's scene plus CCTV). See risk P1. |
| Voice | 11 Bernie clips (ElevenLabs), `mtzion-hymn.mp3` | Everything else is text captions. |

**Test harness note.** The Playwright suites (`lib.js`, `regress.js`, `mn1.js`, `fm.js`, `uid.js`, `perfz.js` …) live outside the repo at `/workspace/hollowcreek-m3-test` on the box. M1 copies them into `tools/qa/` so they survive a box replacement.

---

## 2. Gaps, in order of how much they block

1. **The shift loop only knows nights 1–5.** `DAYS` has 5 entries, `day(n)` clamps to 1..5, `customers3d.json` has 5 nights, the report's "SHIFTS KEPT" is out of 5, and "last night" means `night >= 5` (it runs the Act I ending). Act III needs act-scoped nights (e.g. nights 6–9 with Act III dates Nov 1–4), their own customers, events, beats, sky settings, and its own "last night".
2. **No handoff consumer.** Act II writes `act2.act3` (flags, debt, notes, copyAccuracy, the cliff location, Bernie and knock flags). Nothing reads it yet.
3. **Debt model.** Act II debt is 0..6. Act III uses 0..10 with new thresholds (≥6 face-lag, ≥8 the Second Shift transacts while you stand on the floor).
4. **Required-shift clock.** Tue–Fri: clock in by 10:00 PM or the Second Shift is already working. Days are 8 AM–6 PM; sleeping some of the day, or carrying exhaustion.
5. **New interiors:** the county clerk's records room (Wed) and Mt. Zion's side room (Thu).
6. **New characters:** Judith Boone Tate and Corinne Shorter Bell (plus a fuller Mother Ruth and Ray in the station).
7. **Station-side systems:** Quiet Accounting (short ticket, a chore marked done, pay short), habit bonuses (salt line, refusal, broom delay), the Toll Man.
8. **Readable records:** 1853 map, ledger pages, 1968 form, Mrs. Albright's letters, the older register, the quilt. All original 2D props opened in the existing sheet viewer.
9. **Friday's set piece at the line and the Saturday-dawn cliffhanger.**
10. **Act IV "Coming Soon", the act3 save, the Act IV handoff.**

---

## 3. Architecture

### 3.1 Act-scoped shifts
Introduce an `ACTS` table: `{ act:1, nights:[1..5] }`, `{ act:3, nights:[6..9], dates:['Tue Nov 1','Wed Nov 2','Thu Nov 3','Fri Nov 4'] }`. `Game` asks `ACTS` for the night config, the sky/fog, "is this the last night of the act", and the end-of-act handler (`act1End` vs `act3End`). Act I behavior is unchanged: the Act I regression must pass untouched. The report line becomes "SHIFTS KEPT" counting across acts (Act II ended on **7**; Tue–Fri raise it to 8, 9, 10, 11 unless a night is lost).

### 3.2 Calendar
Extend the weekend day model to `tue` `wed` `thu` `fri` and add a **day/night loop**: day in town (8:00 AM–6:00 PM, free walking, beats by day and time), dusk, **go to work** (the lot zone becomes "clock in", not "ALREADY IN"), the night shift, the dawn report, then the next day. Sleep during the day trades time for Sanity. Skipping sleep adds an "exhausted" state (three states from the Act II spec: rested, grey, broken).

### 3.3 Data
- `data/story3.json`: day beats and night beats (same schema as `story2.json`, plus `kind: ledger|register|quilt|card`).
- `data/customers3d.json`: add `nights` 6–9 and the ~24 Act III customers (about 17 reused Act I ids with new lines or tells, plus the new ones: Corinne Bell, the Toll Man, a Shelf Crawler variant, a Cold Caller variant, Ray in person).
- `data/town-npcs.json`: Judith, Corinne, Ruth (register scene), Ray (day), Tyler, Andre, Tamika, Alvin, Earl, Dess variants, with `req` expressions on the Act II flags.
- `data/story3.json` history entries `h9`–`h12` with `reviewed:false` until approved.

### 3.4 Save
- Namespaced `Ledger.d.act3` (additive; Act I and II data untouched; Forget-me wipes all): `{ night, debt (0..10), copyAccuracy, notes:[15..22], flags:{ruthShowed, boonesWrote, dug, tylerStopped, tylerLoose, daleHesitated, checkCashed, act3Complete}, slept, fed, handoff:<copy of act2.act3> }`.
- The Act IV handoff is written the same way as the Act II one: into `Ledger.d.act3.act4` (the save repair code in `save.js` drops unknown top-level fields, which is why the Act II handoff lives inside the Act II namespace).
- Replay: "Replay Act III" resets `act3` from the saved `handoff`. "Replay the weekend" and "Replay Halloween" keep working.

### 3.5 Debt and copy accuracy (from the bible)
Debt +1 missed shift, +0.5 per broken routine, +2 digging, −0.25 per kept night, range 0..10. At ≥6 the CAM 2 face lags. At ≥8 the Second Shift transacts with customers while you stand on the floor. Act II's debt (0..6) carries in unchanged.

---

## 4. Customers, creatures and habits (station side)

- **Roster:** ACT3 §3. Four nights of 6 customers. Most reuse Act I ids and rigs with new dialogue and tells. New: Corinne Bell (a person, says nothing about Pearl), the Toll Man (Quiet Accounting, reuses a salesman rig), plus Shelf Crawler and Cold Caller variants.
- **Ray in person:** Tuesday 12:30 AM, coffee, reads the rack. He uses the town Boone dressing in the station's actor pipeline (watch the A-pose and clipping class of bug).
- **Quiet Accounting:** data-driven modifiers: a ticket a line short, a clipboard chore marked "done" that you didn't do, pay short on the Friday report. No new meshes.
- **Second Shift:** already at the register if you are late, or if you argued with it in Act II. It finishes a chore you left. At debt ≥ 8 it serves customers beside you.
- **Habit bonuses (ACT3 §6):** salt line stops Pilgrim and Plat-Eye forms, the Shelf Crawler steals one salt packet per night, refusing to follow a Plat-Eye ends its pursuit, a straws-up broom delays the Rider by an hour per kept night, haint blue slows the Open Mouth reflections.
- **Act II payoff (proposed addition, needs Bobby's nod):** Act II ends on "SHIFTS KEPT — 7. You worked five", and Mr. Luke said "Don't cash it". Tuesday opens with that payroll envelope on the counter. Cash it or not sets `checkCashed`, and it moves debt and one Friday line. It is a one-beat addition and it ties the Act II twist into Act III.

## 5. Town days (new content)

| Day | Content | Zones |
|---|---|---|
| Tue | Dess brings cake to the house (diner is closed Tue); candy wrappers in the gutters; the envelope | house, road, lot |
| Wed | County clerk's records room: Judith, the 1853 map, the 1968 form, Mrs. Albright's letters (H9, notes 16–18); the Boone-family scene; Tyler at 2:00 AM (stopped or loose) | main, **records room (new)** |
| Thu | Mt. Zion side room: Mother Ruth, the older register and the quilt, Corinne (H10, H11, note 19), Earl, Andre; gate failed means the sealed envelope | church, **side room (new)** |
| Fri | 4:30 PM the foundation at the line: Bernie, Boone, Tyler, the count answered (H12, notes 20–21); then the playoff night | creek (line variant), main |
| Sat dawn | the cliffhanger | lot, house |

## 6. The Friday set piece and the cliffhanger

**At the line (creek-zone variant).** A row of old boundary stones at "camp height", steam rising from the warm ground (a small sprite pool, ≤ 60 points), fog, low sound. No bodies, no bones, no open ground. Living people say names. The dig branch (`tylerLoose` or the player digs): the ground rises slowly, locally, as breath and weight, not as a creature, with a Sanity and debt cost. Bernie never treats it as an enemy. Charter checks run on every text.

**THE NAME ON THE CLOCK (Sat 5:36–6:00 AM, ~90 s, skippable after first view).** The `#cliff` overlay with stills: CAM 4 breath, CAM 2 lag, the time clock chunk, the rack (a new punch, or a second typed card), Boone with Judith's form and its blank eighth line, Dale's hesitation, Bernie in the back lot. Variants: `tylerLoose` (the cruiser below the line), `ruthPushed`, `boonesWrote`, high or low debt. Every path converges at 6:00 AM, then **END OF ACT III**.

## 7. "Coming Soon / Act IV" screen plan
Act IV is not written, so the screen is a teaser with no spoilers, built exactly like `#act3-soon`:
- New `#act3-end` ("END OF ACT III", CONTINUE) and `#act4-soon` in `index.html`, wired in `bootLate`-style code, hidden by the HUD-hiding rules, and fit-tested at 390x844, 844x390 (compact two-column layout under 480 px tall, scrollable) and 1280x800.
- Text from ACT3 §9: **BOBBYBANGERR PRESENTS / HOLLOW CREEK / ACT IV: WHAT STAYS PUT** (title approved by Bobby, Dec 14, 2026, 4:02 PM ET), "The count has room for one more.", with three cards: **YOUR NAME** (somebody else is answering to it), **DAYLIGHT** (can you still walk the town as yourself?), **THE GROUND** (what was never supposed to be moved stays put). Footer as Act I §9.
- Buttons: BACK TO TITLE, REPLAY ACT III, REPLAY THE WEEKEND, REPLAY HALLOWEEN.
- `Continue` on the title opens `#act4-soon` once `act3Complete` (the same fix M8 made for Act II). The Act III Coming Soon screen is shown only between Act II and Act III.
- `Ledger.d.act3.act4` handoff: debt, copyAccuracy, flags, which of the eight Act IV hooks are live (the blank eighth line, Tyler below the line, Boone's page, Pearl Annie's name kept or lost, and so on).

---

## 8. Phone-performance rules for Act III
- **Town zones:** keep Act II's budgets: ≤150 draw calls, ≤120k triangles, ≤4 dynamic lights on low. The two new interiors are small (about 6×5 m, boxes plus canvas textures, no downloads).
- **No shader programs compiled after the prewarm** (the Act II rule, checked with `perfz.js`: Δprog 0).
- **Station (risk P1):** the lot and store are the heaviest scene in the game (424–859 calls on swiftshader). Act III spends four nights there, with extra actors (Ray, the Toll Man, the Second Shift beside you). Budget: Act III may add no more than +10 draw calls per night. M2 includes a measured station pass (merge static props, cap live skinned actors) if the baseline is over budget on phone.
- **Steam and fog:** one sprite pool, fixed size, no per-frame allocation.
- **Audio:** new sounds ≤150 KB each, mono mp3. No new voice files unless Bobby approves new Bernie lines.
- **Memory:** the station stays built while town zones load. Re-verify on a phone-class profile in M1 (an Act II assumption that still holds).

## 9. Assets (free and open-source only)
Procedural geometry and canvas textures for both interiors, the 1853 map, the ledger, the register, the quilt (original quilt-block pattern art, not a copy of any real quilt), the boundary stones and steam. The same CC0 Quaternius rigs for Judith, Corinne and Ruth, dressed by identity cards. three.js and esbuild (MIT). Sound effects and any new music from the owner's ElevenLabs plan (already used for Act II). Everything is listed in `CREDITS.md` in M7.

## 10. QA (every milestone)
- `tools/release.sh` flat build, served flat (never `/src/` or `/js/`).
- Playwright at **390×844**, **844×390** (both on `?q=low`) and **1280×800**: 0 console errors, 0 missing files.
- Overlap suite (`uid.js`-style): no line, choice, sheet or screen outside the viewport.
- Per-zone perf with `perfz.js` (calls, triangles, Δprog).
- Regression: Act I (`regress.js`), Act II (`mn1.js` and `fm.js` flag matrix) must stay green.
- Save: reload mid-act, Continue resumes, Forget-me, New Game, replay buttons.
- Deploy: record the previous deploy as the rollback, upload only changed files, sha1-verify live, run the milestone test against the live URL, PR, squash-merge.
- Never use deploy dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ.

---

## 11. Milestones

Each milestone is independently playable and deployable. Estimates are weekly-usage percentage points.

### M1 — Act III shell and Tuesday, "Clock In Again"   **7–9%**   — **BUILT Dec 14, 2026** (hidden from players; see `docs/dev-logs/ACT3-M1-PROGRESS.md`). Tuesday day (Dess's cake) is deferred to M2; the payroll envelope moved to the register on Tuesday night. The BEGIN ACT III entry button stays off until the act is ready.
- **Scope:** `ACTS` table and the generalized shift loop (nights 6–9, "last night of the act", the cross-act "SHIFTS KEPT" count); handoff consumer and `Ledger.d.act3`; Tue–Fri calendar and the day/night loop; debt 0..10; the Act III Coming Soon screen becomes the **entry** into Act III (a "BEGIN ACT III" button); Tuesday day (Dess's cake, the payroll envelope and the cash choice) and Tuesday night (customers, Ray in person, note 15, the 2:15 radio, Echo Trucker, Static Man, Dale); the Tuesday report; copy the QA suites into `tools/qa/`.
- **Systems:** `game.js`, `hollow.js` (`DAYS`, `day()`), `story.js`, `weekend.js` (day model), `late.js` patterns, new `js/town/act3.js`, `data/story3.json`.
- **Assets:** none new.
- **Phone-perf risk:** the station baseline (P1). Measure first.
- **Test plan:** Act I full regression; Tuesday day and night on desk, phone, land; save, reload, Continue; the handoff flag matrix (riderIn, arguedFigure, and so on) feeding the right Tuesday variants.
- **Biggest risk:** touching the Act I loop. Mitigation: every change is gated by the act, and Act I tests run before every commit.

### M2 — Station systems and Wednesday night   **6–8%**   — **BUILT Dec 14, 2026** (hidden from players; see `docs/dev-logs/ACT3-M2-PROGRESS.md`). Also built in M2: Tuesday daytime (Miss Dess's cake) as a day scene before Tuesday night, the Wednesday Bernie voice line `bernie-a3-2`, and the QA suites in `tools/qa/`. The walkable Act III day model comes with M3. Haint blue's bonus (slower Open Mouths reflections) lands with the Thursday rain night (M4), where the Open Mouths appear.
- **Scope:** Quiet Accounting modifiers; the Second Shift on the floor (debt ≥ 8); habit bonuses (salt line, refusal, broom); the Toll Man; Wednesday night customers and beats; Tyler 2:00 AM (`tylerStopped` / `tylerLoose`); the station perf pass if P1 is over budget.
- **Assets:** one new archetype entry reusing a rig; a few SFX.
- **Phone-perf risk:** extra actors in the station (P1).
- **Test plan:** debt thresholds forced via a debug setter; each modifier visible once; habit bonus on and off; perf deltas against the M1 baseline.

### M3 — Wednesday day: the records room, "See 1853"   **6–8%**   — **BUILT Dec 14, 2026** (hidden from players; see docs/dev-logs/ACT3-M3-PROGRESS.md). Tuesday daytime is now walkable too.
- **Scope:** records-room interior; Judith (first appearance); the 1853 map with the elevation line; the 1968 form and Mrs. Albright's letters; the Ray and Judith scene and "Show them."; H9 (gated); notes 16–18; the zone's gating and prewarm.
- **Assets:** canvas map, ledger and letter textures; a CC0 rig for Judith.
- **Phone-perf risk:** low (one small interior). NPC dressing quality (pose and clipping sweep).
- **Test plan:** the H9 gate (placeholder when unreviewed, text when reviewed); readable props in the viewer at all viewports; Ray present and absent variants.

### M4 — Thursday day: the register, the quilt and Corinne   **6–8%**
- **Scope:** Mt. Zion side-room interior; Mother Ruth; the older register and the quilt (original 2D props); Corinne; Earl, Andre, Tamika, Alvin lines; H10 and H11 (gated); note 19; the gate (`ruthPushed` and church trust) and the sealed-envelope fallback; Thursday night customers, the Shelf Crawler and the Cold Caller; Tamika's plate.
- **Assets:** canvas register and quilt textures; the existing hymn bed (the verses of names are text only, and the music is never distorted).
- **Phone-perf risk:** low.
- **Test plan:** gate pass and gate fail; charter checks (no creature in the sanctuary or side room, no distortion); the 1967 photo recognition branch.

### M5 — Friday: the foundation at the line, and playoff night   **7–10%**
- **Scope:** the creek zone's line variant (boundary stones, steam, warm ground); Bernie, Boone and Tyler at the line; the dig rise (slow, local, costly); H12 (gated); notes 20–21; Friday night (DeMarcus and Dess's plate, the playoff radio, the Gentleman, the dead-air bed at 2:40); the Friday report with "pay short".
- **Phone-perf risk:** steam and fog on low. One sprite pool, tested on phone/low.
- **Test plan:** with and without digging; Boone writes or not; `tylerLoose`; charter sweep over every text; perf Δprog 0.

### M6 — THE NAME ON THE CLOCK, END OF ACT III, Act IV Coming Soon   **3–5%**
- **Scope:** the Saturday-dawn cliffhanger and all variants; the Act IV handoff; `#act3-end` and `#act4-soon`; Continue-after-end; replay buttons.
- **Test plan:** the flag matrix (Act II's `fm.js` pattern, about 6 combinations); the Act IV screen fit at all three viewports; Replay Act III, Replay the weekend and Forget-me.

### M7 — Polish, perf, full QA, docs, ship   **3–4%**
- **Scope:** perf on every zone and the station on phone/low; the overlap suite at all viewports; the full flag matrix; `CREDITS.md`, CHANGELOG, README "Act III complete", STORY-BIBLE as built; bundle size; final deploy with the rollback recorded.

### Totals
| | Low | High |
|---|---|---|
| M1–M7 | **38%** | **52%** |
| Midpoint | | about 45% |

Each milestone also ships itself (release, rollback record, deploy, live verification, PR, merge). That cost is already inside the ranges above.

**What fits where.** Usage was 37.5% when this was written, and the stop line is 70%, so about 32 points are available this week. The weekly limit resets Fri Dec 18 at 1:28 AM ET. Suggested phasing: **this week, M1 + M2 (13–17%)**, leaving the rest for after the reset. The whole act fits in about two weekly windows.

### Cut line ("Act III Lite", if usage is tight): about 26–37%
M1, then M2 trimmed to Quiet Accounting and the Second Shift only, then **M3 and M4 merged into one short records pass without new interiors** (about 4–6%: the map, the register and the quilt open as sheets from a Main Street or church door), then M5 (the set piece must stay) and M6, M7. Drop order if cutting further: Corinne's scene detail, the Friday dead-air bed, the Toll Man, the playoff radio.

---

## 12. Bobby's decisions (approved Dec 14, 2026, 3:26 PM ET)
1. **H9–H12:** approved as written (`docs/ACT3-REVIEW.md`).
2. **H10 names:** the 11-name list is canon: Peter, Sabra, Hester, Cato, Dinah, Moses, Rhody, Abram, Phillis, Isaac, Mourning.
3. **Payroll envelope and cash choice:** approved and built in M1 (Tuesday night, at the register). Cash it: +$96, debt +1, copy accuracy +0.1, flag `checkCashed`. Keep it: debt −0.5. Saved in `Ledger.d.act3.payroll` and the flags for later nights.
4. **New Bernie voice lines:** yes, 3–4, ElevenLabs, voice Kelli LaShae (`Z5JpFCNFIz8Nhe4KEikq`, eleven_v3), each recorded in the milestone where it plays: M1 `bernie-a3-1` (Tuesday plate, done); M2 `bernie-a3-2` (Wednesday plate, done); M5 H12 at the line; M6 dawn ("It's started to include you.").
5. **Phasing:** the full act. The Lite cut above is kept for reference only.
6. **Act IV title: WHAT STAYS PUT** (approved Dec 14, 2026, 4:02 PM ET, from five options in the M1 report). It goes on the Act IV Coming Soon screen in M6. The live Act III Coming Soon screen is not changed.

### Original open questions (resolved above)
1. **H9–H12 text** is in `docs/ACT3-REVIEW.md`, pending. H10 contains "[names continue]"; the full list of names needs to be written and approved.
2. **The payroll envelope and the cash choice** on Tuesday (proposed in §4).
3. **New voiced lines.** The default is text only except Bernie's existing clips. Would he like 3–4 new Bernie lines (the line, the dawn)? That needs his ElevenLabs plan.
4. **Act IV title** for the Coming Soon screen ("title TBD" in the bible).
5. **Phasing:** the full act (38–52%) over two weeks, or Act III Lite (26–37%).
