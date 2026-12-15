# Act III M3 — progress log (walkable Act III days, the records room, Judith, H9)

All times America/New_York (ET). Branch: cursor/act3-m3-records.

## Dec 14, 2026

- **4:50 PM** Bobby: "Start the record rooms." Brief: the walkable Act III day, the Wednesday records room, Judith, the 1853 map, H9, Judith's line, the "Show them" gate, the stale top-bar date fix, and Tuesday daytime made walkable if cheap. Act III stays hidden. Hard stop at 60% weekly usage.
- **Built:**
  - js/act3/days.js: hooks the town engine (Weekend) for Act III days. Tuesday starts 11:40 AM, Wednesday 10:30 AM; HUD and DVR show TUE/WED and Nov 1/2, 2005. The day ends at 9:30 PM and the night begins. The lot is closed during the day.
  - js/act3/records.js: the records room interior (8x6 m) with the 1853 map, the 1968 form, the ledger, the letters box, the county clerk sign and a November 2 calendar.
  - js/act3/act3.js: day zones and first-visit lines, Miss Dess (Tuesday, from 1 PM), Judith and Ray (Wednesday), the records sheets, the Judith refusal and Ray's "Show them", the H9 ledger.
  - data/story3.json: days and records text.
  - Fixes: the stale top-bar date (hudClock), the DVR date, and null-safe Act II guards for test saves.
- **UI review fixes (6:07 PM):**
  - Long captions: the touch caption limit was 22dvh, which cut the records room description. Raised to 34dvh (46dvh in landscape). Overflowing captions scroll, and on touch a tap pages through them ("▼ TAP"). Verified with a forced overflow on land and phone.
  - Zone toast: on touch it sat over the description box (phone) or the USE prompt (landscape). It now sits at the bottom of the screen during Act III days.
  - DVR overlay: kept. It is the approved DVR/camcorder look and is present in Act II town scenes too.
- **Perf (phone low, draw calls):** Wednesday day house 28, main 16, records 26. Tuesday day house 40 (with Dess), road 50, main 15. Act II Sunday baseline: house 29, main 15, road 37, church 47.


## Production deploy (recorded Dec 14, 2026, 7:30 PM ET)
- M3 records-room production deploy: **dpl_5gkxXnjkWKZuBw1id3xgzMT7VYGc** (hollowcreek-fd8ddln4c-sanctuary2.vercel.app). Its rollback is the M2 deploy dpl_HgYzNxFQ7UNJ9JA1yJ1JL5W4yqpD.
- It is also the recorded rollback for Creatures batch 1 phase 1 (docs/dev-logs/CREATURES-BATCH1.md).
