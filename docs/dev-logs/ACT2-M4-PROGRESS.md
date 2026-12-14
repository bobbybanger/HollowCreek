# Act II M4: Miss Dess's diner (progress log)

Branch `cursor/act2-m4-diner` from main 1636336. Worktree /workspace/hollowcreek-m3, dev server :8801.
Rollback before deploy: prod was dpl_8QKP261uZA8YtaWEa7Cbrok2udyP. Never use dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ. Don't touch PR #3.

## Done
- js/town/diner.js: 9 x 7 m room at x=260 (DX). Merged vertex-coloured mesh, one canvas atlas (menu, 1967 photo, hours, pie, ticket), one window mesh. No lights.
- mainstreet.js exports Merge/plane/signAtlas/bakeCar.
- npcs.js: zones (n.zone, origin per zone), seated NPCs (n.sit + n.pose sit_idle, no body, spawn only on zone entry, never pop), cardFrom (reuse Act I identity cards), line.log.
- data/town-npcs.json: dess (standing behind counter), earl + mabel (booth E2), demarcus (stool), diane (booth W1); radios.diner.
- weekend.js: 'diner' zone (switchTo/physFor/spot/prewarm/stop), door from Main Street (hours 7-3, closed toast), exit trigger + INTER, 15:00 closing, eat flow (choice, fade +25 min, fed + 6 Sanity once, ticket = note 8), photo INTER (sawPhoto -> Dess "who" line), menu, radio (WSOL at the back bar), jukebox, waitNext in diner, record book rows, plate has its own flag (plateEaten; M3 save migration), Sunday placeholder card + flags.sundayReached, poses diner/booth/counter/diane/photo.
- radio.js place(); main.js radioTick uses weekend.radioAt/radioIdx (porch radios now sound from the porch).
- prewarm: diner zone + lot under night look with the double spawned.

## Next
- Screenshots: seated pose offsets / clipping. Perf + programs. Regress, save/reload in diner, phone/land UI, trailer.
- Release, deploy, PR, README/CHANGELOG.
- DEPLOYED: dpl_Gq4wrFrA2PpRJnKvv4tiPnEqCwqs (prod, aliases verified, live app.js sha1 4cf6bf8b matches release). Rollback: dpl_8QKP261uZA8YtaWEa7Cbrok2udyP (prev prod). Live QA: regress phone, diner eat, lot 0 new programs, 0 errors.
