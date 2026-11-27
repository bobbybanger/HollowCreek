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
