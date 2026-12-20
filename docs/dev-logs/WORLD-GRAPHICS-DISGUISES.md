# World graphics overhaul + human disguises — Dec 20, 2026 (ET)

Branch `cursor/world-graphics-and-disguises`, from `main` at `120b81a`.

## Bobby's request
"make sure customers and monsters in their human forms don't get the monsters traits physically. The humans who are monsters can have small tells but nothing too direct. Also can we upgrade the graphics of the world itself to the same level? Upgrade the graphics to the highest of your capability."

## Disguise audit
- `identity.js`: `skinTone(id, monster)` pulled monster skin 28% toward pallor and 30% toward grey-green `#9aa892`; `handTone` 50% / 45%. Both now return the natural human tone.
- `actors.js`: fallback archetype tint and `dress2k` added a 10% monster-colour wash; `dressMon` washed the monster rigs toward pallor; monster eyes were matte (`roughness 1.0`) and skipped the wet eye highlight. All removed.
- `actors.js` `dressMon`: `tell_frost*` nodes now hidden with the fringe / spark / inner veil while disguised.
- `p2rt.js`: Static Man's chroma-fringe body shell showed within 2 m before any reveal; now only during a chase after it drops the disguise.
- Kept subtle tells: late head turns, reduced idle motion, stillness (Stone-Still), stare / no-blink, camera, reflection, shadow and footprint tells, dialogue slips, clothing tells (old suit, dry in rain).
- Regular customers: no path applied monster traits to `isMonster: false` actors.

## True-form lighting
`organicMaterial` used `emissiveMap = map`, so the self-glow was multiplied by the dark albedo and crushed in store light. Now `emissiveMap = null`, flat emissive intensity 0.4 (shadow kind 0.3), slightly lifted albedo, stronger rim.

## World graphics (`js/world/graphics.js`)
- Surface detail via `onBeforeCompile` on existing PBR materials, world-space and procedural (no new textures, no extra draw calls): linoleum tile checker, grout, wear and scuffs with roughness variation; painted walls with mottling, low grime, drips and scuffs; acoustic ceiling tile grid, pinholes and stains; asphalt/concrete aggregate, cracks, oil and damp patches with lower roughness where wet; ground noise.
- Moonlit sky dome (stars, drifting clouds, moon + halo, horizon glow), follows the camera, tone-mapped.
- Procedural PMREM environment fallback if the night HDRI has not loaded.
- Baseboard trim, chair-rail line and conduit runs merged into two meshes; warm counter practical, cool cooler lights (extra ones on med/high); additive halos on canopy lights, pole sign, street lamp and storefront.
- Low tier (`?q=low`) gains cheap puddle discs; med/high use `PCFSoftShadowMap`.

## Tests
See PR description / final report for desktop, phone portrait and phone landscape QA on source, build and live.
