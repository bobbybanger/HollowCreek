# HOLLOW CREEK trailer v3 (cinematic redo)

Status: delivered Dec 15, 2026 (ET). Trailer-only work: nothing here touches the game, and no deploy was made. Canon held: Georgia, October 2005; the enslaved dead are never monsters; the Haint is made by the Hollow; no Act III spoilers.

Outputs (on the box, not committed): /workspace/hc-trailer-v3/HOLLOW-CREEK-trailer-v3-1080p.mp4 (about 119.3 s, 2.39:1 letterboxed in 1920x1080), HOLLOW-CREEK-trailer-v3-vertical-9x16.mp4 (1080x1920), contact-sheet.jpg.

## Pipeline
- capture/lib.js, capture/shots.js: fixed-step (1/24 s) Playwright capture of the live game with the ?test&trailer hooks. New v3 groups: run (blackout charge, flicker, backroom escape), hide, decide, camcheck, crowd, cop. Capture ran at 1280x536 (q=low) because 1920x804 crashed the box (14 Chromes, 15 GB RAM).
- edit/spec.py: the segments, on-screen text and audio cue sheet. edit/build.py: grade (teal and amber, vignette, grain), shake, motion blur, flicker, letterbox, 9:16 reframing, the theme-song warp, the mix (sidechain duck, loudnorm).
- Many shots reuse v2 frames (1280x720 cropped to 2.39:1): road, Main Street, diner, lot, pilgrim, Skipping Record, Static Man, Drowned Hitcher, the One in the Glass, aisle, cooler, boombox.

## Shot list (seconds)
dial 0-4 (radio, the town song faint) | road 4-10 | Main Street 10-17 | diner 17-21 | dusk street 21-26 (song starts to warp) | lot in fog 26-31 | card "THE HOLLOW KEEPS COUNT." | canopy, pumps | Barefoot Pilgrim | Skipping Record, Static Man, Drowned Hitcher, One in the Glass | aisle | police cruiser arrives and parks against the east side wall, door clear (cop group: sheriffVisit() car animated along a path, parked cars within 6.5 m hidden) | cooler | hide | boombox | decision prompt, attack | camera check, attack | six-cut chase montage (blackout charge, flicker, backroom escape) | drop to black | all monsters on the lot ("EVERYBODY STAYS.") | title | one-frame stinger.

## Voices (ElevenLabs, eleven_v3, audio tags, low stability)
Kelli LaShae (Miss Bernie), J. Ballen (the elder telling the history), Blaire Rose (the frightened caller, phone filtered). All Southern and Black voices from the library. Lines: history (a1, b2), the Hollow (a4, a5), the missing (b6), the night-shift job (a7), the rules (a8), "decide quick" (b10), the cameras (a11), and the last line over the title (a12). Credits: about 1,000 for voice.

## Music
- Town theme "Hollow Creek (Everybody Stays)" (new, 900 credits): see /workspace/hc-music/CUES.md. Radio-filtered then bright over the town, then pitched down and tape-stretched into the dread score, and a slowed last line over the crowd.
- Dread bed: eleven_music_v2_5, 96 s. Credits: the first cue and a regenerate (a node run produced 4 takes by default: 4 x 720 credits, an expensive mistake).

## Weak spots (honest)
- Capture is 1280x536, not native 1080p; the vertical cut is upscaled from a narrow crop.
- The hide, decide and camcheck shots are dark and do not always show the attack clearly.
- The cruiser is small in the last frame (the camera is far back so the door and the car are both in view).
- Music has no real silence drops; hits and risers are the v2 sfx layer.
- The Barefoot Pilgrim is still a distant figure (v2 footage).
