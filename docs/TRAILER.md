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

## Part One hooks (v6 shot list)

`?trailer` and `?cinematic` add `body.cinematic`, which hides `#ui`, `#gs2k` (the DVR stamp and the belt), `#fx`, and `.crt`. The existing `GS3D.cine.go` / `cine.to(pos, look)` shots still work. New calls, all on `GS3D.cine`:

| Call | What it does |
|---|---|
| `zone('ridgehouse' \| 'ridgeroad' \| 'lot', { minute, fog, accuracy })` | Loads that zone behind the current scene. `minute` is minutes from Saturday 00:00 (8:10 AM is 490, 2:10 AM is 1570). `fog` is an absolute fog density. `accuracy` is `copyAccuracy` (0–1) for the double. |
| `clock(minute)` | Sets the Saturday clock and the day/night sky. |
| `fog(density)` | Pins fog density. |
| `rider()` | Ridge-house bed at 2:10. Camera at the foot of the quilt. |
| `platEye()` | Ridge road at 11:45 PM. A hunched clerk rig in the ditch, one pale eye, walk clip. |
| `double()` | The lot at night. The clerk rig in the player's uniform at the register. |
| `cam2()` | Store camera held on that clerk, then a close view of the office monitors. DVR lag is forced up. |
| `alreadyIn()` | The stamp card: **ALREADY IN**, Saturday and Sunday **IN 10:00 PM**, Albright **OUT**. |
| `to(pos, look, frames)` | Moves from the current camera to `pos`/`look` in `frames` steps of 1/24 s. Sets `window.__cineFrame` and `window.__cineDt` (1/24) for that run. `to(pos, look)` with no frame count still cuts. |
| `fixedDt` | `1/24`. |

`GS3D.weekend.pose('house' \| 'porch' \| 'bed' \| 'road' \| 'lot' \| 'cam2' \| 'rack')` frames the same beats for a still. The shot list and the voice manifest for the v6 cut are `trailer/SHOTLIST.md` and `trailer/VO-LINES.md`.


## Trailer v2 (Dec 15, 2026 ET)

A from-scratch full-game trailer (75.6 s): see [docs/trailer/v2/README.md](trailer/v2/README.md), SCRIPT.md and SHOTLIST.md.

## Trailer v3 (Dec 15, 2026 ET)

A cinematic redo (about 119 s): see [docs/trailer/v3/README.md](trailer/v3/README.md). Voices are Kelli LaShae, J. Ballen and Blaire Rose (ElevenLabs eleven_v3). Music: a new town song, hc_theme (see /workspace/hc-music/CUES.md), warped into a dread bed. Trailer-only; the song is not in the game.

## Trailer v4 (Dec 21, 2026 ET)

The full cinematic trailer from the locked plan (166.96 s, 24 fps): see [docs/trailer/v4/README.md](trailer/v4/README.md), [SCRIPT.md](trailer/v4/SCRIPT.md) and [SHOTLIST.md](trailer/v4/SHOTLIST.md). Both cuts are committed in that folder: [16:9 1920x1080](trailer/v4/HOLLOW-CREEK-trailer-v4-16x9.mp4) and [9:16 1080x1920](trailer/v4/HOLLOW-CREEK-trailer-v4-9x16.mp4), each about 24 MB. Thirteen scenes in order: station arrival, counter and CCTV, Main Street by day, Miss Dess's diner, Mt. Zion, ridge into the creek, Bernie's hide, lights out, store chase with the disguise drop, lot chase, Sheriff Boone's cruiser, Second Shift through the glass, empty lot with the HOLLOW CREEK title. Voices: Kelli LaShae (Miss Bernie), J. Ballen (Sheriff Boone), Blaire Rose (Miss Dess), eight single ElevenLabs takes. Music: the existing Hollow Creek dark theme and dread bed. Captured in-engine with the `?test&trailer` hooks.
