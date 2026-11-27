# GRAVE SHIFT 3D (v2)

This is the first-person 3D version of GRAVE SHIFT. You work the night shift at a 1977 roadside gas station for five nights. Customers come in, and some of them aren't people. Watch them, talk to them, check the cameras, then **SERVE**, **REFUSE**, or **call the SHERIFF**. You have to keep Sanity, Reputation, and Law (trust) up until 6 AM.

It runs in any modern browser. There's no install and no build step for development.

## Run locally
```
cd grave-shift-3d && python3 -m http.server 8777
# open http://localhost:8777/  (add ?q=low|med|high to force a quality preset)
```

## Release build (what is deployed)
`tools/release.sh` uses esbuild to bundle `js/` and three.js into one `app.js`. It merges the CSS, inlines the v1 radio data, and writes a flat 19-file copy to `/workspace/grave-shift-3d-release` (about 17 MB on disk; Low downloads about 6 MB, Med/High about 15 MB).

## Controls
| | Desktop | Touch |
|---|---|---|
| Move | WASD / arrows (Shift = hurry) | left joystick |
| Look | mouse (click to lock pointer) | drag anywhere on the right |
| Use / interact | E or Space (or click) | USE button / tap |
| Observe / Talk / Items | O / T / I (at the counter panel) | panel buttons |
| Serve / Refuse / Sheriff | **hold** F / X / H (or hold the button) | hold the button |
| Cameras | walk to the monitors, 1-4 switch feeds | tap a thumbnail |
| Wait (fast-forward) | Z | WAIT button |
| Logbook / pause | L / Esc | icons top-right |

Hold time is 400, 600 (default), or 900 ms. Settings also cover sound, the VHS effect, big text, quality (Low/Med/High), look speed, and inverted Y.

## Structure
- `index.html`, `css/` (`styles.css` game UI, `loading.css` Jamal's VHS loading card)
- `js/main.js`: boot, renderer, input/interact routing, the CCTV loop, and the `GS3D` test API
- `js/world.js`: the station, forecourt, lights, rain, mirrors, CCTV cameras, props
- `js/actors.js`: customers on the Quaternius rigs, 3D tells, cars, breath, footprints
- `js/identity.js`: per-customer identity cards (pass 3). Each customer id maps to a body, skin tone, hair, beard, clothes and patterns (object-space plaid/check/print shader), hat, and props that match their OBSERVE/cameraCaption text. Pallor: skin pulls toward #c9c6b8, monsters further toward #9aa892, and hands on the counter use the same scale.
- `js/game.js`: nights, queue, tells, decisions, events, meters, reports, endings (ported from v1 and updated with Imani's 3D rules)
- `js/player.js`, `js/audio.js` (all sound is generated in code with WebAudio and positioned in 3D), `js/fx.js` (post stack: Render, UnrealBloom, Film, Output, VHS, FXAA), `js/config.js` (quality presets)
- `data/customers3d.json`: Imani's roster/nights/events (the single source of truth for content)
- `assets/props-{hi,lo}-{0,1}.glb`: all props (two chunks per tier), one scene per model. `assets/tex-{hi,lo}.glb`: PBR material sets plus Jamal's pass-3 textures (`p3_*`). Both are made by `tools/pack.mjs` from the per-model files.
- `vendor/three`: three.js r187 (MIT)

## Test API
Load `?test` for instant text and short banners. `window.GS3D` exposes `state()`, `teleport(x,z,yaw)`, `sim(seconds)`, `interact(id)`, `hot()`, plus `game`/`world`/`player`. The Playwright smoke tests are in `/workspace/grave-shift-3d-test` (`play.js`, `tells.js`, `boot.js`, `perf.js`).

See CREDITS.md for every asset and license.
