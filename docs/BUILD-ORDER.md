# HOLLOW CREEK — Build order (one builder, ~25% of weekly usage)

Budget math (as of Fri Dec 4, ~3:55 AM ET): 49.4% used; the overhaul finish needs ~15% more (→ ~64%). Hollow Creek gets ~25% (→ ~89%). Sizes below are estimates of weekly-limit % for ONE builder; **no other agents are woken** except Jamal for the logo art (one short request) and Aaliyah only if overlap tests fail.
Every increment is shippable on its own: build via `tools/release.sh`, full-night Playwright (desktop 1440x900 + phone 390x844, 0 console errors), then deploy. Never ship a red build. Do not start this list until the overhaul is live and green.

## STOP RULE
- **~75% used:** finish the increment in progress; start nothing new that is not in the MUST list.
- **~85% used: FREEZE FEATURES.** Only polish and fix the Night-5 cliffhanger + Coming Soon screen until they pass a full-night test on both viewports.
- **~92% used:** stop. Ship the last green build. Write a status note (what is live, what is stubbed). No new deploys after that unless fixing a crash in the live build.
- If a MUST item is at risk, drop SHOULD items first, then trim MUST scope (e.g., 2D still instead of animated shot), never the cliffhanger or the lighting/UI floor.

## MUST (this week)
| # | Increment | Content | Est. | Done when |
|---|---|---|---|---|
| M1 | **Rename + start page + credit + Coming Soon shell** | HOLLOW CREEK strings/logo (SPEC §1); title scene: lit station, fog, distant town (SPEC §2); `BOBBYBANGERR PRESENTS` above the logo (smaller, letter-spaced caps, fades in slightly before the logo, subtle flicker, never overlapping at 390x844 or 1440x900); title menu with COMING SOON; `#coming-soon` screen with final copy and `BOBBYBANGERR` credit (STORY §9) | 3% | Title screenshots at both viewports pass the overlap test; menu items work; Coming Soon opens and returns; one full night still plays |
| M2 | **Lighting standard** | SPEC §3: exposure, hemi, fog, canopy LED look + light shafts, interior RectArea, back rooms, blackout readability; `tools/lightcheck.mjs` metrics | 3.5% | Metrics pass on all fixed cameras; ≥30 fps on `low`; no shader-recompile hitches |
| M3 | **Visual + UI cleanup** | SPEC §4: skin-tone/hair/wardrobe palette (Black customization first), remove procedural placeholder meshes, no grid/z-fight/debug geometry, texture colorspace/mips/aniso, duplicate canopy/props removed, UI overlap suite extended to every screen | 4% | Pose sweep clean; overlap suite green at both viewports; screenshots reviewed |
| M4 | **Story engine + Nights 1-2** | `js/story.js` + `data/story.json`; roster rename (STORY §3, all 31); plate item + clipboard line + broom; notes 1-3; radio interruptions (text chyron + existing `Audio.radio`); Albright's card; H1 flyleaf (after Bobby's review); haint-blue paint on canopy/back door; night date strings re-dated to Mon Oct 24 - Fri Oct 28 (copy only, `v1-data.js` + `customers3d.json` + `dateForNight`) | 3.5% | N1 and N2 play start to finish with beats firing once, none blocking |
| M5 | **Night-5 cliffhanger + end sequence + Coming Soon final** | STORY §8 and SPEC §2b: CAM 4 breathing fog, radio dead air, time-clock punch, Albright OUT stamp, clone clerk at the register, Bernie/Dale scene, back-lot dawn with the exhale and "Cool Water" hum bed, END OF ACT I card, then Coming Soon; save flags; skip button; failed runs keep rebranded endings | 3.5% | A full Story run (N1-N5, stubbed beats allowed on N3-N4) ends with the full sequence on both viewports, 0 errors, replayable |
| M6 | **Nights 3-5 story + monster reframe** | STORY §4 beats for N3-N5, notes 4-6, H2-H4 text (reviewed), Sheriff/Deputy visits, Tamika plate, Earl 1968 story, `hollowKind`/`hollowNote` in `monsters.json` for all 17 (SPEC §7), radio table rest | 2.5% | N3-N5 each pass a full-night test; logbook/endings show Hollow-born wording |
| M7 | **MUST final QA + ship** | Full 5-night playthrough on both viewports, overlap + lightcheck suites, CREDITS.md, bundle-size check, Forget-me wipes new keys | 1% | Live and green |
MUST total ≈ 21% (leaves ~4% slack inside the 25% budget).

## SHOULD (only after M7, and only before the 75% line)
| # | Increment | Content | Est. |
|---|---|---|---|
| S1 | **Day/night clock + weekday schedule** | Re-date nights to Mon Oct 24 - Fri Oct 28 (`dateForNight` `26+n`→`23+n`, date strings); HUD weekday; "SHIFTS KEPT n/5"; weekend interstitial card (2D ridge porch art, broom, haint blue) | 1.5% |
| S2 | **Pattern/debt ledger** | `js/hollow.js` `HollowLedger`, routine checks (broom, canopy, door, plate, chore order), debt thresholds feeding the director and `copyAccuracy` (SPEC §5); unit tests | 2.5% |
| S3 | **Radio music beds** | Procedural WebAudio beds for WHCR/WSOL/WGHC, station switching, glitch layer (SPEC §6) | 2% |
SHOULD total ≈ 6%. If usage is past the 75% line, skip S2/S3 and keep S1 as a copy-only change if cheap.
Note: the cliffhanger works without S2 (a fixed `copyAccuracy` variant keyed to the existing `totalMistakes/served` counters); S2 only makes it adaptive.

## CUT for this week (reserved hooks only, per SPEC §9)
- Walkable town / open area, Main Street, diner and church interiors.
- Player home stub on the ridge (the ending uses a 2D porch card only).
- New monster types beyond the reframing of the existing 17 (no new Foundation AI, no Rider/Open Mouths gameplay changes; text, tint and sound only).
- Daytime play, weekends as gameplay, customization UI, branching endings, cultural music licensing/recording, voiced DJ.

## Inputs needed from Bobby (not blocking until M4/M6)
1. Review of the gated §7 history text (H1-H4) before M4 and M6 ship. If it has not happened by then, ship placeholders ("an old family record") and swap the text later.
2. Confirm "BOBBYBANGERR PRESENTS" casing and the `© 2026 BOBBYBANGERR` line.
