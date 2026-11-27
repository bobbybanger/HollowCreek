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
