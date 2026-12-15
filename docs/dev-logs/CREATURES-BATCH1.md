# Creatures batch 1 + performance + polish + character fixes — dev log

Branch cursor/creatures-batch1 · started Dec 14, 2026, 7:15 PM ET · approved by Bobby Dec 14, 7:00 PM ET (cap 90% weekly usage).
Spec: docs/handoff/ (PERFORMANCE, CHARACTER-FIXES, MECHANICS-POLISH, CREATURES). Usage: 65.1% at start → see "Usage" below.

## Deploys and rollback
| When (ET) | What | Deploy | Rollback |
|---|---|---|---|
| Dec 14, 7:30 PM | (recorded) M3 records-room production | dpl_5gkxXnjkWKZuBw1id3xgzMT7VYGc | dpl_HgYzNxFQ7UNJ9JA1yJ1JL5W4yqpD |
| Dec 14, 8:25 PM | Phases 1–3 (perf, character fixes, polish, Georgia fix) — first ship; the phase-1-only deploy at 7:35 PM did not happen (an upload approval card expired), so phases 1–3 shipped together | dpl_5yU26cwLyMiuZnQUxkH8UpPT4kiQ | dpl_5gkxXnjkWKZuBw1id3xgzMT7VYGc |
| Dec 14, ~9:15 PM ET | Phase 4 (creatures batch 1): app.js, data/creatures.json, data/tells.json | dpl_6JqRPcwRgAvJR1263c515ytvdtta | dpl_5yU26cwLyMiuZnQUxkH8UpPT4kiQ |
Never use dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ. Live verification: sha1 of every release file vs live (163/164 match; README.md is not served by Vercel at the site root — it 404s on the old deploy's alias too and the game never requests it).

## Phase 1 — Performance (PERFORMANCE.md)
**Done**
- `?perf` HUD now shows fps, frame time p50/p95/max over 120 frames, draw calls, triangles, shader programs, geometries/textures, JS heap (Chrome), dynamic-resolution scale, zone, plus a 120×40 frame-time graph (green <16.7 ms, amber <33.3, red above). `world._perf` carries the same numbers for scripts. Text only rewritten when it changes, every 10th frame.
- **Static-mesh merge** (js/perf/merge.js, runs once after World.build()): groups static station meshes by material instance + layers + shadow flags + attribute layout + 6 m cell and merges each group (de-interleaves/de-quantizes gltfpack attributes first). Skips anything code can reach (objects referenced from World fields, interactive names: doors, hoses, nozzles, screens, monitors, mirrors, chores, payroll, a3-…), transparent, skinned, instanced, multi-material, shadow casters, hidden, act2Keep. Merged meshes live in one scene child (`merged-static`) so Weekend.showStation() still hides/shows them. `?nomerge` disables it for A/B. Result: ~70 merged meshes replace ~190.
- **Pixel ratio cap**: min(devicePixelRatio, preset pr, 2).
- **Dynamic resolution** (players only; `?dynres` forces it in test mode, `?nodynres` disables): p95 > 30 ms for 2 s → render scale −0.1 (min 0.7); p95 < 14 ms for 5 s → +0.05.
- **First-launch quality check**: with no saved quality and no `?q`, 120 title-screen frames are measured; p50 > 28 ms → low, p50 < 12 ms on desktop med → high; saved for the next launch (Settings still overrides). Recorded in settings.autoQ.
- **Allocation fixes**: the per-frame agents arrays in the main loop are reused; the head/accessory/breath code in Actors.update no longer allocates Vector3s per actor per frame (module scratch objects); typewriter moved off setInterval into the loop.
**Numbers (headless Chrome + SwiftShader, phone 390x844, ?q=low; draw calls per frame; fps from SwiftShader is not meaningful and not reported)**
| View | Before | After (all phases) |
|---|---|---|
| Night 1 counter | 225 | 203 |
| Night 1 floor | 433 | 376 |
| Night 1 lot | 142 | 138 |
| Night 5 counter | 471 (CCTV refresh frame in sample) | 213 |
| Night 5 floor | 447 | 387 |
| Act III night 6 counter / floor / lot | 240 / 451 / 164 | 212 / 385 / 147 |
Main pass only (tools/qa/calldiag.js): counter 221 → 199, floor 429 → 372. Shader programs unchanged (88–93); Δprog 0 with the reveal kit (it recolors existing per-actor materials).
**Not done / next (documented risk):** the station floor view is still above the 180-call budget on low; the remaining calls are ~190 distinct materials. Next step is a material-atlas pass for the props packs (tools/pack.mjs) and per-area merge of the procedural boxes, then CCTV layer culling (PERFORMANCE §3.4) and mirror update throttling. Desktop/landscape counter views measured very high in calldiag (1,300+ main-pass calls at 1280x800) — investigate first on desktop. Code splitting, GLB/KTX2 compression and soak.js not started.

## Phase 2 — Character fixes (CHARACTER-FIXES.md)
- **Head spin root cause fixed** (js/actors.js): the head pose is rebuilt absolutely every frame. If the mixer did not write the head this frame (detected by the quaternion still equaling what we wrote last frame), the previous animation pose is restored before the yaw is applied, so yaw can never accumulate. Yaw is applied about world-up expressed in the head's parent space (no more rotateOnWorldAxis on a bone → no tilt/roll).
- **Human limits**: yaw clamp ±0.6 rad, ≤ 2.5 rad/s, gaze breaks (look 1.5–4 s, away 2–6 s, per actor). Stare tells only lock on for monsters and bosses (red-herring tells on innocents can no longer make humans stare).
- **Accessories** (hats, beards, glasses) follow the full head yaw (the 0.8 factor is gone).
- **trailerhooks.js** crowd sway no longer accumulates (Actors restores the pose next frame).
- **Beards**: per-actor head fit measured from vertices skinned to the Head bone (centre + half extents, in accessory space; sane-range fallback). Full beards are a unit-sphere shell over the lower front of the head scaled to that fit, with edges sunk 6% into the face (no rim), using the hair material (same colour pipeline) plus a shared canvas bump map for strands. Stubble is an alpha-tested (not transparent) stippled decal on the same shell, polygonOffset, colour blended 35% toward the skin — no sorting flicker. Mustache capsule removed (one beard draw call per NPC). Screenshot: Earl Hodge at 0.8 m, desktop med — beard follows the jaw.
- **Town NPCs** (js/town/npcs.js): capped turn rate (4 rad/s walking, 2.5 standing), yaw kept in −π..π, walk/idle crossfade ≈0.2 s instead of 0/1 pops, walk timeScale tied to speed, easing into the last waypoint.
- **tools/qa/heads.js**: samples every human actor for 600 steps with the camera circling them (station night 1, town house/main/road); fails on head-to-root yaw drift > 0.65 rad, per-frame jump > 0.2 rad (GS3D.sim advances 0.1 s = 3 frames; normalised by walkFast), or no animation weight > 0.5. Result: PASS (worst yaw 0.31–0.47 rad from idle animation, max jump 0.07–0.18 rad/frame).
**Not done:** 0.4 s turn-in-place before long turns; spine follow for head turns > 0.45 rad; the T-pose assert helper; spawn-popping and seated-clipping sweeps (CHARACTER-FIXES §4) beyond what heads.js covers; screenshot set for every bearded NPC (only Earl captured, tools/qa/beardshot.js makes more).

## Phase 3 — Mechanics polish (MECHANICS-POLISH.md)
- **Typewriter** runs in the main loop (pauses with the game) with a new Settings row **TEXT SPEED: NORMAL (60 cps) / FAST (120 cps, default, close to the old feel) / INSTANT**. First tap completes, second advances (unchanged).
- **Choices** (town): keys 1–4 / numpad 1–4 (was 1–2); nothing accepted in the first 200 ms, but a press then is buffered and applied at 200 ms.
- **Input buffer** (js/input.js): USE pressed during a zone transition is kept 250 ms and run when it ends (one action, latest wins).
- **Visible time pressure**: OBSERVE / TALK / ITEMS show "· 15 min" from night 3 until used (stacks under the label on phones).
**Not done:** camera open/close timing work and the ?timing log; conversation log/search; one-tap CHECK/People board; tell pulses + Observed list; HUD audit; movement tuning; fair-window enforcement; accessibility extras. All remain as specified in MECHANICS-POLISH.md.

## Phase 4 — Creature system + 6 creatures (CREATURES.md)
**Code** (new folder js/creatures/):
- plan.js — pure (node-importable) seeded planner: mulberry32 from an FNV hash of run seed + night + slot; signature tell always kept, 1–3 pool tells drawn by weight; cross-run history (localStorage hc.tellHistory, last 3 runs) rerolls when > 40% of a slot's tells repeat; rule 4 (no identical tell sets in a night); fairness check (≥3 real tells, ≥2 channels, ≥1 hard, signature present); innocents get at most one soft shared false positive (25%).
- reveal.js — the shared kit: hold 0.3 s → K3 shadow skin (darkens the actor's own cloned materials, no new shader programs) → K4 stepped animation at 8 fps + 1–2 cm jitter (none with reduced motion) → K1 neck/arm stretch → K5 head roll past human limits (revealed actors only) → sting at 1.6 s → done at 2.4 s (1.2 s reduced motion). K6 silhouette quad and a puddle mesh as twists (+1 draw call each, removed after). One reveal at a time, others queue.
- index.js — Creatures class: loads data/creatures.json + data/tells.json, run seed (?seed= in test mode; new seed on a fresh night 1), prepareNight() for Act I story queues, the concealment state machine (CONCEALED → NOTICED → DISMISSED / REVEAL → AFTERMATH), Game.decide hook (serve = reveal "failed", refuse/call = dismissed still human), ambient creatures with tells-by-watching, bold timers (game-time scaled; fast in test mode), attack-by-proximity, charter guard (no reveal in church zones).
- Hooks: js/game.js (startNight → prepareNight for story mode Act I; decide → onDecide and per-type reveal text, no immediate power-cut so the reveal is visible; sting/power flicker at 1.6 s via eng.onRevealSting), js/main.js (load after Act III setup, tick in loop and GS3D.sim, try/catch so a creature error can never break a live act).
**Data**: data/creatures.json (all 27 types with approved names (canon, Dec 14, 2026) + designId; full data for the 6 batch-1 types), data/tells.json (24 tells + 6 shared false positives). tools/release.sh copies both.
**The six** (names APPROVED canon, Dec 14, 2026): The Skipping Record (Act I N1 Walter Hale), The Static Man (Act I N2 Curtis Hall), The Drowned Hitcher (Act I N3 Clara Whitlock), The One in the Glass (Act I N5 Ivy Quinn), The Barefoot Pilgrim (Act II lot after dark, Sat/Sun), The Creek Chill (Act III N6 pumps, test mode). Details and the full 27-name table: docs/story/CREATURES.md.
**Canon/charter**: canon customer lines and tells are untouched (only additions); Toll Man / Second Shift unchanged; no creature text references the dead below the line (tools/qa/creatures.js greps the banned list incl. the H10 names); no reveal in Mt. Zion. The Pilgrim is written as something the Hollow sends up from the water, never a dead person.
**Endless/Graveyard**: the planner is only wired into story mode this batch (Endless uses generated customers; wiring it is a one-line call in startNight plus mapping generated archetypes through the design table — next step).
**Not done**: bold timers and per-type abilities at the counter for Act I creatures (they reveal on failure only; e.g. the Skipping Record's loop route, the Static Man's DVR log); the wrong-frame confirm on dismissal; misjudge-cost changes; three-copy Repeater twist; audio duck/low-pass (eng.audio.duck hook exists but no implementation); reveal screenshots at all three viewports for every type.

## Georgia canon fix (Bobby, Dec 14 7:24 PM ET)
Every in-game Kentucky / Harlan County / Lexington string replaced. No real Georgia county is named (the docs never name one): "Harlan County, Kentucky" → "Hollow Creek, Georgia"; "map of Kentucky" → "map of Georgia"; Walter Hale's "Lexington" → "Macon" (a sales convention in Macon fits a Georgia route); dialogue-bank "Lexington" → "Macon". "Harlan" as a person's name (Vic Harlan, generator first names) is a name, not a place, and was kept. Changed strings (count, file, old, new):
```
1 assets/era2k/2d/ART_DIRECTION-2005.md	Harlan County	Hollow Creek, Georgia
1 assets/era2k/2d/loading-2005.html	Gas-N-Go · Harlan County ·	Gas-N-Go · Hollow Creek, Georgia ·
1 data/chores.json	Kentucky	Georgia
1 data/customers3d.json	Hollow Creek, Kentucky	Hollow Creek, Georgia
3 data/customers3d.json	Kentucky	Georgia
3 data/customers3d.json	Lexington	Macon
2 data/customers3d.json	MAP OF KENTUCKY	MAP OF GEORGIA
3 docs/story/ACT1-CUSTOMERS-AND-EVENTS.md	Kentucky	Georgia
3 docs/story/ACT1-CUSTOMERS-AND-EVENTS.md	Lexington	Macon
2 docs/story/ACT1-CUSTOMERS-AND-EVENTS.md	MAP OF KENTUCKY	MAP OF GEORGIA
2 docs/story/LOCATIONS.md	Kentucky	Georgia
1 docs/story/LOCATIONS.md	Lexington	Macon
1 js/dialogue/banks/archetypes-a.js	Lexington, then points south.	Macon, then points south.
1 js/dialogue/banks/archetypes-c.js	Lexington	Macon
1 js/dialogue/engine.js	kentucky: 'Kentucky'	georgia: 'Georgia'
2 js/generator.js	Kentucky	Georgia
1 js/main.js	Kentucky	Georgia
1 js/p2/data.gen.js	Gas-N-Go, Harlan County,	Gas-N-Go, Hollow Creek, Georgia,
1 js/p2/data.gen.js	Harlan County, Kentucky	Hollow Creek, Georgia
4 js/p2/data.gen.js	Kentucky	Georgia
3 js/p2/data.gen.js	Lexington	Macon
2 js/p2/data.gen.js	MAP OF KENTUCKY	MAP OF GEORGIA
1 js/v1-data.js	Kentucky	Georgia
1 js/v1-data.js	Lexington	Macon
1 js/v1-data.js	MAP OF KENTUCKY	MAP OF GEORGIA
```
(Full lines with context: generated at the time of the change; the same mapping was applied to docs/story/ACT1-CUSTOMERS-AND-EVENTS.md and LOCATIONS.md.)

## Accuse in town (Bobby approved, Dec 14 7:24 PM ET)
Not implemented this batch (usage). Fully specified in docs/handoff/CREATURES.md §13: unlock in Act III Wednesday after the H9 gate, with the reasoning, rules, costs, data/code changes and tests.

## Testing notes
### Test run — phases 1–4 — Dec 14, 2026 (ET)
Release built with tools/release.sh, served flat; the matrix runner is tools/qa/run-matrix.sh (3 lanes).
| Suite | Viewport | errs | miss | result |
|---|---|---|---|---|
| regress.js | desk / phone / land | 0 | 0 | pass |
| fm.js, mn1.js, uid.js (incl. trailer) | as defined | 0 | 0 | pass |
| a3t.js, a3w.js, a3m3.js | phone | 0 | 0 | pass |
| heads.js (new) | phone | 0 | 0 | pass |
| creatures.js (new: schema, 1,000 seeds × 5 nights = 4,000 planned instances, 0 fairness violations; Act I serve → reveal; Act II Pilgrim tells + reveal; Act III Chill) | phone | 0 | 0 | pass |
Live after deploy: regress.js phone and heads.js against https://grave-shift-3d.vercel.app: 0/0, pass.
New dev helpers: tools/qa/meshstat.js, calldiag.js (draw-call breakdown), beardshot.js (bearded customer close-ups).

## Assets
No new binary assets. Generated at runtime: beard bump + stubble stipple canvases (128×128), the K6 silhouette canvas (64×256). No new audio (reveal reuses the existing sting).

## Code structure changes
New: js/perf/merge.js, js/input.js, js/creatures/{plan,reveal,index}.js, data/creatures.json, data/tells.json, tools/qa/{heads,creatures,run-matrix.sh,meshstat,calldiag,beardshot,wk}.js. Changed: js/main.js, js/game.js, js/actors.js, js/town/npcs.js, js/trailerhooks.js, css/hollow.css, tools/release.sh. See docs/handoff/CODE-MAP.md.

## Usage
65.1% at start (7:00 PM) → 73.8% at the end. Phase costs (approx.): perf + Georgia ~2%, character fixes ~2%, polish ~1%, creatures ~3%, docs/ship ~1%.


## Phase 4 production deploy (Dec 14, 2026)

- Deploy dpl_6JqRPcwRgAvJR1263c515ytvdtta (READY, aliased to https://grave-shift-3d.vercel.app). Rollback: dpl_5yU26cwLyMiuZnQUxkH8UpPT4kiQ.
- Live sha1 check: 165/166 files match the release manifest; README.md is not served (404, same as earlier deploys; not a game file).
- Live phone regression: 0 errors, 0 missing files. Live creatures.js: PASS (fairness 4000 instances, 0 violations; serve reveal, Act II lot pilgrim reveal, Act III creek chill spawn), 0 errors, 0 missing.
- All 27 creature names approved as canon by Bobby (Dec 14, 2026, 9:08 PM ET).
