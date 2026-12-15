# Performance plan (handoff)

**Targets:** desktop 60 fps (16.7 ms frame) at med and high. Phones 60 fps target on low, **30 fps hard floor** (33.3 ms), no hitch > 50 ms during play (zone loads excepted, and those must show the loading screen). Measured on: a mid-range Android (e.g. Pixel 6a class) and an iPhone 12 class device on the live URL, plus the headless proxy (Playwright + SwiftShader, `tools/qa/perfz.js`, `perfst.js`) which is slower than real phones: use it for *draw calls, triangles and shader programs*, not fps.

## 1. Measure first (tools that already exist)
- **In-game HUD:** `?perf` URL flag. `js/main.js` (~line 377) shows `fps · draws · tris · zone` from `renderer.info.render`, and writes `world._perf` for scripts. Extend it (test mode only) with: frame time p50/p95/max over the last 120 frames, `renderer.info.programs.length`, `renderer.info.memory.geometries/textures`, JS heap (`performance.memory` where available), and a 120-frame frame-time graph (canvas 120×40).
- **Quality preset override:** `?q=low|med|high` (js/main.js line 36).
- **Headless suites:** `perfz.js` (per town zone: calls, triangles, Δprog), `perfst.js` (station at counter/floor/lot; `NIGHTS="1,5,a3,a3w"`).
- **Current baselines (phone, low, draw calls per frame):** Wed day: house 28, main 16, records 26. Tue day: house 40, road 50, main 15. Act II Sunday: house 29, main 15, road 37, church 47. Station lot/store: 424–859 (headless, Act I scene + CCTV) — the heaviest scene and the main risk (P1 in docs/ACT3-BUILD-SPEC.md).

## 2. Budgets (per frame, low quality / med quality)
| Scene | Draw calls | Triangles | Dynamic lights | Shadow casters | Live skinned actors |
|---|---|---|---|---|---|
| Town zones | ≤ 80 / ≤ 150 | ≤ 80k / ≤ 150k | ≤ 2 / ≤ 4 | 0 / ≤ 12 | ≤ 6 / ≤ 10 |
| Interiors (house, records, side room) | ≤ 50 / ≤ 90 | ≤ 50k / ≤ 100k | ≤ 2 / ≤ 3 | 0 / ≤ 6 | ≤ 4 |
| Station store (counter view) | ≤ 180 / ≤ 300 | ≤ 150k / ≤ 250k | ≤ 3 / ≤ 6 | 0 / ≤ 16 | ≤ 6 |
| Station lot | ≤ 220 / ≤ 350 | ≤ 180k / ≤ 300k | ≤ 3 / ≤ 6 | 0 / ≤ 16 | ≤ 6 |
| Each CCTV feed render | ≤ 60 (low res target) | — | — | none | — |
| Creature reveal (extra) | +4 | +5k | 0 | 0 | 0 |
Shader programs: **Δprog = 0 after prewarm** in every scene (existing rule). Texture memory: ≤ 96 MB low, ≤ 256 MB med.

## 3. Rendering steps (in priority order; measure after each, record in the implementation notes)
1. **Station merge pass (biggest win).** Static store props (shelves, stock, cooler fronts, ceiling tiles, canopy, pumps, curbs) are loaded per model from `assets/props-<tier>-0/1.glb` (`js/world.js` ~line 81). At load, group static meshes by material and merge with `BufferGeometryUtils.mergeGeometries` (vendor/three/examples/jsm/utils) per material per area (store, lot, back room). Keep anything interactive (chore objects, doors, items you pick up) separate. Expected: store 300+ → ≤ 150.
2. **Instancing for repeats.** Shelf products, cans, bottles, chips, lot lines, pews (church), fence posts, trees, street lamps, Main Street windows: `InstancedMesh` per mesh/material. One draw call each.
3. **Texture atlas.** Small canvas textures (signs, price tags, records props) packed into atlases per zone; records-room already uses `recordsAtlas` (js/act3/records.js) — follow that pattern for the M4 side room and register/quilt.
4. **CCTV cost.** CCTV renders the scene again per feed. Low: 1 feed rendered per frame at 192×144 (PRESETS.low.cctv), round-robin, ≤ 12 fps total (already ~12 fps in main.js ~315); use a CCTV layer (`LAYER.CCTV` in js/config.js) that excludes small props, particles, and decals from feeds; feeds don't render when the monitor isn't on screen (frustum test on the monitor mesh). Med/high: 2 feeds per frame max.
5. **Mirrors.** Low has 1 mirror at 256 px (PRESETS.low). Render mirrors only when visible and within 8 m; update at 15 fps on low.
6. **Frustum culling:** ensure `frustumCulled = true` on all meshes except skinned meshes with wrong bounds; for skinned actors compute a correct bounding sphere once (`computeBoundingSphere` on the skeleton's bind pose + 30% margin) instead of disabling culling.
7. **LOD:** NPCs beyond 18 m use the `-mobile` / low variants already present for cars (assets/cars2k `*-mobile.glb`) and an impostor (billboard) beyond 35 m. `THREE.LOD` for trees and buildings on Main Street.
8. **Lights and shadows:** low: no shadow maps on env (`shadowsEnv:false`), no RectAreaLights (`rect:0`), ≤ 2 dynamic point lights with `distance` set; bake canopy light pools into vertex color / lightmap textures. Med: one 1024 directional shadow, update shadows only when the camera moves > 0.5 m or every 4th frame for static scenes (`renderer.shadowMap.autoUpdate = false`, set `needsUpdate`).
9. **Pixel ratio:** low `pr:1.0`, med 1.25, high 2.0 (js/config.js). Add **dynamic resolution**: if p95 frame time > 30 ms for 2 s, drop render scale by 0.1 (min 0.7); raise by 0.05 after 5 s under 14 ms. Post-processing (DVR shader, `js/era/dvr-post.js`) runs at the same scaled size.
10. **Post FX:** DVR/camcorder post is one full-screen pass; keep it one pass (no extra blur passes on low); bloom off on low (already).
11. **Particles:** rain (PRESETS `rain` 1800 low), steam, breath puffs, frost: fixed-size pools allocated at load, `Points` with one material each; never create/destroy per frame.
12. **Shader prewarm:** after zone build, render each new material once off-screen (or `renderer.compileAsync(scene, camera)`, three r15x) during the loading screen. Creature reveal materials (CREATURES.md §2) are compiled at boot.

## 4. CPU, memory and GC hygiene
- **No per-frame allocation** in update loops. Known offenders to fix: `new THREE.Vector3(...)` inside `Actors.update` (js/actors.js ~446–470: head block and breath puffs allocate several vectors per actor per frame); scan `js/town/*.js` and `js/p2/*.js` ticks for `new THREE.`, `.map(`, `.filter(`, object literals, closures. Hoist to module scope.
- Avoid `setInterval` for game logic (the typewriter uses one in game.js ~679; move it into the main loop with an accumulator so it pauses and stays in sync).
- DOM: batch HUD writes; only write `textContent` when the value changed; no layout reads (`getBoundingClientRect`) in the frame loop.
- Dispose geometry/material/texture on zone unload (town zones that aren't adjacent), keep the station resident (Act III rule).
- Target heap: ≤ 150 MB phones; no growth > 10 MB over a full night (perf soak test, TESTING.md).

## 5. Code splitting and loading
- `tools/release.sh` bundles `js/main.js` with esbuild into one ~2 MB `app.js` (minified). Plan: esbuild `--splitting --format=esm` with dynamic `import()` boundaries: `core` (engine, station, Act I), `town` (js/town/*, Act II), `act3` (js/act3/*), `creatures` (js/creatures/*), `trailer`. Title screen needs only core. Load the next act's chunk during the previous act's loading screen.
- The release script copies files by explicit list: when chunks are added, update `release.sh` to copy `*.js` chunks and update the deploy file list; verify with the live sha1 check.
- Data files: load per act (data/story2.json only for Act II; data/story3.json only for Act III — Act3.load() already does this).
- **Size budgets:** core chunk ≤ 900 KB minified (≤ 280 KB gzip), each act chunk ≤ 500 KB; first meaningful paint (title) ≤ 2.5 s on 4G (Lighthouse mobile, free).
- Fonts: woff2 subset only (assets/fonts).

## 6. Assets
- GLB: Draco or meshopt compression (gltfpack/gltf-transform, both free) for chars2k (8.4 MB), cars2k (11 MB), monsters2k (8.1 MB), era2k (9.9 MB); textures in KTX2/Basis (the vendor folder already ships `libs/basis` transcoder via release.sh) — target 60% size cut. Low tier loads only `-mobile`/`lo` variants.
- Textures: max 1024 on med, 512 on low; mipmaps on; anisotropy per preset.
- Audio: mono mp3 96 kbps for SFX (≤ 150 KB each), voice lines 64–96 kbps mono; decode lazily on first use but **pre-decode** anything needed in the next 60 s of the current scene during load (Bernie's plate line before 10:05, radio beds) to avoid a decode hitch.
- See ASSETS.md for the list and budgets.

## 7. Quality tiers and auto-detection
- Existing: `defaultPreset()` in js/config.js = low on touch or small screens, else med. Add a 3-second **benchmark on first launch** during the loading screen (render the station from the counter for 90 frames): p50 > 28 ms → low; < 12 ms on desktop → high. Store in settings; the Settings menu still overrides (existing QUALITY row, "(reload)").
- Low = shadows off, rect lights off, 1 mirror, small CCTV, mobile models, 1.0 pixel ratio, dynamic resolution on. Med/high as PRESETS.

## 8. Mobile-specific steps
1. Dynamic resolution (§3.9) on by default.
2. Cap at 60 fps; when the tab is hidden or the device is in low-power, pause rendering (`visibilitychange`).
3. Touch handlers `{passive:true}` except where preventDefault is required (hold buttons).
4. Avoid `backdrop-filter` and large CSS blur in overlays (expensive on mobile Safari); use solid 85% backgrounds.
5. Thermal: after 10 minutes, if p95 rises > 25%, drop one step of render scale permanently for the session.
6. Test on both 390x844 portrait and 844x390 landscape (landscape renders ~2× pixels: dynamic resolution matters most there).

## 9. Desktop-specific steps
1. Med default; high only if benchmark passes; cap pixel ratio at 2.
2. Shadows: 1 directional + baked; update shadow map only on change.
3. Allow unlimited fps but run game logic on a fixed 60 Hz step with interpolation (prevents speed-up on 120/144 Hz monitors).
4. Pointer lock for look; raw input.

## 10. Acceptance
- [ ] perfz.js and perfst.js: every scene within §2 budgets at low; Δprog 0 everywhere.
- [ ] New soak test `tools/qa/soak.js`: a full night in test mode at accelerated time, heap growth ≤ 10 MB, no frame > 50 ms after load (headless frame times logged; pass threshold 3× for SwiftShader).
- [ ] Real-device check by Bobby (or the implementer with remote devices, free tiers only): 30 fps floor on low on a phone at the station counter and Main Street. Record results in implementation notes.
- [ ] Bundle: core chunk ≤ 900 KB minified; the release verified live with sha1.

Estimate: 5–8% of a weekly limit (station merge + instancing 2–3%, CCTV/mirrors/LOD/lights 1–2%, splitting + asset compression 1–2%, auto-detect + soak tests 1%).
