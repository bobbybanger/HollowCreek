# Controls pass: multi-touch, desktop mouse + keys, stuck-after-choice (Dec 14, 2026)

Request (Bobby, Dec 14, 9:22 PM ET): on phones, one finger walks and another looks at the same time; on desktop, the mouse looks and the keys walk at the same time; fix the game getting stuck after choosing options.

## Root cause of "stuck after choosing"
Three separate faults, all fixed:
1. **Lost conversation line (main cause).** Game.say() let any new line take over the dialogue box. When a passing line (radio WGHC 1170, a bark) arrived while a conversation line was waiting for the player's tap, it overwrote the waiting line's resolver. That conversation never finished (town NPCs stayed "talking"), and the setControl(false, true) the waiting line had applied was never undone, so the player could not move or look. A radio line during an open town choice also restarted the auto-hide timer and hid the choice box while control was off.
2. **Taps ignored while a thumb is down.** With one thumb resting on the stick or look area, mobile browsers don't turn a second finger's tap into a click, so choice buttons and sheet options did nothing.
3. **Invisible night banner.** The night banner fades with opacity only; its text lines kept catching touches in the middle of the screen, eating look drags.

## Fixes
- js/game.js: a non-wait line never replaces a waiting line or an open choice; it shows as a toast. A new waiting line resolves the old one and restores control. Auto-hide never hides an open choice box.
- js/main.js: ctlWatch safety net (a modal closed but control still off for 0.4 s: control comes back; cutscenes untouched). Multi-touch button taps click directly (duplicate native click swallowed).
- js/player.js: input rewritten on Pointer Events, tracked per pointerId (see CODE-MAP). Touch look smoothed; small dead zone on the stick; desktop drag-look fallback; full release on blur / visibilitychange / pagehide / pointercancel / lostpointercapture.
- css/styles.css: night banner touchable only while shown; touch-action none + no text selection on control surfaces.
- data/creatures.json: the note now says the names are approved canon.
- New tools/qa/controls.js, added to run-matrix.sh.
