# Trailer v2 (Dec 15, 2026 ET): built from scratch

Brand-new trailer for HOLLOW CREEK: new script, new gameplay footage, new edit. Nothing from the old 89 s / 2:03 cuts is reused except the generic helper idea (frame-stepped capture) and a few stock stings (see Assets).

- **Runtime:** 75.6 s, 24 fps. 16:9 1920x1080 and 9:16 1080x1920 (re-frame crop of the same shots).
- **Files (not in git, too large):** /workspace/hc-trailer-v2/HOLLOW-CREEK-trailer-v2-1080p.mp4 and HOLLOW-CREEK-trailer-v2-vertical-9x16.mp4 (about 38 MB each), contact sheet contact-sheet.jpg.
- **Footage:** captured from the live game https://grave-shift-3d.vercel.app (main 4bb3175) with `?test&trailer&q=low`, a fixed 1/24 s virtual clock and a screenshot per frame at 1280x720, upscaled to 1080p in the edit (lanczos + light grain, vignette). HUD hidden by CSS. Cameras are cine.to() cameras or the player's own camera; the creature reveals are the real in-game reveal code (decide('serve') or creatures.ambientReveal).
- **Voice:** ElevenLabs, voice Kelli LaShae (Miss Bernie), model eleven_multilingual_v2, six lines (docs/trailer/v2/SCRIPT.md). Credits: about 150 to 200 of the Starter plan (25 credits for the first, shortest line; the other five are about the same size or a little more). Music: the ElevenLabs score from PR #20 (/workspace/hc-music/raw/*.mp3), ducked under the voice with a sidechain compressor; loudness -16.6 LUFS.
- **Rebuild:** capture: `cd docs/trailer/v2/capture && GROUP=<ext|int|skip|static|hitch|glass|town|dusk|pilgrim|chill> node shots.js` (needs playwright from tools/qa/node_modules and google-chrome; set OUT, BASE, W, H as needed). Edit: `python3 docs/trailer/v2/edit/build.py both` (edit/spec.py holds every segment, text card and audio cue; build.py needs ffmpeg).

## Dev log
### Done
- capture/lib.js (virtual clock + shot helper), capture/shots.js (all shots), edit/spec.py + edit/build.py, SCRIPT.md, SHOTLIST.md.
### Decisions
- Reveals are staged by placing the customer at the counter (arrive() sends customers browsing the aisles for minutes). The Barefoot Pilgrim and Creek Chill come from the ambient creature code (Act II lot after 6 PM; Act III night 6 via act3.beginTest()).
- Act III is a short mood tease only: one dark lot shot, the name of a Night 6 creature, no plot.
- No red eyes or grin; the enslaved dead and Pearl Annie Shorter do not appear; the Haint is not shown.
- Captured at 1280x720, not 1080p: 1080p swiftshader frames took about 3.4 s each (about 110 min total); 720p took about 0.7 to 1.5 s.
### Assets
- Stock stings copied from the old trailer folder (sfx-hit, braam, riser, whoosh, heartbeat, pumpbell, radio, crickets): generic short stings, not tracked in git. Fonts: Special Elite and Rye (OFL, from the old trailer folder).
### Tests
- Every capture log: 0 page errors. Visual check of every shot by contact sheet. Loudness -16.6 LUFS integrated, LRA 6.3.
### Known issues / left
- The Barefoot Pilgrim did NOT reveal on camera (the ambient walker did not close the distance in the capture window, and the camera was reset three times). The trailer shows him as a slow push-in on a distant figure on the lot road at dusk instead. A future pass can film the lot with the pilgrim walking to the pumps and use creatures.ambientReveal(a,'bold').
- The Creek Chill shot is short (2.5 s): a distant figure in the dark lot, reveal glitch at the end.
- The Static Man reveal is subtle (darkens, then blinks out); its on-screen pose is the stock monster model.
- Radio stations are shown as title text over the real WHCR/WGHC/WSOL tracks (AM filtered) rather than a prop shot (the boombox shot was unusable).
- Narration is not re-timed to lip-sync anything (there is none); VO lines overlap shots by design.
- Voice and music mixing was checked by loudness and sidechain settings, not by ear. Bobby should listen once.
### Usage spent
- About 84% to 89% of the weekly limit.

