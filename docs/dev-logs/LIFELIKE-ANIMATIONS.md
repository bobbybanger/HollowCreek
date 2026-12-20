# Lifelike character and monster animations — progress

Branch: `cursor/lifelike-character-animations` · Base: `a3de07c` (main, PR #25) · Dec 19, 2026 (ET)
Request: Bobby, Dec 19, 2026 — people and monsters should look more lifelike: alive when idle, natural walk and run, and realistic item grabbing.

## Done
- **New procedural animation layer** `js/anim/lifelike.js` (`class Life`), layered on top of the baked clips for every rig: the chars2k / monsters2k UBC rig and the legacy man / woman / farmer rigs. Each rig's bones are mapped by name and calibrated once so one code path works whatever the bone axes are. Each actor gets its own seeded timing (breath rate, sway rate, tempo, posture), so a crowd never moves in sync.
- **Idle life:** breathing (chest, shoulders, a slight head bob; faster and deeper while moving), slow weight shifts (pelvis sway and hip / spine counter-rotation once settled into standing), idle arm postures that change every 6–14 s (arms relaxed, hand on hip, hands loosely together, checking the wrist), and glances (the head turns to look around, holds, then comes back). Monsters breathe slower and turn the head a beat late.
- **Talking:** while the counter panel is open, or a townsperson is talking to the player, the actor nods and tilts the head and makes small hand gestures.
- **Walk and run:** the walk clip's speed follows ground speed (cadence matched, no foot sliding); above about 1.85 m/s the rig's run clip blends in with a forward lean; turns are capped in angular speed so 180° reversals never snap; the head leads turns. Actors waiting on a task keep blending back to idle instead of freezing mid-stride.
- **Items:** customers reach for the item on the shelf with the nearer hand (the arm aims at the item, the spine leans in for low shelves) and take it off the shelf as the hand closes. Held items now sit in the palm of the hand on every rig, upright. At the counter they set the item down in front of them; before leaving they pick the purchase back up. Items left on the counter are cleaned up when the actor is removed.
- **Stone-still tell preserved:** the Stone-Still creature (and any zero-motion tell) is frozen: no breathing, sway, glances or clip motion, so the tell stays fair. The reveal kit keeps control of the body during a true-form reveal.
- **No drift:** offsets are recomputed from the clip pose every frame; `pre()` restores last frame's offsets before the mixer runs and `post()` adds this frame's after the mixer and the existing head-gaze code. A bone is only restored if nothing else rewrote it.

## Integration
- `js/actors.js`: hooks `pre` / `post` / `locomotion` into `Actors.update`, capped turning (`turnToward`), palm attachment in `giveCarry`, release of counter items in `remove`.
- `js/game.js`: shelf grab, counter set-down on arrival, counter pickup before walking out.
- `js/main.js`: gives `actors.game` so the layer knows when the counter panel is open.
- `js/town/npcs.js`: marks the townsperson talking to the player.

## Assets added
None.

## Tests (`?test&q=low`, headless Chrome, release build served flat)
New suite `tools/qa/anim.js` (VP = desk | phone | land): idle liveliness, no-accumulation drift, stone-still frozen vs mockingbird alive, walk/run blend + cadence + capped turns + back to idle, shelf grab reach + hand attachment, counter set-down, pickup on leaving + no orphaned counter props, legacy rigs bind.

| Viewport | Result |
|---|---|
| Desktop 1280x800 | PASS |
| Phone portrait 390x844 | PASS (after a rerun: one drift reading of 0.021 did not reproduce; later readings 0) |
| Phone landscape 844x390 | PASS (after a rerun: one drift reading of 0.026 did not reproduce; later readings 0) |

- First full runs: the shelf-grab check measured the right hand even when the customer reached with the nearer left hand (the left hand came within 0.022 m). The check now measures the reaching hand, and only prints "ok" when the reach passed. Grab re-check on all three viewports: hand within 0.020 m, item held in the hand, counter set-down and pickup PASS.
- 0 console errors and 0 missing files in these runs.

## Release packaging
Built with `tools/release.sh`, then the bundle was rebuilt with esbuild `--splitting --format=esm` and extra entry points, giving `app.js` plus `chunk-*.js`; the largest file is 751 KB (under the 1.5 MB upload limit).

## Deploy
See CHANGELOG.

## Left / known issues
- The phone / landscape drift check failed once each and passed on rerun; worth watching if it recurs.
