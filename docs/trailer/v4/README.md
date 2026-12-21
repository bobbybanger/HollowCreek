# HOLLOW CREEK trailer v4 (Dec 21, 2026 ET): full cinematic trailer

Full cinematic trailer built from Bobby's locked plan. The characters speak directly to the new night clerk: welcoming, but terrified of the creatures. They explain the lore and the town; they do not give instructions. Trailer-only work: nothing here changes the game, and no deploy was made.

## Files
| File | Format | Runtime | Size |
|---|---|---|---|
| [HOLLOW-CREEK-trailer-v4-16x9.mp4](HOLLOW-CREEK-trailer-v4-16x9.mp4) | 1920x1080, 24 fps, H.264 + AAC 128k | 166.96 s (2:46.96) | 23,966,207 bytes (about 24.0 MB) |
| [HOLLOW-CREEK-trailer-v4-9x16.mp4](HOLLOW-CREEK-trailer-v4-9x16.mp4) | 1080x1920, 24 fps, H.264 + AAC 128k | 166.96 s (2:46.96) | 23,968,914 bytes (about 24.0 MB) |
| [SCRIPT.md](SCRIPT.md) | locked VO script, word for word, with speaker, tone and timings | | |
| [SHOTLIST.md](SHOTLIST.md) | all 13 scenes, exact cut timestamps, hooks used | | |
| [capture/lib.js](capture/lib.js), [capture/shots.js](capture/shots.js) | in-engine capture | | |
| [edit/build.py](edit/build.py) | edit, grade, title, mix, encode | | |

Both MP4s are kept under 25 MB for GitHub. The CRF 25 masters straight out of build.py were about 92 MB (16:9) and 90 MB (9:16); a CRF 26 re-encode was still about 71–72 MB, so the committed files are a two-pass H.264 encode at 1000 kbps video with the original 128k AAC audio copied in. The full-quality masters stay on the box at /workspace/hc-trailer-v4/masters/.

## Voices
Eight single-take ElevenLabs lines, trimmed:
- **Kelli LaShae** as Miss Bernie (lines 1, 2, 5, 6, 7, 8)
- **J. Ballen** as Sheriff Boone (line 3)
- **Blaire Rose** as Miss Dess (line 4)

VO starts in the cut: 0:00.3, 0:20.1, 0:40.9, 1:02.5, 1:21.9, 1:44.6, 2:08.6, 2:31.3. The voice is EQ'd (presence at 3.2 kHz, high-pass 85 Hz) and compressed; the music is ducked under it with a sidechain compressor.

## Music and sound
- Existing Hollow Creek score, no new music generated: the dark theme (`hc_theme_dark`) opens and returns under the title, the v3 dread bed (`trailer_v3_dread`) carries the chase, `town_day` sits under the daytime town, and the Mt. Zion hymn plays under the church.
- Stock stings from the earlier trailers (crickets, fluorescent hum, pump bell, heartbeat, hit, riser, whoosh) and the in-game monster scream at the disguise drop. The sheriff siren and engine are synthesized in ffmpeg.
- Loudness: -14.0 LUFS integrated.

## Pipeline
1. **Capture** (`capture/shots.js`, `GROUP=<a|b|c|town> node shots.js`): Playwright drives the game with `?test&trailer` at 1280x720, a fixed 1/24 s clock, one screenshot per frame, HUD hidden. Cameras are `GS3D.cine.to` moves or the player's own camera. Story cinematics are the real in-game ones: `cine.bernieHide()`, `cine.backroomEscape()`, `decide('serve')` reveal, `traffic.sheriffVisit()`, `cine.double()`. Town scenes use the Act II weekend zones (main, diner, church, ridge road, creek).
2. **Edit** (`python3 edit/build.py both`): lays the 13 scenes on the VO timeline, upscales to 1080p (lanczos), grades (cool night, warm diner, lifted creek, darker lights-out), adds unsharp, vignette and grain, adds shake on the chases, and fades the HOLLOW CREEK title in over the empty lot. The 9:16 cut is a centre crop of the same segments.
3. **Size pass**: two-pass encode to stay under 25 MB (see Files).

## Known issues (honest)
- The Hide scene (1:17.5) reads more as the clerk standing in the aisle than crouched behind the counter; an earlier recapture of the hide went black because of the cutscene fade overlay.
- Lights Out, the store escape, the lot chase and the creek Open Mouths shot are very dark by design; on a dim screen some detail may be hard to see.
- Three short clips are slowed slightly (0.82x to 0.90x) to fill their slots.
- The committed MP4s are bitrate-limited (about 1 Mbps) to fit under 25 MB, so fine grain and fog are softer than in the masters.
