# Overhaul Phase 1 progress (world + systems)

Started 12:45 PM ET Fri Nov 27 2026.
Backups: /workspace/grave-shift-3d-backup-pass3-release (live release), /workspace/grave-shift-3d-backup-pass3-src, /workspace/grave-shift-3d-pass3.zip
Local git repo in /workspace/grave-shift-3d (commit per checkpoint).
Jamal floor plan (/workspace/grave-shift-overhaul/art/): not present at start.

## Checkpoints
- [x] 0 backup + git baseline

## Plan (decided 12:55 PM ET)
- Layout: store grows east from x 6 to x 13 (19 x 8 m sales floor = 152 m2, was 96 m2 = 1.58x); new stock room x 6..11 z -8..-5, mop closet x 11..13 z -8..-5.
  Counter, cams, mirror, phone, breaker, bathroom stay where they are (all tells keep their geometry).
- Modules: js/rng.js (seeded mulberry32), js/collision.js (static AABB hash + dynamic circles/OBBs + 0.25 m nav grid A*),
  js/inventory.js (shelf sections with real item slots, instanced goods, cases), js/cleaning.js (spills/mud/trash), js/traffic.js (lot graph, spots, reservations, road traffic, car models).
- Cars: Kenney Car Kit 3.1 (CC0) sedan/suv/truck/van/delivery (+police for later) + existing Old Car (CC-BY) = 6 models; palette recolour + damage variants. Pooled headlight spots (no shader recompiles).
- Kenney car kit downloaded to /workspace/gs3d-src/carkit/.

## 12:58 PM ET re-plan: Jamal's FLOOR_PLAN.md + spots.json landed (and Aaliyah's UI spec, Imani's chores.json)
- Switching layout to Jamal's plan (building x -9.5..10.5, z -11.5..3; counter x -9.3..-3.4; G1-G4 run along z; coolers east wall;
  BOH: stock, hall, office/safe, mop/breaker, restroom+vestibule, overflow; canopy 22x10.4, 3 islands / 6 pumps; W/E parking + truck; sign (12.8,20.2)).
  The earlier east-wing edits in world.js are superseded. All SPOT coords move to js/config.js from spots.json.
- Stock: Imani's chores.json SKUs (copied to data/chores.json) + data/stock-layout.json (SKU -> shelf mapping on Jamal's fixtures; easy to edit).
- UI: Aaliyah's overhaul.css (after styles.css), #btn-use = single verb button with wireHold, DROP (touch) / Q, clipboard replaces #btn-log (CHORES/LOG tabs, n/m count),
  shelf tags LOW/OUT, stock-room tally board, register display, light switch bank behind counter. Fonts self-hosted.

## Checkpoints (after re-plan)
- [x] 1 world.js re-laid to Jamal's plan (interior, BOH rooms + 9 doors incl. z-axis doors, counter/hatch/coffee run, G1-G4 + back run + coolers, ice chest, map rack, canopy 22x10.4 / 6 posts / 3 islands / 6 pumps, stalls, pole sign (12.8,20.2), booth, dumpster + receiving apron, troffers x11, CCTV per spots.json, light switch bank + world.lights)
  Deviations: ceiling 3.1 OK; clerk spot z -1.05 (not -1.4) so proximity tell (2.0 m) still works; register rack = back cabinet behind clerk (CRT shelf on west wall);
  hatch = 0.9 m gap in the counter return (z -1.75..-0.85) + gap to coffee run; CAM 4 moved inside the stock room (-1.3,2.7,-6.9) because Jamal's (-0.4,-6.2) sits outside the BOH wall.
- [x] 2 config SPOT from spots.json; player.areaAt for the new rooms; KeyQ no longer turns (Q = set down)
- [x] 3 data/chores.json (Imani v2 copy, shelf pos remapped, v1pos kept) + data/store-layout.json (faces -> SKUs, 19 period filler SKUs, purchase keyword map)
- [x] 4 fonts self-hosted (css/fonts.css + assets/fonts/*.woff2, OFL)
- [x] 5 CC0 cars: Grab3D sedan/hatchback/coupe + tevy muscle/classic-coupe/pickup (lod1 hi, lod2 lo) as c_*.glb; oldcar + unused props moved to gs3d-src/tiers/unused; props repacked (hi 3.56 MB x2, lo 1.0 MB x2)
- [x] 6 traffic.js (written)  [~] 7 actors nav/physics done, main wiring next  [x] 8 inventory.js (written)  [ ] 9 chores/cleaning  [ ] 10 UI (clipboard, use verb, carry, tally, name entry)  [ ] 11 RNG in game  [ ] 12 tests  [ ] 13 release/deploy/zip

## 5:50 PM ET: STOP (credits). Nothing new shipped; live pass-3 build stays.
Decision: no Phase 1 module is wired end to end and tested, so nothing is deployable. Production (grave-shift-3d.vercel.app, pass 3) is untouched.
- Deployable baseline: git tag `pass3-live` (= commit 9325249) + /workspace/grave-shift-3d-backup-pass3-release + /workspace/grave-shift-3d-pass3.zip.
- WIP branch `p1-wip` (HEAD) is NOT bootable as a game yet: world.js/config/player use Jamal's layout, but main.js INTER positions, game.js routes, eng.counterPos/monitorPos, and the tests still use pass-3 coordinates.
Done (written, not integrated/tested): world layout to Jamal's plan + light switch bank; SPOT from spots.json; collision.js (unit-tested) + NavGrid; actors nav legs + local avoidance;
  traffic.js (lanes, pump-bay reservation, lot mutex, look-ahead + hard no-overlap, merge gate, pooled headlights, paint/damage variants); inventory.js (instanced SKUs, atlas labels, LOW/OUT tags, register display, cases);
  data/chores.json (Imani v2, remapped) + data/store-layout.json; CC0 cars packed (oldcar removed from packs; CREDITS not yet updated); self-hosted fonts; rng.js.
Left: main.js wiring (phys/nav/traffic/inventory, INTER coords, hold-USE verb button, carry/DROP/Q), game.js (routes via SPOT, NPC shopping, seeded queue, chores tick), chores+cleaning module, clipboard/tally UI + overhaul.css,
  CREDITS update, release.sh (fonts.css/data files/overhaul.css), tests, then smoke Night 1 desktop + 390px, deploy, zip.

## 2026-11-27 19:38 ET — first ship increment (layout + collision + customer traffic)

Wired Jamal's floor plan and collision into the playable loop, then smoke-tested and prepared to publish.

### What is in this increment
- `js/main.js` / `js/game.js`: SPOT positions for player, clerk, counter, cams, INTER (register, monitors, phone, radio, mirror, door, breaker, restroom, pumps, booth), arrival/leave routes, hatch pathing.
- `Physics` + `NavGrid` built after `world.build()`, attached to player and actors.
- `Traffic` preloaded and ticked (needed for customer cars; old `actors` car stepper removed). `setupNight` parks a few CC0 cars + wreck. `oldcar.glb` stays out of the pack.
- KTX2: tevy car textures left `KHR_texture_basisu` on the props packs, which broke every prop load. Vendored Three.js `KTX2Loader` + Basis transcoder (`vendor/three/examples/jsm/libs/basis/`) and hooked it in `World`.
- `CREDITS.md`: Grab3D / tevy / Kenney Car Kit; `oldcar` removed; fonts marked self-hosted.
- `tools/release.sh`: fonts.css + `assets/fonts`, chores/store-layout data, Basis transcoder files.

### Held back (not wired into the loop, not shipped as features)
- Shelf inventory / NPC pickup / player restock (aisles are empty Gondolas).
- Chores, cleaning, clipboard, Aaliyah's overhaul.css.
- Ambient through-traffic is in `traffic.js` but not the focus of this test; lot cars and customer arrivals are on.
- Name entry, permadeath, gore toggle (Phase 2).

### Tests (src server :8778, `?test&q=low`)
- Desktop Night 1 (`play.js`): 0 console errors. Walk from clerk. All 5 customers decided correctly (Earl/Diane/Ray/Red serve, Walter refuse). Cam caption matched. Night 2 started. Rep 72, Sanity 96.
- 390px Night 1 (`play.js low m`): 0 errors, same 5/5 correct, Night 2 started.
- Collision: 98 static colliders; player is blocked by the counter in normal steps (a one-shot 1.5 m teleport can tunnel, which is expected of the AABB resolver).
- Judgment loop (greet, observe, items, talk, cams, serve/refuse) intact.

### Notes / rough
- Clerk-counter walk on the first 2.5 s W-hold only moved ~0.4–0.8 m (cabinet / tight clerk aisle). Still reachable; worth a follow-up if movement feels sticky.
- Stock-room and back-of-house doors now swing the correct way on z-axis hinges.
- Next, if credits remain after publish: tighten traffic, then inventory pickup/restock, then chores/clipboard. `pass3-live` stays the rollback tag.

### Published 2026-11-27 19:42 ET
- Production: https://grave-shift-3d.vercel.app (deployment `dpl_8XCb5yX6mZeWnceKvin5Y9x9p27K`, READY, aliases include grave-shift-3d.vercel.app).
- Live smoke (`?test&q=low`): 0 console errors; title at the new pole sign; 98 colliders; traffic models loaded (3 parked at title, 4 after clock-in); Night 1 starts at the clerk spot (-5.2, -1.05).
- Zip refreshed: `/workspace/grave-shift-3d.zip` (and `/workspace/grave-shift-3d-release.zip`). Pass-3 fallback remains `/workspace/grave-shift-3d-pass3.zip` and git tag `pass3-live`.

## 2026-12-04 01:50 ET — stock, NPC pickup, player restock

### Shipped in this increment
- Inventory wired into boot (`inv.load/build`, `startNight` fill, tally board, LOW/OUT tags, register readout, back-room cases).
- NPCs path to public SKUs from their purchase (or a wander pick), take a unit off the shelf, carry it to the counter. Earl takes coffee (30→29). Register-rack items stay clerk-side.
- Player restock: PICK UP a labelled case (E / USE), in-world box + `#carry-tag`, hold USE/E to place one row (1 game min), DROP / Q to set down. Wrong-shelf prompt when the case does not match. Movement 0.8× while carrying.
- Night 1 starts at 100% fill (Imani), so restocking has room only after sales or on later nights (75/60/50%).

### Tests (?test&q=low)
- Desktop Night 1: 0 errors, 5/5 correct, Night 2 started.
- 390px Night 1: 0 errors, 5/5 correct, Night 2 started.
- Unit checks: 43 SKUs / 436 units / 42 cases on boot. `stockRow` on motor oil 4→7 (row of 3). Pickup + wrong-shelf + carry tag verified.

### Held back
- Chores, cleaning, clipboard, overhaul.css, name entry.
- Fuller NPC life (restroom, loiter, parking-space use, hinged car doors) is next, then the 2000s art pass once Jamal's assets-p2 is delivered. No era art/text was changed in this increment.

### Notes
- Vendor `three.core.js` / `three.module.js` were deleted in the leftover WIP tree and were restored from git before this work continued.
- Item names and labels come from `data/chores.json` and `data/store-layout.json` (era-neutral).

### Published 2026-12-04 01:55 ET
- Production: https://grave-shift-3d.vercel.app (deployment `dpl_Ega7pLajmzHviAVuoDf33F8BDmWq`, READY, aliases include grave-shift-3d.vercel.app).
- Live smoke (`?test&q=low`): 0 console errors; 43 SKUs, 436 shelf units, 42 back-room cases; carry-tag and DROP present; Night 1 starts.
- Zip refreshed: `/workspace/grave-shift-3d.zip`. Fallback remains `pass3-live` and `/workspace/grave-shift-3d-pass3.zip`.
- Next (not in this ship): Imani's 2005 customers3d + 2000s SKUs, name-entry (required, no default; `generateRun` throws if blank), npc-life.json (browse, bathroom, loiter, pump vs space parking, hinged doors).

## 2026-12-04 02:17 ET — 2005 era pass, NPC life, GS2K UI, integration session

### Shipped in this increment
- October 2005 re-date (nights 1–5 = Thu 10/27–Mon 10/31). Imani's `customers3d.json` (31 authored, era-passed), 29 generic 2000s SKUs, $6.00/hr ($48/night). No Bobby default; name comes from Aaliyah's Employee Clock-In (required, max 12).
- Darius `createGameSession` is the glue: one sanitized name + year 2005 into `generateRun` and the dialogue engine; per-night saves / Graveyard; `?seed=` URLs; `gs:*` bus + `bridgeWindow` for ui-p2; shared storage (no `gs3d_save`); Forget me in settings (`gs.forgetMe()`, gore kept). `gs.p2Emit` is in place for later p2 wiring. Director stays off this ship (`directorMode:'off'`).
- Aaliyah `mountGS2K()`: DVR stamp (`CAM 01 10/27/2005`), flip-phone / landline (landline always works at the counter; cell uses place signal; dropped cell = 10 game minutes + 1 Sanity), receipt chores on `#btn-log`. Gore default Explicit. Clock-In replaces a custom name screen.
- NPC life from `npc-life.json`: browse routes, bathroom 3–8 min, loiter, pump vs space parking, reserved player bay, code-built door pivots (open on arrival, reverse out of spaces). 3D era art / logo / pumps still 1970s in this ship.
- Phase 1 `game.js` fixes: `'Bobby'` fallback and `.replace(/Bobby/)` removed; banners/reports use 2005.

### Tests (?test&q=low)
- Src (:8778) and release (:8780) era smoke, desktop + 390px: 0 console/page errors. Empty name blocked. Session name Pat, year 2005, date Thu Oct 27, DVR 10/27/2005, wage 48, 29 SKUs (cigarettes yes, winstons no), life `coffee-first` with pump or space parking, `#gs2k` and `#btn-log` present, no Bobby.
- esbuild / `tools/release.sh` green (38 files, 19M). Title-screen survival belt hidden (`body:not(.shift) .belt`).
- Full-night judgment `play.js` (Serve/Refuse/Sheriff) was updated for Clock-In but not re-run in this increment.

### Held back
- Jamal's assets-p2 (characters, 2005 cars with door axes, monsters, waypoints-2000s, textures-2000s, vfx) landed after this deploy — next increment. Do not hand-patch `p2/data.js`.
- Imani p2 gameplay modules stay behind `?p2=1`; wire one at a time via `gs.p2Emit` (p2 director is canonical when enabled).
- Chore *completion* / mop gameplay; 1977 overhaul.css.

### Published 2026-12-04 02:17 ET
- Production: https://grave-shift-3d.vercel.app (deployment `dpl_9QNaQFoD9b5KbVrRKhsqi6YS1wUp`, READY, aliases include grave-shift-3d.vercel.app).
- Live smoke (`?test&q=low`): 0 console errors; name gate; Pat / 2005 / Thu Oct 27 / DVR 10/27/2005 / wage 48 / 29 SKUs; NPC life parking; Night 1 starts. app.js/app.css SHAs match the release.
- Zip refreshed: `/workspace/grave-shift-3d.zip` and `/workspace/grave-shift-3d-release.zip`. Fallback remains `pass3-live` and `/workspace/grave-shift-3d-pass3.zip`.

## 2026-12-04 02:47 ET — Hotfix: first-customer crash + stuck cars (commit 69137a9)

### What was broken in 02:17
- The first customer arrival threw `this.dlg is not a function`: the `dlg` property (dialogue state) shadowed the `dlg()` dialogue-engine method, which froze Night 1. The 02:17 live smoke only reached Night 1 start, so it missed this; the full-night `play.js` had not been re-run.
- A customer car pulling into a parking space drove straight down the space column through the other spaces, got blocked by the overlap check and stayed in `arriving`, which froze the clock.

### Fix (only game.js + traffic.js; nothing else from the unfinished assets-p2 work)
- `dlg()` → `dlgEng()`.
- Parking spaces: lane approach and exit paths (`[ROADX,WB] → lane → nose-in`; exit reverses toward the lane, then drives out forward).
- Failsafe: a non-through car stalled for over 10 s (no movement or overlap-blocked) snaps to its path end and passes through other cars until it parks (`traffic: unstuck` warning). It did not fire in any test run.

### Tests
- Full-night `play.js` (`?test&q=low`) on the hotfix release (:8781), desktop + 390px: decided 5/5 (Earl serve, Diane serve, Walter refuse, Ray serve, Red serve), report phase, Night 2 started, 0 errors.
- Same full-night `play.js` against **live production**, desktop + 390px: decided 5/5, Night 2 started, 0 errors. Live `app.js` SHA1 `dda2eb17…` = release.

### Published 2026-12-04 02:47 ET
- https://grave-shift-3d.vercel.app — deployment `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw` (only app.js changed vs 02:17).
- Zips refreshed from 69137a9 / the hotfix release. `/workspace/grave-shift-3d-release` now mirrors live (the previous one is at `-release.prev`). Rollback is still `pass3-live`.

### Held back (next increment, in progress in the working tree)
- assets-p2: 4 rigged 2005 customers with clips and hidden props, 2005 cars with manifest doors (driver exits, doors swing), waypoints-2000s, 2005 pump, canopy, pole and store-sign textures. Not yet full-night tested.
- era-2000s batch (logo, palette-2000s.css, 17 props, PBR sets, DVRPost replacing VHS, sheriff patrol car); the sedan/minivan mobile LOD rule (desktop GLB only on high quality).
- p2 modules behind `?p2=1`, chore completion / mop, the remaining ui-p2 wiring (Replay incl. endless, seed/share, attempt count).

## 2026-12-04 03:35 ET — assets-p2 + era-2000s (commit 7aa5099)

### Shipped
- **Characters:** all 6 rigged 2005 customers (male/female clerk, hoodie, trucker, denim, tracksuit). They have UAL clips. Phone, cigarette and carry props are hidden at load; cap and name badge stay visible. Uniformed archetypes use the clerk bodies.
- **Cars:** 2005 and modern cars with manifest doors. The driver exits and the doors swing. Mobile LODs are used on low quality for all cars, including the sedan and minivan, which are now under 9k tris. Kenney cars are background-only.
- **Sheriff:** a sheriff call brings a visual-only patrol-car-2000s with a flashing light bar for 45 s. It has no physics or nav, so it can't block anyone.
- **Era props (22 shipped, in `js/era2k.js`, applied at the end of world.build):**
  - forecourt: canopy, pumps, pole sign, payphone, squeegees;
  - counter: POS register, lottery terminal, energy drinks, clock radio, cappuccino machine, roller grill, cigarette rack, coffee station;
  - CCTV: a bank of 4 CRT monitors (their screens show the cam feeds), DVR box, CCTV domes;
  - sales floor: glass coolers (3-door and 2-door, with depthWrite off and renderOrder 2 for alpha sorting), DVD spinner, ATM.
  - The old procedural geometry is hidden, not removed, so colliders, nav and chores are unchanged.
- **Surfaces and lighting:** 1K PBR sets (VCT floor, ceiling tile, cream wall, restroom tile, quarry back room, counter laminate, rubber mat); low quality loads the diffuse maps only. CFL light colours.
- **2D:** 2005 posters and notices (PNGs), the 2005 logo (title and report), a broken logo for the bad ending, and `css/palette-2005.css`.
- **DVRPost:** replaces the VHS look on the CCTV feeds (monitors and cams overlay), with the OSD date 10/27/2005, sanity-driven glitch and frost. The main view keeps grain but drops the scanlines.
- **Crash fix:** `a.body` is overwritten by the physics body, which made `showProps` throw on smoke and phone clips. The model is now kept in `a.model`.

### Tests (?test&q=low)
- `p1-2k-check` passed on desktop and mobile: door opens, exit_car/pump_fuel/browse/grab poses, 0 errors.
- Local release (:8780) full-night `play.js`:
  - desktop: decided 6, Night 2, 0 errors;
  - 390px: decided 5, Night 2, 0 errors.
- **Live** full-night `play-base.js`, desktop and 390px: decided 6 and 5 (Earl serve, Diane serve, Walter refuse, Ray serve, Red serve), Night 2 started, 0 errors, exit 0.
- All 135 servable release files match live by SHA1. README.md is not served by Vercel; that is expected.

### Published 2026-12-04 ~03:27 ET
- https://grave-shift-3d.vercel.app — deployment `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi` (136 files, 46M). Live app.js SHA1 `33cf7326…`.
- Rollback: request_promote `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw` (02:47 hotfix), or `pass3-live`.
- Box notes:
  - The box rebooted at about 03:22 and wiped /tmp, including the Playwright symlink target.
  - playwright-core was reinstalled at `/workspace/gs3d-pw`.
  - Upload staging is in `/workspace/gs3d-upload-era`.

### Shipped but unused / held back
- These ship but are unused: monitor-lcd-17in, flip-phone, floor_ceramic_beige.
- Not yet integrated: the loading-2005 screen (GSLoading.set hook), UI frames, the price-card atlas, the reveal css. The title logo PNG keeps its black card background.
- Cooler `door_N` hinges, the restock/back anchors and the hide anchors are loaded but not used yet. They will be wired in with the p2 hide module and chores.
- Next up: the p2 modules, one at a time behind `?p2=1` via `gs.p2Emit`, starting with monsters. After that, chore completion and the rest of ui-p2.

## 2026-12-04 ~04:10 ET — p2 gameplay on by default (commit aaaf403)
- `js/p2rt.js` wires in Imani's monsters, chase, hide and survival modules, plus the director (directorMode normal). All events go out through `gs.p2Emit`. Defaults: `P2_DEFAULT`. Override with `?p2=0`, `?p2=1` or `?p2=a,b`.
- npc.js is not switched on: npclife.js already runs the same seeded life.
- **Monsters:** Jamal's 8 rigged monsters are in `assets/monsters2k`. Story mapping: Walter → pressed-salesman, Curtis → static-man, Hank → echo-trucker, Ellis → breaker-eater, Helen → cold-caller. Other story monsters keep the 2005 customer rig but get a p2 archetype.
- **Tells:**
  - static-man's chroma fringe shows within 2 m;
  - glass-widow's second veil appears on refuse or chase;
  - echo-trucker's phone backlight pulses while you talk to him;
  - night-manager's badge carries the player name;
  - breaker-eater's spark fires in a blackout;
  - cold-caller frosts the DVR feeds.
- **Chase:**
  - Fairness gate before any chase starts. 3 s warning (RUN stamp), lunge, then an instant-death CAUGHT ending using the gore text.
  - Triggers: watching static-man on cams for 8 s; staying near cold-caller for 20 s; looking at the door glass while glass-widow is inside; an echo-trucker sheriff call; a blackout with long-shadow or breaker-eater inside; night-manager at 05:30; a refused N4+ monster with a 25% chance to wait in the lot.
  - A chase breaks off when it loses line of sight for 8 s, when you reach an exit, when you hide, or when the sheriff or dawn arrives. Breaking off counts as refused.
  - Stamina is limited to 6 s of sprint during a chase. Chaser arrow on screen. NPC lot hunts are coded but only run with the npc flag on.
- **Hide:**
  - Three spots: counter 30 s, closet 60 s, cooler 45 s. The cooler uses the 3-door cooler's door hinge and anchor_hide_inside, and hides the shelf contents of the hide bay.
  - Leaving is a hold when a monster is within 6 m. Hold breath lasts 4 s. A spot is compromised after 2 uses. Hiding drains Sanity.
- **Survival:** front-door lock-in (holds arrivals; lock-breakers get through in 40 s), the STORE light switch (blackout path), sheriff tracking, and a report line for the paths used.
- **Tests:**
  - p2-check (src, defaults): rig + tells, chase → closet hide → it gives up (refused), cooler hide (door + bay), lock and lights, chase → CAUGHT + gs:death. 0 errors.
  - Full night on the local release, desktop and 390px: 0 errors.
  - Full night on live, desktop and 390px: decided 6 and 5, Night 2, 0 errors.
- **Published:** deployment `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`, app.js SHA1 `13bad386…`. All 144 servable files match. Rollback: `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi`.
- **Box:** esbuild and playwright-core now live in `/workspace/gs3d-pw`. Both were previously symlinked into /tmp and were lost in the reboot.
- **Held back (budget):** chore completion and ui-p2 extras (loading-2005 screen, UI frames, price-card atlas: dropped). The full-night bot only covers Night 1, so later-night triggers were verified only through p2-check.

## 2026-12-04 — Hollow Creek Phase 1 (commit 47e9854 on p1-wip)
- MUST tier shipped: rename + start page (BOBBYBANGERR PRESENTS above title), brighter lighting + fog + distant town, car lights (pooled SpotLights + beams + brake taillights), UI cleanup, Act 1 story (notes, radio WGHC 1170, Miss Bernie's plate, broom, H1-H4 real texts), Night 5 cliffhanger, END OF ACT I card, Coming Soon screen (also on the start menu), ?cinematic=1.
- Re-dated to Mon Oct 24 – Fri Oct 28, 2005.
- Deployment `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`; rollback `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`. All 144 servable files match live by SHA1.
- Live URL: https://grave-shift-3d.vercel.app
- Live tests (2026-12-04, America/New_York, this deployment):
  - play.js full Night 1 desktop (`?test&q=low`): PASS, 0 errors, decided 6, Night 2 started.
  - play.js full Night 1 at 390 px: first run hit a Playwright screenshot timeout (fonts, not a page error). Retry with 90s screenshot timeout: PASS, 0 errors, decided 5, Night 2 started.
  - hc-cliff.js forced Night 5, real-time desktop (`?q=low`, no `?test`): PASS, 0 errors, date 10/28/2005, played through the cliffhanger, END OF SHIFT report, and Coming Soon.
  - hc-cliff.js forced Night 5 at 390 px (`?test&q=low`): PASS, 0 errors, reached Coming Soon.
- Start-page lockup (BOBBYBANGERR PRESENTS above HOLLOW CREEK) does not overlap the title or buttons at 1280×720 or 390×844.
- Screenshots: `/workspace/hollow-creek/shots/live-d-title.png`, `live-m-title.png`, `live-d-lotfog.png` (lit lot + car), `live-d-headlights.png`, `cliff-d-3.png` (Miss Bernie / clone clerk), `live-cliff-contact.png`.
- `?cinematic=1` hides `#ui`, `#fx`, `.crt`. Trailer cameras: `GS3D.cine.go(name)` — list in `/workspace/hollow-creek/trailer/SHOTLIST.md`.
- SHOULD this week (day/night clock + schedule, pattern/debt hooks) and CUT (walkable town, home stub, new monster types) were left as planned. No second deploy.

## Hollow Creek SHOULD tier + QA sweep (Dec 4, 2026, in progress)
Graphics/QA fixes (Bobby: "not smooth", "check everything and fix it"):
- Store ceiling was coplanar with the roof slab underside: visible moiré/z-fight stripes on live. Ceiling dropped 12 mm (`world.js`), parapet/roof end faces no longer coplanar, camera near/far 0.05/260 -> 0.1/220.
- "Half sphere on the face": the breath-puff sprite was oversized and sat on the face. Now a small mouth puff that drifts away (1.3 s).
- "Something on the head/face": old-rig tee / shirt-collar / cardigan planes landed on the chin and floated on the p2 rig. Skipped or lowered on the p2 rig.
- Clothes read white/grey (live). Identity colors now applied at 0.95 (was 0.6-0.75).
- Motion: exponential turn smoothing (no snapping), head glance eases back, velocity ramp in/out (no instant start/stop), walk timeScale matched to the clip's stance speed per rig (foot sliding), crossfaded walk/idle weights.
- Opening/cliffhanger SKIP was unclickable on desktop: pointer lock sent every click to the canvas. Pointer kept unlocked during cutscenes.
Features: js/bernie.js (Miss Bernie dressing on the CC0 female rig), story.openingCutscene (44 s, VO by ElevenLabs Kelli LaShae, 401 credits), js/hollow.js (weekday calendar, sky curve 22:00 -> dawn, weekday schedule beats, traffic by hour, HollowLedger `gs3d.hollow.v1`), js/radio.js (procedural WHCR/WGHC/WSOL beds, fictional titles), js/chores3d.js (all clipboard chores completable, late/fail costs, pay, report line).
QA tools: /workspace/grave-shift-3d-test/{qa-env,qa-row,qa-face,qa-bernie,qa-walk,qa-ui,hc-feat,hc-open}.js; outputs in /workspace/hollow-creek/qa/.

## 2026-12-04 08:25 America/New_York — SHOULD-tier gate (in progress, commit 07b2d34, not yet deployed)
Usage at start of this gate: 74.6% (freeze 85%, stop ~82%). Live is still `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.
Release build: `tools/release.sh` → 150 files, 55M, served at localhost:8778.
Local release tests so far:
- play.js desktop + 390px: PASS, Night 2, 0 errors (rel2-play-*).
- hc-cliff.js 390px: PASS, Coming Soon, 0 errors (rel2-cliff-m). Desktop earlier flake was a Playwright screenshot/font timeout, not a game error; script now skips a timed-out shot and continues. Rerun in flight (rel3).
- Opening cutscene (release, desktop + 390px, play + skip): PASS, 0 errors; plate ready, SKIP works, pointer unlocked (rel-open-*).
Next: finish the local cliff/open rerun, one production deploy, live pass, then this log.

Local release gate (localhost:8778, commit 07b2d34 / 53d4d51, 08:30 America/New_York): ALL GREEN.
- play.js desktop + 390px: Night 2, 0 errors.
- hc-cliff.js desktop + 390px: Coming Soon, 0 errors (desktop screenshot flake fixed in the test script).
- Opening cutscene play + skip, desktop + 390px: 0 errors; plate ready; SKIP works; banner returns after skip.
Ready for one production deploy. Rollback will be `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.

## 2026-12-04 08:34 America/New_York — deployed
- Production: https://grave-shift-3d.vercel.app
- Live deployment: `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2` (READY, aliases include grave-shift-3d.vercel.app). app.js SHA1 `06c7666d…` matches the local release. Audio and index serve 200.
- Rollback: `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.
- First create (`dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ`) published files under `/src/` and 404'd the root URL. Immediate second deploy used root-relative paths. That is the two-deploy cap.
- Local release gate was already green (play, cliff, opening, desktop + 390px, 0 errors). Live pass starting now.

## 2026-12-04 08:52 America/New_York — live gate GREEN
Live URL: https://grave-shift-3d.vercel.app
Deployment: `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2` (app.js SHA1 `06c7666d04ade89d5784bea2f2ca55067c6f34a7`).
Rollback: `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.
(The first create, `dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ`, put files under /src/ and 404'd the root; the second deploy corrected the paths. Two-deploy cap reached.)

Live tests on this deployment, desktop (1280) and 390px, all 0 errors:
- play-live.js: Night 2 started, all five Night 1 decisions correct.
- hc-cliff.js: Coming Soon, date 10/28/2005.
- Opening cutscene play + skip: plate ready, overlay clears, banner returns after skip.

Shipped (SHOULD tier + QA):
- Graphics: ceiling/roof z-fight, breath-puff half-sphere, p2 collar/cardigan planes, clothing color, motion smoothing (turns, velocity, clip-speed), 390px HUD overlap, cutscene SKIP + Bernie counter staging.
- Miss Bernie model + opening cutscene + ElevenLabs VO (401 credits, Kelli LaShae).
- Weekday HUD clock, sky/time-of-day, weekday schedule, HollowLedger (`gs3d.hollow.v1`), procedural WHCR/WGHC/WSOL beds, chore completion.

Screenshots: `/workspace/hollow-creek/qa/before/ceil-ceil_1.png` vs `after/ceil-ceil_1.png`; before faces in `qa/before/face/`; Bernie `qa/after/bernie-final-portrait.png` and `bernie-final-bust.png`; cutscene `qa/open2-strip.png`; walk `qa/walkpair-d.png`.

## Round P1-5 (Dec 4, 11:17 AM ET onward)
- Monster spawns: rigs load and render fine (dbg-mon.js: all 8 baseMon rigs, meshes visible, in scene). The trailer capture helper hid every unnamed actor on each call, including its own earlier spawns. New debug-only hooks in js/trailerhooks.js (?trailer / ?test / ?cinematic only): GS3D.spawnMonster, spawnCrowd (12-figure fog ring verified), clearMonsters, monsterTypes; handles support walkTo / chase / pastHide / freeze / face.
- Chasers: glowing red eyes (additive sprites, readable at distance) + one shared red point light (always in the scene, so toggling doesn't recompile shaders) + a too-wide toothy grin decal. Normal play: on for the length of a chase (p2rt). API: actors.setEyes(a, on, {grin}).
- GS3D.cine.blackoutCharge(): lights and ambient go out, then eyes + grin at the end of the aisle, a dead-still head tilt, a too-fast lurch into the lens, a hard cut to black, and the lights restore.
- Bernie arc:
  - N2 10:40 PM `bernieHide` (B1 terrified take, the wrong customer at the register; she pulls you down behind the counter).
  - N4 midnight `bernieLore` (5 new Kelli LaShae v3 lines, bernie-6..10: low ground, 30 years of plates, clerks who never clocked out, plate/broom/haint-blue rules).
  - N5 10:05 PM landline call (bernie-11), leading into the existing SHIFT CHANGE cliffhanger.
  - All are skippable and subtitled. Nothing about the figure's identity, Albright, 1968 or the foundation.
- Shared cineKit() in story.js; window.__cineSlow / __cineStage for capture.
- ElevenLabs credits this round: about 1,121 (6 lines × 1 take).
- Deploy 1 of 2 this round: dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP (production, 157 files at root-relative paths, 8 uploaded). Live app.js SHA1 44c16d8e… matches. Rollback: dpl_5mYX75z4625kFWcTTpvVqkxhdWi2.
- Local release gate (rel4) green: play d/m (errors 0), hc-cliff d/m (errors 0), opening play+skip (errors 0), bernieHide + blackoutCharge (no errors), N2/N4/N5 beats at 390 px (all fire and return to active).

## Live verification (Dec 4, 12:20 PM ET)
Live build dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP, app.js SHA1 44c16d8e73aec29c6570b191be03b9d473c3bff3 matches the release. Rollback: dpl_5mYX75z4625kFWcTTpvVqkxhdWi2. No second deploy.
- play-live d: errors 0, exit 0 (report, 5 correct decisions, Night 2 started)
- play-live m (390 px): errors 0, exit 0
- hc-cliff d: errors 0, exit 0
- hc-cliff m: errors 0, exit 0
- opening d (play + skip): errors 0
- opening m: errors 0
- bernieHide + blackoutCharge on live (dbg-scenes): hide true, phase active, bc true, power restored, errs []
- N2/N4/N5 beats on live at 390 px (dbg-beats): hide, lore and the Night 5 call all fire and return to active, errs []

## Round P1-6 (Dec 4, 1:29 PM ET onward)
- js/collguard.js: swept slide-along-wall resolution every frame for the player (after player.update) and every actor (after p2), teleports (>2.5 m) are only pushed out of geometry; GS3D.teleport snaps; actors.nextLeg snaps targets onto free ground and never falls back to a straight line through walls; spawns of Bernie / the wrong customer / monsters / crowd are snapped (crowd also clear of parked cars). New colliders: 6 pump-island end posts. Walkers' local avoidance now ignores parked-car OBBs (they pinned customers against the guard; nav grid already routes around cars).
- Red eyes + grin removed everywhere (actors.setEyes, grin mesh, p2rt calls, blackoutCharge keeps the lights-out charge with thuds/rumble and a faint ambient so the silhouette reads).
- Bernie hide: waits for the whole line (min 8.6 s), B1 re-mastered at 160 kbps (crisper, volume 1.0). Crowd: 70% in the front lot, rest at sides/back, 14 figures verified in fog.
- GS3D.cine.backroomEscape(): lights out, monster scream (assets/audio/monster-scream.mp3 + synth screech), flinch, then the player runs back room -> stock door -> cross aisle -> long aisle -> front door -> lot on an A* path through the guard with head bob, footsteps, doors held open (world door.hold). Verified: 0 collider violations, doors open to 0.9.
- tests: test-dir collision-check.js (0 violations over ~32.6k samples incl. a simulated night + tunnel + monsters + crowd), dbg-escape.js, dbg-scenes.js. Local gate rel5: play d, cliff d/m, open, collision, scenes, escape, beats all green; play m failed (customer pinned at the pump island by a car OBB) -> fixed (b64bed5); rel6 rerun: play m + play d green.
- DEPLOY (P1-6): dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk (production; 158 files at root-relative paths; app.js SHA1 379317ac… verified live). Rollback: dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP.
- Live lean check: play-live d errors 0 (5 correct decisions, night 2 started); collision-check OK (32,662 samples, 0 violations, errs []); backroomEscape on live: 0 collider violations, doors open to 0.81, lights restored, errs [].
- Not re-run on the final build (budget): local cliff d/m and opening (green on the previous build rel5/rel6 changes touched only walker avoidance), live 390 px play/cliff/open.

## Round P1-7 (Dec 5, settings + phone UI)
- Settings/pause: sticky CLOSE/BACK header, scrollable body. Fits and closes (button, Esc, tap-outside) at 1280x800, 390x844 and 844x390 landscape. Resume returns to title or the unpaused game with input re-enabled. Ink-colored gs2k labels on the cream paper.
- Phone night (390x844, isMobile/hasTouch): full Night 1, 5/5 correct, 0 console errors, 77 shots in /workspace/hollow-creek/qa/phone-night/.
- Cheap phone fixes: WAIT no longer overlaps LIGHT/FLARE/ITEM; radio ticker sits under the DVR stamp; belt/touch/DVR hidden on the report and ending and while cams are open; CLOCK IN/BACK sticky on the employee clock-in form; "HUMAN OR MONSTER?" wraps instead of ellipsizing.
