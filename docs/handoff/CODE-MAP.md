# Code map (handoff)

Source of truth: the repo at commit bf9f820 (branch cursor/act3-m3-records; main is at 979bb0a until PR #16 merges). The game is a **static site**: plain ES modules + three.js (vendored, MIT), no framework, no server. Deployed to Vercel (free) as a flat bundle built by `tools/release.sh`.

## 1. Top level
| Path | What |
|---|---|
| `index.html` | All screens/overlays as DOM (title, settings, HUD, dialogue, sheet viewer, phone, cliff overlays `#cliff`, `#act2-end`, `#act3-soon`…). Loads `js/v1-data.js` (classic script) and `js/main.js` (module) in dev; release inlines v1-data and loads `app.js`. |
| `css/` | styles.css, loading.css, hollow.css, gs2k.css, palette-2005.css, fonts.css (concatenated into `app.css` by release.sh, with `assets/palette.css`). |
| `js/` | All game code (≈17k lines in the main files; see §2). |
| `data/` | JSON content (see §4). |
| `assets/` | GLBs, textures, audio, fonts (see ASSETS.md). |
| `vendor/three/` | three.js build + examples/jsm (aliased in release.sh: `three` and `three/addons`). |
| `tools/release.sh` | Builds the flat release (esbuild bundle → `app.js`, CSS concat, copies data/assets, **blanks unreviewed history texts** in town-npcs.json). Output: sibling `../grave-shift-3d-release` if writable, else `./release` (git-ignored), or `RELEASE_OUT`. |
| `tools/qa/` | Playwright QA suites (see TESTING.md). |
| `tools/` others | dl.py, opt.sh, pack.mjs (packs props GLBs), simp.sh (mesh simplification). |
| `docs/` | Specs, story bible, dev logs (`docs/dev-logs/`), story archive (`docs/story/`), this handoff (`docs/handoff/`), `docs/CHANGELOG.md`. |
| `README.md`, `CREDITS.md` | Project readme (progress tables, per-act sections) and licenses. |
| `trailer/` | Trailer assets/notes (docs/TRAILER.md). |

## 2. js/ modules (by system)
**Boot and loop**
- `main.js` (474 lines): reads URL params (`?test` → `eng.testMode`, `?q=low|med|high`, `?perf`, `?p2=`), creates renderer (pixel ratio from preset), World, Actors, Player, FX, Game; keyboard/touch input (keydown handler ~175), hold buttons, settings UI (`renderSettings`), title/Continue (`hasContinue`, `act2Done`, `weekendPending`), the main `loop()` (~344) with fps accumulation and the `?perf` HUD (~377), CCTV monitor refresh (~315, `crtUpdate`), radio/sky ticks.
- `config.js`: `PRESETS` (quality tiers), `LAYER`, `IS_TOUCH`, `defaultPreset()`, settings load/save (`gs3d_settings`), `SPOT` (station anchors), `CAMERAS`, `NAV_BOUNDS`.
- `player.js`: first-person movement/look. Input (Controls pass, Dec 14 2026): every touch is tracked by pointerId in `player.ptr` (`stickId`, `lookId`); #stick = fixed stick, #look-zone = look, #touch / canvas = left 45% floating stick, right side look; a second left finger looks instead of stealing; a third finger is ignored. pointerup/pointercancel/lostpointercapture end a finger; `releaseAll()` on blur/visibilitychange/pagehide. Touch look is accumulated and smoothed in `applyLook(dt)`. Desktop: pointer lock on click, drag-to-look fallback when lock is refused (`lockFailed`), WASD/arrows at the same time. `collision.js`, `collguard.js`: collision grid. `fx.js`: post FX, DVR post per camera. `audio.js` (procedural SFX, hum, rain, drone, master gain), `music.js` (the score director: scene cues, tension layer, ducking, lazy track loader; see MUSIC.md), `radio.js` (stations: plays the station's music file through the AM radio chain, procedural sequencer as fallback), `bernie.js` (Bernie voice clips).

**Station (Act I night shift, reused by Act III nights)**
- `game.js` (896): `class Game` — night start/end, customers, serve/refuse/sheriff, panels (observe/talk/items), dialogue typing (`say`, `finishTyping`, `tapDialogue` ~676–690), sheets (`sheet`, `closeSheet`), log, toasts, hold-button helper (~892), `fmtClock` (shift clock from 22:00).
- `world.js` (801): `class World` — builds the station, lot, lights, props from props GLBs, CCTV cameras (~651), mirrors (~666).
- `actors.js` (484): `class Actors` — loads rigs (chars2k), `plantLocomotion`, dresses heads (`dressHead`: hats, masks, **beards ~275**, hair, glasses), per-frame `update` (walk/idle weights, **head look ~446–465**, breath puffs, shadow twin, CCTV proxy). `findBone(model, regex)`.
- `identity.js`: per-customer look cards (skin, hair, beard, clothes) keyed by customer id.
- `story.js`: Act I beats (`BEATS`), save key `gs3d.hollow.v1`. `hollow.js`: `DAYS`/`day()`, the Ledger. `acts.js`: the `ACTS` table (act-scoped nights; Act III nights 6–9).
- `chores3d.js`, `inventory.js`, `npclife.js` (ambient station NPCs, data/npc-life.json), `traffic.js` (cars), `generator.js`, `rng.js`.
- `p2rt.js` + `p2/`: Phase-2 runtime: `monsters.js`, `chase.js`, `hide.js`, `survival.js`, `npc.js`, `director.js`, `nav.js`, `data.gen.js` (generated copy of customer data). `MONSTER_GLBS` list.
- `gs2k/`: 2005 era systems (phone, landline, death, prefs, settings, seedbox). `era/`, `era2k.js`: DVR post (`dvr-post.js`, `dvr-shaders.js`) and 2005 surfaces.
- `dialogue/`: `engine.js` (578), `grammar.js`, `tells.js`, `era.js`, `save.js`, `director-bridge.js`, `banks/` (common, monster, archetypes-a/b, gore). `integration/`: `session.js`, `save.js` (SaveStore, `LIMITS`, `repairSave` — drops unknown top-level fields), `seed.js` (seeded runs), `dialogue-adapter.js`.
- `trailerhooks.js`: trailer-only animation hooks.

**Town (Act II engine, reused by Act III days)**
- `town/weekend.js` (1449): `class Weekend` — the day clock, zones and transitions (`enter(zone, opt)` ~496, `place()` ~573), beats, the cliffhanger machinery, the double/Thin Point, store-camera overrides.
- `town/zones.js` (house, road builders, `paintClock`), `mainstreet.js`, `diner.js`, `church.js`, `choir.js`, `creek.js` (foundation, frost margin — Friday's set piece is a variant), `late.js` (Sunday night/Monday), `schedule.js`.
- `town/npcs.js` (333): `class TownNPCs` — spawns town NPCs from data/town-npcs.json, routes, **body turning ~240**, talk with `req`/`once`/`h` history refs.

**Act III**
- `act3/act3.js` (471): `class Act3` — `DEBT` constants, `blankAct3`, `load()` (data/story3.json), handoff reading (`readHandoff`, `testHandoff`), `begin()`/`beginTest()` (test mode only), `inject()` (customers incl. `fromTown`), `startNight/endNight`, `shiftsKept`, debt (`addDebt`, `setDebt` test-only), notes (`found(n)`), the day layer (`a3Zone`, `syncPeople`, `dayTick`, `endDay`), records-room talk (`talkJudith`, `talkRayRecords`, `readMap/readForm/readLetters/readLedger`), Second Shift (`spawnSecond`, `clearSecond`), Quiet Accounting in `tick()`.
- `act3/days.js`: walkable Act III days (`blankDay`, `installDays`). `act3/records.js`: records room interior (`buildRecords`, `recordsAtlas`).

## 3. State, saves and flags
- `Ledger` (hollow.js) persists to localStorage; namespaces `Ledger.d.act2` (weekend, flags, handoff `act2.act3`) and `Ledger.d.act3` (`{night, debt 0..10, copyAccuracy, notes, flags, days, payroll, handoff}`). The Act IV handoff goes in `Ledger.d.act3.act4` (namespace rule: unknown top-level fields are dropped by save repair).
- Settings: `gs3d_settings`. Story: `gs3d.hollow.v1`. Integration saves: `SAVE_KEY` in integration/save.js.
- Forget-me (title) wipes all.

## 4. Data files
| File | Shape |
|---|---|
| customers3d.json | Act I: `meta`, `nights[]` (date, weather, subtle, actionCostMinutes…), `customers[]` (id, night, arrivalTime, isMonster, archetype, dialogue, purchase, tells[] with obvious/subtle, cameraCaption), `events[]`. Notes field documents the schema. |
| monsters.json | `archetypes[]` (17): id, threat, nightRange, tells, behaviours, chaseRules, counters, hollowKind, hollowNote…; `tellTypes`, `fairness`. |
| story2.json | Act II beats. |
| story3.json | Act III: `nights`, `cards`, `customers`, `beats`, `rack`, `payroll`, `dawn`, `wed`, `tuesday`, `days`, `records`. |
| town-npcs.json | `npcs[]` (id, name, rig, h, card, spot, y, yaw, window, prop, leave, talk), `radios`, `beats`, `sermon`, `history` (hN with `reviewed`; unreviewed text is blanked at release). |
| characters.json | rig, scale, props, clips, variants. |
| npc-life.json, chores.json, store-layout.json, props2k.json, vehicles.json, waypoints-2000s.json | ambient life, chores, store layout, props, cars, waypoints. |

## 5. URL flags
`?test` test mode (instant zone transitions, typing skipped, Act III `beginTest`/`setDebt` allowed; QA suites drive it), `?q=` quality, `?perf` perf HUD, `?p2=` Phase-2 modules. New flags proposed by this handoff: `?seed=`, `?creature=`, `?timing` (all test-mode only).

## 6. Run locally
```bash
cd HollowCreek
python3 -m http.server 8801 --bind 127.0.0.1     # dev: serves js/ modules directly
# open http://127.0.0.1:8801/index.html?test&q=low
bash tools/release.sh                              # flat build (needs esbuild: npx works)
cd ../grave-shift-3d-release && python3 -m http.server 8802   # QA the release, never /js/ paths
```
QA: see TESTING.md.

## 7. Conventions
- ES modules, 2-space, compact style matching surrounding code; no new dependencies except free/OSS dev tools.
- All new story/creature text in JSON data, not hard-coded.
- Everything Act III stays behind test mode until M7 enables it.
- Time strings in the game are 2005 dates; docs use America/New_York.


## 8. Added in Creatures batch 1 (Dec 14, 2026)
| Path | What |
|---|---|
| js/perf/merge.js | mergeStatic(world): one-time static-mesh merge after World.build(); ?nomerge disables |
| js/input.js | InputBuffer (250 ms, one action) and TEXT_SPEEDS |
| js/creatures/plan.js | seeded planner + fairness checks (pure; imported by tools/qa/creatures.js in node) |
| js/creatures/reveal.js | RevealKit: K1 stretch, K3 shadow skin, K4 stepped motion, K5 head roll, K6 silhouette, puddle twist |
| js/creatures/index.js | Creatures: data load, run seed, prepareNight (Act I), state machine, decide hook, ambient creatures (Act II lot, Act III N6) |
| data/creatures.json, data/tells.json | 27 types (proposed names + designId; 6 implemented), tell wordings and shared false positives |
| tools/qa/heads.js, creatures.js, run-matrix.sh | new suites and the 3-lane matrix runner |
| tools/qa/meshstat.js, calldiag.js, beardshot.js, wk.js | dev helpers (mesh stats, draw-call breakdown, beard close-ups, weekend helpers) |
Hooks: main.js (mergeStatic after world.build; frame timing/dynamic resolution/auto quality; creatures load + tick in loop and GS3D.sim; InputBuffer flush), game.js (typeTick, costLabels, prepareNight in startNight, onDecide in decide), actors.js (head block, headFit, beardGeo), town/npcs.js (turn cap, crossfade, 1-4 choices). New URL flags: ?seed= (test mode), ?nomerge, ?dynres, ?nodynres.


## Input and control safety (Controls pass, Dec 14, 2026)

| Where | What |
|---|---|
| js/player.js | Pointer Events multi-touch (stick + look by pointerId), desktop pointer lock + drag fallback, key/pointer release on blur |
| js/main.js ctlWatch / modalOpen | Safety net: if a modal switched control off (setControl(x, true)) and no modal is open any more for 0.4 s, control comes back (eng.ctlRescues counts it). Cutscenes (non-modal setControl(false)) are never touched |
| js/main.js multi-touch tap block | While another finger is down, a clean tap on a button clicks it directly (phones drop the click otherwise); the native duplicate click is swallowed |
| js/game.js say() | A passing (non-wait) line never replaces a line waiting for a tap or an open choice box; it shows as a toast |
| css/styles.css | Night banner only catches touches while shown; touch-action none on #touch/#stick/#look-zone/#gl |

- `anim/lifelike.js` (Dec 19, 2026): `class Life` — procedural life layer for every rig: `bind`/`calibrate`, `pre` (restore offsets before the mixer), `locomotion` (run blend), `post` (breathing, weight shift, talk, arms, head), `grab`/`place`/`take`, `attachToHand`, `release`. Called from `actors.js` `update` / `giveCarry` / `remove`, `game.js` shopping and leaving, `town/npcs.js`.

## Character realism polish + monster true forms (Dec 20, 2026)

| File | Role |
|---|---|
| `js/chars/looks.js` | per-person look, body-type shaping, jewelry (`polishLook`) |
| `js/chars/fabric.js` | procedural object-space clothing fabrics |
| `js/chars/measure.js` | head/neck measurement from posed skinned geometry |
| `js/chars/fit.js` | accessory fitting per head (`fitAccessories`) |
| `js/chars/garments.js` | (Dec 20, 2026) separate garment shells with fabric ease, bridging drape and hanging shirt hems (`buildGarments`, called from `polishLook`) |
| `js/anim/lifelike.js` | gendered/age-aware idle, damped secondary motion |
| `js/creatures/trueform.js` | separate monster true-form models, organic PBR materials, 3-phase emergence |
| `js/creatures/reveal.js` | starts/ticks/ends emergence; cleans up true-form holders |

## World graphics overhaul + human disguises (Dec 20, 2026)

| File | Role |
|---|---|
| `js/world/graphics.js` | `upgradeWorldGraphics(world, renderer)`: sky dome, procedural env fallback, shader surface detail on floor/walls/ceiling/lot/ground, trim + conduit, practical lights, halos, low-tier puddles, soft shadows on med/high |
| `js/world/detail.js` | (Dec 20, 2026) `buildWorldDetail(world)`: merged + instanced Oct 2005 store/lot decoration from one shared canvas atlas (~11 draws) |
| `js/perf/optimize.js` | (Dec 20, 2026) `optimizeScene(world, actors, traffic)`: material dedupe, prop merge incl. shadow casters and GLB sub-meshes, tiny-caster cleanup, static matrix freeze; `?noopt` disables |
| `js/main.js` | calls `upgradeWorldGraphics` after `world.build()` and before `mergeStatic` |
| `js/identity.js` | `skinTone` / `handTone` return natural human tones for monsters in disguise |
| `js/actors.js` | no monster wash on fallback / 2k / monster rigs; human eye roughness and highlights for disguised monsters |
| `js/p2rt.js` | fringe shell only during a chase after the disguise drops |

## Hats, purses, hands, clothing and horror darkness (Dec 20, 2026)

- `actors.js`: accessory group attached to the head bone (`accBound`); the detached counter-hand prop is removed.
- `bernie.js`: shoulder bag bound to `spine_03`.
- `anim/lifelike.js`: `relaxHands` for human / disguised finger pose; skips head-yaw writes on bone-attached accessories.
- `world.js` update: `_dark` blend lowers hemisphere and environment intensity outdoors and further when sales lights are off / power out.
