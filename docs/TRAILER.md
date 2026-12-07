# Trailer notes

How the **HOLLOW CREEK** cinematic trailer was made, summarized from the working build notes. The trailer files themselves are not in this repository. Times are America/New_York.

Filming used the live (or local release) game, fixed-stepped at 1/24 second per frame (`window.__cineSlow` / `__cineStage`, plus `?trailer` debug hooks). Cuts were assembled at 24 fps, typically 1920×1080 landscape and a matching 1080×1920 vertical version, with a still poster.

Voice method: terrified source takes, then speech-to-speech into the final voices (J. Ballen, Blaire Rose, and Kelli LaShae as Miss Bernie). Men's lines were pitched down 2.5 semitones. Music is an original ElevenLabs score. There is no game URL in the later cuts (from v3 on).

## v1

Stills with a zoom-pan. A first poster and a first mix of the approved voice lines. Preserved as the `*-v1` outputs when v2 replaced it.

## v2 — Dec 4, 2026, morning (~9:57 AM ET)

First cut with **real moving gameplay**. Frames captured at 854×480, cropped to 2.39:1, upscaled and padded to 1920×1080. 84.0 seconds, 24 fps. New 84-second score (drones, hymn-organ, strings, heartbeat, braams) and a jump-scare stinger after a held black / silence. Opening cards, Miss Bernie walking in from the fog, CCTV, the wrong customer at the counter, lights dying, a chaser in the aisle, the time-clock stamp "IN 5:58 AM FRI" (the Albright card cropped out), title, and a Coming Soon card that still included the live URL.

## v3 — Dec 4, 2026, starting 10:06 AM ET

New lore narration plus kept fear lines. Fresh capture of ringing up a customer, exploring the aisles and hall, a figure outside the glass, and a hide in the closet. Cinematic grade (teal/orange, halation, grain) with a 2.39 letterbox. No URL on the Coming Soon card. Some spawned monster rigs did not render in time, and the run-for-your-life shots were not captured before filming stopped, so the cut reused a trimmed v2 lunge into a scream and a hard cut to the title.

Final v3: 76.1 seconds, 1920×1080, plus a 9:16 cut and a poster with no URL.

## v4 — Dec 4, 2026, starting 12:20 PM ET

Full-frame (no letterbox bars). New shots: Miss Bernie pulling the player down behind the counter; distinct monsters (glass widow, lot lurker, cold caller); an echo-trucker passing the hiding spot; running shots; a lights-out charge; a crowd of figures in the lot dissolving into the HOLLOW CREEK title with the opening music returning; Sheriff Ray Boone's real cruiser rolling in under the canopy with the light bar flashing.

Boone has no visible body in the game (his Night 3 beat is a spoken line). The cruiser is the story character's car (`traffic.sheriffVisit()`, the 2000s patrol car with a light bar). Voices in this cut were quieter and blended under the music.

Final v4: 93.0 seconds, 1920×1080 and 1080×1920, no HUD, no letterbox, no URL, no Albright card.

## v5 — Dec 4, 2026, afternoon (post-collision recut)

Re-filmed on the P1-6 game, after the collision guard and after the red eyes and grin were removed. Bernie's hide holds for her full line. The run is one continuous point-of-view shot of `backroomEscape` (lights out and a monster scream, then a bolt from the back room through the aisles and out to the lot). The charge is a silhouette, no eyes or grin. The ending crowd is about 30 figures around the station in the fog. Voices were brought back up front (crisp EQ, no reverb, heavy sidechain on the score). Shots that had clipped through walls or shelves were dropped or replaced.

The delivered v5 cut is **89 seconds**, landscape and vertical, with a new poster. Capture and mix notes are in the original trailer working file; this repo does not include the video files.
