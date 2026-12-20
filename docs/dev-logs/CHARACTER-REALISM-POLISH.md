# Character realism polish + monster true forms — Dec 20, 2026

Branch `cursor/character-realism-polish`.

## Characters
- **Looks** (`js/chars/looks.js`): per-person face, age, skin tone, hair and outfit variation, body-type proportion shaping (vertex shaping on cloned geometry so bone scales and rigs stay intact), and fitted jewelry. Generated people without an identity card now pick the male or female base rig from their traits instead of always falling back to the male regular.
- **Clothing** (`js/chars/fabric.js`): procedural object-space fabrics (denim twill, flannel, knit, cotton, leather/suede, corduroy, canvas, jersey, linen...) with fine, subtle weave and bump/roughness, tuned so the pattern does not alias into moire on phones. Clothing meshes have no UVs, so the scale is object space.
- **Accessory fit** (`js/chars/measure.js`, `js/chars/fit.js`): measures each model's head and neck from the posed skinned geometry, then places hats, bonnets, bandanas and glasses per head. Fedora brims were narrowed, bonnets made opaque and widened over hair, bandanas lifted above the brow. Fitting runs after body shaping.
- **Idle + secondary motion** (`js/anim/lifelike.js`): gender- and age-aware idle stances and gestures (weight shifts, hip cant, hand-on-hip / clasped hands for women; grounded stance, hands near pockets, folded arms for men; reduced motion and a slight stoop for elders), plus a subtle damped-spring secondary motion on fuller builds and loose clothing, driven by stride and turns. No per-frame allocations; off during frozen tells.

## Monster true forms
- **New module** `js/creatures/trueform.js`: every full-intensity reveal swaps the human disguise for a completely separate procedural monster model (split-jaw, gaunt, crooked, jerky, drowned, husk, crawler, stalker, Haint of bark and branches, void, tendril, centipede, moth, static, lamb), mapped per creature id in `FORM`.
- **Emergence** (~4.2 s): the human locks and convulses, the torso splits, the true form claws out, and the empty human shell crumples and dissolves, leaving only the monster.
- **Materials**: cached procedural organic PBR sets (albedo, normal, roughness) for sinew, hide, bark, bone, wet, ash, shadow and rag, with mid-dark values, emissive fill from the albedo and a grazing-angle rim term so surface detail reads in the dark store.
- **Cohesion**: humanoid forms get a continuous flesh core from pelvis through belly, ribcage and neck to the shoulders, plus shoulder, elbow, hip and knee joints, so the body reads as one creature.
- **Cleanup**: `RevealKit.updateForms` now removes a true-form holder once its actor leaves the scene, and runs even when no reveal is active, so removed monsters no longer leave their form behind.
- Lore guardrails: nothing depicts the enslaved dead; the Haint is a shape the Hollow makes; no imagery from living sacred traditions.

## QA
- Headless smoke on desktop 1280x800, phone portrait 390x844 and phone landscape 844x390 at `?q=low`, with characters spawned and a full monster reveal: 0 console errors, 0 404s (source tree and split release build).
- Release build: esbuild `--bundle --splitting --format=esm`; `app.js` ~1.38 MB plus a shared three.js chunk ~0.75 MB.
