# Score (music) — dev log

Branch cursor/music-score · Dec 14, 2026, about 9:30 PM to 11:15 PM ET · requested by Bobby (t185u/t186u), source: ElevenLabs Music on his Starter plan.
Spec/handoff: docs/handoff/MUSIC.md.

## What shipped
- 9 ElevenLabs Music tracks (eleven_music_v2_5, instrumental, 1 take each, 600 s generated), loop-crossfaded and loudness-normalized: assets/audio/music/ (6.2 MB, lazy-loaded).
- js/music.js director: scene cues with crossfades, creature tension layer, ducking, lazy loader. js/radio.js plays the station files through the AM radio chain (procedural fallback kept). main.js wiring (first-gesture unlock, eng.audio duck hook, hum off on the title). tools/release.sh copies the music folder. tools/qa/music.js.
- Fixes: main.js radioTick used a never-set game.cur (now G().cur); hum no longer starts on the title.

## Deploys and rollback
| When (ET) | What | Deploy | Rollback |
|---|---|---|---|
| Dec 14, about 11:10 PM | Score: app.js + 9 mp3 + CREDITS/README | dpl_9t44gvDuCHS9YCTK8XyU5vTtYUfP | dpl_7F4BPQP7gjRpSv7v8jhiQjW4HzP5 (the controls release, #19) |
Never use dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ. Live check: 174 of 175 files match the local release by sha1 (README.md is not served).

## Order of events
Waited for the controls PR (#19, merge 6f18260) to land on main; rebased the music branch onto it (clean); re-ran QA including tools/qa/controls.js; deployed only the 12 changed files (app.js, 9 mp3, CREDITS.md, README.md) on top of the controls release.

## ElevenLabs credits
Per-node charges: 450 x 5 (title, tense, 3 radio) + 675 x 3 (night, town, records) + 225 (ending) = 4,500 credits for 600 s. The pre-run estimate said 7,500; the charges shown per node total 4,500. Remaining credits could not be read (the connector lacked the user_read permission for account usage).

## QA (release build on 127.0.0.1, then live)
regress desk/phone/land, mn1, a3t, a3w, a3m3, heads, creatures, uid, controls, music: 0 console errors, 0 missing files. fm.js passes alone (2 of 2) and on the earlier run; it can fail when run in parallel with other suites (the Continue button is still hidden after reload at the 3 s check). It failed the same way on unmodified main under load, so it is a timing flake, not the score.

## Usage
Weekly usage went from about 75% to 83.1% over the task (shared with other work during this time; includes the interrupted first attempt).

## Not done / ideas
Per-cue gains and Music.vol are untuned (nobody has heard them in-game yet); no MUSIC settings slider; no cue for the church, Act III Thursday/Friday or Act IV.

## Dark theme (Dec 15, 2026)
Branch cursor/dark-theme · requested by Bobby (pt198u); ship approved Dec 15, 1:36 PM ET.
- One ElevenLabs Music take (eleven_music_v2_5, 140 s, 1,050 credits). Title/menu theme + WGHC/WSOL radio bleed-in (1 in 4). hc-title.mp3 removed. Details in handoff/MUSIC.md.
- Deploy: dpl_KTVqSYHrME6YmYmJdxUJ1GMMyq4d (Dec 15, about 1:40 PM ET); rollback dpl_9t44gvDuCHS9YCTK8XyU5vTtYUfP. An earlier attempt at about 12:20 PM stopped because the Vercel upload approval card expired (nothing deployed). Never use dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ.
- Live check: 13 of 13 key files (app.js, index.html, app.css, all music) match the local release by sha1; both theme files 200; old hc-title.mp3 404 (no longer referenced). tools/qa/music.js on the live URL: phone 390x844 and desktop, 0 errors, 0 missing files.
- Local QA before deploy: run-matrix (regress desk/phone/land, mn1, a3t, a3w, a3m3, heads, creatures, uid), controls and music: 0 errors / 0 missing. fm.js passes alone (flaky only under parallel load, also on unmodified main).
- Usage: about 98% at the end (started this job at 95.9%).
