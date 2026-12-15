# HOLLOW CREEK QA suites

Headless browser tests (Playwright driving Chrome with SwiftShader, free and open source). Copied here in Act III M2 (Dec 14, 2026) so they live with the game.

## Run

1. `npm install` in this folder (Playwright only). Chrome is expected at `/usr/bin/google-chrome`; set `CHROME=/path/to/chrome` otherwise.
2. Serve the game from the repo root: `python3 -m http.server 8801 --bind 127.0.0.1`.
3. Run a suite: `BASE=http://127.0.0.1:8801/index.html node regress.js phone`. Point `BASE` at the live site to verify a deploy.

Every suite ends with `errs N ... miss N` (console errors and missing files); both must be 0.

## Suites

| File | What it covers | Options |
|---|---|---|
| regress.js | Act I/II regression (title, nights, weekend paths, settings) | argv: desk, phone, land |
| music.js | The score (js/music.js): cues, lazy loading, tension layer, radio files | VP |
| mn1.js, mn3.js | Halloween Monday (Act II M7) | |
| fm.js | front menu, Continue, the Act III Coming Soon screen | |
| uid.js | UI on desk, phone and landscape (sheets, choices, trailer HUD) | |
| sn1.js, h78.js | Sunday night (M6), history texts H7/H8 | |
| perfz.js, perfst.js | phone perf (draw calls per frame): zones, and the station at counter/floor/lot | perfst: NIGHTS="1,5,a3,a3w" |
| a3t.js | Act III Tuesday night 6 (test mode only) | VP, PICK (0 cash, 1 keep), DEBT, ARGUED, SHOTS |
| a3d.js | Act III Tuesday daytime, Miss Dess's cake | VP, PICK (0 eat, 1 decline), SHOTS |
| a3w.js | Act III Wednesday night 7: Quiet Accounting, Second Shift, salt, broom, refusal, Toll Man, Tyler | VP, DEBT, ARGUED, TOLL (serve/refuse), TY (0 stop, 1 loose), NOSALT, NOBROOM, SHOTS, SECSHOT |

Viewports: desk 1280x800, phone 390x844, land 844x390. Run at most about three suites in parallel.
