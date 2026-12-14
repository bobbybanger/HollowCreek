# Act II M7 progress: Halloween Monday and THE THIN POINT

Branch `cursor/act2-m7-halloween`. Times America/New_York. Dec 14, 2026.

## Built
- Monday, Oct 31 is live (`MONDAY_LIVE`). Sunday ends at bed (from 9:00 PM) or at 2:00 AM ("you don't remember walking home", −5), then Monday starts at 8:10 AM in the ridge house.
- js/town/late.js Monday: leftover plate breakfast, the house phone on a stand plus the answering machine, the porch bucket (an Open Mouth that looks up, then fades; tipping it out), note 14 at 9:00 PM, the knock at 10:45 PM (three, then three; −4), and the porch radio (101.3 by day, 1170 Night Watch at night).
- Main Street on Halloween: pumpkins with a saucer of salt by every bowl. The folder on the sheriff's ledge holds note 12 (H7, gated) and note 13 (Mrs. Albright's 1969 letter, twist 1). Boone, Tyler, Loretta, Otis and Tamika have Monday lines. The diner is closed.
- Trunk-or-treat in the Mt. Zion lot from 2:30 to 5:30 PM: table, urn, cake, pumpkins; the grown-ups face the road.
- Noon call from Mr. Luke (payroll paid you for two nights nobody scheduled: twist 2), or the machine message if you're out.
- Bernie at the house at 5:15 PM, lines h1–h6 (h3 needs note 11, h4 needs the letter: twist 3), or the porch plate if you're out.
- cliffMonday at 11:40 PM, following ACT2 §8 with every variant (riderIn, arguedFigure, ruthPushed, followedPlatEye, neverLot, the lot variant with CAM 2 and CAM 4), grayscale stills, "SHIFTS KEPT — 7. You worked five."
- finishAct2: `act2Complete`, `cliffSeen`, an `act3` handoff in the save, END OF ACT II, then the Act III Coming Soon screen (BACK TO TITLE / REPLAY THE WEEKEND / REPLAY HALLOWEEN). Continue no longer offers the finished weekend.

## Fixes along the way
- note 14 never triggered: distance check tightened to 3 m.
- The phone floated: added a stand and a collider.
- Porch cliff cameras faced a wall: moved onto the porch.
- Tyler read as shirtless: darker jacket override.
- The M5 MT. ZION lawn caption showed on Monday: gated to Sunday.
- act3-soon overflowed on landscape and had no backdrop: styled like the Coming Soon card, with a compact layout under 480 px tall. It is scrollable at 844x390, and every button is reachable.

## QA (local, swiftshader, Q=low)
- mn1 (full Monday + cliff): desk, phone 390x844, land 844x390 with LOT=1. a3 shown, replay Halloween works. 0 errors, 0 missing files on all three.
- mn3 (land: save, reload, Continue resumes Monday; finishAct2; screen fit): 0 errors, 0 missing.
- sn1 (Sunday night to Monday) desk: 0/0. regress phone (Act I to Monday, both Part One paths, Forget me): 0/0.
- perfz Monday, phone, low: main 46 calls, church 28, house 89. No new shader programs after the prewarm.

## Not done / notes
- H7 and H8 stay `reviewed:false` and show placeholders until Bobby approves the exact text.
- The act3 handoff lives in the Act II ledger (`d.act2.act3`). It is not mirrored into save.js, because save repair drops unknown fields.
