# Act III M2 — progress log (station systems, Wednesday night, Tuesday daytime)

All times America/New_York (ET). Branch: cursor/act3-m2-station.

## Dec 14, 2026

- **4:01 PM** Brief: Act III M2 per the spec, plus Tuesday daytime (moved from M1), the Wednesday Bernie voice line, the QA suites in tools/qa/, a station perf pass if needed, and the Act IV title options in the docs. Act III stays hidden. Hard stop at 56% weekly usage.
- **4:02 PM** Bobby picked the Act IV title: **What Stays Put**. Recorded as approved in docs/story/ACT4-HOOKS.md, docs/story/DECISIONS.md, docs/STORY-BIBLE.md, docs/ACT3.md, docs/story/ACT3.md, docs/ACT3-REVIEW.md and the build spec (Coming Soon plan and section 12). It goes on the Act IV Coming Soon screen in M6. The live Act III Coming Soon screen is unchanged.
- **Built (js/act3/act3.js, js/game.js hooks, data/story3.json):**
  - **Wednesday night (night 7, Wed Nov 2, 2005):** LaShonda Tillman, Terrance Flynn, Brother Harold Oates, the Toll Man (new), Deputy Tyler Boone (town rig), Vivian Lyle (Plat-Eye). Beats: Bernie's oxtails plate with the salt packet (voiced), the broom falling with no wind, the 1170 Night Watch reading the Shorters' 1968 card by mistake, Dale at dawn.
  - **Quiet Accounting:** a chore checked off in your pen that you didn't do (no pay), a register tape one sale short that still balances, the Toll Man's already-paid ticket (take it: debt +0.5).
  - **The Second Shift:** in your uniform at the end of the back hall if you argued with it in Act II; at debt 8 or more it stands beside you and serves the next customer after 1:00 AM, monsters included.
  - **Habit bonuses:** salt line at the back door (the Plat-Eye stops at the sill, +2 Sanity); refusing the Plat-Eye and not following (+3 Sanity) vs. stepping out (−8 Sanity); broom straws up at dawn delays the Rider one hour (riderDelay), down costs debt +0.5. Haint blue is scheduled with the Thursday rain night (M4), where the Open Mouths appear.
  - **Tyler at 2:00 AM:** talk him down (tylerStopped) or shrug (tylerLoose, debt +0.5).
  - **Tuesday daytime:** 1:00 PM at the ridge house, Miss Dess's caramel cake, the moved broom (Rider in or debt 3+), "10 PM" already written on today's calendar square; eat (+4 Sanity) or say you already ate (−2 Sanity). A day scene before Tuesday night; the walkable Act III day model comes with M3.
  - Wednesday report lines: broom, back door, register tape, Tyler, Quiet Accounting. The night loop runs Tuesday into Wednesday and ends on the Coming Soon screen after Wednesday.
  - Test hooks (test mode only): beginTest({ night, debt, day }), setDebt().
  - **Voice:** assets/audio/bernie-a3-2.mp3 (ElevenLabs, Kelli LaShae, eleven_v3; 19.4 s, mono 56 kbps, 136 KB).
  - **tools/qa/**: the headless suites (regress, mn1, mn3, fm, uid, sn1, h78, perfz, perfst, a3t, a3d, a3w) with a README.
- **Perf (phone 390x844, low, draw calls per frame):** Act I Night 1: counter 226, floor 434, lot 142 (Night 5: 236–238 / 447 / 155–156). Wednesday at debt 8 with the Second Shift on the floor: first 254 / 472 / 171. Perf pass: the still figure skips its shadow twin. After the pass it's 234 / 442 / 152, within the Act I Night 5 range.
- **QA:** a3w on desk (debt 1), phone (debt 8, argued: the Second Shift serves) and land (debt 2, refuse the Toll Man, Tyler loose, no salt, broom down); a3d on phone (eat) and land (decline); a3t on desk (Tuesday into Wednesday). All 0 console errors and 0 missing files, and saves survive a reload.
