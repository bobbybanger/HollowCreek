# Hats, purses, hands, clothing and horror darkness — Dec 20, 2026 (ET)

Branch `cursor/fix-models-and-darkness`, from `main` at `2001ac7`.

## Bobby's request
"Hats are still messed up, the purse carried by women is messed up and it doesn't sit correctly. Hands are still monster like on the first customer. ... Purses should be on shoulders and they shouldn't clip through the person, hands for humans should be completely regular hands. Also make the night darker. ... And make the store get even darker when the lights are off." Plus: clothing should be separate pieces, fitted but not tight, proportionate, no clipping.

## Root causes and fixes
- **Hats:** the accessory group lived in actor-root space and only copied the head position, so head pitch/roll and the lifelike head yaw left hats floating, tilted or sunk. It is now attached to the head bone (`actors.js`), and `lifelike.js` no longer writes accessory yaw for bound groups. Brimmed hats lowered slightly in `fit.js`.
- **Purse:** Bernie's purse hung from the forearm bone and swung through her body. Rebuilt as a shoulder bag in root space and bound to `spine_03`: strap loops over the left shoulder, bag hangs outside the left hip with clearance.
- **Hands:** `handOnCounter` drew a separate prop (box palm, splayed capsule fingers) over the counter, which read as a monster hand; removed, the customer's own rigged hand is used. Body shaping scaled vertices weighted to hand bones; hands are now skipped. The shared clips keep fingers balled into fists; `relaxHands` slerps finger joints toward the bind pose (skipped for revealed monsters).
- **Clothing:** chars2k tops/bottoms are skin-tight copies of the body, and bust/glute shaping exaggerated them. Shaping reduced (bust 0.25 -> 0.08, glutes 0.12 -> 0.05). `garments.js` clones each top/bottom into a separate skinned garment: normal offset by fabric ease (loose vs gently skimming), offset field smoothed so cloth bridges hollows, clamped to stay outside the skin, surface lightly smoothed; the source shell is hidden. Top hems are dropped ~15 cm to just under the hip crease, levelled, and re-weighted to pelvis/spine so shirts hang over the waistband as their own piece.
- **Night:** fog `0x27303b` -> `0x10151d` and denser, background `0x0f1620` -> `0x05080d`, environment intensity 0.7 -> 0.42, sky dome colours darker, hemisphere ~55% at night.
- **Lights off:** when sales lights are off or power is out, hemisphere and environment intensity fall to ~14%/15% of the already reduced night values and the counter face fill drops to 3%.

## QA
Headless smoke on source and on the split release build, desktop 1280x800, phone portrait 390x844, phone landscape 844x390 at `?q=low`: 0 console errors, 0 404s.
Release built with esbuild `--splitting --format=esm` (three.js in `chunk-WNSWNZMZ.js`); every JS file < 1.5 MB.
