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
