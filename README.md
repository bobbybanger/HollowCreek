# HOLLOW CREEK

> 📖 **New here? Read the full [Story Bible](docs/STORY-BIBLE.md)**: the lore and Acts I–III in one document.
>
> 🛠️ **Implementation handoff (start here to continue building): [docs/handoff/](docs/handoff/README.md)**: master plan, Act III remaining work, creature bible, character fixes, mechanics polish, performance, code map, assets, testing and the documentation standard.
>
> 🗂️ **Complete story archive: [docs/story/](docs/story/README.md)**: every act in full detail (beats, characters, notes, radio lines, customers, branches, endings), plus characters, locations, items and rules, history, timeline, mysteries and the decisions log.

**BOBBYBANGERR PRESENTS** — a free, browser-based first-person horror game.

Formerly **GRAVE SHIFT** / **GRAVE SHIFT 3D**. You work the night shift at a roadside gas station in Hollow Creek, October 2005. Customers come in. Some of them aren't people.

**Play it live:** [https://grave-shift-3d.vercel.app](https://grave-shift-3d.vercel.app)

It runs in any modern browser. There is no install. Development needs no build step.

This README includes the full documented story, the later-act bibles, and every documented future build note. Act I is playable. Act II Part One (Saturday, October 29) is playable, and since Dec 14, 2026 that Saturday includes Main Street in the daytime (Sheriff Boone in person, Tyler, Loretta, June Bug, Andre) and Miss Dess's diner (Dess, Earl and Mabel, DeMarcus Peck, Diane Coleman, the 1967 photo, the ticket). The rest of Act II and all of Act III are story bibles (expanded Dec 7, 2026), summarized here and written in full under `docs/`. Act IV is only a hook. Build phases 3–5 are still titles except where these bibles fill them in. Where something is only a hook or a title, that is stated plainly.

### Contents

1. [Premise and setting](#premise-and-setting)
2. [How to play](#how-to-play)
3. [Controls](#controls)
4. [Features and mechanics](#features-and-mechanics)
5. [The lore and the mystery](#the-lore-and-the-mystery)
6. [The families and characters (2005)](#the-families-and-characters-2005)
7. [Act I — "The Margin"](#act-i--the-margin) (fully written)
8. [Act II — "The Weekend Off"](#act-ii--the-weekend-off) (playable end to end)
9. [Act III — "Below the Line"](#act-iii--below-the-line) (full story bible, not yet built)
10. [Later acts and build phases](#later-acts-and-build-phases) (Act IV hook only; Phases 3–5 titled, partly filled by the Act II–III bibles)
11. [Roadmap / planned updates](#roadmap--planned-updates)
12. [Tech stack and project structure](#tech-stack)
13. [Run locally, test, and deploy](#run-locally)
14. [Upgrade history](#upgrade-history)
15. [Credits and licenses](#credits-and-licenses)

Verbatim source documents also live in this repo:

- [`docs/STORY.md`](docs/STORY.md) — full Act I bible
- [`docs/ACT2.md`](docs/ACT2.md) — full Act II bible (all of it is in the game: Saturday, Sunday and Halloween Monday)
- [`docs/ACT2-BUILD-SPEC.md`](docs/ACT2-BUILD-SPEC.md) — Act II build plan (M1–M7 built: Part One, Main Street, the diner, Sunday at Mt. Zion with the choir, Sunday night at the creek, and Halloween Monday with the Thin Point cliffhanger)
- [`docs/ACT3.md`](docs/ACT3.md) — full Act III bible (planned, not yet built)
- [`docs/ACT3-BUILD-SPEC.md`](docs/ACT3-BUILD-SPEC.md) — Act III build plan (M1–M7, with usage estimates)
- [`docs/ACT3-REVIEW.md`](docs/ACT3-REVIEW.md) — Act III history texts H9–H12, approved Dec 14, 2026
- [`docs/LORE.md`](docs/LORE.md) — locked lore (source of truth)
- [`docs/LOCKED-PLAN.md`](docs/LOCKED-PLAN.md) — locked vision, pillars, and phased build
- [`docs/PHASE1-SPEC.md`](docs/PHASE1-SPEC.md) — Phase 1 (+ early Phase 2) build spec
- [`docs/BUILD-ORDER.md`](docs/BUILD-ORDER.md) — MUST / SHOULD / CUT list for the first ship week
- [`docs/CHANGELOG.md`](docs/CHANGELOG.md) — dated upgrades and deploy IDs
- [`docs/TRAILER.md`](docs/TRAILER.md) — trailer versions (latest: [docs/trailer/v4](docs/trailer/v4/README.md), Dec 21; v2: [docs/trailer/v2](docs/trailer/v2/README.md), Dec 15)
- [`docs/dev-logs/`](docs/dev-logs/) — raw working logs

---

## Premise and setting

It is Monday, October 24 through Friday, October 28, 2005 — five nights of the graveyard shift at the Route 9 station in Hollow Creek, a small, predominantly Black town in rural Georgia. Lucius "Mr. Luke" Hargrove bought the station in 1971 and never closed it. You were hired in September after the last clerk "didn't finish his week." His time card is still in the rack.

Your job is simple on paper: greet the regulars, watch them, talk to them, check the cameras, keep the shelves stocked and the chores done, then **SERVE**, **REFUSE**, or **call the SHERIFF**. Keep **Sanity**, **Reputation**, and **Law** (trust) up until 6 AM.

The town has its own rules, the ones nobody wrote down: the broom stays by the door, straws up. The canopy stays on all night. The front door stays unlocked. Eat what Miss Bernie brings before midnight. Something under the low ground is keeping count.

The locked vision for the game (not all of it is built yet) is a 2005 analog-horror gas-station night shift that expands into a small, living town. The player keeps the night job (Monday–Friday), lives in town, would move freely during the day, and would have weekends off. In 2005, Halloween Monday (October 31) is treated as part of the weekend: schools and Miss Dess's are closed, and no clerk is scheduled. Under the town sits the Hollow — an older presence intensified by slavery-era labor and unmarked burials on the low ground. Most monsters are born from the Hollow. One remains earth-based and tied to the old graves. The playable game today is **Act I** and **Act II Part One**. Act I is the five night shifts at the station. Part One is Saturday, October 29, at the ridge house, on the ridge road, on Main Street in the daytime, and back at the lot after dark. Sunday (Mt. Zion by day, the creek and the old foundation by night) and Halloween Monday, ending on the Thin Point, are built. Act II is playable end to end.

---

## How to play

1. Clock in with your name (required; max 12 characters).
2. Work five nights, 10 PM to 6 AM. Each night the station fills with a mix of locals, through-traffic, and things that only look like people.
3. At the counter, **Observe**, **Talk**, and check **Items**. Walk the aisles, the stock room, and the lot. Check the four CCTV cameras.
4. Decide: hold **SERVE**, **REFUSE**, or **SHERIFF**. A wrong call costs you. A right one keeps the shift going.
5. Do the clipboard chores, restock shelves from the back room, and follow Miss Bernie's small rules when you can.
6. Survive until dawn. Night 5 ends on the **SHIFT CHANGE** cliffhanger, an End of Act I card, then a **WEEKEND** card.
7. Saturday, October 29, starts at 8:10 AM in the ridge house. Eat, leave the broom straws-up, and turn the porch light on by 5:30. Between 7:00 AM and 5:30 PM you can take the dirt turn-off on the ridge road down to Main Street: Sheriff Boone is on his office steps until about 10, his nephew Tyler has a question at 9, Loretta at the post office has an envelope for you after 11:30, June Bug sells salt at Pike's, and Andre keeps the porch radio on. Miss Dess's is open 7:00 AM to 3:00 PM: sit and eat (it sets fed and gives +6 Sanity), look at the 1967 photo behind the register, and take the ticket Dess leaves. After dark: sleep, walk the ridge road, or go down to the lot. Every path ends at the lot. The time clock says **ALREADY IN**. That is the end of Act II, Part One.
8. Sunday, October 30: service at Mt. Zion in the morning, the covered-dish lawn after, and from 8:00 PM the creek trail below the ridge road (the 1847 foundation, the Open Mouths, Miss Bernie at 9:30). Sleep from 9:00 PM. If you're still out at 2:00 AM you lose the night.
9. Halloween Monday, October 31: answer the phone at noon, read the folder on the sheriff's ledge, go to trunk-or-treat in the Mt. Zion lot (2:30–5:30), and be home when Bernie comes at 5:15. Don't answer the knock. At 11:40 PM comes **THE THIN POINT**, then END OF ACT II and the Act III Coming Soon screen.

Failed runs still have their existing endings (rebranded). Story beats are optional to see; none of them block the loop.

---

## Controls

| | Desktop | Phone / touch |
|---|---|---|
| Move | WASD / arrows (Shift = hurry) | left joystick |
| Look | mouse (click to lock pointer) | drag anywhere on the right |
| Use / interact | E or Space (or click) | USE button / tap |
| Observe / Talk / Items | O / T / I (at the counter panel) | panel buttons |
| Serve / Refuse / Sheriff | **hold** F / X / H (or hold the button) | hold the button |
| Cameras | walk to the monitors; 1–4 switch feeds | tap a thumbnail |
| Wait (fast-forward) | Z | WAIT button |
| Set down a carried case | Q | DROP |
| Logbook / pause / settings | L / Esc | icons top-right |

Hold time is 400, 600 (default), or 900 ms. Settings also cover sound, the VHS effect, big text, quality (Low / Med / High), look speed, and inverted Y.

The settings / pause panel has a sticky **CLOSE / BACK** header, a scrollable body, and can be dismissed with the button, **Esc**, or a tap outside. It is built to fit and close on desktop (1280×800), phone (390×844), and landscape (844×390). These settings-page fixes are in this source tree (round P1-7); see [Roadmap](#roadmap--planned-updates) for live-deploy status.

---

## Features and mechanics

- First-person 3D station, forecourt, and back of house, with rain, fog, lights, mirrors, and four CCTV cameras.
- A 31-customer roster with authored tells. Some are regulars. Some are the wrong decade. Some are not people.
- Judgment loop: greet, observe, talk, items, cameras, then Serve / Refuse / Sheriff.
- Talk is randomized casual conversation: each TALK opens 4 fresh small-talk options (weather, Route 9, the late hour, purchases, the radio, town, personal questions, the day and time), avoiding repeats within a shift. Humans answer like rural Georgia folks in 2005; monsters give subtle tells tied to their creature type or archetype (echoed phrasing, wet/cold answers, wrong-decade dates, off-by-one counts, static, dodged names, rehearsed politeness, wrong memories).
- Meters: Sanity, Reputation, and Law, plus a night report and multiple endings.
- Shelf inventory, NPC pickup, and player restock from labelled back-room cases.
- Clipboard chores, a landline and flip-phone, a weekday HUD clock, and a sky that runs from 22:00 to dawn.
- Three fictional radio stations with procedural beds (WHCR 101.3, WGHC 1170, WSOL 96.9). Song titles and artists are fictional. Gospel is never distorted into a scare; the signal may drop, and the song stays whole.
- Miss Bernie's arc: the opening, the plate, the Night 2 hide, Night 4 lore, the Night 5 call, and the dawn cliffhanger.
- Collision: players, customers, and monsters slide along walls, shelves, counters, and pump islands instead of walking through them.
- Phone and desktop UI, including a scrollable settings page that can always be closed.
- Quality presets (`?q=low`, `med`, or `high`). Low downloads about 6 MB; Med/High about 15 MB in the release build.

---

## The lore and the mystery

The text below is the locked lore (source of truth), written for the game before Act I was scripted. The Act I story adapts it; it does not contradict it. The full verbatim document is [`docs/LORE.md`](docs/LORE.md).

**A charter applies to every line of history in this game:** the enslaved dead are never monsters, never jump-scare fodder, never a visual gag, never "angry ghosts." The Foundation That Breathes is the Hollow *using* their remains, and it is written as grief: slow, warm, heavy, mournful. It does not chase or grab in Act I; it is sound, fog, and ground. Black characters are neighbors with jobs, humor, flaws, and knowledge — not mystics, not exposition machines. Church and gospel are sincere and are never distorted into scares. White characters in the Boone line are secondary, human, and complicit through paperwork, not cartoon villains. The word "slavery" is used plainly when the history is spoken. Names matter.

### The valley and the Hollow

Hollow Creek is a shallow, poorly drained bowl in rural Georgia, cut by a slow creek that has shifted course several times. The soil is black and heavy in the low places, thin and pale on the two low ridges. Water sits close to the surface. Fog forms easily from September through November and stays late into the morning. Sound dies quickly in the bowl. The name is old.

Archaeological traces (never formally recorded) show seasonal human use for at least 1,800 years. Camps and fire sites stop at a consistent elevation. Below that line the only remains are scattered and water-worn. Earlier people treated the low ground as off-limits after dark in the cold months.

The Hollow is not a spirit that can be killed or bargained with in language. It is a persistent condition bound to the saturated ground, the water, and the long repetition of human bodies and habits inside its margin. It does not think in human time. A decade of consistent behavior means more to it than a single dramatic act.

It births monsters. It does not grow them from dirt the way soil grows fungus. The ground and the creek are only where it is thinnest and where it can act most easily. Most creatures that appear in the valley are produced by the Hollow itself. They know the roads, the station, the habits of whoever currently lives here, and they remain tied to it. A few persist for decades and learn. Most are shorter-lived.

It keeps rough accounts through patterns of presence and absence: which families stay, which buildings remain, which night routines continue without break, which graves are allowed to stay unmarked. When the accounts drift, crossings increase until balance returns or the valley is thinned.

One exception exists. A single creature is primarily of the earth — mud, creek stone, cloth from multiple eras, and partial forms from the old graves. It rises only when that ground is disturbed again. Even this one answers to the Hollow. It is the Hollow using the literal remains as a vessel, not an independent monster formed from soil alone.

### 1820s–1860s: the intensification

White settlers from the Carolinas and Virginia arrived in numbers after 1824. Elias Pratt and two other families held roughly forty enslaved Black men, women, and children. The higher eastern ridge was kept for white households. The lower ground nearest the creek — softer, wetter, already understood as the wrong side — was where the quarters, work yards, and first graves for the enslaved were placed.

The enslaved were worked on the mill race, road cuts, and clearing of the western side. Several died in the early summers from fever, injury, and exposure. Their bodies were buried in unmarked or barely marked graves closest to the water, downstream from the white burying place. No names were recorded by the owners. Some of the older enslaved people already treated the low ground after dark as forbidden. Those warnings were ignored.

This combination of sustained labor, blood, repeated death, and bodies deliberately left inside the margin gave the Hollow more consistent material than it had received in centuries. Birthings became more frequent and more shaped by the violence occurring on the land. What had been occasional seasonal crossings turned active.

In 1831 Pratt built a mill on the lower side for the better fall of water and gave land for a church and burying ground beside the creek. The church burned in October 1847 during a dry lightning storm that struck nowhere else. Eleven people died. New graves were placed even closer to the water. Within five years the mill was abandoned after drownings and machinery accidents. No new burials were made on that side after 1853, but the existing ones — especially the earlier unmarked graves of the enslaved — were never moved.

### After 1865

Emancipation did not move the graves or close the boundary. Some formerly enslaved people left. Others stayed because family were already in the ground by the creek or because there was nowhere else immediately available. Over the following generations the town's population became predominantly Black. Black families carried forward practical habits of caution — lights in certain windows, small offerings or food at the tree line on the first hard frost, children kept out of the ditches in October, doors left a particular way on thin nights — alongside faith and ordinary survival. Some porches still carry haint-blue trim. A broom is sometimes left by a door. These are inherited cautions, not public rituals.

The remaining white settler lines (especially branches of the Boones) consolidated some land and county authority. They kept unofficial ledgers and discouraged new building below the old elevation line. By the late nineteenth and early twentieth centuries the maintenance of the boundary was no longer only a settler practice. It was shared, quietly, by Black families who had learned to live with it and by the fewer white families who still held pieces of the old records and land.

### The station as margin (1958–2005)

The gas station was built in 1958 by a regional chain where the old county road met the new highway spur. The chain failed in 1971. A local owner connected to one of the Black station families bought it and never closed it. The 24-hour schedule began as thin-profit necessity and was absorbed into the Hollow's accounting. An unbroken night presence became the new bright margin.

In October 1968 a new clerk (not local) locked every door from the inside, killed the canopy lights, and refused service to regulars. Over the next eleven nights seven people disappeared or were found wrong. The owner restored the old routines with a family member. Crossings receded by spring. After that the unwritten night-shift expectations grew stricter even though they never appeared on any employment form.

**What Act I can state about 1968:** on October 21, 1968, a clerk named **Dennis Albright**, 23, from Dayton, Ohio, hired a week earlier, locked every door from inside, switched off the canopy, and refused the regulars. For eleven nights seven people disappeared or were found wrong. Silas Hargrove and his son Lucius restored the old routines "with a family member" (Bernie, then 15, stood the counter with Lucius). Crossings stopped by spring. Albright's time card has no OUT; his Buick sat at pump 3 until Christmas.

**Unresolved on purpose in Act I (hooks, never answered here):** where Albright went; what "wrong" meant; the seventh name on the county form; who the Second Shift is copying.

### Hollow Creek in October 2005

The town is small, ordinary, and predominantly Black. There is a diner that still serves breakfast all day (fried fish, smothered chops, greens, cornbread, sweet tea), a grocery, a sheriff's office with two deputies, a post office, a volunteer fire station, a main Baptist church, and a scatter of houses and trailers mostly on the safer ridge. Most residents under forty treat the oldest stories as color or something their grandparents worried about. Daily life is work, church, family, the diner, cookouts on weekends, cars with the windows down, and the radio.

The night clerk (the player) is part of the modern margin. They are expected to keep certain doors, lights, and chore orders without being told why. In the locked vision they live in town (a small place on the ridge), move freely during the day, and have weekends off. In the playable Act I, the ridge house and daytime/weekend play are not in the game yet (see Act II and the roadmap). Regulars know the job. Someone usually brings a plate. The radio in the station runs the normal rotation until it doesn't.

The Hollow does not object to ordinary living. It responds when a person already inside the nightly repetition begins to map the older layer — speaking at length with the knowing families, walking the creek bed, opening the old foundation, deliberately altering station routines, or piecing together the unmarked graves and the labor that put them there. New or adjusted birthings appear that are better suited to occupying, editing, or reclaiming that person. The town continues. The week of Halloween is only the annual thin point. The night clerk can still finish the work and walk the town in daylight. They are simply no longer only an employee. They are inside the accounting, and the accounting has started to include them.

### The creatures

All but one are born from the Hollow. They adapt to the player's patterns. In Act I, existing station monsters were reframed in text and flavor only (no new monster AI). The Foundation That Breathes is a scripted ambient/cinematic beat in Act I, never an AI enemy and never a jump scare.

| Kind | What the lore says | Act I framing of existing archetypes |
|---|---|---|
| Ordinary Lot Creatures | Common Hollow-born forms that appear on the lot when the margin is thin. They test doors, coolers, and sightlines. Most are short-lived. | pressed-salesman, sweet-tooth, lot-lurker, breaker-eater, long-shadow, static-man. "Things the fog sends up to try the doors." |
| The Rider (boo-hag logic) | Sheds or borrows a shape. Targets sleep or exhaustion. Enters through small openings or low attention, settles on the chest or breath, drains strength until the person wakes grey. Must return to a taken skin before full light. Compelled to count small repeated things (broom straws, seeds, cooler inventory). High-routine players find it waiting in safe rest places. Can wear an almost-correct daytime face. | shelf-crawler, restroom-tenant. |
| The One-Eye / Plat-Eye forms | Tied to wronged or improperly buried dead and to the edges of roads, swamps, and graves. Often one large glowing or plate-like eye. Appear as dogs, people, lights, or almost-familiar customers, but the disguise is always slightly incorrect. They follow. Salt, certain powders, or simple refusal to follow them limits them. | hollow-regular, cold-caller, barefoot-pilgrim. Cold-caller asks for a house that burned (a link to the 1847 church fire). |
| The Second Shift | A Hollow-born double that begins to perform the player's own routines before the player finishes them. Appears on cameras doing the chores, or is already at the counter when the player returns. Does not attack immediately. Occupies the pattern. The more consistently the player has worked, the more accurately it copies. Eventually other people treat it as the real clerk for short periods. | night-manager (boss). Its Night 5 arrival sets up the cliffhanger. In the roster it is **The Gentleman**, "the Second Shift's first form." |
| The Open Mouths in the Water | Rise in the creek, the ditches, and standing water when the player has walked the low ground. Not fully solid. They pull sound and breath downward. Reflections show them before the eye does. Do not chase far onto the ridge. | drowned-hitcher, glass-widow, choir-children. Choir-children is reframed as adult-height, un-childlike figures that hum; child silhouettes were dropped (no children as monsters, no mockery of church choirs). |
| The Quiet Accounting | Not a single body. A Hollow-born attentiveness that begins removing ordinary pieces of the player's life once understanding is high: a regular stops recognizing them, a note is gone or rewritten, their name is said a half-second late, pay is short or already collected. | toll-man. |
| The Hollow Has Your Shape | The furthest common stage. Reflections, recordings, and other people's speech begin to treat the player as already halfway given to the creek. The face on the security monitor lags or belongs to an earlier night. | echo-trucker. |
| The Foundation That Breathes | The only earth-based exception: mud, creek stone, scraps of cloth from the quarters and later decades, and partial forms of people buried too close to the water. Slow, heavy, and local to the low places. Does not roam the town freely. Even this one answers to the Hollow. | No existing archetype. Act I scripted beat only: sound, fog, CAM 4. Never an AI enemy in Act I. |

---

## The families and characters (2005)

Three family lines still keep the margin. They do not coordinate openly. They simply continue the small, repeated acts that keep most new birthings limited.

**Boone line (county paper).** *Sheriff Ray Boone* (63, white; already in the game as "Sheriff Boone"). Tired, courteous, keeps the low-ground roads dark and the reports short. *Deputy Tyler Boone* (29, white, his nephew). Honest, jumpy, doesn't know the whole ledger. *County Clerk Judith Boone Tate* (66, Ray's sister). Never seen on screen in Act I: her handwriting and stamps are on forms ("J.B.T." initials). The second deputy, *Andre Whitfield* (34, Black), is outside the lines: a normal cop who thinks the old stories are folklore.

In the current build, Sheriff Boone has **no visible body**. His Night 3 12:30 beat is a spoken line. What you can see is his real cruiser (`traffic.sheriffVisit()`, the 2000s patrol car with a light bar). He is written as a story character and was requested to appear as the real sheriff, not a stand-in. A visible Boone model is not in the game yet.

**Mayfield line (church and diner).** *Deacon Alvin Mayfield* (72). Mt. Zion Missionary Baptist, soft-spoken, kind, evasive about "why the canopy stays on." *Odessa "Miss Dess" Mayfield* (69). Runs the diner Thursday to Sunday, calls the clerk "baby" and the landline at 1 AM to ask if they ate. *Tamika Mayfield-Greer* (33). Choir director and school-bus driver; covers the plate when Miss Bernie can't. The family descends from Peter and Sabra (see the gated history texts in Act I, Night 2).

**Hargrove line (the station).** *Lucius "Mr. Luke" Hargrove* (78). Bought the station in 1971, never closed it, now home with a bad heart; heard by phone. *Bernice "Miss Bernie" Hargrove-Cole* (52). Was 15 in 1968. Paints the haint blue every September, brings the plate. *Earl Dukes* (71, old night clerk 1974–2003; the game's "Earl", wife Mabel). Regular, storyteller, kind. *Dale* (day man, Bernie's nephew; already in the game).

The three lines never meet on screen in a planned way in Act I; they just keep turning up in each other's errands (Tamika brings Miss Bernie's plate).

**The player** is the night clerk, hired in September after the last clerk didn't finish his week (his card still in the rack). The name is chosen at New Game. Customization hooks were cut for the first ship week and are not in the game.

**Miss Bernie and the plate.** Each night a foil-wrapped plate is on the counter at about 10:05 (Night 1: fried whiting, greens, cornbread, sweet tea; Night 2: smothered chops and rice; Night 3: Tamika's fried chicken and mac and cheese; Night 4: baked chicken with a salt packet; Night 5: she is not there at 10, she comes at 5:50 with breakfast). Rules she gives in passing, never as a tutorial: "Eat before midnight, baby." "Don't set it by the door." "Broom stays straws-up." "Leave the front unlocked, I don't care who tells you different." Eating the plate once before midnight gives +6 Sanity and records `plateEaten`. If it is not eaten, Rider-type and lot effects get a small bump; the plate is cold by 2 AM. Her arc is warm, then watchful; she is the first to see the Second Shift.

### Customer roster (31 ids)

Locals are mostly Black, in many ages and jobs; wrong-decade and through-traffic characters stay as they are. Ids and monster tells are kept; names and roles below are the Act I pass.

| Night | Customers (id → name and role) |
|---|---|
| 1 | c1 Earl Hodge → **Earl Dukes** (old clerk, regular) · c2 Diane Cole → **Diane Coleman** (Black ER nurse, home from the county seat) · c3 Walter Hale (Pressed Salesman) keep · c4 Ray Belcher → **Roosevelt "Rosie" Belcher** (farmer, 60s) · c5 Red Mooney keep (trucker, passing through) |
| 2 | c1 Linda Voss → **LaShonda Tillman** (mom, baby with croup) · c2 Jimmy Peck → **DeMarcus Peck** (17, football jersey, snacks after a game) · c3 Curtis Hall keep (Static Man) · c4 Fr. Donnelly → **Brother Harold Oates** (deacon, candles for a vigil) · c5 Sol Reyes keep (drifter) · c6 Hank Loomis keep (Echo Trucker) |
| 3 | c1 Tom Briggs keep (trucker) · c2 Clara Whitlock keep (Drowned Hitcher) · c3 Peg Stover → **Gwen Stover** (plant shift) · c4 Andy Flynn → **Terrance Flynn** (17) · c5 Vic Harlan → **Vic Haskell** (monster) · c6 Ruth Pembroke → **Mother Ruth Pembroke** (church mother, 80s) · c7 June Calder keep (monster) |
| 4 | c1 Earl mimic → Earl Dukes (mimic) · c2 Patty Shaw → **Patrice Shaw** (nurse) · c3 Dee Cho keep · c4 Bud Lang → **Otis Lang** (retired mill hand) · c5 Rev. Ellis Calhoun keep (wrong-decade) · c6 Vivian Lyle keep ("waitress at Miss Dess's", she isn't) · c7 Connie Alvarez keep |
| 5 | c1 Toby Meeks keep (kid in a Halloween mask, with his aunt) · c2 Helen Reeve keep (monster) · c3 Roy Bell keep (worker) · c4 Loyd Osterman keep (monster) · c5 Ivy Quinn keep · c6 The Gentleman → **The Gentleman** (the Second Shift's first form) |

Dialogue rules: 2005 Southern speech with light rhythm ("y'all", "baby", "mm-hm", "I'm fixing to"), local food, Friday-night football, church, hospital shifts, cookouts; no caricature.

---

## Act I — "The Margin"

**Status: fully written.** Dates: Monday, October 24 through Friday, October 28, 2005. Five nights, story present from minute one, built on the existing 5 nights, 31 customers, 18 events, and the radio/notes channels. No cutscenes as the delivery method: the story is environmental, conversational, and habitual (the plate, the clipboard, the broom, the notes, the phone, the radio, regulars' small talk, the camera feeds). The opening and the Night 5 cliffhanger are scripted and skippable. All beats are optional to see; none block the loop.

Night 5 is the last shift before Halloween weekend, not Halloween itself. Halloween (Monday, October 31, 2005) is an Act II hook, not part of Act I.

### Night 1 — Mon Oct 24, rain: "The Rules Nobody Wrote Down."

10:05 Miss Bernie arrives, hands over the plate, checks the broom, and points at the clipboard where a new line is written in pencil: "OPENING: broom by the door. Canopy on all night. Front door stays unlocked. Eat before midnight. Count the till twice." 10:40 radio: WHCR rotation, Big Reg talks Friday-night football. Found note #1 under the register mat (Earl's welcome). At 12:50, a back-room drip: haint-blue paint cans, note #2. At 3:10, the breaker (tutorial walk). 5:55 Dale. The office time-clock rack shows the player's card, Dale's, Earl's (retired), and a yellowed card: **D. ALBRIGHT: IN 10/21/68, no OUT.**

### Night 2 — Tue Oct 25, dry: "Friends of the Station."

11:30 Deacon Alvin comes in for coffee, says the station has "been open thirty-four years; nobody asks why." Brother Harold buys candles for a vigil. 1:00 landline: Miss Dess, "You eating? Check your door." At 3:35, the pumps. First camera oddity: CAM 3 (lot) shows a figure standing in the space between two lights, gone on the next sweep (Lot Creature). Radio 1170: Night Watch reads community notices. Note #3 (Mt. Zion bulletin) and the **Bible flyleaf** if the player walks to the office (gated history text H1, below). In the shipped game, Miss Bernie also pulls the player down behind the counter at 10:40 PM when the wrong customer is at the register (`bernieHide`).

### Night 3 — Wed Oct 26, rain: "Paperwork."

12:30 Sheriff Boone's cruiser pulls in for coffee: "anything worth writing down?" He asks the player not to call about "lights out on Pratt Mill Road." 2:00 Deputy Tyler Boone, nervous, asks if a man in a suit came by. The plate comes from Tamika, not Miss Bernie. In the office file cabinet: a county form stamped **"NO ACTION"**, 7 lines, 1968, initials J.B.T. (note #4). Radio 96.9: Mr. Cleo plays "Blue Door Blues" and jokes "paint your door, church."

### Night 4 — Thu Oct 27, storm: "Lights."

1:30 breaker: the storm takes the canopy. If the canopy stays dark more than 8 game minutes, the ledger takes debt and a Lot Creature spawns. Earl Dukes visits (the real Earl, then the mimic later in the night). Earl tells the 1968 version he saw: "He wasn't wrong that something was out there. He was wrong about the doors. You don't keep it out. You keep the same hours, so it knows where the edge is." Miss Bernie's plate has **salt** in it; "put a line at the back door." Note #5: Albright's own note taped inside the cooler door. In the shipped game, midnight is also `bernieLore`: Miss Bernie talks about the low ground, thirty years of plates, clerks who never clocked out, and the plate / broom / haint-blue rules.

### Night 5 — Fri Oct 28, last shift of Halloween week: "The Count."

Toby Meeks in a mask. WHCR mixshow; Night Watch reads the 1968 notice: six names, then the seventh is lost to static. In the shipped game, a landline call from Bernie at 10:05 PM leads into the existing cliffhanger. The Gentleman arrives after 4:00. From 5:36 on, the cliffhanger (below).

### How the 1968 pieces appear

- Night 1: Albright's time card, no OUT.
- Night 2: bulletin, "day of prayer for our seven, Oct 27 1968."
- Night 3: the county form (7 lines; names 1–6 legible: **Hattie Rawls, Floyd Mayfield, Wendell Boone, Josie Tate, Roy Lee Gaines, Eugene Pike**; the 7th scratched out in pencil).
- Night 4: Earl's account, and Albright's cooler note: "I locked the doors. It was already inside the count."
- Night 5: the radio reads the six names; the seventh is static.

### Found notes

1. (N1, register mat, Earl) "Welcome. Broom by the door. Canopy stays on all night. Front stays unlocked, no matter who tells you different. Eat what Bernie brings. If the cooler drips, it's the pipes. It's always the pipes. — E.D."
2. (N1, back hall, Bernie) "Blue paint is for the back door and the canopy. Don't ask me why, ask Mama's mama. — B."
3. (N2, bulletin) "Mt. Zion. Day of prayer, October 27. For our seven. All welcome."
4. (N3, county form) "INCIDENT: Route 9 station, 10/21–10/31/68. Disposition: NO ACTION. Entries 1–7 (7 withheld). — J.B.T." Names 1–6 as above.
5. (N4, cooler door, 1968, D. Albright's hand) "I locked the doors. It was already inside the count."
6. (N5, till, Earl) "If it ever looks like you at the counter and you aren't, don't argue with it. Walk out the back. — E."

### Radio interruptions

Each is a normal show that goes wrong for about 8 seconds, then recovers.

| When | Station | Line |
|---|---|---|
| N1 11:10 | 101.3 Big Reg | "...Hornets up 14 at the half, y'all, and it's cold out here..." then, under the bed, a second voice: "...count it twice..." |
| N2 12:40 | 1170 Night Watch | community notices: "Mt. Zion homecoming Sunday, the Mayfield family asks that everyone bring a covered dish... and a reminder: first hard frost, leave something at the tree line." |
| N2 3:00 | 1170 | Brother Elroy reads a name; the signal drops; he resumes mid-sentence as if nothing happened. |
| N3 11:45 | 96.9 Mr. Cleo | "Blue Door Blues" ... "Paint your door, church. Paint it twice." |
| N3 2:15 | 101.3 | DJ says "the night clerk at the Route 9 station" and the player's name half a second late. |
| N4 1:15 | 1170 | static; a low hum under the carrier, not music. |
| N4 4:20 | 1170 | "If you're out on the low road tonight, turn back." |
| N5 11:00 | 101.3 | Friday mixshow; one song repeats its last bar twice. |
| N5 2:40 | 1170 | Night Watch reads the six names; the seventh: static, then silence, then: "...thank you for listening." |
| N5 5:48 | all | dead air on all three stations (cliffhanger). |

The three fictional stations are WHCR 101.3 "The Creek" (R&B / southern hip-hop; DJ Big Reg, mixshow Friday), WGHC 1170 "Gospel 1170" (gospel, church broadcasts, obits and community notices; Sister Lorraine by day, Brother Elroy on overnight "Night Watch"), and WSOL 96.9 "Old School 96.9" (soul / blues / quiet storm; Mr. Cleo). All song titles and artists in the game are fictional. Real 2005 recordings are not used.

### Gated slavery-era history texts (H1–H4)

These are delivered in Act I as documents the families wrote, not as a lecture. Only the minimum is in Act I; the rest is reserved for Act II and later. Rules: no depiction of violence against the enslaved; no reenactment; no visual of bodies. The Hollow is the horror (the fog, the count, the accounting); the history is the cause and the weight. The build spec called for Bobby to review this text before it shipped; if review had not happened, the plan was to ship placeholders ("an old family record") and swap the text later.

- **H1 (N2, flyleaf of the Mayfield family Bible, a photocopy Deacon Alvin left on the office corkboard):** "Written by Abram Mayfield in 1866, so it is not lost. Peter and Sabra, my mother's people, were held by Elias Pratt and worked his mill race. They were laid down by the water. Pratt wrote no names. We write them. We have not moved them. We do not move them."
- **H2 (N3, county map margin, J.B.T.):** "Below the line: no building. No digging. See 1853."
- **H3 (N4, Earl):** "The low side was the quarters, before. Anybody over sixty will tell you not to dig down there. They won't tell you why unless you ask them right."
- **H4 (N5, Bernie, at dawn):** "Those are our people down there. They've been waiting a long time to be counted. Don't thank it. Don't dig."

### The cliffhanger: end of Night 5 ("SHIFT CHANGE")

Triggered when a Story-mode run reaches 6:00 AM on Night 5 alive and employed (any of survived / tainted / perfect). Failed runs keep their existing endings (rebranded). Total length about 90 seconds, scripted, skippable after the first view.

1. **5:36** CAM 4 (behind the building, toward the low ground): fog moves in slow rhythm, in and out, like breathing. Camera feed holds 6 seconds. No figures.
2. **5:48** All three radio stations go to dead air for 4 seconds. The canopy hum drops half a step.
3. **5:55** The Gentleman's outcome resolves (existing boss logic). Then, from the back hall, the office **time clock punches**: *chunk-chunk*. Player control locks; the camera turns toward the hall.
4. In the rack: the player's card stamped **IN 5:58 AM FRI**, and **D. ALBRIGHT's** yellowed card stamped **OUT** for the first time since 1968.
5. **CAM 2 (counter):** a clerk in the player's uniform and name tag stands at the register exactly where the player should be. Copy accuracy depends on the ledger: a perfectly kept week = flawless; a ragged week = one wrong detail (name tag on the wrong side, hair, left hand).
6. **5:58** The door bell. Miss Bernie enters with breakfast. She says "Morning, baby" **to the figure at the counter**. Then she sees the player in the hall, her smile drops. Quietly: "Come here. Don't look at the register. Don't say anything to it." She takes the player out the back door, past the broom, and puts a salt packet in their hand.
7. **6:00** Dale walks in the front, hangs his jacket, says "Morning" to the clerk at the register. He does not look toward the hall.
8. **Dawn, back lot:** Bernie says H4. Then, from the low ground, one long exhale, many breaths, warm and slow, under it the faint hum of **"Cool Water"** (the Hargrove Singers; Bernie's family hymn). The fog at the old foundation lifts a hand's width off the ground and settles. The ground steams in the cold. No shape. Bernie: "Go home. Sleep. Put the broom by *your* door." The player walks up the ridge. Fade.
9. Title card: **HOLLOW CREEK: END OF ACT I** over a still of the dawn lot; then the Coming Soon screen. The save keeps the ledger, the copy-accuracy flag, the notes found, and `act1Complete`.

Unresolved on purpose: who or what the figure is, whether it is Albright, why Bernie knows, what Dale sees, what the foundation holds, the seventh name, why the player's card was punched.

Text-only variants: if the player let a monster behind the counter (`bossServed`), Bernie says "You let it sit down, didn't you." If the player never ate the plate, she is colder: "I told you to eat."

Haint blue is on the canopy underside, the back-door frame, and the restroom door. Paint cans are in the back hall. Bernie repaints in September. Nobody explains it; Earl says "Mama said spirits can't cross water, and they think that color is water." The broom stands by the front door, straws up. The player can move it. Bernie fixes it; Earl notes it.

---

## Act II — "The Weekend Off"

**Status: Act II Part One is playable (Dec 7, 2026), with Main Street (M3), Miss Dess's diner (M4) Sunday at Mt. Zion (M5) Sunday night at the creek (M6), and Halloween Monday with THE THIN POINT cliffhanger (M7) added on Dec 14, 2026. Act II is complete and ends on an Act III Coming Soon screen.** The full weekend script is [`docs/ACT2.md`](docs/ACT2.md). The build notes are [`docs/ACT2-BUILD-SPEC.md`](docs/ACT2-BUILD-SPEC.md). Part One is milestones M1–M4 of that spec: the ridge house on Saturday, the ridge road, Main Street in the daytime (six storefronts, Boone's cruiser, talkable townsfolk with choices, timed beats from 9:00 to 11:30, porch and cruiser radios), Miss Dess's diner (open 7–3: counter, booths, five seated or standing regulars, the 1967 photo, eating, the ticket), and the lot at night, ending on the Saturday cliffhanger. Sunday day (M5) adds Mt. Zion: its sanctuary and choir, the homecoming service, the covered-dish lawn and its people. The creek (Sunday night) and Monday come next.

**Dates:** Saturday, October 29 – Monday, October 31, 2005 (the weekend after Act I, through Halloween Monday). Halloween Monday is treated as part of the weekend: schools and Miss Dess's are closed, and no clerk is scheduled. The player stays off the clock; the Second Shift keeps that thin night.

**Logline:** You kept the week. The shift noticed. The weekend is yours — and someone is still behind the counter.

After Bernie sends the clerk up the ridge ("Go home. Sleep. Put the broom by *your* door."), the town opens: ridge house, Main Street, Miss Dess's diner, the steps of Mt. Zion, the sheriff's door, the creek and old foundation, and the station lot you can visit but cannot clock into. Days are for walking, eating, visiting, and Sunday service (gospel stays whole). Nights are off the clock. The Records (debt, habits, notes) carry over. The Second Shift keeps the weekend nights. New playable behavior: Plat-Eye follows on the road, the Rider tests the bed at your house (it counts the broom), Open Mouths at the creek. Sheriff Ray Boone is visible in town for the first time as a person, still declining to write a report; his longer arc is Act III. Mother Ruth will not show the quilt or the older register yet. Judith is only paperwork: "See 1853."

**Beat sheet (tight):** Sat day, "The Porch" — wake at the ridge house, broom already up, walk the town, diner, Boone on the steps. Sat night, "Someone Kept the Shift" — sleep and the Rider, or the lot and the figure at the register, no fight, no clock-in. Sun day, "Church and the Quilt" — service, Mother Ruth's refusal, covered dish, Earl will not give the seventh name, unsung verses of "Cool Water" stay unsung. Sun night, "The Creek" — warm foundation, Bernie's warning, still do not dig. Mon day, "Halloween" — the thin point in foggy daylight; a ledger page; the debt number is visible. Mon night, "The Thin Point" — birthings that know your habits; someone treats the figure as the clerk; cameras and the house disagree about where you are. Tuesday's shift is coming due.

Branches change texture, not the door: kept vs broken habits, whether you argued with the figure, whether you visited the lot, whether you tried to force the quilt (it stays closed). The save carries into Act III, which begins Tuesday, November 1.

### Coming Soon screen (documented copy)

Layout: the same lockup rules as the title (credit above, centered, non-overlapping at 390×844 and 1440×900). Dark station art or the dawn still behind a scrim.

**BOBBYBANGERR PRESENTS**

**HOLLOW CREEK**

**ACT II: THE WEEKEND OFF**

> You kept the shift. The shift noticed.
> The night is not the whole town.

- **WALK THE TOWN** — Step outside the lot. Main Street, the diner, the steps of Mt. Zion, the ridge road. Real streets, porch lights, and neighbors who know what time you get off.
- **DAYS AND WEEKENDS** — Sleep, eat, visit, listen. Cookouts, radio on the porch, Sunday service. The week has a shape, and so does what keeps it.
- **MORE OF THE HOLLOW** — Things are coming up from the low ground that weren't there before. Some of them know your habits already.
- **THE RECORDS** — Somebody is keeping count. Your week carries over.

Footer: "COMING SOON" · "Your save and your habits will carry over." · `BACK TO TITLE` (primary) · `CLOCK IN AGAIN` (replay Act I). Small credit line: "© 2026 BOBBYBANGERR". No spoilers on this screen: no figure, no names, no 1968.

Finishing Act I opens a **WEEKEND** card and then the ridge house at 8:10 AM. The record book in the house keeps debt, the notes you find, and whether the day was fed. `copyAccuracy` (0 to 1) is computed from Act I: each refusal and each failed chore costs 0.1, an ignored plate costs 0.15, and a broken Saturday routine costs another 0.1. It only changes how closely the figure at the register follows the chore order, and the wording of "Count the till twice." New lines are captions. Forget-me still wipes the save, including the weekend. A reload mid-Saturday offers Continue.

### Hooks for the next update (Act II) — all kept in the full bible

These Act I hooks are kept in the full Act II bible:

1. The Second Shift is working while you sleep: weekend shifts "kept" by someone else; Dale says "Morning" to it.
2. **Albright's OUT stamp**: the Friday OUT closed the unfinished 1968 line. It did not hire the player, and it was never Earl's timesheet. Who stamped it, and where Albright went, stay open.
3. The seventh name on the county form.
4. Mt. Zion's older register and the quilt that Mother Ruth won't show you.
5. The old foundation below the station: what Bernie called "our people"; the ground is warm; do not dig.
6. Judith Boone Tate's ledgers: "See 1853."
7. Weekend: Halloween Monday, the annual thin point, with a debt number that now exists.
8. The player's ridge house and the broom on *your* door.
9. The Hargrove Singers: "Cool Water" has verses nobody sings out loud.
10. New birthings "better suited to occupying you" (Plat-Eye follow, Rider in your own bed, Open Mouths at the creek).

The Phase 1 spec also reserved early Phase 2 map hooks (cut for the first week, meant to support this act): a walkable lot, road, and short main street; 4–5 interactive spots (diner, church steps, payphone, sheriff door, woods trail); simple NPCs; music in the diner and in cars. Only `SPOT` anchors for `mainStreetStart`, `ridgeHome`, and `creekPath` were to be reserved in config (set to `null`); nothing else was to be built that week.

---

## Act III — "Below the Line"

**Status: Act III, full story bible (expanded Dec 7, 2026; not yet built).** Full bible: [`docs/ACT3.md`](docs/ACT3.md). Continues directly from Act II's Halloween-night cliffhanger.

**Dates:** Tuesday, November 1 – Saturday, November 5, 2005. Required nights are Tuesday–Friday, November 1–4 (Monday was the holiday).

**Logline:** The weekend was covered. Tuesday you have to clock in anyway. The line on the old map is real, the names the county scratched out are still kept somewhere, and the count is no longer only happening at the station.

The town stays open by day; night shifts are required again, with the Second Shift already occupying the pattern. **Sheriff Ray Boone is on screen for the length of the act** (not only his cruiser): he looks at the time cards, sits with Judith's ledgers, and stands at the elevation line. Judith Boone Tate appears for the first time. Mother Ruth may show the older register and the quilt. The seventh name is given with dignity: **Pearl Annie Shorter**, 41 in 1968, who walked down to the station when the canopy went dark and was "found wrong." The county scratched her out; the church did not.

**What's under the foundation (payoff):** the unmarked graves of the enslaved, never moved after 1853, and later burials from the 1847 church fire closer to the water. The station sits at the margin, not on those graves. The Foundation That Breathes is the Hollow using that ground as a vessel — slow, heavy, mournful, local. It is not a hunt and not a jump scare. **Who keeps count (payoff):** not Judith and not Boone. The Hollow accounts by habit, presence, and absence. The three families keep the margin by repetition. Paper is only a shadow. Albright tried to stop the count by locking the doors; the seven were the cost. His Friday OUT closed the unfinished 1968 line (it was never Earl's timesheet) so the account could move the open slot to a living clerk who had kept a full week. The night presence had already continued on other clerks' cards. The Second Shift is how the margin stays lit when the living clerk steps off the pattern.

**Beat sheet (tight):** Tue, "Clock In Again" — required shift, the figure may already be working, Boone in person at the rack. Wed, "See 1853" — Judith's records, the map line, the station at the margin. Thu, "The Quilt and the Register" — Pearl Annie named; unsung verses of "Cool Water" as names, not as a scare. Fri, "The Warm Ground" — the foundation set piece with Bernie and Boone. Sat dawn, "The Name on the Clock" — a punch or a blank line that implies the player; DVR face-lag; hook into Act IV (whether the clerk remains a person in the valley or only a shift). Act IV is not written.

## Later acts and build phases

**Act IV is not written.** The reserved hook from the end of Act III: the Hollow has started to take the player's shape in records, cameras, and other people's speech; a line is open for a new name; the graves have not been moved and must not be. There is no Act IV bible. Act III's Coming Soon card is a draft only.

The locked plan also names **build phases** (these are not extra story acts). Phases 3–5 were titles only; the Act II and Act III bibles now fill in living-town play, escalation, psychological tells, and branching for those phases. No separate Phase 3–5 design docs exist beyond that.

The locked phased build:

| Phase | Name | What is documented |
|---|---|---|
| 0 | Design Lock | Done (the locked plan and lore themselves). |
| 1 | Station Foundation + Quality Bar | Finish the station overhaul. Add a day/night clock, schedule enforcement, a player home stub, and pattern/debt tracking. Apply brighter lighting, fix broken customers and store geometry, stabilize textures, clean the UI. Build a polished start page. Implement early story. This is the phase Act I was built in. The home stub and walkable town were cut from the first week and reserved. |
| 2 | Minimal Open Area | Continuous outdoor space (lot, road, short main street). 4–5 interactive spots. Simple NPCs. Music on the radio. Overlaps the Act II "walk the town" outline. Early Phase 2 hooks were cut from the first ship week and reserved only as null map anchors. |
| 3 | Living Town & Culture | **Title in the locked plan; now filled in by the Act II–III story plans** (walkable town, diner, church, ridge house, day/weekend play). Still not built. The Phase 1 spec also says a `Schedule` object should exist so Phase 3 can use it. |
| 4 | Full Escalation & Psychological Systems | **Title in the locked plan; now partly filled by Act III** (Quiet Accounting, DVR lag, delayed names, short pay, habit-fed pressure). The locked plan's systems overview still stands. Not built, and there is no separate Phase 4 design doc. |
| 5 | Polish & Branching | **Title in the locked plan; branching is now outlined in the Act II–III plans** (habits, Boone writing, the quilt, digging). No Act IV or ending-matrix doc exists yet. Not built. |

The locked **core pillars** (the long-term vision, not a claim that all of this is in the current build): the station night shift remains the required anchor and main survival loop; daytime and weekends are free exploration and social time inside a real town; authentic 2005 Black Southern culture is the default texture; Black folklore shapes local rules and monster behaviors without replacing everyday life; remaining white settler-descended families exist but are secondary; full customer/NPC characterization with strong Black customization emphasis; adaptive systems (the Hollow and the town respond to patterns, not just flags); psychological and audio dread escalate with understanding and debt; 2005 music lives in the radio, diner, cars, and porches, and can distort when pressure is high; brighter, readable lighting; clean graphics; polished, non-overlapping UI on phone and desktop; a high-quality start page.

A **town**, when it is built, is described as a small walkable area: station lot, road, short main street, diner, church steps, sheriff, residential edge, creek/old foundation, woods. It starts minimal and expands over time.

---

## Roadmap / planned updates

Everything below is taken from the locked plan, the Phase 1 spec, the build-order CUT list, the Act II hooks, the trailer notes, and the progress logs. Items already shipped in later rounds are not repeated as if they were still unbuilt (for example, the day/night clock, HollowLedger, procedural radio beds, Miss Bernie's arc, and the collision guard did ship after the first-week SHOULD/CUT list was written). This section is the remainder, plus documented gaps.

### Act II build progress

| Milestone | What | Status |
|---|---|---|
| M1 | Weekend shell + ridge house (Saturday day at home) | Done (Dec 7, 2026) |
| M2 | Ridge road + the lot at night (the three Saturday-night paths) | Done (Dec 7, 2026) |
| M3 | Main Street, Saturday daytime: Boone, Tyler, Loretta's envelope, June Bug's salt, Andre's porch | **Done (Dec 14, 2026)** |
| M4 | Miss Dess's diner + eating | **Done (Dec 14, 2026)** |
| M5 | Sunday at Mt. Zion (sanctuary, choir, service) | **Done (Dec 14, 2026)**; H5/H6 approved and shipped in M6 |
| M6 | Sunday night at the creek | **Done (Dec 14, 2026)**; H8 approved |
| M7 | Halloween Monday + THE THIN POINT cliffhanger, END OF ACT II, Act III Coming Soon | **Done (Dec 14, 2026)**; H7 approved |
| M8 | Polish, perf, full QA, CREDITS, docs, ship | **Done (Dec 14, 2026)** |

### Act II complete

Act II, "The Weekend Off", is playable end to end. Here is what you can play after the five Act I nights:

- **Saturday, Oct 29:** the ridge house, the ridge road, Main Street in the daytime, Miss Dess's diner, and the lot at night (three paths, ALREADY IN).
- **Sunday, Oct 30:** homecoming service at Mt. Zion with the choir, the covered-dish lawn, and Sunday night on the creek trail at the 1847 foundation (the Open Mouths, the shovel, Miss Bernie with her flashlight).
- **Halloween Monday, Oct 31:** salt by every candy bowl, Mr. Luke's call about the paycheck, Mrs. Albright's 1969 letter, trunk-or-treat at Mt. Zion, Bernie at 5:15, the bucket, the knock, and **THE THIN POINT** at 11:40 PM: "SHIFTS KEPT — 7. You worked five."
- **After the end:** END OF ACT II, then the Act III Coming Soon screen with Replay the weekend and Replay Halloween. Continue on the title brings you back to that screen.
- **History texts:** H5–H8 are all approved by Bobby (Dec 14, 2026) and shown in the game as written.

**Act III next:** "Below the Line" (Tue Nov 1 – Sat Nov 5, 2005). The full bible is in [`docs/ACT3.md`](docs/ACT3.md). The build plan is in [`docs/ACT3-BUILD-SPEC.md`](docs/ACT3-BUILD-SPEC.md), and the history texts waiting on review are in [`docs/ACT3-REVIEW.md`](docs/ACT3-REVIEW.md). Your save already carries the Act II flags it needs.

Also fixed on Dec 14, 2026: the gas station restroom is reachable again (a shelf run used to cover its door).

### Act III build progress

Planned on Dec 14, 2026. Bobby chose the full act. M1 and M2 are built but not yet reachable in the live game. The Act IV title is approved: **What Stays Put**. Estimates are percentage points of the weekly usage limit (see [`docs/ACT3-BUILD-SPEC.md`](docs/ACT3-BUILD-SPEC.md)).

| Milestone | What | Est. usage | Status |
|---|---|---|---|
| M1 | Act III shell and Tuesday, "Clock In Again" (generalized shift loop, handoff, Tue–Fri calendar, payroll choice) | 7–9% | **Done (Dec 14, 2026; hidden from players)** |
| M2 | Station systems (Quiet Accounting, Second Shift on the floor, habit bonuses, the Toll Man), Wednesday night, Tuesday daytime | 6–8% | **Done (Dec 14, 2026; hidden from players)** |
| M3 | Wednesday day: records room, Judith, the 1853 map (H9); walkable Act III days | 6–8% | **Done (Dec 14, 2026; hidden from players)** |
| M4 | Thursday day: the register and quilt, Corinne (H10, H11) | 6–8% | Planned |
| M5 | Friday: the foundation at the line (H12) and playoff night | 7–10% | Planned |
| M6 | THE NAME ON THE CLOCK, END OF ACT III, Act IV Coming Soon | 3–5% | Planned |
| M7 | Polish, perf, full QA, docs, ship | 3–4% | Planned |
| Handoff | Complete implementation handoff: Act III remaining pointer, 27-type creature bible (approved canon), character fixes, mechanics polish, performance, code map, assets, testing, documentation standard ([docs/handoff/](docs/handoff/README.md)) | docs only | **Written (Dec 14, 2026)**; PR open |
| Batch 1 | Creatures batch 1 + performance + polish + character fixes: static-mesh merge, perf HUD, dynamic resolution; head-spin fix, fitted beards, NPC turning; text speed, 1-4 choices, input buffer, action time costs; creature system (seeded tells, conceal/reveal kit) with 6 creatures across Acts I-III; Georgia place-name fix ([dev log](docs/dev-logs/CREATURES-BATCH1.md)) | ~8% | **Live (Dec 14, 2026): phases 1-4 incl. creatures (dpl_6JqRPcwRgAvJR1263c515ytvdtta); creature names approved canon** |
| Controls | Two-finger touch (stick + look at once), desktop mouse + keys, stuck-after-choice fix, controls QA (dev-logs/CONTROLS-MULTITOUCH.md) | ~5% | **Live (Dec 14, 2026): dpl_7F4BPQP7gjRpSv7v8jhiQjW4HzP5** |
| Score | New music: 9 ElevenLabs Music tracks (title, night shifts, tension layer, town by day, Act III records, ending, 3 radio stations), `js/music.js` director with crossfades, ducking and a creature-tension layer; radio plays real tracks; mobile-friendly lazy loading ([docs/handoff/MUSIC.md](docs/handoff/MUSIC.md)) | about 3–4% | **Done (Dec 14, 2026; live)** |
| Dark theme | A new dark Hollow Creek theme song (one slow detuned slide-guitar lullaby hook that warps, wordless choir, half-sung lines): the title/menu music, plus an occasional unlisted bleed-in on WGHC/WSOL ([docs/handoff/MUSIC.md](docs/handoff/MUSIC.md)) | about 1% | **Done (Dec 15, 2026; live)** |
| Talk + chat | Phone touch controls back after Serve / Refuse / Sheriff (they stayed hidden once the customer walked away); randomized casual counter chat: 4 fresh small-talk options per TALK, 23 prompts across 8 topics, with human answers and subtle monster tells ([docs/dev-logs/TALK-CONTROLS-CHAT.md](docs/dev-logs/TALK-CONTROLS-CHAT.md)) | ~2% | **Built (Dec 19, 2026)** |
| Creatures batch 2 + town accusations | All 27 approved creature types (batch 1's 6 + 21 new): seeded fair tells, escalation to a bold true-form reveal, distinct reveal effects; casual counter chat answers carry each type's flavour; "Accuse in town" in Act III daytime after the records-room H9 gate (dev-logs/CREATURES-BATCH2-ACCUSATIONS.md) | ~6% | **Built (Dec 19, 2026); Act III parts hidden behind `?test`** |
| Lifelike animations | People and monsters feel alive: idle breathing, weight shifts, postures and glances, talk nods and gestures; speed-matched walk, run blend with forward lean, smooth head-led turns; shelf reach and grab, palm-held items, counter set-down and pickup; stone-still tell stays frozen (dev-logs/LIFELIKE-ANIMATIONS.md) | ~3% | **Built (Dec 19, 2026)** |
| | **Total** | **38–52%** | Full act chosen (Lite cut 26–37% not used) |

H9–H12 were approved by Bobby on Dec 14, 2026 (3:26 PM ET), with the H10 11-name list as canon; each ships in the milestone where it plays.

### Next story updates (planned, not built)

- **Act II, "The Weekend Off"**: built and playable (see "Act II complete" above).
- **Act III, "Below the Line"** — full bible in [`docs/ACT3.md`](docs/ACT3.md). Required nights Tue–Fri Nov 1–4; the act runs through Sat Nov 5 dawn. Boone on screen; Judith; the quilt and the seventh name; foundation and count payoffs; cliffhanger into Act IV.
- **Act IV** — not written. Hook only: whether the clerk remains a person in the valley or only a shift.

### Reserved build features (cut from the first ship week, still documented as future work)

Act II has since shipped several of these: the walkable town (lot, road, Main Street, the diner, the church), the ridge home, daytime play and weekends, the Rider and the Open Mouths in gameplay, and the salt, haint-blue and broom habits. The list is kept as the original record.

- Walkable town / open area: lot, road, short main street; diner and church interiors; 4–5 interactive spots (diner, church steps, payphone, sheriff door, woods trail); simple NPCs; music in the diner and in cars.
- Player home stub on the ridge (the Act I ending uses a 2D porch card only).
- New monster types beyond the text-only reframing of the existing 17: no Foundation AI yet, and no Rider / Open Mouths gameplay changes yet (text, tint, and sound only in Act I).
- Daytime play and weekends as gameplay.
- Player customization UI (hooks were cut for the first week).
- Branching endings (Phase 5 is only a title; no branching design is written).
- Cultural music licensing or recording; a voiced DJ (the first-week plan was a text chyron and muffled talk-bed; pre-rendered or recorded DJ lines were left for later, 40–60 lines, after a license check).
- Salt line, haint-blue, and broom as small "habit" interactions that give a documented bonus against the right kind (Plat-Eye: refusal to follow; Rider: counting broom straws delays it about 20 seconds). This was a SHOULD item, not required for Act I.
- Phase 3 living town and culture, Phase 4 full escalation and psychological systems, and Phase 5 polish and branching — titles only, as above.
- Debt thresholds at ≥6 (DVR face-lag on the player's own camera picture) were specified for testing only in Act I, with the Act I debt range kept at 0..4 so nothing is unfair.

### Documented gaps and unfinished work in the current game

- **Sheriff Ray Boone on the night shift.** Since Dec 14, 2026 he is visible in person on Main Street on Saturday morning (tan uniform, campaign hat, coffee). During Act I's night shifts he is still only his cruiser and his voice; the Act III plan gives him a full on-screen arc.
- **P1-7 settings page and phone UI — deploy pending.** The scrollable settings page (sticky CLOSE/BACK, Esc, tap-outside) and the phone UI fixes (WAIT no longer overlapping other belt items, radio ticker under the DVR stamp, hidden chrome on the report, sticky CLOCK IN, wrapping "HUMAN OR MONSTER?") are in this source tree (`d9ec136`, `d9a317a`, `dce7eb8`). No production deploy ID was logged for that round. The last logged live deploy is P1-6 (`dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk`). Live Vercel may still be the P1-6 build.
- **Phone glitches.** After the P1-6 collision pass, remaining glitches on the phone were called out, and a full Night 1 playthrough on a phone-size screen was started so they could be seen and fixed together with the settings page. That work was stopped before a live update was confirmed. Some phone-size live tests were also not re-run on the final P1-6 build (budget). This README does not invent a list of specific unfixed phone bugs beyond what was already patched in P1-7 source.
- **Held-back UI extras** from the 2005 art pass, logged as unused or dropped: the loading-2005 screen, UI frames, and the price-card atlas. The title logo PNG was logged as still having a black card background at that time.
- **Trailer files** are not in this repository (they were built in a sibling working folder). The trailer itself is documented in [`docs/TRAILER.md`](docs/TRAILER.md).

---

## Tech stack

- **three.js r187** (MIT), with a post stack (bloom, film, VHS, FXAA).
- Character and monster rigs are **CC0** (Quaternius bases and project-authored looks). Cars and props are CC0 (Grab3D, tevy, Kenney, Poly Haven) plus one CC-BY car credited in [`CREDITS.md`](CREDITS.md).
- All gameplay audio is generated in code with Web Audio and positioned in 3D, except the authored voice lines and the monster scream.
- Miss Bernie's voice is ElevenLabs (voice **Kelli LaShae**). Other trailer voices used a terrified source take, then speech-to-speech.
- Development is a static tree: no bundler required. Releases go through `tools/release.sh` (esbuild), which bundles `js/` and three.js into one `app.js`, merges the CSS, and writes a flat copy for Vercel. **Use root-relative paths.** A deploy that published files under `/src/` 404'd the live site.
- Free and open-source tools and free hosting only.

### Project structure

| Path | What it is |
|---|---|
| `index.html`, `css/` | Shell, game UI, VHS loading card, self-hosted fonts |
| `js/main.js` | Boot, renderer, input, CCTV loop, `GS3D` test API |
| `js/world.js` | Station, forecourt, lights, rain, mirrors, cameras, props |
| `js/actors.js`, `js/identity.js` | Customers, tells, identity cards, cars, breath, footprints |
| `js/game.js` | Nights, queue, decisions, events, meters, reports, endings |
| `js/player.js`, `js/collision.js`, `js/collguard.js` | Movement, static/dynamic collision, swept slide-along-wall guard |
| `js/story.js`, `js/bernie.js`, `js/hollow.js`, `js/radio.js` | Act I beats, Miss Bernie, weekday clock and ledger, radio |
| `js/inventory.js`, `js/chores3d.js`, `js/traffic.js` | Stock, chores, lot graph and cars |
| `js/trailerhooks.js` | Debug-only cinematic hooks (`?trailer`, `?test`, or `?cinematic`) |
| `data/` | Customer roster, chores, store layout, story data |
| `assets/` | Packed glTF props, characters, cars, monsters, textures, audio, fonts |
| `vendor/three` | three.js r187 |
| `tools/release.sh` | Production bundle for Vercel |
| `docs/` | Story, lore, plans, changelog, trailer notes, and dev logs |

---

## Run locally

```bash
cd grave-shift-3d && python3 -m http.server 8777
# open http://localhost:8777/   (add ?q=low|med|high to force a quality preset)
```

Useful query flags:

- `?test` — instant text, short banners, and the `window.GS3D` test API (`state()`, `teleport(x,z,yaw)`, `sim(seconds)`, `interact(id)`, `hot()`, plus `game` / `world` / `player`).
- `?cinematic=1` — hides the HUD for filming.
- `?trailer` — enables cinematic debug hooks (`GS3D.spawnMonster`, `spawnCrowd`, `clearMonsters`, `GS3D.cine.bernieHide()`, `blackoutCharge()`, `backroomEscape()`).

## Test

Playwright scripts live in a sibling folder, `/workspace/grave-shift-3d-test` (not copied into this repo; they are local QA tools). The usual gate before calling a build done is a full night locally and on the live site, at 1280 and 390 px, with 0 console errors.

Key scripts:

- `play.js` / `play-live.js` — a full Night 1, desktop or phone width
- `hc-cliff.js` — forced Night 5 through the cliffhanger and Coming Soon
- `hc-open.js` — opening cutscene, play and skip
- `collision-check.js` — sampled position checks against the collision guard
- Opening, tells, and other QA scripts in the same folder

## Deploy

```bash
tools/release.sh
```

esbuild bundles `js/` and three.js into one `app.js`, merges the CSS, inlines the radio data, and writes a flat release tree (historically `/workspace/grave-shift-3d-release`). That tree is what gets published to the Vercel project **grave-shift-3d**, production alias [grave-shift-3d.vercel.app](https://grave-shift-3d.vercel.app). Serve files at the site root, not under `/src/`.

---

## Upgrade history

A detailed, dated changelog with deploy IDs is in [`docs/CHANGELOG.md`](docs/CHANGELOG.md). Raw working logs are in [`docs/dev-logs/`](docs/dev-logs/). Short version:

- **Pass 3 (Nov 27, 2026).** Identity cards for all 31 customers (skin, hair, clothes, hats, props). Jamal's station, pump, canopy, and counter textures. Title camera from the road shoulder. Deploy `dpl_24xahzTgP4gutC9KMCBQ1ApwTsXK`.
- **Overhaul P1 — layout, collision, traffic (Nov 27).** The store rebuilt to Jamal's floor plan (sales floor, stock, office, restroom, six-pump canopy). Static collision, nav grid, CC0 cars in the lot. Deploy `dpl_8XCb5yX6mZeWnceKvin5Y9x9p27K`.
- **Stock and restock (Dec 4).** Shelf inventory, NPC pickup, player restock from back-room cases. Deploy `dpl_Ega7pLajmzHviAVuoDf33F8BDmWq`.
- **2005 era, NPC life, GS2K UI (Dec 4).** October 2005 dating, Employee Clock-In, DVR stamp, landline and flip-phone, NPC browse / bathroom / parking. Deploy `dpl_9QNaQFoD9b5KbVrRKhsqi6YS1wUp`. Hotfix for a first-customer crash and stuck cars: `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw`.
- **Assets-p2 and era-2000s (Dec 4).** 2005 character rigs, cars, monsters, and store textures. Deploy `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi`. p2 gameplay on by default: `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`.
- **Hollow Creek MUST (Dec 4).** Rebrand, start page ("BOBBYBANGERR PRESENTS"), Act I story, Miss Bernie's plate and broom, Night 5 cliffhanger, Coming Soon. Re-dated to Mon Oct 24 – Fri Oct 28, 2005. Deploy `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.
- **SHOULD tier and QA (Dec 4).** Ceiling z-fight, motion smoothing, clothing color, cutscene SKIP, Miss Bernie model and opening voice, weekday clock, procedural radio, completable chores. Deploy `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2`.
- **P1-5 (Dec 4).** Trailer hooks, additional monster types, Miss Bernie hide (N2), lore (N4), Night 5 call, and a lights-out charge. (Red eyes and a grin shipped in this round and were removed in P1-6.) Deploy `dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP`.
- **P1-6 (Dec 4).** Swept collision guard so the player, customers, and monsters cannot walk through walls, shelves, or counters. Eyes and grin removed. Bernie's hide holds until she finishes her line. `backroomEscape`: lights out, a monster scream, then a run from the back room through the aisles and out to the lot. Deploy `dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk`.
- **P1-7 (Dec 5).** Scrollable settings page with a close button that stays visible, plus Esc and tap-outside to exit. Phone UI fixes (WAIT, radio ticker, report chrome, sticky CLOCK IN). This source tree includes those changes (`dce7eb8`). No production deploy ID was logged for this round.

The cinematic trailer (how it was filmed and cut) is summarized in [`docs/TRAILER.md`](docs/TRAILER.md).

---

## Credits and licenses

Every third-party file is either **CC0** or **CC-BY**. No Mixamo or other non-free content is used. The one required attribution is **Old Car** by Attila Dobák, CC-BY 3.0 (via Poly Pizza); that model was later removed from the pack, and in-world cars are CC0 (Grab3D, tevy, Kenney).

Characters are Quaternius CC0 rigs. Props, textures, and the night HDRI are Poly Haven CC0, plus Kenney Mini Shop and Car Kit (CC0). Fonts (Monoton, Special Elite, VT323) are self-hosted under the SIL Open Font License 1.1. three.js r187 is MIT.

The building, counter, gondolas, pumps, canopy, sign, phones, rain, CRT/VHS shaders, and almost all audio are original procedural work for this project. Pass-3 textures, the logo, the customer roster, and the UI are original team work (Jamal, Imani, Aaliyah). Radio music is original procedural WebAudio; titles and artists are fictional.

The full list, with links, is in [`CREDITS.md`](CREDITS.md).

---

© 2026 BOBBYBANGERR

## Character realism polish (Dec 20, 2026)

Characters get unique looks, procedural clothing fabrics, measured accessory fitting, gender- and age-aware idles and subtle secondary motion (`js/chars/`, `js/anim/lifelike.js`). Monster reveals swap the human disguise for a separate true-form monster that claws out of the collapsing shell (`js/creatures/trueform.js`). See [docs/dev-logs/CHARACTER-REALISM-POLISH.md](docs/dev-logs/CHARACTER-REALISM-POLISH.md).

## World graphics overhaul + human disguises (Dec 20, 2026)

Monsters in their human disguise (and regular customers) no longer get physical monster traits: no grey-green monster skin or hand tint, no pallor wash on the monster rigs, no dull monster eyes, and the Static Man chroma-fringe shell, frost and spark nodes stay hidden until the disguise drops. Subtle behavioural tells (late head turns, stillness, stare, camera/reflection/shadow tells) remain. Monster true forms no longer multiply their self-glow by the dark albedo, so flesh, bark, bone and sinew read in the dim store. The station, lot and night sky get a graphics pass in `js/world/graphics.js`: procedural surface detail (worn linoleum, grimy walls, acoustic ceiling grid, cracked damp asphalt), baseboard trim and conduit, warm and cool practical lights, light halos, low-tier puddles, soft shadows on med/high, and a moonlit sky dome with stars, clouds and moon. See [docs/dev-logs/WORLD-GRAPHICS-DISGUISES.md](docs/dev-logs/WORLD-GRAPHICS-DISGUISES.md).

## Hats, purses, hands, clothing and horror darkness (Dec 20, 2026)

Hats are attached to the head bone and sit flush; Miss Bernie carries a shoulder bag with the strap over her shoulder; human and disguised customers use their own relaxed rigged hands instead of the old counter-hand prop; clothing is built as separate garment shells with fabric ease and hanging shirt hems instead of skin-tight shells; the night outside is darker and the store gets much darker when the sales lights are off. Details: [`docs/dev-logs/FIX-MODELS-DARKNESS.md`](docs/dev-logs/FIX-MODELS-DARKNESS.md).

**Dec 20, 2026 — world detail and optimization:** richer October 2005 store interior (overhead tobacco rack, lottery tray, bulletin board, price rails, stocked aisles, cooler frost, coffee/fountain station, ceiling vents, window decals, welcome mat) and night exterior (bollards, trash cans, ICE merchandiser, newspaper/propane cages, payphone, utility pole and lines, fence, weeds, layered treeline, moths under the canopy), built as merged/instanced geometry with one shared atlas. Draw calls at the counter dropped from 446 to 349 on phone `?q=low` and from 4,193 to 2,292 on desktop `?q=med`. See `docs/dev-logs/WORLD-DETAIL-AND-OPTIMIZATION.md`.
