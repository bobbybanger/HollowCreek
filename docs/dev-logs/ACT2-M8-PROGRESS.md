# Act II M8 progress: polish, perf, full QA, ship

Branch `cursor/act2-m8-polish`. Times America/New_York. Dec 14, 2026.

## Polish
- Continue on the title after Act II is finished now opens the Act III Coming Soon screen. Before, it fell through to the Act I night save.
- The use prompt ("Talk to Tyler", etc.) no longer lingers on screen during cutscenes, zone fades and camera stills when player control is off.
- CREDITS.md: new Act II section (Bernie's ElevenLabs voice, the ElevenLabs Music hymn bed, the CC0 rigs, the procedural town, the history-writing charter, three.js and esbuild).
- README: "Act II complete", the M1–M8 table, what's playable, Act III next. ACT2.md and STORY-BIBLE: an "As built" canon section, the Act III handoff, and the status now reads built.

## Perf (phone 390x844, low, swiftshader; calls per frame; Δ shader programs after prewarm)
- Sat: house 31, road 49, main 48, diner 51, lot 424 (the Act I station + CCTV, unchanged since Act I).
- Sun: house 27, church 44, creek 51.
- Mon: main 46, church 28, house 89, road 59, lot 429.
- Δprog 0 in every zone. All town zones are well under the 150-call low budget. The lot is the existing Act I scene and is out of scope for Act II.

## QA (all 0 console errors, 0 missing files)
- Flag matrix (fm.js, phone): plain; riderIn+arguedFigure+ruthPushed (straws counted in the room); followedPlatEye+triedDig+low copy ("looked off"); lot+neverLot (CAM 2/CAM 4); lot with every flag (gate light, in the room, CAM). All reach "SHIFTS KEPT", set act2Complete, and write the act3 flags. Replay Halloween after each run, Replay the weekend (back to Saturday, clean), Back to title, reload, Continue to the Act III screen, Forget me (save cleared).
- Overlap/UI suite (uid.js) desk, phone, land: no line, choice or sheet outside the viewport, trailer HUD clean.
- regress.js (Act I through Monday, both Part One paths, Forget me): desk, phone, land.
- mn1 (Monday + cliff) phone with screenshots; release build re-tested before deploy.

## Bundle
- app.js 1.95 MB (631 KB gzip), app.css 114 KB, index.html 29 KB. 161 files, 56 MB total (the models, textures and HDRI shipped since Act I). Audio 1.5 MB. Act II added no new binary assets except the hymn bed and Bernie's lines.

## Notes
- README.md is in the deploy file list but Vercel serves a 404 for it. Vercel skips README files in static deploys. The game never requests it.
- H7 and H8 remain `reviewed:false`.

## Follow-up (Dec 14, 2:59 PM)
- M8 was merged (PR #10) but not deployed, because the app.js upload's approval card expired. Bobby then authorized the deploy.
- H7 and H8 set reviewed:true (approved by Bobby). Their text is unchanged and is now final canon.
