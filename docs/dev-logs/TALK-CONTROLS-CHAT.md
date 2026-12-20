# Talk controls fix + randomized casual counter chat — Dec 19, 2026

Requested by Bobby (phone), Dec 19, 2026: "sometimes the button to move around and turn the camera messes up when I talk to the customers"; later: "when I get done talking to a customer and they walk away, I can't turn my camera really or walk around the touch controls disappear." And: "I want the different chat options to be randomized ... random options like casual conversation to talk and possibly learn if they're a human or monster based on their response."
Branch `cursor/talk-controls-random-chat` from main `afea936`.

## 1. Touch controls gone after a customer
**Root cause (reproduced headless on phone portrait):** `Game.decide` sets `G.phase = 'resolving'`, closes the panel and shows the result line with `{wait:true}`. When the player taps that line, `tapDialogue()` calls `setControl(true)`, which calls `updateTouchUI()`; that sets `$('touch').hidden = !IS_TOUCH || !active()`, and `active()` is false while the phase is `resolving`. Only after the awaited line resolves does `decide` set `G.phase = 'active'` and call `leave(c)`, and neither step refreshed the touch UI. So `#touch` (the stick, the look zone and the touch surface) stayed `display:none` while the customer walked away. The canvas can still take touches, but the visible controls were gone.
**Fix:**
- `js/main.js`: `syncTouchUI()` re-applies the touch UI only when the wanted state (touch device and phase active/weekend) differs from what was last applied, and releases any stale finger when the controls come back. It runs every frame in the loop, and `eng.syncTouchUI` exposes it.
- `js/game.js`: `decide()` calls `eng.syncTouchUI()` right after the customer is done, so the controls are back immediately.
- Also checked: stepping away with the panel X, closing TALK/OBSERVE/ITEMS sheets, and a finger resting on the look area during talk. Those paths restore controls correctly (the panel hides `#touch` only while it is open, by design).
- Desktop: pointer lock is released while a modal line waits (browser behaviour); a click re-locks, and drag-to-look works meanwhile. No stuck keys were found after talk.

## 2. Randomized casual chat (`js/dialogue/casual.js`)
- Pool: 23 prompts in 8 topics: weather (cold, rain, fog, wind), road (Route 9, creek bridge, come far), late hour (where headed, why out late, waiting up), purchases (find everything, usual), radio (anything good, same old song), town (from Hollow Creek, diner, church), personal (name, how is your night, look tired), time (year/president, day, clock time).
- Draw: 4 options per TALK opening, one per topic where possible; prefer prompts not offered yet this shift and not offered to this customer before; never re-offer one already asked of this customer while others remain; most draws keep one of the three authored prompts so the classic checks stay reachable. Memory resets each night.
- Answers: the authored prompts keep their authored first answer through the dialogue engine (story and tell lines unchanged). Other prompts, and repeat asks, use `casualAnswer()`.
  - Humans: grounded rural Georgia, Oct 2005 small talk; the same customer gives the same answer to the same question again (consistent memories).
  - Monsters: subtle tells by flavour. Creature type first (`skipping-record`/`mockingbird` echo, `drowned-hitcher`/`creek-chill` wet, `old-clock` wrong decade, `static-man` static, `one-in-the-glass`/`name-taker` dodges being looked at or named, `borrowed-face`/`somebodys-cousin` wrong memory, `the-tally`/`book-keeper` counting, `company-smile`/`toll-man` rehearsed politeness), then archetype (`salesman-from-1952` decade, `drowned-woman` wet, `mimic-regular` memory, `the-gentleman` polite, `kid-in-mask` echo), else cold/flat.
- Unchanged: talk time cost, the existing "Talk reveals all of a monster's talk tells" behaviour, greetings, decisions, story beats. Act III stays hidden.
- Lore: no new story canon; small-talk flavour only. The enslaved dead are not referenced as monsters.

## 3. Layout
Phone landscape (844x390): with 4 options the sheet CLOSE button was below the fold (and a sticky CLOSE overlapped the last option). On screens up to 500 px tall the TALK options are a 2x2 grid with tighter padding; title, 4 options and CLOSE fit with no scroll and no overlap. Buttons stay at least 44 px.

## Tests
`tools/qa/talkctl.js [phone|land|desk|all]`: customer at counter, greet, TALK (real tap), option, answer, hold SERVE/REFUSE, tap the result, customer walks away, then checks the touch controls are visible and hittable and that a real stick drag walks and a look drag turns (desktop: W + mouse look). Also panel X step-away and talk with a resting look finger. Results are recorded in the PR.

## Deploy
- Rollback (previous production): dpl_KTVqSYHrME6YmYmJdxUJ1GMMyq4d.
- Production: dpl_CR7qyoWyS951SsEZ5Wznf55LKfnQ (Dec 19, 2026, about 8:30 PM ET).
- Release packaging note: the single bundled `app.js` (2.0 MB) was too large for one upload through the deploy tool, so this release was built with esbuild code splitting (`--splitting`, extra entry points to split shared code). `app.js` (439 KB) plus 10 `chunk-*.js` files hold exactly the same code. `tools/release.sh` itself is unchanged and still builds one `app.js`; a future release built with it will simply replace the split files.
- Live check: every deployed game file matches the release by sha1 (README.md is not served by the host, same as the previous production deploy). talkctl.js against the live URL: phone, landscape, desktop.
