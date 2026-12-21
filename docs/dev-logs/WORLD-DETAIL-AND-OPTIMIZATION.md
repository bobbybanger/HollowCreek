# World detail and optimization pass — Dec 20, 2026 (ET)

Branch cursor/world-detail-and-optimize, from main at 25e0fe7 (PR #29).

## Bobby's request
"Okay now make the world more detailed and look more realistic like as well. And optimize the game."

## What was added (js/world/detail.js, buildWorldDetail)
All new decoration is static, adds no colliders or interactables, and is baked into one merged mesh per shared material plus a few InstancedMeshes. Every label, sign and decal comes from one shared procedural canvas atlas (512 px on Low, 1024 px otherwise). The whole pass is 11 draw calls per render pass.

### Store interior
- Overhead cigarette/tobacco rack above the back cabinet behind the counter: three rows of coloured packs with atlas faces, tobacco tins on top.
- Acrylic lottery scratch-off tray, impulse candy/gum/lighter trays, receipt printer with paper roll, clipboard with shift schedule, coffee thermos.
- Cork bulletin board on the west wall with local flyers (lost dog, Mt. Zion homecoming, yard sale, help wanted).
- Convex corner security mirror above the coolers.
- Price-tag rails with tiny price stickers on every gondola shelf edge and the back run, promo shelf talkers, hanging aisle category signs.
- Dense stock filler: about 750 instanced tinted boxes on the gondola faces so aisles read as stocked (decorative only; inventory quantities unchanged).
- Cooler wire racks and edge frost on the back glass coolers and wall cooler doors.
- Ice cream chest freezer by the front windows; cup dispenser, lid stacks, napkin dispenser and creamer/sugar caddy at the coffee/fountain station.
- HVAC ceiling vents, ceiling conduit run, window decals (OPEN neon, WE ID UNDER 25, Georgia Lottery, faded promo, lotto jackpot), height-strip tape by the door, entrance welcome mat and tracked-in dirt.

### Exterior (lighting untouched)
- Yellow safety bollards at island ends, trash cans on the islands, canopy soffit light frames.
- Moths/insects drifting around the canopy lights (one Points draw, shader-animated).
- Outdoor ICE merchandiser, newspaper boxes, propane cage, wall payphone on the east wall, dumpster sign and bags.
- Utility pole with transformer and sagging service-drop lines, cracked asphalt decals, caution-striped wheel stops, wooden fence posts and rails on the west edge.
- Instanced grass/weed tufts around the lot edges and a fuller layered pine/oak treeline.

PR #29's darker outdoor night and pitch-dark lights-off interior are preserved: no light, fog, sky or exposure values were changed.

## Optimization (js/perf/optimize.js, optimizeScene)
Runs once after the world, graphics upgrade, static merge, actors and inventory are built:
1. Material dedupe: identical plain materials share one instance (about 400 swaps).
2. Prop merge: static meshes, including shadow casters and the sub-meshes of the 2005 GLB props, are merged by material/layers/shadow flags/layout/8 m cell into world.mergedStatic (about 337 meshes removed). Moving or named parts are left alone (doors, cooler doors, hose/nozzle, switches, screens, LEDs, anchors, hidden objects, held references).
3. Shadow hygiene: tiny decorative meshes under 12 cm radius stop casting shadows.
4. Static matrix freeze: meshes whose local transform never changes get matrixAutoUpdate = false after one updateMatrix(); groups, pivots, doors, vehicles, actors and bones keep updating.

?noopt disables this pass. The moths update one shader uniform per frame (no allocations).

## Benchmark (headless Chrome + SwiftShader, clocked in at the counter)
| Case | Draw calls | Triangles | Geometries | Textures |
|---|---|---|---|---|
| Phone ?q=low before | 446 | ~71k | ~601 | 114 |
| Phone ?q=low after | 349 | 97k | 573 | 110 |
| Desktop ?q=med before | 4,193 | not recorded | not recorded | not recorded |
| Desktop ?q=med after | 2,292 | 413k | 1,086 | 302 |

Frame times under SwiftShader are CPU-bound and noisy on the shared box, so draw calls are the reliable comparison.

## QA
Source and split release build, ?q=low, desktop 1280x800, phone portrait 390x844, phone landscape 844x390: 0 console errors, 0 404s.
Release built with esbuild --splitting --format=esm (three.js in its own chunk); every JS file is under 1.0 MB (app.js plus shared chunks).
