# Act II M6: Sunday night, the creek and the foundation

Branch: cursor/act2-m6-creek (from main 9ac0d71). Brief: owner authorization "finish up this act completely" (Dec 14, 2026).

## Done
- Approvals: H5/H6 set reviewed:true (they now ship; release.sh still blanks unreviewed entries, so H7/H8 stay gated). "EST. 1867" added to the Mt. Zion sign (3D sign + sign sheet).
- Day system: Weekend.day is now 'sat' | 'sun' | 'mon' (Monday arrives with act2.monday in M7). Sunday no longer ends at 6:00 PM: the clock runs through Sunday night; sleep allowed from 9:00 PM; at 2:00 AM the day ends wherever you are ("you don't remember walking home", −5 Sanity). Routine judging (fed / porch light / kept day) now runs on Sunday too.
- New zone js/town/creek.js (x = 380): frost ground with a clean frost-free margin round the 1847 church foundation, warm ground inside (emissive, no light), chimney stump, worn doorsill, mill stone + shovel, creek strip, three puddles, tree ring. One merged mesh. Bernie's flashlight is a SpotLight built at intensity 0 so the light count never changes (no shader recompiles).
- Creek trail head on the ridge road (post + CREEK board + worn path). Open only Sunday from 8:00 PM.
- Open Mouths: fake reflections (alpha planes over puddles/creek, no Reflector). They fade in after 90 s by the water (puddles first, creek 12 s later), duck the master mix while visible ("pulling sound down"), −5 Sanity once, never follow you out.
- Fog breathes in the creek zone (fog density on a slow sine).
- The foundation sheet: doorsill worn by feet, burned chimney, eleven bare places in the frost along the back wall (the eleven who died in the 1847 fire, never stated outright).
- The shovel: triedDig, sound drops out, the ground breathes, −15 Sanity, debt +1. Bernie takes it (or you lean it back if you leave).
- Bernie at 9:30 PM with a flashlight (BERNIE_ID dressing): "Those are our people. Don't thank it. Don't dig." then H8 (gated placeholder until Bobby approves), the 1968 card piece, "Don't look back at the water. It isn't rude. They know."
- Note 11 inside the door from 6:00 PM, in your handwriting, timed 6:02 AM (a time that hasn't happened yet).
- Porch radio Sunday night: 1170 gospel hour with the hum under the carrier; the song comes back whole "as if it waited".
- Station Sunday night: Sunday glass line (the copy has learned what you do when you are tired) + CAM 4 LOW GROUND breathing. Punching the clock on Sunday/Monday: ALREADY IN.
- Interim card: SUNDAY NIGHT, OCTOBER 30, 2005 / HALLOWEEN IS THE NEXT UPDATE (with broom and shovel in the summary).

## QA
- sn1.js (phone, low): past 18:00 keeps playing; note 11; creek gate 19:00 closed / 20:05 open; Open Mouths fade-in; shovel; Bernie arrival, flashlight, shovel taken, full line sequence; exit; sleep → card. 0 console errors, 0 missing files.
- perfz.js (phone, low): creek 53 calls; no program growth after prewarm in any zone.
- Deployed dpl_uFhNpskxzxunMMJGkzGhG1xHUSZ5 (rollback dpl_4ezVnnDC1qtiRneJT8BiA7X5Nn4m); live sha1 verified for index.html, app.js, data/town-npcs.json; sn1.js passes against live.
