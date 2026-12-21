# Changelog

Dated upgrades for **HOLLOW CREEK** (formerly GRAVE SHIFT 3D), taken from the working progress logs. Times are America/New_York. Live site: https://grave-shift-3d.vercel.app

Raw logs: [`dev-logs/PASS3-PROGRESS.md`](dev-logs/PASS3-PROGRESS.md), [`dev-logs/OVERHAUL-P1-PROGRESS.md`](dev-logs/OVERHAUL-P1-PROGRESS.md), [`dev-logs/ACT2-M3-PROGRESS.md`](dev-logs/ACT2-M3-PROGRESS.md), [`dev-logs/ACT2-M4-PROGRESS.md`](dev-logs/ACT2-M4-PROGRESS.md), [`dev-logs/ACT2-M5-PROGRESS.md`](dev-logs/ACT2-M5-PROGRESS.md), [`dev-logs/ACT2-M6-PROGRESS.md`](dev-logs/ACT2-M6-PROGRESS.md), [`dev-logs/ACT2-M7-PROGRESS.md`](dev-logs/ACT2-M7-PROGRESS.md), [`dev-logs/ACT2-M8-PROGRESS.md`](dev-logs/ACT2-M8-PROGRESS.md).



## World detail and optimization — Dec 20, 2026

- **Interior detail:** overhead cigarette/tobacco rack with coloured packs, lottery scratch-off tray, impulse trays, receipt printer, clipboard, thermos, cork bulletin board with local flyers, corner security mirror, price-tag rails and shelf talkers, hanging aisle signs, dense stocked gondolas, cooler wire racks and frost, ice cream freezer, coffee/fountain cups, lids, napkins and caddy, ceiling vents and conduit, window decals (OPEN, WE ID UNDER 25, Georgia Lottery), height strip, welcome mat and entrance dirt.
- **Exterior detail:** bollards, island trash cans, canopy light frames, moths around the canopy lights, outdoor ICE merchandiser, newspaper boxes, propane cage, wall payphone, dumpster sign, utility pole with transformer and sagging lines, cracked asphalt, fence posts, weed tufts and a layered instanced treeline. Lighting unchanged, so PR #29's dark night and lights-off darkness stay.
- **Optimization:** material dedupe, prop/shadow-caster merge, tiny-caster cleanup and static matrix freeze (js/perf/optimize.js, ?noopt disables). Draw calls at the counter: phone ?q=low 446 -> 349, desktop ?q=med 4,193 -> 2,292.
- Log: docs/dev-logs/WORLD-DETAIL-AND-OPTIMIZATION.md

## Hats, purses, hands, clothing and horror darkness — Dec 20, 2026

- **Hats:** accessory groups are now attached to the head bone (`actors.js`), so hats follow head pitch/roll instead of floating or tilting off the skull; brimmed hats (fedora, campaign, hardhat) sit lower (`fit.js` HAT_RULES).
- **Purses:** Miss Bernie's purse is rebuilt as a shoulder bag (`bernie.js`): strap over her left shoulder, bag hanging outside her left hip, bound to the upper-chest bone so it no longer swings on the forearm through her body.
- **Hands:** the detached box-and-capsule "counter hand" prop is removed (`actors.js` handOnCounter); body shaping no longer scales hand/finger vertices (`looks.js`); `lifelike.js` relaxHands eases the rig's balled fists toward a relaxed human hand for humans and disguised customers.
- **Clothing:** new `js/chars/garments.js` builds separate garment shells (same skeleton and skin weights) offset off the skin with fabric ease, smoothed so cloth bridges the bust, waist and seat, clamped outside the body; tops get a hanging hem that drops over the waistband to just below the hip crease. Bust/glute shaping in `looks.js` is toned down.
- **Darkness:** darker night sky, fog and environment fill (`world.js`, `hollow.js`, `world/graphics.js`); with the sales lights off or power out the store drops to deep darkness (`world.js` update).
- Details: [dev-logs/FIX-MODELS-DARKNESS.md](dev-logs/FIX-MODELS-DARKNESS.md).

## World graphics overhaul + human disguises — Dec 20, 2026

- **Disguises:** monsters in human form keep natural human skin, hands and eyes; the monster-only skin/hand tint (`identity.js` `skinTone`/`handTone`), the dress2k / fallback monster wash, the monster-rig pallor wash, the dull-eye roughness and the missing eye highlight are removed. Static Man's chroma-fringe shell only appears once it is chasing; frost nodes stay hidden while disguised. Regular customers were never given monster traits and stay that way.
- **True-form lighting:** `organicMaterial` no longer sets `emissiveMap` to the dark albedo; flat mid-dark emissive (~0.3–0.4) plus a stronger rim so surface normals read in store lighting.
- **World graphics:** new `js/world/graphics.js` (`upgradeWorldGraphics`, called from `main.js` after `world.build()`), see dev log.
- Details: [dev-logs/WORLD-GRAPHICS-DISGUISES.md](dev-logs/WORLD-GRAPHICS-DISGUISES.md).

## Character realism polish + monster true forms — Dec 20, 2026

- **Characters:** unique per-person looks (face, age, skin, hair, outfit, body type), fine procedural clothing fabrics, head-measured accessory fitting for hats, bonnets, bandanas and glasses, gender- and age-aware idle animation, and subtle damped secondary motion. New modules in `js/chars/`.
- **Monsters:** full-intensity reveals now replace the human disguise with a separate procedural true-form monster (`js/creatures/trueform.js`): the human convulses and splits, the monster claws out, and the empty shell crumples and dissolves. Organic PBR materials with rim contrast; humanoid forms have a continuous torso core. True-form holders are cleaned up when their actor is removed.
- Details: [dev-logs/CHARACTER-REALISM-POLISH.md](dev-logs/CHARACTER-REALISM-POLISH.md).

## Lifelike character and monster animations — Dec 19, 2026

- **Built:** a procedural animation layer (`js/anim/lifelike.js`) on every rig (chars2k / monsters2k and legacy man / woman / farmer). Idle people and monsters now breathe, shift their weight, change arm postures and glance around; they nod and gesture while talking. Walking matches stride to ground speed, running blends in the run clip with a forward lean, turns are smooth with the head leading. Customers reach for and take items off the shelf, hold them in the palm, set them down on the counter, and pick the purchase back up before leaving.
- **Kept fair:** the Stone-Still creature and zero-motion tells stay perfectly frozen.
- **QA:** new `tools/qa/anim.js` on desktop, phone portrait and phone landscape.
- Details: [dev-logs/LIFELIKE-ANIMATIONS.md](dev-logs/LIFELIKE-ANIMATIONS.md).
- Hidden from players: no.

## Creatures batch 2 + town accusations — Dec 19, 2026

- **Built:** all 27 approved creature types are in the game (the 6 from batch 1 plus 21 new ones in `data/creatures.json` / `data/tells.json`). New modules: `js/creatures/roster.js` (type roster, Act I monster mapping, gallery rigs) and `js/creatures/accuse.js` (town accusations). Each type has a signature tell, a drawn pool of tells, an escalation timer (`boldAfterMin`) and its own true-form reveal effect in `js/creatures/reveal.js`.
- **Casual chat:** monsters' randomized small-talk answers now carry a flavour for their type (20 flavours across the 27 types), so chat can hint at what is wrong.
- **Accuse in town:** in Act III daytime on Main Street, after the records-room H9 gate, a "Something's not right with you." button appears next to a townsfolk you have noticed at least one tell on. Hold to confirm; "Never mind" or Esc cancels for free; one accusation per day. A correct accusation reveals the creature, which walks off toward the low ground and is logged in the notebook. A wrong one gets an in-character reply, that person won't talk to you again, and word gets around. Never offered in Mt. Zion or the records room; canon characters are always innocent.
- **Fixes:** tell planner guarantees at least one hard tell and tells across at least two channels (the 27,000-instance fairness test found Creek Chill and Barefoot Pilgrim could roll too few tells). Endless / Graveyard shifts now draw creature types too. Main Street townsfolk stand on the sidewalks, clear of the exit to the ridge road. The phone accuse button sits in the left strip above the tool belt, clear of the stick and look zone.
- **Docs:** dev log `docs/dev-logs/CREATURES-BATCH2-ACCUSATIONS.md`, README status row.
- Hidden from players: Act III and town accusations, yes (test mode only). Deploy: dpl_3PuVk83HLLqhX1gbqCUFjuDmHokg (rollback dpl_CR7qyoWyS951SsEZ5Wznf55LKfnQ). The new creature types appear in Act I nights and Endless as part of normal play.

## Talk controls fix + randomized casual counter chat — Dec 19, 2026

Live at https://grave-shift-3d.vercel.app (deploy dpl_CR7qyoWyS951SsEZ5Wznf55LKfnQ; rollback dpl_KTVqSYHrME6YmYmJdxUJ1GMMyq4d). The release build ships the game as `app.js` plus code-split `chunk-*.js` files (same code, smaller files).

Details: [dev-logs/TALK-CONTROLS-CHAT.md](dev-logs/TALK-CONTROLS-CHAT.md).

- **Phone controls after a customer:** Bobby reported that after finishing with a customer, once they walked away, the touch controls disappeared and he couldn't walk or turn the camera. Cause: the result line after Serve / Refuse / Sheriff is tapped while the shift phase is still `resolving`, and the tap's `setControl(true)` hid `#touch` (stick + look zone) because the phase wasn't `active` yet; nothing showed it again afterwards. Now the touch UI is re-synced the moment the decision finishes and checked every frame, and any stale finger is released when it comes back.
- **Randomized casual chat:** TALK no longer shows the same three questions. Each opening draws 4 casual small-talk options from 23 prompts in 8 topics, preferring prompts not yet offered that shift and dropping ones already asked of that customer. The three authored prompts (cold / where headed / year and president) stay in the pool and keep their authored first answers, and the talk-tell reveals are unchanged. Humans answer naturally and consistently; monsters answer with subtle tells by creature type or archetype.
- **Phone landscape TALK sheet:** with 4 options, CLOSE sat below the fold at 844x390. The options now sit two-by-two on short screens, so the title, all options and CLOSE fit without scrolling.
- New QA: `tools/qa/talkctl.js` (talk, decide, customer walks away, then real stick + look on phone portrait/landscape and WASD + mouse on desktop).

## Trailer v3: a cinematic redo with a town theme song — Dec 15, 2026

About 119 s, 2.39:1 and 9:16. Chases, hides, decision and camera-check attacks, the sheriff's cruiser pulling in beside the building, all monsters on the lot, Southern Black voices (Kelli LaShae, J. Ballen, Blaire Rose) and a new town song that warps into dread. See [docs/trailer/v3/README.md](trailer/v3/README.md).

## Trailer v2: a brand-new full-game trailer — Dec 15, 2026

New script, new footage and a new edit (75.6 s, 16:9 1080p and 9:16). Shows the Act I night counter, four Act I creatures (Skipping Record, Static Man, Drowned Hitcher, One in the Glass), the Act II town and station lot (Barefoot Pilgrim, distant), a short Act III mood tease, the three radio stations and the ElevenLabs score, with Miss Bernie narration (Kelli LaShae). Tooling and notes only: [trailer/v2](trailer/v2/README.md); videos are not committed. No game code changed, no deploy.

## Controls pass: two-finger touch, mouse + keys, stuck-after-choice fix — Dec 14, 2026

Live at https://grave-shift-3d.vercel.app (deploy dpl_7F4BPQP7gjRpSv7v8jhiQjW4HzP5; rollback dpl_6JqRPcwRgAvJR1263c515ytvdtta).

- **Phones:** one finger walks (left stick, or anywhere on the left side) while another looks (right side), at the same time, tracked per finger; lifting either one never swaps or steals; smoother look; nothing sticks after a cancelled touch, app switch or blur.
- **Desktop:** mouse look (pointer lock, drag-to-look fallback) and WASD/arrows together; held keys clear on blur.
- **Stuck after choosing:** a radio line or bark arriving while a line waited for your tap used to swallow that line and leave the controls off; now it shows as a toast. Taps on choices work while a thumb rests on the screen. The faded night banner no longer eats touches. Safety net returns control if a closed menu ever leaves it off.
- Creature names note in data/creatures.json now says approved canon. New QA: tools/qa/controls.js. Details: dev-logs/CONTROLS-MULTITOUCH.md.

## The dark Hollow Creek theme — Dec 15, 2026

Live at https://grave-shift-3d.vercel.app (deploy dpl_KTVqSYHrME6YmYmJdxUJ1GMMyq4d; rollback dpl_9t44gvDuCHS9YCTK8XyU5vTtYUfP). Details: [handoff/MUSIC.md](handoff/MUSIC.md), [dev-logs/SCORE.md](dev-logs/SCORE.md).

- **A new theme song, twisted and dark:** one slow, detuned slide-guitar lullaby hook that repeats and warps, with a warped wordless choir hum, a creaking porch, cicadas, a low drone, and two whispered half-sung lines ("Hollow Creek, Hollow Creek / Leave the porch light on"). It is the title and menu music (mono on phones, stereo on desktop) and replaces the old title track.
- **Radio:** about one tune in four on WGHC 1170 and WSOL 96.9, the theme bleeds in as "Hollow Creek (no station ID)".
- The happy trailer song is not in the game.

## The score: new music for Hollow Creek — Dec 14, 2026

Live at https://grave-shift-3d.vercel.app (deploy dpl_9t44gvDuCHS9YCTK8XyU5vTtYUfP; rollback dpl_7F4BPQP7gjRpSv7v8jhiQjW4HzP5). Details: [handoff/MUSIC.md](handoff/MUSIC.md), [dev-logs/SCORE.md](dev-logs/SCORE.md).

- **Music:** nine original instrumentals made with ElevenLabs Music: a haunting Southern Gothic title theme, a sparse slide-guitar and dobro night-shift bed, a bowed-string tension layer, a warm front-porch country-blues town bed for Act II, a solemn cello-and-humming bed for Act III, and an unresolved ending cue.
- **Radio:** WHCR (Southern R&B), WGHC (gospel organ and handclaps) and WSOL (old-school soul and blues) now play real tracks through the old AM radio filter.
- **Behavior:** cues crossfade by scene; the music ducks under dialogue and creature reveals; a tension layer fades in when you have noticed a creature or your sanity is low; tracks load lazily so phones start fast. The hum no longer starts on the title screen, and the radio now ducks properly while a customer is at the counter.

## Creatures batch 1 + performance + polish + character fixes — Dec 14, 2026

Performance, character and feel changes are live at https://grave-shift-3d.vercel.app (deploy dpl_5yU26cwLyMiuZnQUxkH8UpPT4kiQ). The creature system is live too (deploy dpl_6JqRPcwRgAvJR1263c515ytvdtta, Dec 14, 2026); rollback dpl_5yU26cwLyMiuZnQUxkH8UpPT4kiQ. Dev log: [dev-logs/CREATURES-BATCH1.md](dev-logs/CREATURES-BATCH1.md).

- **Performance:** static station meshes merged at load (floor view 433 → 376 draw calls, counter 225 → 203 on phone low), pixel ratio capped at 2, dynamic resolution for players, first-launch quality check, richer ?perf HUD with a frame-time graph, fewer per-frame allocations.
- **Characters:** heads can no longer spin or tilt (absolute head pose every frame), humans glance and look away like people, hats and beards follow the head exactly, beards fit the jaw and use the hair material, stubble no longer flickers, town NPCs turn at a human speed and blend between walking and standing.
- **Feel:** Text speed setting (Normal / Fast / Instant), 1-4 keys for choices with a 200 ms safety, USE buffered through zone loads, actions show their time cost.
- **Creatures (names approved as canon, Dec 14, 2026):** a shared creature system with seeded per-run tells and a true-form reveal kit. The Skipping Record, The Static Man, The Drowned Hitcher and The One in the Glass ride on the Act I monster customers; The Barefoot Pilgrim walks the Act II lot after dark; The Creek Chill waits at the Act III Tuesday pumps (hidden). All 27 types renamed to fit the world (table in docs/story/CREATURES.md).
- **Canon:** Hollow Creek is in Georgia: every Kentucky / Harlan County / Lexington string replaced.
- **Planned:** accuse-in-town spec (unlock after the Act III records room) in docs/handoff/CREATURES.md section 13.

## Implementation handoff plan — Dec 14, 2026

Docs only. Nothing in the game changed.

- New folder [docs/handoff/](handoff/README.md) so a second agent can continue from the repo alone: master plan with state, rules, estimates and sequence; Act III remaining-work pointer (M4–M7, sources of truth, items needing Bobby's approval); a 27-type creature bible (**proposed canon, pending Bobby's approval**) with concealment and reveal, per-run tell randomization with fairness rules, varied dialogue, JSON schemas and code architecture; character fixes (beards, spinning heads, NPC glitch sweep, with code locations); mechanics polish targets; a 60 fps / 30 fps-floor performance plan; code map; assets; testing; documentation standard.
- docs/story/CREATURES.md lists the roster (approved canon, Dec 14, 2026).

## Story archive: the complete story in one folder — Dec 14, 2026

Docs only. Nothing in the game changed.

- New folder [`docs/story/`](story/README.md) (start at its README): one file per act (Act I, Act II, Act III design, Act IV hooks), the Act I customers and events, and cross-cutting files for characters, creatures, locations, items and rules, history (H1–H12), timeline, mysteries and the decisions log.
- Built acts use the exact in-game text pulled from the code and data; design text is embedded from the existing bibles. Where sources disagree, the as-built version is followed and the conflict is listed in the README.

## Act III M3: walkable Act III days, the records room, Judith and H9 (hidden) — Dec 14, 2026

- **Built, not yet playable:** the walkable Act III daytime town (Tuesday and Wednesday), reusing the Act II town engine. Tuesday daytime with Miss Dess's cake is now walkable too.
- **Wednesday records room:** a new interior reached from the sheriff's door on Main Street. Judith Boone Tate and Ray are there. Readable: the 1853 map, the 1968 county form (NO ACTION) and the letters box (NO REPLY), which add notes 16–18. Judith will not show the county ledger until Ray says "Show them". Then the approved H9 ledger text is shown with Judith's line: "My great-grandfather wrote 'no count was made' like it was a good thing."
- **Fixes:** the top-bar date behind the Tuesday daytime screen; long daytime captions no longer clip (they scroll, and on touch a tap pages through them); the zone toast no longer covers the description box or the USE prompt on touch screens.
- **The DVR overlay** ("CAM 01 … REGISTER / REC") stays in the town scenes. It is the game's approved DVR/camcorder look (Dec 4 decision) and already appears in every Act II town scene.
- Log: [dev-logs/ACT3-M3-PROGRESS.md](dev-logs/ACT3-M3-PROGRESS.md).

## Act III M2: station systems, Wednesday night, Tuesday daytime (hidden) — Dec 14, 2026

- **Act IV title approved (4:02 PM ET): What Stays Put.** It goes on the Act IV Coming Soon screen in M6.
- **Built, not yet playable:** Wednesday night (Nov 2, 2005) with the Toll Man and Deputy Tyler Boone; Quiet Accounting (a chore checked off in your pen, a tape one sale short, an already-paid ticket); the Second Shift in your uniform, serving beside you at debt 8+; the salt line, refusal and broom bonuses; Tyler stopped or loose; Tuesday daytime with Miss Dess's cake; a new voiced Bernie line (bernie-a3-2).
- **Perf:** a phone perf pass keeps Wednesday at debt 8 within the Act I Night 5 range (counter 234, floor 442, lot 152).
- **QA suites** now live in tools/qa/. Log: [dev-logs/ACT3-M2-PROGRESS.md](dev-logs/ACT3-M2-PROGRESS.md).

## Act III M1: shell and Tuesday night (hidden) — Dec 14, 2026

- **Bobby's decisions (3:26 PM ET):** H9–H12 approved as written; the H10 11-name list (Peter, Sabra, Hester, Cato, Dinah, Moses, Rhody, Abram, Phillis, Isaac, Mourning) is canon; payroll cash choice in M1; 3–4 new Bernie voice lines; full act; Act IV title TBD.
- **Built, not yet playable:** the night loop now runs past night 5 (ACTS table, Tue–Fri calendar), the Act II handoff reader, debt 0..10, Ray Boone in the station, Tuesday night (Nov 1, 2005) with six customers, note 15, the payroll envelope and cash choice, and a new voiced Bernie line (bernie-a3-1).
- **Perf:** phone draw calls on Tuesday night match Act I Night 1 (counter 227, floor 434, lot 143).
- Players still see the Act III Coming Soon screen at the end of Act II. Log: [dev-logs/ACT3-M1-PROGRESS.md](dev-logs/ACT3-M1-PROGRESS.md), [dev-logs/ACT3-M2-PROGRESS.md](dev-logs/ACT3-M2-PROGRESS.md).

## Act III planned: build spec and history review list — Dec 14, 2026

Docs only. Nothing in the game changed.

- **[`docs/ACT3-BUILD-SPEC.md`](ACT3-BUILD-SPEC.md):** Act III split into M1–M7, each with scope, systems, assets (free and open-source), phone-perf risks, a test plan and a weekly-usage estimate: **38–52% in total**, with a "Lite" cut at 26–37%. It includes the Act IV "Coming Soon" screen plan and the open questions for Bobby.
- **[`docs/ACT3-REVIEW.md`](ACT3-REVIEW.md):** the exact text of H9–H12 and the other sensitive Act III passages, **pending Bobby's review**. They stay gated.
- **STORY-BIBLE status line fixed:** it now says Act II is built and live, and Act III is planned.
- The README has an Act III progress table.

## Act II: H7 and H8 approved and final — Dec 14, 2026

- Bobby approved everything pending, so the H7 and H8 history texts are final canon and now show in the game as written.
- **H7** (Judith's copied 1853 ledger page, in the sheriff's folder on Monday): "Ground below the mill road closed to burial by order of the court. The old ground of Pratt's people let lie as it is. No count was made." The pencil note in the margin still reads "See 1853."
- **H8** (Bernie at the foundation, Sunday night): "Granddaddy Silas said the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."
- **This release also ships M8**, which was merged but not yet deployed: Continue after the end of Act II opens the Act III screen, and the stale use prompt is hidden during cutscenes.

## Act II M8: polish, perf and full QA. Act II is complete — Dec 14, 2026

- **Continue** on the title, after you finish Act II, now opens the Act III Coming Soon screen.
- The **use prompt** no longer stays on screen during cutscenes and fades.
- **Every Thin Point variant tested** (the Rider in the room, the arguments, Mother Ruth, the Plat-Eye at the gate, the dig, low copy accuracy, the lot), plus Replay Halloween, Replay the weekend, Continue, and Forget me. 0 errors, 0 missing files.
- **Perf on phones (low):** every town zone draws 27–89 calls. No new shader compiles after the prewarm.
- **CREDITS.md** has a new Act II section. The README marks **Act II complete**. The story bible has the canon as built and the Act III handoff.

## Act II M7: Halloween Monday and THE THIN POINT — Dec 14, 2026

Sunday night now runs into **Halloween Monday, October 31, 2005**, and Act II ends.

- **Monday in town:** the diner is closed. Main Street has a saucer of salt beside every candy bowl. Trunk-or-treat runs in the Mt. Zion lot from 2:30 to 5:30 PM, and the grown-ups stand facing the road.
- **Three twists:**
  - **Mrs. Albright's 1969 letter** (in the folder on the sheriff's ledge). Dennis's letters kept coming after he vanished, and the last one said "Got home fine. Broom's up."
  - **Mr. Luke's noon call:** payroll paid you for two nights nobody scheduled. "Don't cash it."
  - **Bernie at 5:15:** she mailed those letters when she was fifteen. "I write my notes in my hand, baby. Not in yours."
- **The house at night:** the porch bucket, note 14, and a knock at 10:45 PM: three, then three.
- **THE THIN POINT (11:40 PM):** the cliffhanger from the Act II script, with every save-flag variant and a lot variant. It ends on "SHIFTS KEPT — 7. You worked five."
- **The end screens:** END OF ACT II, then the Act III Coming Soon screen: Back to title, Replay the weekend, Replay Halloween.
- **QA:** 0 console errors and 0 missing files on desktop, 390x844 and 844x390, on low quality.

## Act II M6: Sunday night, the creek and the foundation — Dec 14, 2026

Sunday no longer stops at 6:00 PM. The clock runs on into **Sunday night**. You can sleep from 9:00 PM. At 2:00 AM the day ends wherever you are: "you don't remember walking home", −5 Sanity.

- **Approvals shipped:** the H5 program history page and Mother Ruth's H6 goodbye are now in the game as written, and the Mt. Zion sign reads **EST. 1867**.
- **The creek trail:** a new zone below the ridge road, open Sunday from 8:00 PM.
  - The 1847 church foundation sits in hard frost. The frost stops at a clean edge, and the ground inside is warm.
  - There is a doorsill worn hollow by feet, and a chimney stump still black inside.
  - Along the back wall are eleven bare places the frost won't take.
  - The fog moves like breath.
- **Open Mouths:** stay by the water past 90 seconds and pale faces with open mouths show in the puddles, then in the creek.
  - The sound of the night drains into them (the mix ducks). −5 Sanity.
  - They never follow you out.
  - They are fake reflections (flat alpha planes), with no reflection pass, so phones stay smooth.
- **The shovel** on the mill stone: picking it up sets `triedDig`. Everything goes silent and the ground breathes out: −15 Sanity, debt +1.
- **Miss Bernie at 9:30 PM**, with a flashlight: "Those are our people. Don't thank it. Don't dig." She takes the shovel and tells her 1968 card piece. H8 was held for review then and was approved on Dec 14, 2026.
- **Note 11** inside your door, from 6:00 PM: "Got home fine. Broom's up." It is in your handwriting, and it is timed 6:02 AM, a time that hasn't come yet.
- **The porch radio:** at 9:00 PM the 1170 gospel hour has a hum under it, and the song comes back whole.
- **The station:** Sunday night has its own line through the glass, and CAM 4 shows the low ground rising and settling. The time clock answers ALREADY IN.
- **End card:** Sunday night ends on a "HALLOWEEN IS THE NEXT UPDATE" card.
- **Performance:** on low, phone-sized, the creek draws 53 calls. No zone compiles new shaders after the prewarm.

## Act II M5: Sunday at Mt. Zion, with the full sanctuary and the choir — Dec 14, 2026

Saturday's end card now continues into **Sunday, October 30, 2005**. You wake at the ridge house at 8:10 with frost on the ridge, and the day plays to 6:00 PM.

- **Mt. Zion A.M.E.:** from Main Street the church sign now offers the walk up the hill. The zone has a gravel lot, a white clapboard church with a steeple, steps and Mother Ruth's folding chair, a vestibule with the program table and inner doors ajar, and covered-dish tables on the east lawn.
- **The sanctuary:** ten rows of pews each side of a red aisle runner, hymnals in the racks, tall frosted windows, a pulpit, communion table and altar rail, an organ and a piano, and a raised choir loft with a red curtain. All procedural boxes and one canvas atlas. Pews, tables and rails are colliders (walk test: no clipping).
- **The choir:** 14 robed singers in two rows, one instanced draw call, swaying and turning with the hymn's own clock. Tamika directs in front, animated. About 54 seated worshippers are a second instanced draw call (hats, no hats). On the low quality setting the pew congregation is cut and the choir stays. No lights added; no shader recompiles on entering the church (prewarmed).
- **The 11:00 service:** "Sit for the service" at the aisle pew puts you in the pew; Rev. Odom's welcome plays as captions and the choir sings "Cool Water", only the verses everyone knows. A wordless organ-and-choir hymn bed (ElevenLabs music, mono 48 kbps mp3, 45 s loop, 270 KB) plays in the church and carries through the doors. +3 Sanity.
- **People:** Brother Harold at the door, Rev. Odom (on the steps after), Deacon Alvin ("Did you get some of Tamika's macaroni?"), Tamika (her plate sets Sunday fed, +6 Sanity), LaShonda ("Baby's better"), Mother Ruth on her chair with the bag (ask, ask again, push a third time: `ruthPushed`, she goes inside), and Earl at a covered-dish table, who will not give the seventh name but gives note 10.
- **Also:** Andre's pie plate at the tree line at 9:00 ("Grandmama's rule."), the 1170 homecoming radio (with the signal-drop variant at debt 2 or more), the homecoming program and new record-book rows.
- **Gated text:** the two slavery-era history texts (H5 program page, H6 Ruth's goodbye) are in the data as `reviewed:false`. The game shows a neutral placeholder and the release build strips their text until Bobby approves them.
- **Sunday night:** after Sunday day the game goes to a no-spoiler "SUNDAY NIGHT IS THE NEXT UPDATE" card and saves. Continue resumes Sunday; Replay Sunday restarts it.

## Act II M4: Miss Dess's diner — Dec 14, 2026, 11:20 AM ET

Miss Dess's is open. On Saturday between 7:00 AM and 3:00 PM the diner door on Main Street takes you inside (Thursday to Sunday hours; outside them the door says so). At 3:00 Dess flips the sign and walks you out.

- **The room:** a 9×7 m diner with a black-and-white tile floor, a counter with five stools, four booths, a register, a pie case, a menu board, a coffee urn, a radio on the back bar and an out-of-order jukebox. The 1967 staff photo hangs behind the register (an older waitress beside a young Dess, soft faces, no names). It is a canvas texture, and asking Dess about it gets "Somebody who used to work here. Eat your fish."
- **People:** Miss Dess behind the counter. Earl and Mabel in a booth. DeMarcus Peck on a stool, loud about the Hornets win. Diane Coleman in a booth, off a double at the county hospital. They are seated in a sit pose that sits on the bench or stool without clipping, and they stay put. Lines are texture only; no new lore. Earl repeats "If it looks like you and you aren't, don't argue. Walk out the back."
- **Eating:** "Sit and eat" at a booth or the stool, choose the fish plate or the smothered chops. It takes about 25 minutes, sets `fed` and gives +6 Sanity (once; Bernie's plate at the house no longer counts twice). Dess leaves a ticket on the table: "Paid. You look tired, baby. Come by before I close." That is note 8. The record book lists the meal and the photo. Skipping food still costs DEBT at 6:00 and keeps the Plat-Eye on the road pressing, as before.
- **Sunday placeholder:** the end of Saturday goes to a card reading "SUNDAY, OCTOBER 30, 2005", with no spoilers. It says Sunday is the next update and that your Saturday is saved. Mt. Zion (M5) is next.
- **Music:** original procedural radio beds (no new audio files, nothing to license). The diner radio plays WSOL 96.9 from the back bar, the porch and Andre's radios now sound from the porch instead of the station counter (`Radio.place`).
- **Fixed:** the first Saturday-night lot visit used to recompile about 9 shaders (the clerk's skin, the badge, CCTV and the shadow pass). Those are now compiled behind the fade at the start of Saturday. Entering the diner, Main Street and the lot compile 0 new programs. A stale Act I radio caption no longer sits on screen at the start of Saturday.
- **Performance (low, phone-sized):** the diner draws 42–60 calls (budget 150) with all five NPCs.
- **Tests:** Act I nights 1–5, the WEEKEND card, all three Saturday-night paths, the Sunday card and Forget me pass at 1280×800, 390×844 and 844×390 with 0 console errors and 0 404s, on the dev server and on the local release build. The diner was visited and eaten in on every run. Walk-in by the door, walk-out by the door, closing at 3:00, the closed door, waiting in the diner, save and reload inside the diner, collision around the counter, booths and stools, the order choice and the ticket sheet on phone and landscape, and `?trailer` (no HUD) all pass. The station restroom still opens.
- **Deploy:** `dpl_Gq4wrFrA2PpRJnKvv4tiPnEqCwqs` (rollback: `dpl_8QKP261uZA8YtaWEa7Cbrok2udyP`)

## Act II M3: Main Street + station restroom — Dec 14, 2026, 9:51 AM ET

Saturday daytime now reaches Main Street. A dirt turn-off with a "MAIN ST" signpost on the ridge road leads down to the street (open 7:00 AM–5:30 PM; at 5:30 the town sends you home so the porch-light and supper checks still count).

- **The street:** Sheriff's Office, U.S. Post Office, Pike's Grocery, Miss Dess's, Feed & Seed, Leon's Barber, all with painted signs. Boone's cruiser, a sedan and a pickup are parked at the curb. Andre Whitfield's porch has a radio, and there's a church sign, a bench, lamps and pumpkins.
- **People:** Sheriff Boone is on his office steps from 8:00 to about 10:00 in a tan uniform, campaign hat and star, with a paper cup of coffee. Then he walks to the cruiser and drives off. Tyler walks up at 9:00 with his question about the man in the suit. After 11:30 Loretta hands over an envelope addressed to you, with a spare name tag inside. June Bug sells salt. Andre talks football and porch folklore.
- **Talk system:** NPCs and their lines live in `data/town-npcs.json`. Lines can have conditions, two-button choices, items and timed beats. Results are saved in `act2.town`, and saving and reloading on Main Street keeps your place, the time and your flags.
- **Diner (M4) not built yet:** Miss Dess's door said "later today" (built in M4, above).
- **Station restroom:** the back shelf run used to cover the restroom door. It is now two runs with a doorway gap, and the stock is re-laid around the gap. The restroom also got tile, a seat and lid, a paper roll, a towel box and an EMPLOYEES MUST WASH HANDS sign.
- **Fixes:** "Play Saturday again" can now reach the 3:00 AM lot ending. Talk choices fit landscape phones. The `?perf` counter now counts the whole frame.
- **Performance (low quality, phone):** Main Street draws about 50–75 calls per frame (budget 150). Parked cars are baked into a few meshes. On low there are no town shadow casters, and weekend shaders are compiled up front, so the first walk into town causes 0 runtime shader compiles.
- **Tests:** Act I nights 1–5 reach their reports, the WEEKEND card opens Saturday, all three Saturday-night paths reach END OF ACT II PART ONE, and Forget me clears the save. Restroom walk-in and walk-out pass, and talk panels and HUD stay on screen. All of this passed at 1280×800, 390×844 and 844×390, with 0 console errors and 0 404s, on the local release build and on the live site.
- **Deploy:** `dpl_8QKP261uZA8YtaWEa7Cbrok2udyP` (rollback: `dpl_AaYUk1vhrs1boUaH8eiuJmXBm2TZ`)

## Act II Part One — Dec 7, 2026

Saturday, October 29, is playable after the Act I cliffhanger. Ridge house (note 7, plate, broom, porch light, record book), ridge road after dark (Plat-Eye in the ditch), and the lot at night (the double, CAM 2, note 9, the rack, **ALREADY IN**). Ends on "END OF ACT II, PART ONE" and a Part Two card. Ledger `act2` is merge-written. `copyAccuracy` comes from Act I habits. Trailer hooks are on `GS3D.cine` (`?trailer` hides the HUD). Deployed as `dpl_AaYUk1vhrs1boUaH8eiuJmXBm2TZ`.

## Pass 3 — Nov 27, 2026, 12:38 PM ET

Identity cards for all 31 customers in `js/identity.js` (skin, hair, beard, plaid/check/print shader, hats including Earl's mesh cap, glasses, badges, props, pallor hands). `js/actors.js` dresses body, head, and props per card.

Jamal's station pass in `js/world.js`: front door, back/bath doors, pumps and globes, canopy fascia and I-beams, counter laminate and wear, neon pole, bloom and tube lighting. Pass-3 textures packed into `assets/tex-{hi,lo}.glb` as `p3_*`. Title camera from the road shoulder.

- **Deploy:** `dpl_24xahzTgP4gutC9KMCBQ1ApwTsXK`
- **Tests:** Night 1 desktop and 390 px, 0 errors; tells, fixes, and Aaliyah verify scripts green.

## Overhaul Phase 1 — layout, collision, traffic — Nov 27, 2026, 7:42 PM ET

Store rebuilt to Jamal's floor plan: building x −9.5..10.5, z −11.5..3; sales floor, stock, hall, office/safe, mop/breaker, restroom, overflow; canopy 22×10.4 with three islands and six pumps. `js/collision.js` (static AABB hash, dynamic circles/OBBs, 0.25 m nav grid). `js/traffic.js` lot graph and CC0 cars (Grab3D, tevy, Kenney). Self-hosted fonts. `oldcar.glb` removed from the pack (license not confirmed).

- **Commit / ship increment** logged at 19:38 ET; published 19:42 ET.
- **Deploy:** `dpl_8XCb5yX6mZeWnceKvin5Y9x9p27K`
- **Rollback tag:** `pass3-live`
- **Tests:** Night 1 desktop and 390 px, 0 errors, 5/5 correct decisions; 98 static colliders; live smoke 0 errors.

## Stock, NPC pickup, player restock — Dec 4, 2026, 1:55 AM ET

Inventory wired into boot: shelf fill, tally board, LOW/OUT tags, register readout, back-room cases. NPCs path to a public SKU, take a unit, and carry it to the counter. The player can PICK UP a labelled case, place a row, or DROP / Q to set it down.

- **Deploy:** `dpl_Ega7pLajmzHviAVuoDf33F8BDmWq`
- **Tests:** Night 1 desktop and 390 px, 0 errors; 43 SKUs / 436 units / 42 cases on boot.

## 2005 era, NPC life, GS2K UI — Dec 4, 2026, 2:17 AM ET

Re-dated to October 2005 (this increment used Thu Oct 27–Mon Oct 31; later MUST re-dated to Mon Oct 24–Fri Oct 28). Imani's authored `customers3d.json`, 2000s SKUs, $6.00/hr. Required Employee Clock-In (no default name). DVR stamp, landline and flip-phone, receipt chores. NPC life: browse, bathroom, loiter, pump vs space parking, hinged car doors.

- **Deploy:** `dpl_9QNaQFoD9b5KbVrRKhsqi6YS1wUp`
- **Tests:** era smoke on src and release, desktop and 390 px, 0 errors. Full-night `play.js` was not re-run in this increment.

## Hotfix: first-customer crash and stuck cars — Dec 4, 2026, 2:47 AM ET

The first customer arrival threw `this.dlg is not a function` (dialogue state shadowed the dialogue-engine method) and froze Night 1. A customer car driving down a parking column could get stuck in `arriving` and freeze the clock.

- **Commit:** `69137a9`
- **Deploy:** `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw` (only `app.js` changed vs the 2:17 build)

## Assets-p2 and era-2000s — Dec 4, 2026, ~3:27 AM ET

Jamal's 2005 character rigs (`assets/chars2k`), cars (`assets/cars2k`, including the sheriff's patrol car), monsters, and store textures. Door pivots and mobile LODs.

- **Commit:** `7aa5099` (assets); later `aaaf403` turned p2 gameplay on by default (~4:10 AM ET).
- **Deploy (assets-p2):** `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi` (136 files). Rollback: `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw`.
- **Deploy (p2 gameplay on by default):** `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`. Rollback: `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi`.

## Hollow Creek MUST — Dec 4, 2026

Rebrand to **HOLLOW CREEK**, start page with **BOBBYBANGERR PRESENTS**, brighter lighting, fog, distant town, car lights. Act I story: notes, radio WGHC 1170, Miss Bernie's plate, broom, H1–H4 texts, Night 5 cliffhanger, End of Act I card, Coming Soon (also on the start menu). `?cinematic=1`. Re-dated to **Mon Oct 24 – Fri Oct 28, 2005**.

- **Commit:** `47e9854` on `p1-wip`
- **Deploy:** `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`
- **Rollback:** `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`
- **Live tests:** Night 1 desktop and 390 px, 0 errors; Night 5 cliffhanger desktop and 390 px through Coming Soon, 0 errors.

## SHOULD tier and QA — Dec 4, 2026, 8:34 AM ET

Graphics: ceiling/roof z-fight, oversized breath-puff, collar/cardigan planes on the p2 rig, clothing color, motion smoothing (turns, velocity, walk cycle), 390 px HUD overlap, cutscene SKIP (pointer stays unlocked). Miss Bernie model (`js/bernie.js`) and a 44-second opening cutscene with ElevenLabs voice (Kelli LaShae). Weekday HUD clock, sky curve, weekday schedule, HollowLedger (`gs3d.hollow.v1`), procedural WHCR / WGHC / WSOL radio beds, completable clipboard chores.

- **Commit:** `07b2d34` (gate green locally)
- **First create (bad):** `dpl_2U8SFsqEGQAx5z9VSR1rTQe8w8oQ` published files under `/src/` and 404'd the root URL.
- **Live deploy:** `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2` (root-relative paths; `app.js` SHA1 `06c7666d04ade89d5784bea2f2ca55067c6f34a7`)
- **Rollback:** `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`
- **Live gate (8:52 AM ET):** play, cliff, and opening, desktop and 390 px, all 0 errors.

## Round P1-5 — Dec 4, 2026, 11:17 AM ET onward (live verified 12:20 PM ET)

Debug-only trailer hooks in `js/trailerhooks.js` (`?trailer` / `?test` / `?cinematic`): `GS3D.spawnMonster`, `spawnCrowd`, `clearMonsters`, `monsterTypes`. Miss Bernie arc: N2 10:40 PM `bernieHide` (she pulls the player down behind the counter), N4 midnight `bernieLore`, N5 10:05 PM landline call into the existing SHIFT CHANGE cliffhanger. All skippable and subtitled. `GS3D.cine.blackoutCharge()`: lights out, then a charge down the aisle. This round also shipped glowing red eyes and a grin on chasers; both were removed in P1-6.

- **Deploy:** `dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP` (157 files). `app.js` SHA1 `44c16d8e73aec29c6570b191be03b9d473c3bff3`.
- **Rollback:** `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2`
- **Live tests:** play, cliff, opening (desktop and 390 px), bernieHide, blackoutCharge, and N2/N4/N5 beats, 0 errors. No second deploy.

## Round P1-6 — Dec 4, 2026, 1:29 PM ET onward

`js/collguard.js`: swept slide-along-wall resolution every frame for the player and every actor. Teleports only push out of geometry. Walk targets and spawns snap onto free ground. New colliders on pump-island end posts. Walkers no longer treat parked-car OBBs as local-avoidance obstacles (that had pinned customers against the guard).

Red eyes and the grin removed everywhere. Blackout charge kept as a silhouette with lights out. Bernie's hide waits for her whole line (minimum 8.6 s). `GS3D.cine.backroomEscape()`: lights out, monster scream, then a run from the back room through the stock door, aisles, front door, and out to the lot on an A* path, with doors held open.

- **Related commits:** `ade9b4d` (guard, eyes/grin removed, longer hide), `95d70da` (backroomEscape), `b64bed5` (walkers avoid only circle bodies — fixed a customer pinned at a pump island).
- **Deploy:** `dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk` (158 files). `app.js` SHA1 `379317ac…`.
- **Rollback:** `dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP`
- **Tests:** `collision-check.js` — 32,662 samples, 0 violations, including a simulated night, tunnel, monsters, and crowd. Live: Night 1 desktop 0 errors; collision-check OK; backroomEscape 0 collider violations. Local 390 px play was re-run after the pump-island fix. Some phone-size live tests were not re-run on the final build (budget).

## Round P1-7 — Dec 5, 2026 (source tree; no production deploy ID logged)

Settings / pause: sticky CLOSE/BACK header, scrollable body. Fits and closes (button, Esc, tap-outside) at 1280×800, 390×844, and 844×390 landscape. Resume returns to the title or the unpaused game with input re-enabled.

Phone night (390×844): WAIT no longer overlaps LIGHT/FLARE/ITEM; radio ticker sits under the DVR stamp; belt / touch / DVR hidden on the report, the ending, and while cameras are open; CLOCK IN / BACK sticky on the employee clock-in form; "HUMAN OR MONSTER?" wraps instead of ellipsizing. A full Night 1 on phone was recorded at 5/5 correct, 0 console errors.

- **Commits:** `d9ec136` (settings), `d9a317a` (phone UI), `dce7eb8` (progress log)
- **Deploy:** not logged. These commits are in this repository and may not yet be the live Vercel build (the last logged production deploy is P1-6, `dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk`).
