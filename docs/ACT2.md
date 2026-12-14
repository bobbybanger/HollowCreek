# HOLLOW CREEK — story bible (Act II)

This is the Act II story bible for Hollow Creek: the weekend, the town, the Second Shift, and the Halloween-night cliffhanger. It expands `docs/ACT2.md` to the grain of `docs/STORY.md`. Decisions in that plan are kept; new detail is listed under "What I added". Built and playable: Act II is complete in the game as of Dec 14, 2026 (see "As built" below).

---

# HOLLOW CREEK — ACT II: "THE WEEKEND OFF" (Sat Oct 29 – Mon Oct 31, 2005)

Three days and nights, Friday dawn to Halloween night. **Logline:** You kept the week. The shift noticed. The weekend is yours, and someone is still behind the counter. No required shift Saturday or Sunday. Halloween 2005 falls on a Monday, and the town already treats that Monday like the weekend: schools closed, Miss Dess closed, no clerk scheduled. The player stays off the clock. The Hollow does not. Lore is LORE.md; mysteries stay open (§10).

## 0. Charter for the history (Act I §0 applies unchanged; Act II additions)
1. Daylight is ordinary (food, errands, church, football, porch talk). Dread lives at the edges: dusk road, creek, station glass.
2. Service and homecoming stay whole. No creature in the sanctuary or at the covered-dish tables.
3. The quilt and register are family memory, not puzzles; they stay closed. Pushing costs (`ruthPushed`).
4. Halloween is a children's holiday. Children are never monsters and never in danger on screen.
5. The unsung "Cool Water" verses are never performed in Act II. Review gate: every §7 text is shown to Bobby before it ships.

## 1. How the story is delivered
As Act I: no cutscenes except the skippable cliffhanger (§8). The broom at your door, a plate, a ticket, a church program, the payphone, the porch radio, the station glass, the rack. Data: `data/story2.json`, beats `{id, day, phase: day|night, time, place, kind: note|radio|npc|plate|sfx|card|cam|phone, text, once, req}`. Played by `js/story.js` via the `Schedule` (Fri dawn → "WEEKEND OFF" card → ridge house), `advance()`, `town.enter(place)` and `INTER`. Day 8:00 AM–6:00 PM, night 6:00 PM–6:00 AM, with "wait/sleep until" at the house. Hours: diner Thu–Sun 7–3; Sunday service 11:00; Boone on the steps 8–10 AM. All beats optional.

## 2. The cast this weekend (families unchanged from Act I §2)
**The player.** Each night chooses sleep, walk, visit, or the lot. Can argue with the figure; Earl's note said not to.
**Hargrove line.** *Miss Bernie* checks your broom, feeds you, warns you; won't dig. She said "Morning" to the figure once and will not pretend she didn't. *Dale* works the weekend day shift and says "Morning" to the figure without looking hard: habit, not cruelty — the first proof the Second Shift is accepted. *Earl Dukes*, porch or diner, talks around 1968, will not say the seventh name, repeats: "If it looks like you and you aren't, don't argue. Walk out the back." *Mabel* answers his door. *Mr. Luke*, phone only, checks the station didn't close.
**Mayfield line.** *Miss Dess* is the weekend table: "You eating? Check your door." *Deacon Alvin* greets Sunday and changes the subject. *Tamika*: choir, the covered dish, maybe a plate at your house. *Mother Ruth* will not show the register or the quilt this act: "It isn't for today."
**Boone line.** *Sheriff Ray Boone* is on screen as a person for the first time (office steps or diner counter): tired, courteous, short; complicit through what he doesn't write; full arc in Act III. *Tyler*, jumpier, still asks about a man in a suit, now in daylight. *Judith* is not on screen: a file, a stamp, "See 1853." *Andre Whitfield*, off duty on a porch, calls it folklore; keeps the town ordinary.
**The Gentleman / the Second Shift.** At the station after dark, on the cameras doing chores in order. Occupies the pattern; does not attack. Copy accuracy follows Act I's `copyAccuracy` and this weekend's habits.
**New minor townsfolk:** *Rev. Samuel Odom* (58, Mt. Zion pastor). *Loretta Gaines* (40s, post office; great-niece of Roy Lee Gaines, 1968 name 5). *Jerome "June Bug" Pike* (50s, grocery; nephew of Eugene Pike, name 6). Two or three lines and one errand each; texture, never exposition.

## 3. Town roster and weekend lot traffic (new ids; Act I ids reused where noted)
| When | Where | Who |
|---|---|---|
| Sat day | House / road | Bernie (broom check, note 7) · Andre Whitfield (porch, "Big game Friday?") |
| Sat day | Diner | Miss Dess · Earl and Mabel · DeMarcus Peck (n2-c2, Hornets won) · Diane Coleman (n1-c2, off a double) |
| Sat day | Sheriff steps | Ray Boone (coffee) · Tyler (suit question) |
| Sat day | Main St | Loretta Gaines (post office: one spare name tag "came Friday") · June Bug Pike (grocery, salt, "Halloween's Monday") |
| Sat day | Station | Dale ("night got covered") |
| Sat night | Lot (through the glass) | Red Mooney (n1-c5) and Sol Reyes (n2-c5) buy from the Second Shift; neither looks twice |
| Sun day | Mt. Zion | Rev. Odom · Deacon Alvin · Tamika · Mother Ruth (n3-c6) · Brother Harold Oates (n2-c4) · LaShonda Tillman (n2-c1, baby better) |
| Sun night | Creek road | Clara Whitlock (n3-c2) as an Open Mouths reflection only |
| Mon day | Main St / church lot | Toby Meeks (n5-c1) in his mask with his aunt · Otis Lang (n4-c4) handing out candy · Gwen Stover (n3-c3) |
| Mon night | Ridge road | Hollow Regular (Plat-Eye, almost-Earl) · Cold Caller asks for "the church by the water" (burned 1847) · Barefoot Pilgrim stops at a salt line |
Creatures reuse Act I archetypes per spec §7 (Plat-Eye: hollow-regular, cold-caller, barefoot-pilgrim; Rider: shelf-crawler, restroom-tenant; Open Mouths: drowned-hitcher, glass-widow, adult-height choir). Dialogue rules as Act I §3.

## 4. Day-by-day beat sheet
**D1 Sat Oct 29, day, clear and cold: "The Porch."** 8:10 Wake at the ridge house. The broom is already by the door, straws up (Bernie set it at dawn); note 7 on the table. 9:00 Sheriff's steps: Boone, in the body, a paper cup. "You're the Route 9 clerk. Anything worth writing down?" Whatever you say: "Didn't think so." Tyler, low: "Man in a suit come by your place? Not the station. Your place." 10:00 Diner. Dess: "You eating? Sit. Check your door when you get home." A 1967 staff photo hangs behind the register: an older waitress beside a young Dess. Asked who: "Somebody who used to work here. Eat your fish." 11:30 Post office: Loretta hands over a small envelope "addressed to the station, but it says your name. Came Friday." Inside: one spare name tag you did not order. 1:00 Station, day: Dale at the register. The rack: Albright **OUT**, your Friday **IN 5:58 AM**, and Saturday and Sunday slots already stamped **IN 10:00 PM** in the clock's ink (`sawRack`). Dale: "Night got covered." Asked by whom: "It got covered. Leave it." 5:30 Porch light (habit `porchLight`).
*Variants:* `bossServed` → Boone adds "Heard you let somebody sit down Friday." Low `copyAccuracy` → Dale hesitates before "covered".

**N1 Sat Oct 29, night, fog after 11: "Someone Kept the Shift."** First night off the clock. Three paths, any order. **Sleep:** 11:00 lights out. 2:10 the Rider tests the house: weight on the chest, short breath, straws counted on the porch. Broom up: the count runs long; you wake at 2:40 grey but whole (−4 Sanity). Broom down: it gets in easier; you wake at 5:50 (−12 Sanity, `riderIn`). It leaves before full light. **Ridge road,** after 11:30: a dog that walks like a person keeps pace in the ditch, one pale eye in the porch-light reflection. Following costs; refusing and walking home limits it (`followedPlatEye` if you follow). **The lot:** canopy on, front unlocked. Through the glass a clerk in your uniform works the register, chores in the right order, cooler faced, till counted twice. It does not lunge. Inside, CAM 2 holds on it; your face on the monitor is the figure's. The time clock refuses your card ("ALREADY IN"). Note 9 is on the counter. Speaking to it = `arguedFigure` (it answers only "Count the till twice"; −8 Sanity; debt +0.5).

**D2 Sun Oct 30, day, bright, first hard frost: "Church and the Quilt."** 9:00 Frost on the ridge. Andre sets a pie plate at the tree line: "Grandmama's rule." 11:00 Mt. Zion homecoming (the covered dish from Act I's N2 radio). Rev. Odom preaches; Tamika directs; the choir sings "Cool Water" in the verses everyone knows. 12:40 Deacon Alvin greets, then evades: asked about the canopy, "Did you get some of Tamika's macaroni?" 1:10 Mother Ruth on a folding chair, the older register in a bag at her feet. Ask: "It isn't for today." Ask again: she closes the bag. Push a third time: `ruthPushed`; she leaves; the path stays closed until Act III. 1:30 H5 (§7), the homecoming program's history page. 2:30 Earl will sit if you sit. He will not give the seventh name: "Some names you don't say on a Sunday afternoon to somebody new. Ask me when you've been here a winter." He gives note 10. 3:30 Bernie, if present, watched the door and the road the whole service, not the pulpit. "You slept?" (reacts to `riderIn`).

**N2 Sun Oct 30, night, frost then fog: "The Creek."** The margin is thinner. **The creek/foundation trail**, from 8:00 PM: the old foundation is warm; frost stops at a clean edge; fog moves like breath. Stay past 90 seconds by the water and Open Mouths show in the puddles first, then the creek: wet, partial, pulling sound down. They do not follow onto the ridge. Bernie, if she finds you (9:30, flashlight): "Those are our people. Don't thank it. Don't dig." then H8 (§7). A shovel leans on the old mill stone; picking it up = `triedDig`; the ground answers as dread only (sound drops, breath under the soil, Sanity −15) and Bernie takes the shovel. **The station:** the Second Shift is still working; CAM 4 shows the low ground breathing. **The house:** note 11 already inside the door. Porch radio, 1170 gospel hour: a hum under it; the song resumes whole.

**D3 Mon Oct 31, Halloween, fog that won't lift: "Halloween."** 9:00 Schools are closed; Main Street is porch decorations and candy bowls. Dess's is dark (Thu–Sun, as always). Toby Meeks in his mask with his aunt. 10:00 Sheriff's office: Boone left a folder on the window ledge. Inside, a page of Judith's ledger, note 12, and H7 (§7). The seventh name is still withheld. The house record book now shows **DEBT** as a number. Boone, at the door: "I don't write Halloween reports." Tyler: "I seen him. The man in the suit. Daylight. Outside the post office." 12:00 Mr. Luke calls the ridge house, checking the station didn't close; he does not ask you to work. 3:00 Trunk-or-treat in the Mt. Zion lot (coffee and leftover Sunday cake, not a diner service); Otis Lang hands out candy. 5:15 Bernie at your door with a plate and a salt packet: "Stay in tonight, baby. It's a thin one. Put a line at *your* back door."

**N3 Mon Oct 31, night: "The Thin Point."** No living clerk is scheduled. The player is still off the clock; going to the lot will not let you punch in. The Second Shift keeps the thin night so the margin does not break — the same weekend pattern, now at the annual thin point. Birthings already know your habits: a follow on the road you used all weekend; a Rider that knows whether the broom was moved; Open Mouths in any standing water, including the bucket on your porch. Stay in, go to the lot, or walk: all paths reach §8 by 11:40.

### The 1968 clerk (Act II pieces)
Albright's yellowed card was never the timesheet a living clerk used after 1968. Silas, then Earl (1974–2003), then later night clerks — including the player — punched their own cards. Albright's stayed **IN** as an unclosed line in the Hollow's account, not as an open job. The Friday **OUT** did not hire the player; it closed that unfinished 1968 line because a living clerk had just kept a full week, so the account could move the open slot. Earl worked a real shift on a real card the whole time. The Second Shift keeps the margin lit when no living clerk is on the pattern; it never needed Albright's card to do Earl's job.
Pieces, in order: D1 the rack (Albright OUT; weekend slots pre-stamped) and the spare name tag; D2 Earl: "That old card wasn't anybody's timesheet. We had our own. His just never went out. Friday it did, and I don't like what that means." N2 Bernie: "I stood that counter in '68 when I was fifteen. Me and Luke. We used our own cards. His sat there IN until Friday." D3 a 1969 letter from Albright's mother in Dayton, stamped NO REPLY. Unresolved: where he went; who stamped the OUT; why the slot closed when the player's week was kept.

## 5. The plate, the table, the covered dish
**Sat:** Bernie's foil plate on the ridge-house table at 8:10 (biscuits, sausage, grits). **Sat/Sun:** Miss Dess's diner, open Thu–Sun (fried fish, smothered chops, greens, cornbread, sweet tea). **Sun:** homecoming covered dishes (Tamika's macaroni, someone's greens, pound cake); Tamika sends a plate home with you. **Mon:** diner closed; leftover Sunday plate at the house, then Bernie at 5:15 with baked chicken and the salt packet.
Gameplay: `fed` replaces `plateEaten` for the weekend. Eating once before dark each day: +6 Sanity, `fed[day]`. Skipping bumps Rider and Plat-Eye slightly. Bernie's arc: watchful → frightened, and she will not dress it up.

## 6. Haint blue, the broom, salt, found notes, radio
**Haint blue.** The ridge-house porch ceiling and back-door frame are pale blue-green, painted in September before you moved in. Asked who: Bernie, "Somebody who wanted you to stay."
**The broom.** By your door, straws up. Ledger routine `broomByDoor` now checks at home at 6:00 AM. The Rider counts the straws; a long count buys time.
**Salt (limited habit).** Bernie's packet lays one line at one door (back door by default). The Barefoot Pilgrim will not cross it. Full bonuses wait for Act III.
**Found notes (continuing Act I's numbering):**
7. (D1, ridge house table, Bernie) "Broom stays straws-up here too. Eat something. Don't walk the low road after dark unless you have to. — B."
8. (D1, Dess's ticket) "Paid. You look tired, baby. Come by before I close."
9. (N1, station counter, unsigned, already there) "SHIFTS KEPT. WEEKEND COVERED."
10. (D2, Earl, a scrap he doesn't want back) "I told you not to argue with it. I didn't say don't look. Looking is how you know to go home."
11. (N2, inside your door, your own handwriting) "Got home fine. Broom's up." You did not write it.
12. (D3, Boone's folder) "See 1853." — J.B.T.
13. (D3, folder, typed, 1969) "Dear Sheriff, I am writing again about my son Dennis. — Mrs. F. Albright, Dayton, O." Stamped NO REPLY.
14. (N3, porch, Bernie's hand, if she comes back) "Don't open for my voice. Open for my knock. Three, then two."
**Radio (porch, diner, car; stations unchanged; songs fictional):**
| When | Station | Line |
|---|---|---|
| D1 8:15 | 101.3 Big Reg | football recap, Hornets won; under the bed: "...still on the clock..." |
| N1 11:20 | 96.9 Mr. Cleo | quiet-storm instrumental; the last two seconds repeat |
| D2 11:00 | 1170 | Mt. Zion homecoming remote. If debt ≥ 2 the signal drops; when it returns the hymn is still the hymn |
| N2 9:00 | 1170 gospel hour | a low hum under the carrier; the song resumes whole |
| N3 11:40 | 1170 Night Watch | Halloween notices; "If you're out on the low road tonight, turn back," now said to you by name, half a second late |

## 7. The slavery-era history (gated text; Bobby reviews before ship)
Delivered as documents and spoken memory, not a lecture. No depiction of violence, no reenactment, no visual of bodies.
- **H5 (D2, Mt. Zion homecoming program, "Our History"):** "Mt. Zion was gathered in 1867 by freedpeople on the ridge. Before that our people were made to sit in the back of the church by the water, and some were laid down below it. When that church burned in October 1847, nobody built by the water again. We came up the hill. We did not forget the way down."
- **H6 (D2, Mother Ruth, only if not `ruthPushed`, as she leaves):** "My grandmother said they sang going down to the water so the names wouldn't go in by themselves. That's what the other verses are. You don't sing them for company."
- **H7 (D3, Judith's folder, a copied 1853 ledger page):** "Ground below the mill road closed to burial by order of the court. The old ground of Pratt's people let lie as it is. No count was made." Judith's 1968 pencil in the margin: "See 1853."
- **H8 (N2, Bernie, at the foundation):** "Granddaddy Silas said the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."

## 8. The cliffhanger: Halloween night ("THE THIN POINT")
Triggered when a Story-mode run reaches 11:40 PM Monday by any path. **~90 s**, scripted, skippable after first view. As the plan required: someone treats the figure as the clerk out loud; the time clock punches when the player is not in the hall; CAM 2 and the ridge house disagree about where the player is.
1. **11:40** Porch radio (or station radio if on the lot): 1170 "turn back" line, with your name half a second late.
2. **11:52** At the end of the ridge road a pale light holds still at eye height. If `followedPlatEye`, it is at your gate.
3. **11:58** The ridge-house phone rings. Bernie, from the station landline: "Baby, you home?" Yes. "Stay there. Don't open for my voice." Over the line, the door bell at the station and, in your own voice: "Evening, Miss Bernie." She doesn't answer it. Then, to Dale, away from the phone: "Say morning, then. Go on. Say it like you mean it." Dale: "...Morning." She comes back on, very quietly: "It took the plate."
4. **12:00 AM Tue Nov 1** Over the line, the time clock: *chunk-chunk*. The line goes dead. All radios go to dead air for 4 s. Your porch: the sound of straws being counted.
5. Second ring. Sheriff Boone: "This the night clerk? ... Tyler says he just bought coffee off you at the Route 9. Says you looked fine." Pause. "Where are you right now?" Whatever you answer: "Don't come down the low road tonight. I'll — I won't write it down."
6. **If on the lot instead:** CAM 2 shows the counter clerk; CAM 4 shows a second figure in your uniform walking up the ridge road toward the house. The rack shows your card stamped **IN 12:00 AM TUE**, a full shift early.
7. Fade on three stills: the unlocked front door with the canopy still on; the rack with Albright's card gone from its slot; the ridge-house broom, moved or counted.
Title card **HOLLOW CREEK: END OF ACT II**, then the Coming Soon screen (§9). Unresolved: what the figure is; whether it took Albright's slot; what Dale sees; the seventh name.
*Variants (text only):* `arguedFigure` → over the phone the figure says "Count the till twice." `riderIn` → step 4's straw count is inside the room. High `copyAccuracy` → Boone: "Says you looked fine." Low → "Says you looked off." `ruthPushed` → no Bernie line in step 3; she hangs up first. Never visited the station at night → steps 3–5 still land at the house (a call that already thinks you're at work).

## 9. COMING SOON / NEXT UPDATE screen
Same lockup as Act I §9. **BOBBYBANGERR PRESENTS / HOLLOW CREEK / ACT III: BELOW THE LINE**
> The weekend was covered. Tuesday, you clock in anyway.
- **BACK ON THE CLOCK** — Four nights. The counter isn't empty when you get there.
- **THE PAPER** — Written down in 1853. Scratched out in 1968.
- **THE LINE** — There is a line on the old map. You will stand at it.
- **THE COUNT** — It's still counting. It's started to count you.
Footer: "COMING SOON" · "Your save and your habits will carry over." · `BACK TO TITLE` · `REPLAY THE WEEKEND`. "© 2026 BOBBYBANGERR". No names, no 1853 contents.

## 10. Hooks for the next update (Act III)
1. Tuesday's shift is required and the pattern is already occupied.
2. Boone said he wouldn't write it down; he will be asked to.
3. Judith's folder: "See 1853," "No count was made," and Mrs. Albright's unanswered letter.
4. Mother Ruth's register and quilt, open only if she wasn't pushed.
5. The unnamed waitress in the 1967 diner photo.
6. "Cool Water": the other verses are names.
7. The warm ground below the line; the shovel.
8. Tyler saw the man in the suit in daylight; he wants to do something.
9. Albright's card is gone from the rack.
10. Your own handwriting on a note you didn't write.

## 11. Systems, branches and build notes
**Systems (Phase 2 open area; first slices of Phase 3 town and Phase 4 carry-over):** `Schedule` weekend mode (Sat, Sun, and holiday Monday Oct 31); day/night phases; optional sleep (exhaustion costs; staying up costs Sanity and puts you on the 3 AM road); **The Records** (Act I ledger, debt, notes, `copyAccuracy` carry over; the house record book shows DEBT as a number; Forget me wipes it); home routines (`broomByDoor`, `fed`, `porchLight`, `saltLine`); short NPC visits; station visitable, no clock-in. **Debt:** +0.5 per broken home routine per day, +0.5 `arguedFigure`, +1 `triedDig`, +0.5 low road after dark, −0.25 per fully kept day; range 0..6 (≥6 DVR face-lag on CAM 2 if you visit the lot).
**Branches (texture, not the door):** kept → accurate copy, long Rider count, town knows you; broken → copy slightly wrong, faster Rider, a regular hesitates on your name, lot creatures; argue → no fight, Sanity cost; never visit at night → cliffhanger at the house; foundation → warning only, payoff Act III; force the quilt → closed until Act III.
**Save:** ledger, debt, notes 7–14, visits, `slept{sat,sun}`, `riderIn`, `sawFigure`, `sawRack`, `arguedFigure`, `followedPlatEye`, `ruthPushed`, `triedDig`, `fed`, `act2Complete`. Act III begins Tue Nov 1, 2005.
**Build notes (free tools only):** lot, road, short Main Street; ridge-house interior; diner; church steps and simple sanctuary; sheriff stoop and window; post office and grocery counters; woods trail. CC0-rig NPCs; daylight on the existing clock; Rider-at-home, Plat-Eye follow, Open Mouths, weekend Second Shift (reuse Act I clone staging). Boone needs a visible body. Same stack; existing licensed voices only.

---

## As built: canon added in M6–M7 (Dec 14, 2026)

This is what the game now says, beyond the beats above. It does not change any earlier canon. It adds a second reading to some of it.

**The 1847 foundation (Sunday night).** Pratt gave the land for the church by the water in 1831. The enslaved were made to sit in the back of it, and some were laid down below it. It burned in October 1847 in a dry lightning storm that struck nowhere else, and eleven people died (Lore; H5). The foundation is still there below the ridge road: a doorsill worn hollow by feet, a chimney stump still black inside, and hard frost that stops at a clean edge where the floor used to be. Along the back wall there are eleven bare places the frost won't take: the eleven who died, laid below the church, never marked. The game never shows a body or the violence. The weight is in the frost, the doorsill, and what Bernie says. "Those are our people. Don't thank it. Don't dig." / "Thirty-seven years it sat there. And it went OUT the week you came." / "Don't look back at the water. It isn't rude. They know." Picking up the shovel (`triedDig`) makes the ground breathe out. The Open Mouths in the creek are pale faces with no eyes and open mouths. They take the sound of the night into them and never follow you out.

**Note 11 (Sunday).** "Got home fine. Broom's up." It is in your handwriting, timed 6:02 AM, a time that hasn't come yet. On Sunday it reads like a threat. By Monday it reads like a report.

**Halloween Monday (Oct 31).** A town holiday. The diner is closed and no clerk is scheduled. Main Street has a saucer of salt beside every candy bowl. At trunk-or-treat in the Mt. Zion lot the grown-ups stand facing out, toward the road. Otis: "Kids go home at dark. Older than me." Boone: "I knew one of the seven. I was twenty-six. Nobody wrote that one down either."

**Twist 1, Mrs. Albright's letter (note 13, in the folder on the sheriff's ledge).** Written in 1969. After Dennis Albright went missing in October 1968, his letters kept coming every week until Christmas, in his hand. The last one said "Got home fine. Broom's up." "Dennis never in his life called that place home. And we never kept a broom by any door. … I would like to know who was writing to me." Note 11 is the same sentence. The copy has done this before, and it writes home in the hand of the man it is replacing.

**Twist 2, Mr. Luke's call (noon).** Payroll paid you for Saturday and Sunday nights, 10 to 6, and nobody put you on the schedule. In 1968 Silas Luke kept Albright on the books until Christmas ("you don't stop paying a thing that's still working your hours"). The week they stopped paying him, the letters stopped. "Don't cash it." The Second Shift isn't haunting the station. It is employed there.

**Twist 3, Bernie at 5:15 PM.** At fifteen, Bernie was the one who carried Mrs. Albright's Sunday letters to the post office. "Thirty-seven years, and I still don't know whose hand I was mailing." She tells you plainly what to trust: "I write my notes in my hand, baby. Not in yours." (If you were out, a plate waits on the porch instead.)

**Tyler.** The man in the suit (the Gentleman, the Second Shift's first form) wore a Gas-N-Go name tag. If the copy's accuracy is low, the tag was on the wrong side.

**Monday night.** A porch bucket where an Open Mouth looks up out of the water. Tip it out and the water lands a long time after it should. Note 14 inside the door at 9:00 PM. At 10:45 PM, a knock: three, then three. Bernie's knock is three, then two. Don't answer.

**The Thin Point (11:40 PM).** The radio says your name half a second late. A pale light waits at the edge of the yard, or at the gate if you followed it Saturday. Bernie calls; what she says depends on `ruthPushed` and `arguedFigure`. Then: chunk-chunk from the porch, dead air, and the straws counted. If the Rider got in on Saturday (`riderIn`), the counting is inside the room. Boone's line changes with whether he "looked fine" or "looked off", and with `neverLot`. Variant: you are at the lot, and CAM 2 and CAM 4 show it. The last stills are grayscale: your door; the rack (the card reads IN 12:00 AM TUE, and Albright's slot is empty); the broom, moved. Then the card: **SHIFTS KEPT — 7. You worked five.** Two nights were kept for you, by something that knows how you work when you're tired. END OF ACT II. Act III begins Tuesday, Nov 1.

**Handoff to Act III.** The Thin Point writes an `act3` record into the save: day `tue`, the Act II flags (riderIn, sawFigure, sawRack, arguedFigure, followedPlatEye, ruthPushed, triedDig, lukeCall, readLetter), debt, notes, copy accuracy, whether the cliff found you at the house or the lot, whether Bernie came Monday, and whether you heard the knock. Act III opens on Tuesday, Nov 1. Your card already reads IN 12:00 AM TUE. Albright's slot is empty. Two shifts were kept in your name, and payroll has already cut the check for them. Whether you cash it is the first thing Act III asks.

**Gated history.** H5 and H6 are approved and in the game. H7 (the folder, note 12) and H8 (Bernie's creek card) were approved by Bobby on Dec 14, 2026 and are now final canon, shown in the game as written above.

## What I added (new vs. `docs/ACT2.md`)
Kept: title, dates, logline, every role, location, creature rule, system, all six beats, the seven set pieces, their notes (7, 8, 9, 10, 12) and radio lines, all branches, carry-over and build notes. New: Act I section structure; timed beats; town roster; Rev. Odom, Loretta Gaines, June Bug Pike, Mabel on screen; homecoming Sunday; pre-stamped weekend slots; one spare name tag; an unnamed 1967 diner photo (no name until Act III); notes 11, 13, 14; H5–H8; scripted cliffhanger and variants; Act III Coming Soon and hooks; debt and save flags; Albright's card as an unclosed 1968 line, not Earl's job. Later fixes: Monday is a town holiday (diner closed), not a special family-shift rule.
