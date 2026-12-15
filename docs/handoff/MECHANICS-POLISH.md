# Mechanics polish (handoff)

Goal: every interaction responds instantly, reads clearly, and never wastes the player's time. Target values are hard requirements unless marked "target". Read [CODE-MAP.md](CODE-MAP.md) for where input lives: keyboard in `js/main.js` (`keydown` handler ~line 175), movement in `js/player.js`, hold buttons in `js/game.js` (~line 892, the `_hold` helper), dialogue typing in `Game.say/finishTyping/tapDialogue` (`js/game.js` ~676–690), sheets (notes viewer) `game.sheet/closeSheet`, town input in `js/town/weekend.js`.

**Current controls (keep them; add, don't remap):** WASD/arrows move, mouse/touch look, E/Space use, hold E for hold actions, Q drop carried item, L or C log, Z wait, O observe, T talk, I items, F hold serve, X hold refuse, H hold call sheriff (phone), Esc pause/skip. Touch: on-screen buttons (`#touch`, `#btn-use`, `#btn-wait`, `#btn-log`). Settings already have hold duration (`settings.hold`, default 600 ms), big text (`big-text` class), fx (reduced motion), sensitivity, invertY, quality.

## Global rules
- **Input latency:** ≤ 1 frame from input to first visible response (button state, sound tick, or UI change). Measure with `performance.now()` stamps in test mode: input event → next rAF that changed DOM/scene.
- **Input buffering:** any input pressed during a transition (fade, zone load, typewriter, reveal) is stored for 250 ms and executed when the transition ends, if still valid. One buffered action max; latest wins. Implement as `InputBuffer.push(action)` in a new `js/input.js` that main.js and weekend.js call before dropping input.
- **Cancel/back is always the same:** Esc (desktop), the `✕`/BACK button top-right (touch, 44×44 px minimum), and swipe-down on sheets (existing `swipeToClose` in game.js). Order of closing: topmost overlay first (sheet → panel → log → pause). Esc never opens pause if something else was closed by that press. Releasing a hold before completion always cancels with no side effect.
- **No dead time:** no input is ignored for more than 150 ms except during the reveal's first 1.2 s and the cliffhanger's first view.
- **Feedback for every action:** visual (button press state within 1 frame), audio tick (≤ 30 ms latency, pre-decoded buffer), and a result (toast/log line) within 200 ms.

## 1. Camera view (open/close the monitor feeds and the camcorder/DVR view)
- **Target:** open and close in ≤ 120 ms (one 100 ms crossfade, or instant cut with reduced motion). No loading on open: feeds are already rendering at low rate (`js/main.js` ~line 315 refreshes one feed at a time, ~12 fps total). Keep the last frame of each feed as a texture so the first frame on open is never black.
- **Switch feeds:** ≤ 50 ms, number keys 1–4 / swipe left-right on touch; the OSD label updates on the same frame.
- **Approach:** pre-create render targets at load (PRESETS `cctv` size); on open, raise that feed's refresh to 15 fps (low) / 24 fps (med/high) and drop others to 2 fps.
- **Accept:** test-mode timing log shows open/close p95 ≤ 120 ms on 390x844 low (SwiftShader timing is pessimistic: assert ≤ 200 ms there); no black frame in a 60-frame capture.

## 2. Conversations
- **Typewriter:** currently 2 chars per interval tick (game.js ~679). Target 60 chars/s default, 120 chars/s "fast" setting, instant with a new "Text speed: instant" option. First tap completes the line; second tap advances (existing `tapDialogue`). Holding E/tap for 400 ms auto-advances lines while held ("fast-forward") except choices.
- **Choices:** appear the same frame the line finishes; choices are numbered (1–4 keys) and the default focus is the first; no choice can be accepted within 200 ms of appearing (prevents skipping through by accident).
- **Log:** every spoken line goes to the conversation log with speaker, game time and night (needed by the Echo/Mimic tells). Open with L/C; the last 50 lines; search box on desktop.
- **Skip seen:** lines already seen in this save show a small "seen" mark and can be skipped with one tap.
- **Accept:** a full customer conversation (greet + 2 talk prompts + serve) takes ≤ 8 s of input time with fast taps; no input ignored > 150 ms (timing log).

## 3. Logs and notes (fast checks)
- **Open the notebook/log:** ≤ 100 ms; it opens to the tab you used last; tabs: Tonight, Notes, People, Records.
- **One-tap compare:** from any customer panel, a "CHECK" button opens the notebook filtered to that person (their past visits, what they said, sightings by camera) in one action.
- **Changed entries** (Ledger creature, Quiet Accounting) show a struck-through original for 30 game minutes, then only if the player kept a copy.
- **Accept:** from the counter, opening the person's history and closing it takes ≤ 2 inputs and ≤ 400 ms total UI time.

## 4. Clear feedback for every tell
- Every tell, when observed, produces: (1) a subtle UI pulse on the related channel icon (camera, ear, notebook, eye) at the top of the HUD, (2) an entry in the "Observed" list on the customer panel in plain words ("Didn't show on CAM 3"), (3) optional audio cue (soft, can be turned off in Settings → "Tell cues").
- Tells are recorded, not judged: the game never says "this is a monster" except through hard tests, which show their result explicitly ("It won't step through the blue door.").
- False positives also get recorded (players must weigh them).
- **Accept:** for every tell id in data/tells.json, test mode can force it and a screenshot shows the pulse + Observed entry; `tools/qa/tells.js` iterates them.

## 5. Readable HUD
- Font sizes: body text ≥ 16 px at 390x844 (≥ 18 px with big text), HUD labels ≥ 13 px, contrast ≥ 4.5:1 against the darkest background behind them (use a 60% black backing plate).
- Safe areas: respect `env(safe-area-inset-*)`; nothing within 12 px of an edge in landscape.
- Layout at 844x390 landscape: two-column (dialogue left, choices right) under 480 px tall, as already done for Coming Soon screens.
- Max simultaneous HUD elements: clock, meters (Sanity, Reputation, Sheriff Trust), channel icons, one toast. Toasts stack max 2, 2.5 s each, never cover the dialogue box (fixed in M3 for the zone toast; keep it).
- **Accept:** `uid.js` overlap suite extended: no two HUD rects overlap, nothing outside the viewport, at 390x844, 844x390 and 1280x800, in station and every town zone.

## 6. Natural movement
- Walk 1.4 m/s, run (hold Shift / double-tap stick) 2.6 m/s outdoors only; acceleration 0→full in 0.15 s, stop in 0.1 s; head bob ±1.5 cm at 1.8 Hz (off with reduced motion).
- Look: mouse sensitivity setting; touch look uses a dead-zone of 4 px and acceleration curve exponent 1.3; pitch clamp ±80°.
- Collision: slide along walls (no sticking); step-up 0.2 m; never push the camera inside an NPC (min distance 0.35 m).
- **Accept:** walk the town loop with a scripted path: no stop longer than 50 ms against geometry, no clipping through doors.

## 7. Fair observation windows
- Each customer stays at the counter ≥ 20 s (real time at default speed) before they can leave on their own, and ≥ 2 full camera sweeps happen while they're in the store.
- Every hard tell is reachable inside the window (enforced by plan.js, CREATURES.md §4.3).
- Wait (Z) never skips past a customer who is in view.
- **Accept:** a test-mode run logs per customer: time at counter, camera sweeps, and tells obtainable; fail if any window is under target.

## 8. Visible time pressure
- The clock is always visible; when an action costs time (from night 3, 15 minutes per action, data/customers3d.json `actionCostMinutes`) the cost is shown on the button ("CHECK · 5 min") before you press it.
- Remaining-customer indicator: the door chime icon shows how many cars are on the lot.
- The last hour (5:00–6:00 AM) tints the clock and adds a soft ticking bed (off in settings).
- Bold timers (creatures) are never shown as numbers; they show as escalating behavior.

## 9. Fast cross-checking
- A "People" board (in the notebook) lists everyone seen tonight with thumbnails (render-to-texture once, at first sight, 64×64), times, cameras they appeared on, and what they said. Tap two people → side-by-side compare.
- Records (Act III): readable props already open in the sheet viewer (`game.sheet`); add "pin" so a record stays as a small card you can compare against the People board.
- **Accept:** finding whether a named person was on CAM 3 between two times takes ≤ 3 inputs.

## 10. Accessibility
- Text size (normal, large, extra large), text speed, captions for every sound that carries information (radio, knocks, footsteps, voices) with speaker labels, reduced motion (no shake, no glitch jitter, reveal as stills), high-contrast HUD option, colorblind-safe channel icons (shape + color), hold-to-confirm duration (existing `settings.hold`, 300–1200 ms), and toggle-instead-of-hold option.
- All buttons reachable by keyboard (Tab order) on desktop; touch targets ≥ 44×44 px.

## 11. Touch vs desktop
| Action | Desktop | Touch |
|---|---|---|
| Move/look | WASD + mouse (pointer lock) | left stick (dynamic origin), right-side drag |
| Use | E / Space / click | USE button (bottom-right, 72 px) |
| Hold actions | hold key | hold button with ring progress |
| Back | Esc | ✕ top-right, swipe down on sheets |
| Camera feeds | 1–4 | swipe on the feed |
| Log | L / C | LOG button |
| Choices | 1–4, click | tap (no hover states required) |

## 12. Acceptance for the whole pass
- [ ] Timing log (test mode, `?test&timing`) shows every target above met on desktop; on phone profile within 1.5× (SwiftShader).
- [ ] Extended `uid.js` passes on all three viewports; 0 console errors, 0 missing files.
- [ ] All regression suites green (TESTING.md).
- [ ] Docs per DOCUMENTATION-STANDARD.md.

Estimate: 6–10% of a weekly limit (camera/conversations/logs/HUD 2–3%; feedback, windows, time pressure, cross-checking 2–4%; movement, accessibility, full feel pass 2–3%).
