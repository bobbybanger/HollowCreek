# Act III M1 — progress log ("Clock In Again")

All times America/New_York (ET). Branch: cursor/act3-m1-shell.

## Dec 14, 2026

- **3:25 PM** Brief: build the parts of M1 that don't depend on pending decisions; keep Act III unreachable from the live game.
- **3:26 PM** Bobby's decisions: H9–H12 approved as written; the H10 11-name list is canon; payroll envelope and cash choice built in M1; 3–4 new Bernie voice lines (ElevenLabs, same voice); full act; Act IV title TBD (options proposed, not picked). Recorded in docs/ACT3-REVIEW.md, docs/ACT3-BUILD-SPEC.md section 12, docs/ACT3.md, docs/STORY-BIBLE.md and docs/story/ (HISTORY, ACT3, DECISIONS).
- **Station perf baseline measured first** (phone 390x844, low quality, draw calls per frame). Act I Night 1: counter 226, floor 434, lot 142. Act I Night 5: counter 236–238, floor 447, lot 155–156.
- **Built:**
  - js/acts.js: the ACTS table (Act III nights 6–9, built so far: 6; 7 shifts kept before Act III), the Tue–Fri calendar (Nov 1–4, 2005, weather, fog, moon), lastNight() and choreNight() so the night loop runs past night 5.
  - js/act3/act3.js: reads the Act II handoff (Ledger.d.act2.act3, requires act2Complete); creates Ledger.d.act3 (night, debt 0..10, copy accuracy, sanity, notes, flags, payroll); debt rules (missed shift +1, broken routine +0.5, dig +2, kept night −0.25; faces lag at 6, the Second Shift serves at 8); injects night 6 into the Act I loop (customers, ID cards, beats); Ray Boone in the station in his town look (tan uniform, campaign hat, star), with a greeting that says the player's name, a half-second late at debt 3+; note 15 and your card on the rack; the Second Shift line if you argued with the figure; Tuesday report with PAYROLL and DEBT x / 10; Act III-aware dawn line and the Coming Soon screen after the last built night.
  - **Payroll envelope** at the register: cash it (+$96, debt +1, copy accuracy +0.1, checkCashed) or leave it in the record book (debt −0.5); unopened is logged too.
  - data/story3.json: nights 6–9 (7–9 are stubs), Tuesday customers (Corinne Bell, Diane Coleman, Tom Briggs, Sheriff Ray Boone, Hank Loomis, Curtis Hall), beats (Bernie's plate, WHCR late-name radio, Dale), payroll and dawn text.
  - Voice line **assets/audio/bernie-a3-1.mp3** (ElevenLabs, Kelli LaShae, eleven_v3; 10.5 s, mono 48 kHz 80 kbps, 105 KB): the Tuesday plate.
  - Edits: hollow.js (Act III day(), ledger save keeps act3), game.js (act-gated shift loop, chores, report, SHIFTS KEPT across acts), story.js (voiced say beats), main.js (Act3 wiring), release.sh (copies story3.json).
- **Act III night 6 perf (phone low):** counter 227, floor 434, lot 143, within budget (+0 to +1 over Act I Night 1).
- **QA (a3t.js on desk, 390x844, 844x390):** 0 console errors, 0 missing files. Night 6 is Tue Nov 1 (DVR 11/01/2005), queue and note 15 correct, payroll cash and keep paths both correct (debt and pay), Ray spawns with the right greeting and look, all beats fire, report shows SHIFTS KEPT 8, DEBT and PAYROLL, end goes to the Coming Soon screen, act3 survives a reload.
- **Hidden from players:** Act III only starts through the test-mode hook; the live game still ends Act II on the Act III Coming Soon screen with no BEGIN button.
- **Deferred to M2:** Tuesday day (Miss Dess's cake), copying QA suites into tools/qa/.
