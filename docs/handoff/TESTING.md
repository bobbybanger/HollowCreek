# Testing (handoff)

## 1. Quality bar ("to perfection, no errors")
Every milestone, every PR:
- **0 console errors and 0 missing files (404s)** on desktop 1280x800 and on phones **390x844 portrait** and **844x390 landscape**, both phone viewports at `?q=low`.
- No text clipping, no overlaps, nothing off-screen (uid.js-style overlap checks).
- Smooth on phones (PERFORMANCE.md budgets; Δprog 0).
- Act I, Act II and built Act III paths all still work (regression list below).
- Tested against the **release build** served flat (`tools/release.sh` output), never the dev `/js/` paths, and again against the **live URL** after deploy.

## 2. How to run
```bash
cd tools/qa && npm install            # Playwright only; Chrome at /usr/bin/google-chrome or CHROME=...
bash ../release.sh                    # build
cd ../../../grave-shift-3d-release && python3 -m http.server 8801 --bind 127.0.0.1 &
cd -; BASE=http://127.0.0.1:8801/index.html node regress.js phone
```
Each suite prints `errs N … miss N`; both must be 0. Run at most ~3 suites in parallel. For live verification set `BASE=https://grave-shift-3d.vercel.app/index.html`.

## 3. Existing suites (tools/qa/)
| Suite | Covers | Options |
|---|---|---|
| regress.js | Act I/II regression: title, nights, weekend paths, settings | argv desk / phone / land |
| mn1.js, mn3.js | Halloween Monday (Act II M7) | |
| fm.js | front menu, Continue, Act III Coming Soon (flag matrix) | |
| uid.js | UI overlap on desk, phone, land (sheets, choices, trailer HUD) | |
| sn1.js, h78.js | Sunday night (M6); history texts H7/H8 | |
| perfz.js, perfst.js | draw calls/triangles/Δprog per zone; station at counter/floor/lot | perfst: NIGHTS="1,5,a3,a3w" |
| a3t.js | Act III Tuesday night 6 | VP, PICK (0 cash, 1 keep), DEBT, ARGUED, SHOTS |
| music.js | The score: lazy loading, scene cues, tension layer, radio files, ducking (release build) | VP |
| a3d.js | Act III Tuesday daytime (Dess's cake) | VP, PICK (0 eat, 1 decline), SHOTS |
| a3w.js | Act III Wednesday night 7 (Quiet Accounting, Second Shift, salt, broom, refusal, Toll Man, Tyler) | VP, DEBT, ARGUED, TOLL, TY, NOSALT, NOBROOM, SHOTS, SECSHOT |
| a3m3.js | Act III M3: walkable days, records room, Judith, Ray, H9 gate | see file header |
| controls.js | Multi-touch stick + look at once (no steal/swap, lift either finger, floating stick, touchcancel, blur), choice-then-move in Act I, Act II town, Act III (incl. a radio line during a waiting line / open choice), desktop WASD + mouse look, choice click then walk | argv phone / land / desk / all |
| lib.js | shared helpers (browser launch, error/404 capture, viewport presets) | |

## 4. Suites to add (named in the other handoff docs)
| New suite | From | Pass condition |
|---|---|---|
| heads.js | CHARACTER-FIXES.md §2 | no human head-to-root yaw > 0.65 rad or jump > 0.2 rad/frame; every actor has an active action |
| creatures.js | CREATURES.md §4.3 | 1,000 seeds pass fairness rules; schema valid |
| tells.js | MECHANICS-POLISH.md §4 | every tell id can be forced and shows the pulse + Observed entry |
| charter.js | CREATURES.md §11 | creature data contains no banned words / H10 names; no creature spawns in church zones |
| dlg.js | CREATURES.md §8 | every dialogue pool `req` parses; pools large enough |
| timing.js | MECHANICS-POLISH.md | UI timing targets from `?timing` logs |
| soak.js | PERFORMANCE.md §10 | heap growth ≤ 10 MB per night; no frame > 50 ms (×3 headless) |
| a3th.js, a3f.js, a3c.js | Act III M4/M5/M6 | Thursday (gate pass/fail), Friday (dig/no dig, Boone writes, tylerLoose), cliffhanger flag matrix (~6 combos) + Act IV Coming Soon fit |

## 5. Regression matrix (run before every PR)
| Area | Suites | Viewports |
|---|---|---|
| Act I nights | regress.js | desk, phone, land |
| Act II weekend + Monday | regress.js, mn1.js, mn3.js, sn1.js, h78.js | desk, phone |
| Menus/saves | fm.js (Continue, Forget-me, New Game, replay buttons) | desk, phone, land |
| UI overlap | uid.js | desk, phone, land |
| Controls | controls.js all | phone, land, desk |
| Act III built | a3t.js, a3d.js, a3w.js, a3m3.js (+ new M4–M6 suites) | desk, phone, land |
| Perf | perfz.js, perfst.js | phone low |
| New systems | heads, creatures, tells, charter, dlg, timing, soak (once added) | as stated |

Manual checks per milestone: save → reload mid-act → Continue resumes in the right place; Forget-me wipes; replay buttons work; the history gate shows a neutral placeholder when `reviewed` is not true.

## 6. Ship process (every milestone)
1. Build the release folder (`tools/release.sh`).
2. Run the full matrix on the release build; fix until 0/0.
3. **Record the rollback:** note the current production deploy id (Vercel project `hollowcreek`, team `team_SpIYU1YistISmITeZLnFlzH0`) in the dev log before deploying. Current production = M2 deploy `dpl_HgYzNxFQ7UNJ9JA1yJ1JL5W4yqpD` unless a later one was promoted. **Never use or promote `dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ`.**
4. Deploy to production (free Vercel); verify live files match the release by sha1; run the milestone suite against the live URL.
5. Open a PR (squash) with the dev log, screenshots and test results. **Merge only with Bobby's approval.** Never touch PR #3.
6. Update docs (DOCUMENTATION-STANDARD.md): CHANGELOG, README progress table, docs/story/, dev log.

## 7. Test-notes template
```markdown
### Test run — <milestone> — <date, time ET>
Build: <commit> · release built: yes · served flat: yes
| Suite | Viewport | errs | miss | result | notes |
|---|---|---|---|---|---|
| regress.js | phone | 0 | 0 | pass | |
Perf (phone low): <scene> calls <n> tris <n> Δprog 0
Screenshots: docs/dev-logs/shots/<milestone>/...
Live verify: sha1 match <n>/<n> files · live suite pass
```
