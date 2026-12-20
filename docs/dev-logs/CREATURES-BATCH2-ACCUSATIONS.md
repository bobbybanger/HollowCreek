# Creatures batch 2 + town accusations — progress

Branch: `cursor/creatures-and-town-accusations` · Base: `2d03ebc` (main, PR #24) · Dec 19, 2026 (ET)
Spec: `docs/handoff/CREATURES.md` (27 approved types; §13 "Accuse in town", approved by Bobby Dec 14, 2026 7:24 PM ET).

## Done
- **All 27 types** (`data/creatures.json`, `data/tells.json`, `js/creatures/roster.js`): batch 1 (One in the Glass, Skipping Record, Creek Chill, Static Man, Barefoot Pilgrim, Drowned Hitcher) plus 21 new: Borrowed Face, Second Shift, Company Smile, Tally, Book-Keeper, Toll Man, Creep-Up, Mockingbird, Haint, Slipped Skin, Stone-Still, Yard Dog, Old Clock, Porch Whisper, Crooked Man, Long Shadow, Name-Taker, Lost Lamb, Somebody's Cousin, Sweet Tooth, Between-the-Lights.
- **Placement and escalation** (`js/creatures/plan.js`, `js/creatures/index.js`): Act I monster customers map to their types; Endless / Graveyard shifts draw creature types too; each creature escalates after its `boldAfterMin` and goes bold with its true-form reveal.
- **Reveals** (`js/creatures/reveal.js`): each type has its own true-form effect. The Yard Dog brings a small dog built from primitives (no new assets).
- **Casual chat tells** (`js/dialogue/casual.js`): 20 flavour answer sets mapped to the 27 types, so randomized small talk can hint at a monster.
- **Accuse in town** (`js/creatures/accuse.js`, `css/hollow.css`): unlocked in Act III daytime after the records-room H9 gate (`flags.h9Shown`). Three townsfolk stand on the Main Street sidewalks, and one of them is a creature each day, picked by the run seed. Watching one for about 1.5 s shows a tell (the creature's signature, or an ordinary nervous detail for a human). The "Something's not right with you." button then appears. Hold to confirm; Never mind / Esc / tap outside cancels for free; one accusation per day.
  - Correct: the creature reveals, walks off toward the low ground, never returns this run, and goes in the notebook.
  - Wrong: an in-character reply, the person is silenced for the run, trust drops for the day, Ray hears about it. Canon characters are always innocent.
  - Never offered in Mt. Zion (church / side room), the records room, the station, or during H-texts / the plate scene. State is saved in `act3.accuse`.
- **Layout:** on touch screens the accuse button sits in the left strip above the tool belt (portrait) or beside the stick (landscape), clear of the stick, the look zone and the tool buttons.

## Decisions made while building
- Town accusations require at least one noticed tell, so a player cannot accuse at random.
- Canon characters' accusation replies are written in character and are PROPOSED, pending Bobby's review.
- Act III stays hidden from players, so town accusations stay hidden with it (test mode only).

## Assets added
None.

## Tests (`?q=low`, headless Chrome)
- `NODE_ONLY=1 node tools/qa/creatures2.js`: 27/27 types implemented with full data; fairness 27,000 instances (1,000 seeds x 27 types), **0 violations**, 27/27 types have more than one tell set; casual flavour resolves for all 27; charter word check clean. PASS.
- Gallery, all 27 types on phone portrait: spawn, show tells, reveal and finish with 0 console errors and 0 missing files (run earlier in this branch; creature rendering unchanged since).
- Town accusations (`creatures2.js` browser part, Act III Wednesday): phone 390x844, landscape 844x390, desktop 1280x800, on source and on the chunked release build. All PASS:
  - locked before H9; offered after H9 with `topEl === "accuse-btn"`, 44 px+ tall, in view, no overlap with the stick / look zone / USE / WAIT;
  - not offered in the church or the records room;
  - sheet: hold and cancel buttons 48 px, in view, not overlapping;
  - cancel with Esc costs nothing; correct accusation reveals and removes the creature and writes the notebook; wrong accusation silences the person, lowers trust, flags Ray;
  - touch controls visible again after cancel and after the wrong accusation (`#touch` visibility `visible`, `accuse-open` removed, pause not opened);
  - silence and removal survive a reload; 0 errors, 0 missing files.
  - Note: an earlier phone run reported `#touch` visibility `hidden` after cancel / wrong. It did not reproduce in repeated runs on any viewport; body classes were normal (`fx-on touch calm shift a3-day`), pause and sheets closed. Treated as not a real bug.
- `talkctl.js phone`: PASS, touch controls visible and hittable after Serve, 0 errors, 0 missing.
- Without `?test`: test mode off, accusations locked, no accuse button, no townsfolk, no gallery.

## Deploy
- Release built with esbuild `--splitting --format=esm` (extra entry points so shared code splits): `app.js` plus `chunk-*.js`, largest file 753 KB.
- Rollback (previous production): dpl_CR7qyoWyS951SsEZ5Wznf55LKfnQ.
- Production: dpl_3PuVk83HLLqhX1gbqCUFjuDmHokg (Dec 19, 2026, about 10:38 PM ET), https://grave-shift-3d.vercel.app. All 188 deployed files match the release by sha1 except README.md, which the host does not serve (same as the previous production deploy).

## Left / known issues
- Canon characters' wrong-accusation lines await Bobby's review.
- Act III M4–M7 still to build.
