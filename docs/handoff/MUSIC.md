# MUSIC: the score (handoff)

Added Dec 14, 2026 on branch `cursor/music-score`. Bobby asked for "better music ... that fits the theme and sounds more lively like it would in this world", chose **ElevenLabs Music** on his Starter plan, and asked to hear the tracks.

## What plays where
| Cue id | File (assets/audio/music/) | Length | Loop | Plays when |
|---|---|---|---|---|
| title | hc-theme-dark.mp3 (stereo, desktop) / hc-theme-dark-radio.mp3 (mono, phones) | 140 s | yes | **The dark Hollow Creek theme** on the title screen and menus, incl. the Act III Coming Soon screen (starts on the first tap/key: mobile autoplay unlock). Replaced hc-title.mp3 (removed from the repo; master still on the box) |
| radio_theme | hc-theme-dark-radio.mp3 | 140 s | yes | About 1 tune in 4 on WGHC 1170 or WSOL 96.9 the theme bleeds in as "Hollow Creek (no station ID)"; the buffer is freed when the station changes |
| night | hc-night-counter.mp3 (mono, 80 kbps) | 86 s | yes | Every shift at the counter (Acts I and III), intros, night report, resolving; Act II after 7 PM |
| tense | hc-night-tense.mp3 (mono, 80 kbps) | 56 s | yes | Tension layer over night/town beds (see below) |
| town | hc-town-day.mp3 | 88 s | yes | Act II town by day (all zones except the church) |
| records | hc-records.mp3 | 86 s | yes | Act III days (the records room and the town in Act III). Wordless humming, cello, organ |
| ending | hc-ending.mp3 | 30 s | no | Ending, Act I cliffhanger and weekend cards (phase 'ending') |
| radio_WHCR | hc-radio-whcr.mp3 (mono, 64 kbps) | 58 s | yes | Diegetic WHCR 101.3 (Southern R&B slow jam) through the AM radio chain |
| radio_WGHC | hc-radio-wghc.mp3 (mono, 64 kbps) | 58 s | yes | Diegetic WGHC 1170 (gospel organ, handclaps) |
| radio_WSOL | hc-radio-wsol.mp3 (mono, 64 kbps) | 58 s | yes | Diegetic WSOL 96.9 (old-school soul/blues) |
The church zone has no bed on purpose (the Mt. Zion hymn and congregation own it). `?cinematic` / `?trailer` disable the score so trailer audio is untouched.

## How it works (js/music.js)
- `Music` (exported, also `GS3D.music`, and `eng.audio`) is a small director polled every 250 ms. `scene()` maps game state (`G.phase`, `game.weekend.zone/minute/a3day`) to a cue; `play(id, fade)` crossfades (3.5 s; title 2 s).
- **Lazy loading:** nothing is fetched until the WebAudio context exists (first gesture). Each track is fetched and decoded on first use; non-radio buffers are freed after their cue fades out; the tension buffer is freed after 20 s of calm. Phone memory stays flat (the two longest ambient beds are mono).
- **Tension layer:** `tense` loops under the main bed. Level = max of low sanity (below 50, up to 0.6), `body.threat`, and a creature at the counter or on the lot in state noticed (0.55), aftermath (0.7) or reveal (1.0). It never reacts to an unnoticed creature (no spoilers, CREATURES.md fairness rules).
- **Ducking:** x0.5 while a dialogue line is typing/waiting or a customer is at the counter; x0.75 when the radio is on; `Music.duck(db, secs)` is what creatures/reveal.js calls (`eng.audio.duck(-12, 2.4)`), ramping in about 0.2 s.
- **Volume/mute:** music rides the existing `AU.master` (so SOUND ON/OFF and pause/suspend already apply). `Music.vol` (0.5) is the only level knob; there is no separate music slider yet.
- **Radio:** js/radio.js now loads the station's file (`loadFile()`), loops it from a random offset into the same band-limit/soft-clip/hiss chain, and keeps the old procedural sequencer as a fallback if the file fails. `glitch()` on a file sags the pitch (detune ramp) as the signal "drags". Song titles/artists in STATIONS stay fictional.
- Latent bug fixed on the way: main.js radioTick read `game.cur` (never set); it now reads `G().cur`, so the radio really ducks while a customer is at the counter.
- The hum no longer starts on the title screen (`G().phase !== 'idle'` guard in `AU.ambience`).

## Loops and loudness
Generated 48 kHz stereo MP3 (192 kbps) masters are in /workspace/hc-music/raw (not in git). Web files: loop made by an equal-power crossfade of the last X seconds into the first X seconds (X = 3 s title, 4 s night/tense/records, 2 s town, 1.5 s radio) so the file's end blends into its own start; then two-pass loudnorm (title -17, town -16, radio -16, records -19, tense -20, night -22 LUFS integrated, TP -1.5) and LAME 96 kbps (64-80 kbps mono for radio/night/tense). Files exceed the old 600 KB "music bed" budget (up to 1.03 MB) because they are lazy-loaded; total 6.2 MB, at most about 1.9 MB is fetched for the first minutes.

## Generation (reproducible)
Model `eleven_music_v2_5`, all instrumental (records uses wordless custom lyrics "[Humming, wordless] Mmm... hmm... mmm..."), one take each, via an ElevenLabs flow (creative_add_flow_node with model_parameters duration_seconds/instrumental/lyrics_type, creative_run_flow_nodes with generations_count 1; the default is 4 takes = 4x credits). Total generated 600 s. Credits: see the dev log. No real artists, songs or lyrics are referenced. Licensing: generated on Bobby's ElevenLabs Starter plan, commercial use per the plan terms (verify the plan still allows it before a paid release).

## Prompts
## title (60 s)
Use: Title screen / pause menu. Loop.
Prompt: Southern Gothic horror title theme, slow and haunting. Lone slide guitar and a resonator dobro over a low bowed drone and a distant church-organ pad, sparse piano notes, a soft brushed-tom heartbeat, shimmering cicada-like texture, minor key, about 62 bpm, wide reverb, warm analog tape. Mournful and tense, rural Georgia night, instrumental, no vocals.

## night_counter (90 s)
Use: Act I/III night shifts at the counter (under rain/hum). Loop, quiet.
Prompt: Dark ambient Southern Gothic underscore for a lonely late-night gas station. Very sparse: an occasional single dobro or slide guitar note with a long reverb tail, a low electric hum drone, a faint upright-bass pedal tone, soft sub rumble, a distant wind chime. No drums, no hummable melody, slow evolving and steady so it can loop quietly under dialogue. Tense, lonely, quiet, instrumental.

## night_tense (60 s)
Use: Tension layer faded in when a creature is near/noticed/revealed, or sanity is low. Loop.
Prompt: Horror tension layer: slow detuned bowed strings and a bowed saw, a low pulsing heartbeat thump, scraping slide-guitar harmonics, dissonant minor-second drones, steadily rising unease. No melody, no drum kit, sparse and unsettling, instrumental.

## town_day (90 s)
Use: Act II town by day (main street, diner, lot, creek, house). Loop.
Prompt: Warm, lively front-porch country blues and Southern folk for a small Georgia town on a sunny Saturday afternoon. Fingerpicked acoustic guitar, banjo, fiddle, upright bass, brushed snare and a gospel-tinged Hammond organ pad, an easy swinging shuffle around 104 bpm, major key with bluesy turns and a faint wistful, melancholy undertone. Relaxed, inviting, instrumental.

## records (90 s)
Use: Act III records room / Act III days. Loop. Wordless humming only.
Prompt: Somber, reverent, solemn piece. A low solo cello and slow piano over a wordless hummed choir in the manner of a spiritual, soft organ, slow tempo about 56 bpm, minor key, restrained and dignified, mournful and spacious. No drums, no percussion. Grave, respectful and heavy with memory. (custom lyrics: '[Humming, wordless] Mmm... hmm... mmm...')

## radio_whcr (60 s)
Use: Diegetic WHCR 101.3 (through radio filter).
Prompt: Early-2000s Southern R&B slow jam instrumental: smooth Rhodes electric piano, warm sub bass, laid-back bouncing drum machine around 92 bpm with a snappy clap and shuffled hi-hats, soft string pad, small clean guitar licks. Nostalgic, groovy and lively, like a car radio on a summer night, instrumental.

## radio_wghc (60 s)
Use: Diegetic WGHC 1170 gospel (through radio filter).
Prompt: Upbeat traditional Southern gospel instrumental: Hammond B3 organ, driving piano, handclaps and tambourine on the backbeat, walking bass, organ swells in a choir-like style, steady groove around 84 bpm. Joyful, warm, live and uplifting with church-service energy, instrumental.

## radio_wsol (60 s)
Use: Diegetic WSOL 96.9 old-school soul/blues (through radio filter).
Prompt: Old-school Southern soul and blues instrumental by a tight live band: warm electric guitar with tremolo, punchy horn stabs, Hammond organ, walking bass and a crisp snare, a shuffling groove around 76 bpm, 1960s-70s tape sound. Smoky and soulful, instrumental.

## ending (30 s)
Use: Ending / cliffhanger / death cards. One-shot.
Prompt: Cinematic Southern Gothic horror ending cue: a solo slide guitar plays a slow, unresolved phrase, joined by a low cello drone and a distant church bell, swelling and then fading into silence on a final low note. Ominous, haunting, a cliffhanger, instrumental.



## Testing
`tools/qa/music.js` (BASE=release URL, VP=phone|desk|land): no audio decoded before a gesture; title cue; night bed; radio file playing; tension layer on a noticed creature; reveal duck; Act II town bed; ending cue; 0 failed loads, 0 console errors, 0 missing files. Requires `tools/release.sh` (copies assets/audio/music).

## Known limits / ideas
- Nothing has been auditioned in-game by a human yet beyond Bobby listening to the raw tracks; mix levels (Music.vol, per-cue g in CUE) are starting values.
- No separate MUSIC volume setting yet (add a row to renderSettings and call `Music.setVolume`).
- Church scenes, the Act III Thursday/Friday set pieces and Act IV have no dedicated cues; add ids to TRACKS/CUE and a branch in `Music.scene()`.


## The dark theme (Dec 15, 2026)
Bobby asked for a theme song that is twisted and dark rather than the happy trailer song, and makes Hollow Creek instantly recognizable. One ElevenLabs Music take (eleven_music_v2_5, 140 s, 1,050 credits). Prompt: a slow twisted lullaby built on one simple four-note descending minor hook, first on detuned slide guitar and an out-of-tune upright piano, then repeating and warping (tape wobble, pitch drift, dissonance) with a warped wordless gospel-choir hum, creaking porch, cicadas, low drone and AM static; whispered half-sung lines ("Hollow Creek, Hollow Creek / Leave the porch light on"); minor key about 58 bpm; clean ending on one lone slide-guitar note. Canon check: no mention of the dead or the Haint, no sacred or Native names. The happy v3 trailer song is not in the game. Since a model decides the exact notes, listen and note the actual hook here if a later pass wants to reprise it in other cues. File choice: phones get the mono file because a 140 s stereo buffer decodes to about 49 MB (mono about 24 MB).
