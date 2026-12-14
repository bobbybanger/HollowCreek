# Act II M5 progress: Sunday homecoming at Mt. Zion (with the full sanctuary and choir)

Branch: cursor/act2-m5-mtzion (from main 90fad42). Rollback target when shipping: dpl_Gq4wrFrA2PpRJnKvv4tiPnEqCwqs (current prod). Never dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ.

## Plan
- Sunday day state (act.sunday, same shape as the weekend blank); btn-part1 starts Sunday 8:10 at the house.
- Mt. Zion zone at CX=320 (js/town/church.js): lot, lawn tables, steps, vestibule, sanctuary (10 rows of pews, pulpit, choir loft, windows, organ, piano).
- Choir (14 robed singers) and congregation as one instanced draw each (js/town/choir.js), vertex sway shader, fixed program cache key, prewarmed.
- 11:00 service: hymn bed (assets/audio/mtzion-hymn.mp3), Rev. Odom captions, sit-in-pew camera.
- Cast: Odom, Alvin, Tamika (+ plate), Mother Ruth (ruthPushed), Harold, LaShonda, Earl (note 10), Andre's pie plate (road, 9:00).
- H5/H6: real text kept in data with reviewed:false; in game a neutral placeholder until Bobby reviews.
- End: "Sunday night is the next update" card, save.

## Log
- choir.js written (instanced singers + sitters, sway shader). church.js zone geometry written.
- Sunday day state, Mt. Zion zone wiring, service, cast, hymn bed (ElevenLabs music, 270 KB), Sunday-night card: done and committed.
- QA (Dec 14, local server, Chrome swiftshader): 0 errors, 0 404s on desktop, 390x844 and 844x390 (low). Phone low in church: 36-46 draw calls, 70-79k tris (budget 150 / 120k). Desktop high: 50-59 calls, 98-128k tris. No new shader programs entering the church or during the service (only the shared UI sprite program at first draw). Walk tests across pews, loft, tables, Ruth's chair, lot car and lane: no clipping. Act I regress (desk and phone), Saturday paths, diner (dn1-4), uid incl. ?trailer, Forget-me, save/reload on Sunday, Replay Sunday: all pass.
- Fixed: leaving the church after 5:30 PM was blocked by the Main Street rolls-up gate.
- Gated: H5/H6 stay reviewed:false; neutral placeholders in game, text stripped from the release data by tools/release.sh.
