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
