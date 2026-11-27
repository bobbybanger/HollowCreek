# Pass 3 progress (GRAVE SHIFT 3D)

Updated: Fri Nov 27 2026, 12:25 PM ET.

## Done (in source, /workspace/grave-shift-3d)
- [x] Before shots saved: /workspace/grave-shift-3d-shots/pass3-before/ (title, forecourt, customer, observe, desktop + m-)
- [x] Characters rebuilt without palette merge (per-part materials): assets/chars/man.glb, farmer.glb (from gs3d-src/pp, `--palette false`)
- [x] js/identity.js: identity cards for all 31 customers (skin, hair, beard, plaid/check/print shader, hats incl. EARL mesh cap, glasses, badges, props), pallor hands
- [x] js/actors.js: dressBody/dressHead/dressProps, ANIM by model, hand tone + ring
- [x] Jamal quick wins in js/world.js: front door (bronze, 0.08 stiles, crash bar, kick plates, rain glass, closer, OPEN 24 HRS), back/bath doors (panels, kick plate, grime, crooked labels),
      pumps (0.78x1.5x0.52, faces, round globes, 0.03 hose, nozzle boot, grime, oil stains), canopy (0.5 m fascia texture, I-beams, soffit grime, uneven panels, rust cuffs),
      counter laminate + wear decal + nosing, neon pole moved to (10.5, 17.8), 5.0x2.9x0.3 cabinet at 10.8 m, emissive 2.3, spill 7/14, shimmer flicker; bloom 0.5/0.55/0.7; tubes 2.2; face fill light
- [x] Pass-3 textures packed into assets/tex-{hi,lo}.glb as p3_* (tools/pack.mjs); tex-hi 4.5 MB (<6 MB)
- [x] Title camera from road shoulder (sign in frame); play.js forecourt shot angle updated
- [x] CREDITS.md / README.md updated; assets/LICENSE-pass3.txt
- [x] Release rebuilt 12:11 (/workspace/grave-shift-3d-release, 22 files)

## Tests on the 12:11 release (port 8778)
- [x] play.js desktop: Night 1 complete, 0 errors
- [x] play.js 390px: Night 1 complete, 0 errors
- [x] fixes.js: 5/5 PASS
- [x] tells.js: 0 errors
- [x] aaliyah verify.js 390 + 1440: 0 errors, cams caption shows
- [x] after closeups: lineup.js earl-hodge desktop + m -> /tmp/lu-after

## Remaining
- [x] copy after shots to /workspace/grave-shift-3d-shots/pass3-after/
- [x] upload changed release files + create_deployment (project grave-shift-3d, production)
- [x] verify live URL, refresh /workspace/grave-shift-3d.zip
- DEPLOYED 12:38 PM ET: dpl_24xahzTgP4gutC9KMCBQ1ApwTsXK, live smoke 0 errors; zip refreshed (15.6 MB). PASS 3 COMPLETE.
pass3 deploy started 12:38
