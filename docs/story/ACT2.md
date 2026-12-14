# Act II — "The Weekend Off" (Sat Oct 29 – Mon Oct 31, 2005)

**Status:** built and live (Act II complete Dec 14, 2026). Part One (Saturday at the ridge) shipped Dec 7, 2026 (PR #4); the rest (M3–M8) shipped Dec 14, 2026 (PRs #5–#11). **Spoiler warning:** every twist is in this file.

**Logline.** You kept the week. The shift noticed. The weekend is yours, and someone is still behind the counter. Halloween 2005 falls on a Monday and the town already treats it like part of the weekend: schools closed, the diner dark, no clerk scheduled. You are off the clock. The Hollow is not.

## 1. Act II at a glance

| | |
|---|---|
| Dates | Sat Oct 29, Sun Oct 30, Mon Oct 31 (Halloween), 2005. Day 8:00 AM–6:00 PM, night after. The game clock runs through the nights; sleep is optional. |
| Where you play | The ridge house (your home), the ridge road, Main Street (open 7:00 AM–5:30 PM), Miss Dess's diner (Thu–Sun 7–3), Mt. Zion (church, lot, lawn), the creek trail and the 1847 foundation (Sunday from 8 PM), and the station lot at night. See [LOCATIONS.md](LOCATIONS.md). |
| Who you meet | Bernie, Boone (in person for the first time), Tyler, Andre, Loretta, June Bug, Dess, Earl and Mabel, DeMarcus, Diane, Rev. Odom, Deacon Alvin, Tamika, Mother Ruth, Brother Harold, LaShonda, Otis, Toby, Mr. Luke (phone), Dale. See [CHARACTERS.md](CHARACTERS.md). |
| Systems | Weekend schedule, optional sleep, home routines (broom, porch light, salt, fed), the **record book** (debt as a number), copy accuracy from Act I, the "talk" system with two-button choices, sunlight/day sky, saved flags. |
| Cliffhanger | **THE THIN POINT**, Monday 11:40 PM, ending on "SHIFTS KEPT — 7. You worked five." and the END OF ACT II card. |
| Handoff | An `act3` record in the save; Act III begins Tuesday Nov 1 with your card already stamped IN 12:00 AM TUE. |

### Build history (all times US Eastern)

| Milestone | What | Date | PR / merge | Production deploy (Vercel project hollowcreek) |
|---|---|---|---|---|
| M1–M2 | Weekend shell, ridge house, ridge road, the lot at night, three Saturday-night paths, ALREADY IN | Dec 7, 2026 | PR #4, 4d989c3 (merged ~5:13 AM) | — |
| M3 | Main Street Saturday daytime, Boone/Tyler/Loretta/June Bug/Andre, talk system, restroom fix | Dec 14 | PR #5, 1636336 (~9:57 AM) | dpl_8QKP261uZA8YtaWEa7Cbrok2udyP (rollback dpl_AaYUk1vhrs1boUaH8eiuJmXBm2TZ) |
| M4 | Miss Dess's diner, seated NPCs, lot shader prewarm | Dec 14 | PR #6, 90fad42 (~11:17 AM) | dpl_Gq4wrFrA2PpRJnKvv4tiPnEqCwqs |
| M5 | Sunday at Mt. Zion: sanctuary, instanced choir, service, hymn bed | Dec 14 | PR #7, 9ac0d71 (~12:41 PM) | dpl_4ezVnnDC1qtiRneJT8BiA7X5Nn4m |
| M6 | Sunday night: creek, 1847 foundation, Open Mouths, shovel, Bernie at 9:30, H5/H6 approved, "EST. 1867" | Dec 14 | PR #8, 172258d (~1:14 PM) | dpl_uFhNpskxzxunMMJGkzGhG1xHUSZ5 |
| M7 | Halloween Monday, the three twists, THE THIN POINT, END OF ACT II | Dec 14 | PR #9, 98a97b9 (~2:00 PM) | dpl_57CiiKkvN7NmYi3Pw7QbGtPcCnfx |
| M8 | Polish, perf, full QA, CREDITS, docs | Dec 14 | PR #10, 431fc3d (~2:31 PM; merged but not deployed: the upload approval expired) | — |
| M8 ship + H7/H8 final | Shipped M8 plus the approved H7/H8 | Dec 14 | PR #11, 9554e87 (~3:08 PM) | dpl_DPc3cjBUkvDUo6TEhDRRHGeZzUVq (rollback dpl_57CiiKkvN7NmYi3Pw7QbGtPcCnfx) |

## 2. The weekend as built, hour by hour

Times are in-game clock times. "Flag" names are the save flags (see section 5).

### Saturday, October 29 — "The Porch"

- **8:10 AM, the ridge house.** After the Act I cliffhanger and the WEEKEND card, you wake at the ridge house. The broom is by the door, straws up. Bernie's foil plate on the table: *"Biscuits, sausage, grits. Still warm."* Eat it (+6 Sanity, `fed`) or "eat Bernie's plate anyway" later. **Note 7** on the table. Radio 8:15 (101.3): the football recap, the Hornets won; under the bed, "something else: still on the clock."
- **Main Street (7:00 AM–5:30 PM):** a dirt turn-off on the ridge road, a "MAIN ST" signpost. Six storefronts with painted signs: Sheriff's Office, U.S. Post Office, Pike's Grocery, Miss Dess's, Feed & Seed, Leon's Barber. Boone's cruiser and two other cars are parked out front; Andre Whitfield's porch has a radio; church sign, bench, lamps. Door toasts: Sheriff's office "Locked. Boone does his Saturdays out on the steps." (once he has left: "Locked. A card in the glass: CALL 911 OR WAIT ON THE STEPS."); Post office "SATURDAY 9 TO 3. The lobby is dark." (when Loretta is out: "Loretta is right there at the door."); Pike's Grocery "Closed. A sign: BACK 7 A.M." (while June Bug is out: "June Bug runs it from the sidewalk on Saturdays. Ask him."); Feed & Seed "CLOSED SATURDAY AFTERNOONS. Seed corn is in."; Leon's Barber "BACK AT 1. The chair is empty."; the diner jukebox "OUT OF ORDER. A dime taped to the glass, and somebody's initials."
- **8:00–10:00 AM Sheriff Ray Boone** on the office stoop with a paper cup (tan uniform, campaign hat, star, glasses). "You're the Route 9 clerk. Anything worth writing down?" Whatever you answer: "Didn't think so." (If you let a monster sit down Friday: "Heard you let somebody sit down Friday.") At ten he drops the cup and drives away. **9:00 Tyler** walks up: "Man in a suit come by your place? Not the station. Your place."
- **Loretta Gaines (post office), after 11:30:** an envelope "addressed to the station, but it says your name. Came Friday." Inside: one **spare name tag** you did not order. **June Bug Pike (grocery)** sells salt ("Halloween's Monday"). **Andre** talks football and porch stories. A sweet potato on a tin plate at the foot of the cedar: "Grandmama's rule."
- **Miss Dess's diner, 7–3:** Dess, Earl and Mabel in a booth, DeMarcus Peck on a stool (the Hornets won), Diane Coleman in a booth (off a double). Menu (painted): fried fish plate 4.95, smothered chops 5.75, greens · yams · mac 1.50, cornbread .75, sweet tea · coffee .90, peach cobbler 1.95. Eat once: the fade, +25 minutes, +6 Sanity (once, `dinerFed`), and the ticket (**note 8**): *"Paid. You look tired, baby. Come by before I close."* in Dess's hand. The **1967 staff photo** behind the register: an older waitress in a white apron beside a young Dess; no names on the back; asked who: "Somebody who used to work here. Eat your fish." At 3:00 PM Dess flips the sign: "Check your door."
- **1:00 PM, the station by day:** Dale at the register. The rack: Albright **OUT**, your Friday **IN 5:58 AM**, and **Saturday and Sunday already stamped IN 10:00 PM** in the clock's ink (`sawRack`). Dale: "Night got covered." By whom? "It got covered. Leave it."
- **5:30 PM** Main Street rolls up and you are sent home; the porch light must be on by 5:30 (`porchLight`).
- **Saturday night, three paths (any order):**
  - *Sleep.* 2:10 AM the Rider tests the house (weight on the chest, a short breath, straws counted on the porch). **Broom up:** the count runs long; you wake at 2:40 grey but whole (−4 Sanity). **Broom down:** it gets in easier; you come to under the canopy, the hours gone (`riderIn`, about −12 Sanity, debt +1.5, QA read sanity 86).
  - *The ridge road, after 11:30.* "In the ditch, something on two legs keeps your pace. One pale eye, where a porch light would catch it." Follow it: `followedPlatEye` and the lot. Refuse and walk home: it stops.
  - *The lot.* The canopy on, the front unlocked. "Through the glass: a clerk in your uniform. Cooler faced. Till counted twice. It does not lunge." (The design says Red Mooney and Sol Reyes buy from the Second Shift and don't look twice; that cameo is design-only and is not found in the Act II code.) CAM 2 holds on the register; "the face on the tape is yours. The picture is a half-second late." The time clock takes your card and gives it back: **ALREADY IN.** **Note 9** on the counter: *"SHIFTS KEPT. WEEKEND COVERED."* Speak to it and it answers only *"Count the till twice."* (`arguedFigure`, −8 Sanity, debt +0.5; with low copy accuracy: "Count the till twice. The drawer was already open. The name tag is on the wrong side.")
  - All three paths end on the Saturday card, and (as of M5) continue into Sunday morning.

### Sunday, October 30 — "Church and the Quilt" and "The Creek"

- **Morning:** first hard frost on the ridge. 9:00 AM Andre leaves a pie plate at the tree line ("Grandmama's rule."). The porch radio and the car radio carry 1170 gospel.
- **Mt. Zion homecoming, 11:00 AM.** The church is a white clapboard building with a steeple, cars on the grass, hats, an organ warming up, folding tables on the east lawn under foil. The sign now reads **EST. 1867**. Interior: lot, covered-dish lawn, steps, vestibule, a sanctuary with pews, pulpit, choir loft, windows, organ and piano; a 14-singer instanced choir in robes and a congregation. The service: the organ, a call to worship from Deacon Alvin, the hymn **"Cool Water"** (a recorded hymn bed, assets/audio/mtzion-hymn.mp3, ElevenLabs Music, 270 KB) with Tamika directing — "the verses everyone knows, and they stop where everyone stops" — welcome home, Rev. Odom's sermon (five captions, in the appendix), the benediction. Attending: +3 Sanity ("Everybody out to the lawn."). If the debt is 2 or more, the 1170 broadcast of the service drops out and returns with "the hymn is still the hymn".
- **After the service:** Tamika's covered-dish plate (macaroni, greens, pound cake; +6 Sanity); Earl will sit with you if you sit ("Some names you don't say on a Sunday afternoon to somebody new. Ask me when you've been here a winter.") and gives **note 10** on the back of a homecoming program: *"I told you not to argue with it. I didn't say don't look. Looking is how you know to go home."* Deacon Alvin greets, then changes the subject. **Mother Ruth** on a folding chair with a bag at her feet: ask once ("It isn't for today."), ask again (she closes the bag), a third push is `ruthPushed`: she goes inside and the path stays closed until Act III. If not pushed, she says **H6** as she leaves. Brother Harold and LaShonda Tillman (the baby is better) are in the crowd; Andre's pie plate; the printed program shows the **H5** history page ("Our History").
- **Sunday night, 8:00 PM onward — the creek trail** (a footpath into the trees off the ridge road). Frost on everything except a long low rectangle of fieldstone: the **1847 church foundation**: a doorsill worn hollow by feet, a chimney stump black on the inside, warm ground inside the walls "warm like a hand that just let go of yours," a square nail in the sill, and along the back wall **eleven bare places** the frost will not take. The creek is black, quick and shallow. Stay about 90 seconds and the **Open Mouths** show: first in the puddles (shoulders, a head, a mouth open and the creek's sound going into it), then a row of them in the creek, faces up like people looking at a burning ceiling; none move toward you; they take the sound of the night (−5 Sanity once; the master mix ducks). A shovel leans on the old mill stone: pick it up and put it to the frost line (`triedDig`): everything goes silent and "under the dirt, slow and very large, something breathes out. The handle is warm where you hold it. You did not warm it." (−15 Sanity, debt +1.) **Bernie at 9:30 PM** with a flashlight takes the shovel without looking at it. Her lines: *"Those are our people. Don't thank it. Don't dig."*, **H8**, *"Thirty-seven years it sat there. And it went OUT the week you came."*, *"Don't look back at the water. It isn't rude. They know."*
- **Home:** **note 11**, inside your door from 6:00 PM, in your own handwriting: *"Got home fine. Broom's up."* with a time on it, **6:02 AM**, a time that has not happened yet (−4 Sanity when read). Porch radio, 1170 gospel hour: a hum of many closed-mouth voices under the carrier; the song stops for it, then comes back whole at exactly the right place, "as if it waited."
- **The station, Sunday night:** the glass line: "the clerk is doing your Sunday... It has learned what you do when you are tired." CAM 4 LOW GROUND breathes (the timestamp is a half-second behind the wall clock). The clock again says ALREADY IN.
- **End of Sunday:** you may sleep from 9:00 PM. At 2:00 AM the day ends wherever you are: "You don't remember walking home" (−5 Sanity); the broom is up when you get there.

### Monday, October 31 — Halloween — "The Porch Bucket" and "The Thin Point"

- **8:10 AM** the ridge house. Fog came up in the night and did not go back down. A leftover plate (+6 Sanity). The house phone (on a stand with a collider) and an answering machine.
- **Main Street, Halloween:** porch lights on in broad daylight, pumpkins on every step, candy bowls on folding chairs and **beside every bowl a saucer of salt**. Nobody mentions the salt. Miss Dess's is dark. Boone's **folder** on the sheriff's window ledge (see Twist 1). Boone on his step with a paper cup, watching the fog: "That folder on the ledge is for whoever reads it. I didn't leave it for you. I didn't not." and "I don't write Halloween reports."; and: "I knew one of the seven. I was twenty-six. Nobody wrote that one down either." Tyler, low, with his back to his uncle: "I seen him. The man in the suit. Daylight. Outside the post office." — wearing a Gas-N-Go name tag, "pinned on the wrong side" if your copy accuracy is low. Later: "Uncle Ray says go home. I'm going to do something. I don't know what yet." Loretta, Otis (trunk-or-treat: "Kids go home at dark. Older than me."), Tamika have Monday lines.
- **12:04 PM — Mr. Luke's call** (or the answering-machine message if you're out). Twist 2.
- **Trunk-or-treat, 2:30–5:30 PM, Mt. Zion lot:** trunks dressed up with crepe paper, a cardboard coffin, a pirate flag; kids with pillowcases; coffee and Sunday's cake, not a diner service. The grown-ups stand in a loose ring talking and laughing **facing out, toward the road**. Toby Meeks in his mask with his aunt.
- **5:15 PM — Bernie at your door** (lines h1–h6; h3 needs note 11 and h4 needs the letter) with baked chicken, rice, a biscuit and a salt packet: "Stay in tonight, baby. It's a thin one. Put a line at *your* back door." If you were out: a foil plate on the porch rail and a salt packet weighed under a stone; on the foil, in her hand: 5:15. Twist 3.
- **9:00 PM** **note 14** at the door: *"Don't open for my voice. Open for my knock. Three, then two."* (Pencil on the back of a church offering envelope, folded around a second salt packet.) The **porch bucket:** an Open Mouth looks up out of the rainwater, the porch goes quiet one sound at a time; tip it out (−3 Sanity) and the water lands a long time after it should. **10:45 PM** a knock at the front door: three, then three. Not Bernie's. (−4 Sanity.)
- **11:40 PM — THE THIN POINT** (section 4).

## 3. The three twists of Halloween Monday

1. **Mrs. Albright's letter (note 13), in Boone's folder.** Written in October 1969. After Dennis Albright vanished in October 1968, letters in his handwriting kept coming to his mother in Dayton every week until Christmas. The last one read *"Got home fine. Broom's up."* — the same sentence as your note 11. *"Dennis never in his life called that place home. And we never kept a broom by any door."* The copy has done this before: it writes home in the hand of the man it replaced. (Full letter in section 6.)
2. **Mr. Luke's payroll call (noon).** Payroll paid you for Saturday and Sunday nights, 10 to 6, and nobody scheduled you: "Nobody punched you but the clock." In 1968 "Daddy carried Dennis Albright on the books till Christmas. Paid him every Friday. Said you don't stop paying a thing that's still working your hours." The week they stopped paying, the letters stopped. **"Don't cash it. Put it in the record book and leave it there."** The Second Shift isn't haunting the station: it is employed there.
3. **Bernie at 5:15 PM (lines h1–h6).** If you read the letter (`readLetter`), Bernie says: *"You read that letter. I can see it on you. Every Sunday morning in '68 there was a letter on the counter. Stamped. Addressed to Dayton, in his hand. Somebody had to put them in the box. I was fifteen. I put them in the box. Thirty-seven years, and I still don't know whose hand I was mailing."* So the letters to Mrs. Albright were *written by the copy* and **mailed by fifteen-year-old Bernie**, who never knew whose hand it was. If you read note 11 (`note11`) and ask whether she left you a note: *"I write my notes in my hand, baby. Not in yours."* (log entry: "Bernie mailed Dennis Albright's letters in 1968.") Then: *"When I come back tonight I'll knock. Three, then two. Anything else, you don't open. Not if it calls your name. Not if it sounds like me."* **Source note:** docs/ACT2.md "As built" summarises this twist as Bernie carrying "Mrs. Albright's Sunday letters"; the code (data/town-npcs.json, `bernie_h` h4) says the letters were *Dennis's* letters addressed to Dayton in his hand. The code wording is recorded here as canon.

Also: **Tyler.** The man in the suit (the Gentleman, the Second Shift's first form) wore a Gas-N-Go name tag. If copy accuracy is low, the tag was on the wrong side.

## 4. THE THIN POINT, as built (js/town/late.js `cliffMonday()`)

About 90 seconds, skippable after the first viewing. Three screens of state: at the house (default), at the lot (if you went there Monday night), and every flag variant. Verbatim sequence:

1. **11:39–11:40 PM.** You lie down in your clothes and do not sleep. The radio (porch radio, or the station radio at the lot): *"1170 WGHC · NIGHT WATCH ...and that's your Halloween notices. Last one. If you're out on the low road tonight, turn back, [your name]."* The name arrives a beat after the rest. Caption: "Your name. Said a half-second after the rest of the sentence, as if someone had to look it up."
2. **11:52 PM, the pale light.** *House:* "At the far end of the ridge road, at eye height, a pale light holds still. One light. One eye." — or, if you followed the Plat-Eye Saturday (`followedPlatEye`): "At the gate, at eye height, a pale light holds still. You followed it on Saturday. Now it knows the way to your gate." *Lot:* "Out past the canopy, at the edge of the light, something pale holds still at eye height. It doesn't come closer. It doesn't have to." (If you followed it: "It is standing where the ridge road meets the lot. Where you turn every night to walk home.")
3. **11:58 PM, the phone (house).** Two rings. **Bernie, from the station landline** — *"Baby, you home?"* — "Yes ma'am." — *"Stay there. Don't open for my voice."* Over the line, the bell on the station door, then close to the receiver, in *your* voice: *"Evening, Miss Bernie."* She doesn't answer it. (If `arguedFigure`: your voice again, patient, the way you talk to regulars: *"Count the till twice."*) Bernie, away from the phone, to Dale: *"Say morning, then. Go on. Say it like you mean it."* Dale: *"...Morning."* Bernie, very quietly: *"It took the plate."* **If `ruthPushed`:** she only says "Baby, you home?" and the line clicks — "She hung up first. The dial tone sounds like it's coming from a long way down." **Lot variant:** instead of the phone, CAM 2 REGISTER (MON 10/31/2005 23:58): "The clerk at the register, in your uniform, wearing your face. On the monitor it is facing the door. In the room it is facing you." Then CAM 4 LOW GROUND (23:59): "And at the edge of the CAM 4 picture, a second figure in your uniform, walking up the ridge road toward your house. It doesn't hurry. It knows where the key isn't."
4. **12:00 AM Tue Nov 1.** *(House:)* "Over the line, from the station's back hall: *chunk-chunk*. The time clock. Then the line goes dead." *(Lot:)* "From the back hall, where you are not standing: *chunk-chunk*." Dead air on every radio for about four seconds. Then: "Out on the porch, slow and careful, the sound of straws being counted. It takes a long time. It is a long count." (Broom was up; if it was down: "It doesn't take long.") **If `riderIn`:** "The sound of straws being counted. Not on the porch this time. In the room with you."
5. **The second ring — Sheriff Boone.** (If you were never at the lot: "Route 9. This the night clerk? Good. Good, you're there." else "This the night clerk?") *"...Tyler says he just bought coffee off you at the Route 9. Says you looked [fine / off]."* (fine if copy accuracy ≥ 0.5.) *"(A pause. The line hisses.) Where are you right now?"* You answer: home (the ridge house, the broom, the porch light) or the counter ("you are looking at the counter, and the clerk behind it, and it is looking back"). He: *"(He doesn't answer that.) Don't come down the low road tonight. I'll... I won't write it down."*
6. **Three grayscale stills.** (a) "The front door, unlocked. The canopy on. Someone is behind the counter, and the store is open." (b) **The rack:** your card stamped **IN 12:00 AM TUE**, a full shift early; Saturday and Sunday cards IN 10:00 PM; an empty slot: "Albright's card is gone from its slot. Not on the floor. Gone." (c) **The broom:** moved, set back down a hand's width off, straws up — "the way you put a thing back after you've counted it" (or, if you left it lying down: "standing by the door. Straws up. Somebody counted it, and set it right, and left it for you.").
7. **The record book.** *"Under DEBT, a new line, in your handwriting: SHIFTS KEPT — 7. You worked five."* Then the card **HOLLOW CREEK — END OF ACT II. Tuesday, you clock in anyway.**

After the card the **Act III Coming Soon screen** appears (BACK TO TITLE / REPLAY THE WEEKEND / REPLAY HALLOWEEN). Continue on the title after Act II is finished opens this screen, not the Act I save.

Unresolved on purpose: what the figure is; whether it took Albright's slot; what Dale sees; the seventh name; what "the count" includes.

## 5. Flags, debt, notes and carry-over

**Habit flags (the "routines")**: `broomByDoor` (straws up at home at 6:00 AM), `porchLight` (on by 5:30 PM), `saltLine`, `fed` per day (sat/sun/mon). **Story flags** (`act2.flags`): `riderIn`, `riderSeen`, `sawFigure`, `sawRack`, `arguedFigure`, `followedPlatEye`, `ruthPushed`, `triedDig`, `lukeCall`, `readLetter`, `act2Complete`, `partOne`, `cliffSeen`. **Town flags** (`act2.town`, e.g.): `metBoone`, `envelope` (spare name tag), `salt` (bought at Pike's), `sawPhoto`/`askedPhoto`, `attendedService`, `tamikaPlate`, `ruthAsked1`, `bernieMet`, `pieSet`, `dinerFed`, `plateEaten`.

**Debt** (record book shows it as a number, 0..6 in Act II): +0.5 per broken home routine per day; +0.5 arguing with the figure; +1 digging; +0.5 the low road after dark; −0.25 per fully kept day. At 6 or more, CAM 2 shows DVR face-lag if you visit the lot. Copy accuracy (carried from Act I) lowers by 0.1 for each broken Saturday routine and sets the copy's chore order and the wording of "Count the till twice." (js/town/schedule.js: ≥ 0.66 full chore list; < 0.66 the cooler is late; < 0.4 the list is dropped, till line "Count the till twice. The drawer was already open.")

**The record book (house)** lists: Broom by the door (STRAWS UP / DOWN), Porch light (ON / OFF), Salt line (LAID), Fed Saturday / Sunday, Notes, the Envelope (one spare name tag. You did not order it.), Salt from Pike's (one box. Back door, not the front.), Miss Dess's (ate; the ticket said Paid.), the 1967 photo ("Somebody who used to work here." / no names), Mt. Zion at 11:00 ("sat through the service. The choir sang the verses everyone knows."), Earl ("Looking is how you know to go home."), Mother Ruth's bag ("It isn't for today." / "you pushed. She went inside."), and DEBT.

**Notes (continuing Act I's numbering):**

| # | Where / when | Exact text |
|---|---|---|
| 7 | Sat, ridge-house table (Bernie) | "Broom stays straws-up here too. Eat something. Don't walk the low road after dark unless you have to. — B." |
| 8 | Sat, Dess's ticket | "Paid. You look tired, baby. Come by before I close." |
| 9 | Sat night, station counter, unsigned | "SHIFTS KEPT. WEEKEND COVERED." |
| 10 | Sun, Earl, on the back of a homecoming program | "I told you not to argue with it. I didn't say don't look. Looking is how you know to go home." (pencil, a carpenter's pencil; "He pushed it across the table and went back to his plate.") |
| 11 | Sun night, inside your door | "Got home fine. Broom's up." (your handwriting; 6:02 AM; a page off the station's receipt pad, folded once) |
| 12 | Mon, Boone's folder | A yellow slip on a paper clip: "See 1853." — J.B.T. Plus a photocopied ledger page too gray to read, one line underlined twice; in the margin, in 1968 pencil: "See 1853." H7 (below) is the page. |
| 13 | Mon, folder, typed on onionskin, Dayton postmark Oct 1969, stamped NO REPLY | "Dear Sheriff, I am writing again about my son Dennis. It has been a year this month. Your office wrote me that he 'left the area' and that his automobile was moved from the filling station at Christmas. I want to ask you one thing that nobody will answer. His letters did not stop when he did. They came every week through Christmas, the same as always: his hand, his way of making a capital D. They said he was fine. They said the shifts were kept. The last one said only, Got home fine. Broom's up. Sheriff, Dennis never in his life called that place home. And we never kept a broom by any door. I am not a foolish woman. I would like to know who was writing to me. — Mrs. F. Albright, Dayton, O." |
| 14 | Mon 9:00 PM, the porch rail (Bernie) | "Don't open for my voice. Open for my knock. Three, then two." |

**Radio, as built (Act II):** Sat 8:15 AM 101.3 Big Reg football recap (Hornets won; "still on the clock" under it); Sat diner 96.9 WSOL Mr. Cleo (lunch hour, "Quiet storm comes later tonight"); Sat porch radio at Andre's: "Hornets twenty-one, Eagles fourteen, and that's your Friday. Trick-or-treat on Main is Monday, four to six. Porch lights on if you're giving."; County dispatch: "County, nothing on Route 9. ... Nothing on the night shift, either. Ten-four."; Sun 11:00 1170 WGHC live from Mt. Zion A.M.E., homecoming Sunday, "Sister Tamika and the Mt. Zion Choir with 'Cool Water'" (with the signal drop variant); Sun evening 1170: "a preacher from Augusta, a long way off, reading the names of the sick and shut-in. He takes his time with every one."; Sun night 1170 gospel hour (the hum); Mon day 101.3 Big Reg: "Halloween Monday, no school, y'all! Trick-or-treat on Main is four to six, porch lights on if you're giving. And the county asks you keep the little ones off Pratt Mill Road. Don't ask me why. I just read what they hand me."; Mon night 1170 Night Watch: "A few Halloween notices. Mt. Zion thanks everybody who came out to the trunk-or-treat. Found in the church lot: one child's mask, a white rabbit; Otis Lang has it. Pratt Mill Road is closed below the bridge until morning. The low ground is thin tonight, folks. Keep your lights on and your doors the way your mama kept them."

**The slavery-era history texts, final canon (approved by Bobby):**
- **H5** (approved Dec 14, 2026; Mt. Zion homecoming program, "Our History"): *"Mt. Zion was gathered in 1867 by freedpeople on the ridge. Before that our people were made to sit in the back of the church by the water, and some were laid down below it. When that church burned in October 1847, nobody built by the water again. We came up the hill. We did not forget the way down."*
- **H6** (approved; Mother Ruth, only if not `ruthPushed`, as she leaves): *"My grandmother said they sang going down to the water so the names wouldn't go in by themselves. That's what the other verses are. You don't sing them for company."*
- **H7** (approved Dec 14; the copied 1853 ledger page in Boone's folder): *"Ground below the mill road closed to burial by order of the court. The old ground of Pratt's people let lie as it is. No count was made."*
- **H8** (approved Dec 14; Bernie at the foundation): *"Granddaddy Silas said the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."*

## 6. Hooks into Act III

Boone said he wouldn't write it down and will be asked to; Judith's folder ("See 1853", "No count was made", Mrs. Albright's unanswered letter); Mother Ruth's register and quilt (if not pushed); the unnamed waitress in the 1967 photo; "Cool Water" has verses that are names; the warm ground below the line and the shovel; Tyler saw the man in the suit and wants to do something; Albright's card is gone; your own handwriting on a note you did not write. The Act III Coming Soon copy (as built, index.html `act3-soon`):

> **BOBBYBANGERR PRESENTS — HOLLOW CREEK — ACT III: BELOW THE LINE** · "The weekend was covered. Tuesday, you clock in anyway."
> **BACK ON THE CLOCK** — Four nights. The counter isn't empty when you get there. · **THE PAPER** — Written down in 1853. Scratched out in 1968. · **THE LINE** — There is a line on the old map. You will stand at it. · **THE COUNT** — It's still counting. It's started to count you.
> COMING SOON · Your save and your habits will carry over. · BACK TO TITLE · REPLAY THE WEEKEND · REPLAY HALLOWEEN · © 2026 BOBBYBANGERR

**The `act3` handoff record** (written into the Act II ledger `d.act2.act3` at the end): start 2005-11-01, day tue, clerkCardIn "12:00 AM TUE", albrightCard "gone", cliffAt (house or lot), debt, copyAccuracy, notes, flags (riderIn, sawFigure, sawRack, arguedFigure, followedPlatEye, ruthPushed, triedDig, lukeCall, readLetter), slept, fed, bernieMon (met Bernie Monday), knockHeard.

## 7. Act II design bible (verbatim snapshot of docs/ACT2.md)

The planning document, plus its "As built: canon added in M6–M7" section. Where the as-built sections above and this snapshot differ (for instance the Thin Point's Boone line, the trunk-or-treat time, the pew and choir counts), the sections above win.


> **Snapshot of docs/ACT2.md as of main 97337e7 (Dec 14, 2026).** Headings below are demoted one level.

## HOLLOW CREEK — story bible (Act II)

This is the Act II story bible for Hollow Creek: the weekend, the town, the Second Shift, and the Halloween-night cliffhanger. It expands `docs/ACT2.md` to the grain of `docs/STORY.md`. Decisions in that plan are kept; new detail is listed under "What I added". Built and playable: Act II is complete in the game as of Dec 14, 2026 (see "As built" below).

---

## HOLLOW CREEK — ACT II: "THE WEEKEND OFF" (Sat Oct 29 – Mon Oct 31, 2005)

Three days and nights, Friday dawn to Halloween night. **Logline:** You kept the week. The shift noticed. The weekend is yours, and someone is still behind the counter. No required shift Saturday or Sunday. Halloween 2005 falls on a Monday, and the town already treats that Monday like the weekend: schools closed, Miss Dess closed, no clerk scheduled. The player stays off the clock. The Hollow does not. Lore is LORE.md; mysteries stay open (§10).

### 0. Charter for the history (Act I §0 applies unchanged; Act II additions)
1. Daylight is ordinary (food, errands, church, football, porch talk). Dread lives at the edges: dusk road, creek, station glass.
2. Service and homecoming stay whole. No creature in the sanctuary or at the covered-dish tables.
3. The quilt and register are family memory, not puzzles; they stay closed. Pushing costs (`ruthPushed`).
4. Halloween is a children's holiday. Children are never monsters and never in danger on screen.
5. The unsung "Cool Water" verses are never performed in Act II. Review gate: every §7 text is shown to Bobby before it ships.

### 1. How the story is delivered
As Act I: no cutscenes except the skippable cliffhanger (§8). The broom at your door, a plate, a ticket, a church program, the payphone, the porch radio, the station glass, the rack. Data: `data/story2.json`, beats `{id, day, phase: day|night, time, place, kind: note|radio|npc|plate|sfx|card|cam|phone, text, once, req}`. Played by `js/story.js` via the `Schedule` (Fri dawn → "WEEKEND OFF" card → ridge house), `advance()`, `town.enter(place)` and `INTER`. Day 8:00 AM–6:00 PM, night 6:00 PM–6:00 AM, with "wait/sleep until" at the house. Hours: diner Thu–Sun 7–3; Sunday service 11:00; Boone on the steps 8–10 AM. All beats optional.

### 2. The cast this weekend (families unchanged from Act I §2)
**The player.** Each night chooses sleep, walk, visit, or the lot. Can argue with the figure; Earl's note said not to.
**Hargrove line.** *Miss Bernie* checks your broom, feeds you, warns you; won't dig. She said "Morning" to the figure once and will not pretend she didn't. *Dale* works the weekend day shift and says "Morning" to the figure without looking hard: habit, not cruelty — the first proof the Second Shift is accepted. *Earl Dukes*, porch or diner, talks around 1968, will not say the seventh name, repeats: "If it looks like you and you aren't, don't argue. Walk out the back." *Mabel* answers his door. *Mr. Luke*, phone only, checks the station didn't close.
**Mayfield line.** *Miss Dess* is the weekend table: "You eating? Check your door." *Deacon Alvin* greets Sunday and changes the subject. *Tamika*: choir, the covered dish, maybe a plate at your house. *Mother Ruth* will not show the register or the quilt this act: "It isn't for today."
**Boone line.** *Sheriff Ray Boone* is on screen as a person for the first time (office steps or diner counter): tired, courteous, short; complicit through what he doesn't write; full arc in Act III. *Tyler*, jumpier, still asks about a man in a suit, now in daylight. *Judith* is not on screen: a file, a stamp, "See 1853." *Andre Whitfield*, off duty on a porch, calls it folklore; keeps the town ordinary.
**The Gentleman / the Second Shift.** At the station after dark, on the cameras doing chores in order. Occupies the pattern; does not attack. Copy accuracy follows Act I's `copyAccuracy` and this weekend's habits.
**New minor townsfolk:** *Rev. Samuel Odom* (58, Mt. Zion pastor). *Loretta Gaines* (40s, post office; great-niece of Roy Lee Gaines, 1968 name 5). *Jerome "June Bug" Pike* (50s, grocery; nephew of Eugene Pike, name 6). Two or three lines and one errand each; texture, never exposition.

### 3. Town roster and weekend lot traffic (new ids; Act I ids reused where noted)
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

### 4. Day-by-day beat sheet
**D1 Sat Oct 29, day, clear and cold: "The Porch."** 8:10 Wake at the ridge house. The broom is already by the door, straws up (Bernie set it at dawn); note 7 on the table. 9:00 Sheriff's steps: Boone, in the body, a paper cup. "You're the Route 9 clerk. Anything worth writing down?" Whatever you say: "Didn't think so." Tyler, low: "Man in a suit come by your place? Not the station. Your place." 10:00 Diner. Dess: "You eating? Sit. Check your door when you get home." A 1967 staff photo hangs behind the register: an older waitress beside a young Dess. Asked who: "Somebody who used to work here. Eat your fish." 11:30 Post office: Loretta hands over a small envelope "addressed to the station, but it says your name. Came Friday." Inside: one spare name tag you did not order. 1:00 Station, day: Dale at the register. The rack: Albright **OUT**, your Friday **IN 5:58 AM**, and Saturday and Sunday slots already stamped **IN 10:00 PM** in the clock's ink (`sawRack`). Dale: "Night got covered." Asked by whom: "It got covered. Leave it." 5:30 Porch light (habit `porchLight`).
*Variants:* `bossServed` → Boone adds "Heard you let somebody sit down Friday." Low `copyAccuracy` → Dale hesitates before "covered".

**N1 Sat Oct 29, night, fog after 11: "Someone Kept the Shift."** First night off the clock. Three paths, any order. **Sleep:** 11:00 lights out. 2:10 the Rider tests the house: weight on the chest, short breath, straws counted on the porch. Broom up: the count runs long; you wake at 2:40 grey but whole (−4 Sanity). Broom down: it gets in easier; you wake at 5:50 (−12 Sanity, `riderIn`). It leaves before full light. **Ridge road,** after 11:30: a dog that walks like a person keeps pace in the ditch, one pale eye in the porch-light reflection. Following costs; refusing and walking home limits it (`followedPlatEye` if you follow). **The lot:** canopy on, front unlocked. Through the glass a clerk in your uniform works the register, chores in the right order, cooler faced, till counted twice. It does not lunge. Inside, CAM 2 holds on it; your face on the monitor is the figure's. The time clock refuses your card ("ALREADY IN"). Note 9 is on the counter. Speaking to it = `arguedFigure` (it answers only "Count the till twice"; −8 Sanity; debt +0.5).

**D2 Sun Oct 30, day, bright, first hard frost: "Church and the Quilt."** 9:00 Frost on the ridge. Andre sets a pie plate at the tree line: "Grandmama's rule." 11:00 Mt. Zion homecoming (the covered dish from Act I's N2 radio). Rev. Odom preaches; Tamika directs; the choir sings "Cool Water" in the verses everyone knows. 12:40 Deacon Alvin greets, then evades: asked about the canopy, "Did you get some of Tamika's macaroni?" 1:10 Mother Ruth on a folding chair, the older register in a bag at her feet. Ask: "It isn't for today." Ask again: she closes the bag. Push a third time: `ruthPushed`; she leaves; the path stays closed until Act III. 1:30 H5 (§7), the homecoming program's history page. 2:30 Earl will sit if you sit. He will not give the seventh name: "Some names you don't say on a Sunday afternoon to somebody new. Ask me when you've been here a winter." He gives note 10. 3:30 Bernie, if present, watched the door and the road the whole service, not the pulpit. "You slept?" (reacts to `riderIn`).

**N2 Sun Oct 30, night, frost then fog: "The Creek."** The margin is thinner. **The creek/foundation trail**, from 8:00 PM: the old foundation is warm; frost stops at a clean edge; fog moves like breath. Stay past 90 seconds by the water and Open Mouths show in the puddles first, then the creek: wet, partial, pulling sound down. They do not follow onto the ridge. Bernie, if she finds you (9:30, flashlight): "Those are our people. Don't thank it. Don't dig." then H8 (§7). A shovel leans on the old mill stone; picking it up = `triedDig`; the ground answers as dread only (sound drops, breath under the soil, Sanity −15) and Bernie takes the shovel. **The station:** the Second Shift is still working; CAM 4 shows the low ground breathing. **The house:** note 11 already inside the door. Porch radio, 1170 gospel hour: a hum under it; the song resumes whole.

**D3 Mon Oct 31, Halloween, fog that won't lift: "Halloween."** 9:00 Schools are closed; Main Street is porch decorations and candy bowls. Dess's is dark (Thu–Sun, as always). Toby Meeks in his mask with his aunt. 10:00 Sheriff's office: Boone left a folder on the window ledge. Inside, a page of Judith's ledger, note 12, and H7 (§7). The seventh name is still withheld. The house record book now shows **DEBT** as a number. Boone, at the door: "I don't write Halloween reports." Tyler: "I seen him. The man in the suit. Daylight. Outside the post office." 12:00 Mr. Luke calls the ridge house, checking the station didn't close; he does not ask you to work. 3:00 Trunk-or-treat in the Mt. Zion lot (coffee and leftover Sunday cake, not a diner service); Otis Lang hands out candy. 5:15 Bernie at your door with a plate and a salt packet: "Stay in tonight, baby. It's a thin one. Put a line at *your* back door."

**N3 Mon Oct 31, night: "The Thin Point."** No living clerk is scheduled. The player is still off the clock; going to the lot will not let you punch in. The Second Shift keeps the thin night so the margin does not break — the same weekend pattern, now at the annual thin point. Birthings already know your habits: a follow on the road you used all weekend; a Rider that knows whether the broom was moved; Open Mouths in any standing water, including the bucket on your porch. Stay in, go to the lot, or walk: all paths reach §8 by 11:40.

#### The 1968 clerk (Act II pieces)
Albright's yellowed card was never the timesheet a living clerk used after 1968. Silas, then Earl (1974–2003), then later night clerks — including the player — punched their own cards. Albright's stayed **IN** as an unclosed line in the Hollow's account, not as an open job. The Friday **OUT** did not hire the player; it closed that unfinished 1968 line because a living clerk had just kept a full week, so the account could move the open slot. Earl worked a real shift on a real card the whole time. The Second Shift keeps the margin lit when no living clerk is on the pattern; it never needed Albright's card to do Earl's job.
Pieces, in order: D1 the rack (Albright OUT; weekend slots pre-stamped) and the spare name tag; D2 Earl: "That old card wasn't anybody's timesheet. We had our own. His just never went out. Friday it did, and I don't like what that means." N2 Bernie: "I stood that counter in '68 when I was fifteen. Me and Luke. We used our own cards. His sat there IN until Friday." D3 a 1969 letter from Albright's mother in Dayton, stamped NO REPLY. Unresolved: where he went; who stamped the OUT; why the slot closed when the player's week was kept.

### 5. The plate, the table, the covered dish
**Sat:** Bernie's foil plate on the ridge-house table at 8:10 (biscuits, sausage, grits). **Sat/Sun:** Miss Dess's diner, open Thu–Sun (fried fish, smothered chops, greens, cornbread, sweet tea). **Sun:** homecoming covered dishes (Tamika's macaroni, someone's greens, pound cake); Tamika sends a plate home with you. **Mon:** diner closed; leftover Sunday plate at the house, then Bernie at 5:15 with baked chicken and the salt packet.
Gameplay: `fed` replaces `plateEaten` for the weekend. Eating once before dark each day: +6 Sanity, `fed[day]`. Skipping bumps Rider and Plat-Eye slightly. Bernie's arc: watchful → frightened, and she will not dress it up.

### 6. Haint blue, the broom, salt, found notes, radio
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

### 7. The slavery-era history (gated text; Bobby reviews before ship)
Delivered as documents and spoken memory, not a lecture. No depiction of violence, no reenactment, no visual of bodies.
- **H5 (D2, Mt. Zion homecoming program, "Our History"):** "Mt. Zion was gathered in 1867 by freedpeople on the ridge. Before that our people were made to sit in the back of the church by the water, and some were laid down below it. When that church burned in October 1847, nobody built by the water again. We came up the hill. We did not forget the way down."
- **H6 (D2, Mother Ruth, only if not `ruthPushed`, as she leaves):** "My grandmother said they sang going down to the water so the names wouldn't go in by themselves. That's what the other verses are. You don't sing them for company."
- **H7 (D3, Judith's folder, a copied 1853 ledger page):** "Ground below the mill road closed to burial by order of the court. The old ground of Pratt's people let lie as it is. No count was made." Judith's 1968 pencil in the margin: "See 1853."
- **H8 (N2, Bernie, at the foundation):** "Granddaddy Silas said the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."

### 8. The cliffhanger: Halloween night ("THE THIN POINT")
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

### 9. COMING SOON / NEXT UPDATE screen
Same lockup as Act I §9. **BOBBYBANGERR PRESENTS / HOLLOW CREEK / ACT III: BELOW THE LINE**
> The weekend was covered. Tuesday, you clock in anyway.
- **BACK ON THE CLOCK** — Four nights. The counter isn't empty when you get there.
- **THE PAPER** — Written down in 1853. Scratched out in 1968.
- **THE LINE** — There is a line on the old map. You will stand at it.
- **THE COUNT** — It's still counting. It's started to count you.
Footer: "COMING SOON" · "Your save and your habits will carry over." · `BACK TO TITLE` · `REPLAY THE WEEKEND`. "© 2026 BOBBYBANGERR". No names, no 1853 contents.

### 10. Hooks for the next update (Act III)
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

### 11. Systems, branches and build notes
**Systems (Phase 2 open area; first slices of Phase 3 town and Phase 4 carry-over):** `Schedule` weekend mode (Sat, Sun, and holiday Monday Oct 31); day/night phases; optional sleep (exhaustion costs; staying up costs Sanity and puts you on the 3 AM road); **The Records** (Act I ledger, debt, notes, `copyAccuracy` carry over; the house record book shows DEBT as a number; Forget me wipes it); home routines (`broomByDoor`, `fed`, `porchLight`, `saltLine`); short NPC visits; station visitable, no clock-in. **Debt:** +0.5 per broken home routine per day, +0.5 `arguedFigure`, +1 `triedDig`, +0.5 low road after dark, −0.25 per fully kept day; range 0..6 (≥6 DVR face-lag on CAM 2 if you visit the lot).
**Branches (texture, not the door):** kept → accurate copy, long Rider count, town knows you; broken → copy slightly wrong, faster Rider, a regular hesitates on your name, lot creatures; argue → no fight, Sanity cost; never visit at night → cliffhanger at the house; foundation → warning only, payoff Act III; force the quilt → closed until Act III.
**Save:** ledger, debt, notes 7–14, visits, `slept{sat,sun}`, `riderIn`, `sawFigure`, `sawRack`, `arguedFigure`, `followedPlatEye`, `ruthPushed`, `triedDig`, `fed`, `act2Complete`. Act III begins Tue Nov 1, 2005.
**Build notes (free tools only):** lot, road, short Main Street; ridge-house interior; diner; church steps and simple sanctuary; sheriff stoop and window; post office and grocery counters; woods trail. CC0-rig NPCs; daylight on the existing clock; Rider-at-home, Plat-Eye follow, Open Mouths, weekend Second Shift (reuse Act I clone staging). Boone needs a visible body. Same stack; existing licensed voices only.

---

### As built: canon added in M6–M7 (Dec 14, 2026)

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

### What I added (new vs. `docs/ACT2.md`)
Kept: title, dates, logline, every role, location, creature rule, system, all six beats, the seven set pieces, their notes (7, 8, 9, 10, 12) and radio lines, all branches, carry-over and build notes. New: Act I section structure; timed beats; town roster; Rev. Odom, Loretta Gaines, June Bug Pike, Mabel on screen; homecoming Sunday; pre-stamped weekend slots; one spare name tag; an unnamed 1967 diner photo (no name until Act III); notes 11, 13, 14; H5–H8; scripted cliffhanger and variants; Act III Coming Soon and hooks; debt and save flags; Albright's card as an unclosed 1968 line, not Earl's job. Later fixes: Monday is a town holiday (diner closed), not a special family-shift rule.


## 8. Appendix: the Act II script, verbatim from the data and code

Everything the game says in Act II that is data-driven or string-literal in code. Sources: data/story2.json, data/town-npcs.json, js/town/weekend.js, js/town/late.js and the painted signs. If a line is missing from the narrative above, it is here.

## story2.json — Saturday beats (Part One, data/story2.json)

Saturday, October 29, 2005. Day index 0.

| Id | Phase | Time | Place | Kind | Text (verbatim) |
|---|---|---|---|---|---|
| note7 | day | 08:10 | house | note | Broom stays straws-up here too. Eat something. Don't walk the low road after dark unless you have to. — B. |
| plate | day | 08:10 | house | plate | Biscuits, sausage, grits. Still warm. |
| porch | day | 17:30 | house | card | Porch light. On by 5:30, the way the ridge does it. |
| radio815 | day | 08:15 | house | radio | 101.3, the football recap. The Hornets won. Under the bed, something else: still on the clock. |
| sleep | night | 02:10 | house | card | Weight on the chest. A short breath. On the porch, the straws, counted. |
| sleepUp | night | 02:40 | house | card | The count runs long. You wake at 2:40, grey but whole. |
| sleepDown | night | 02:10 | house | card | The count is short. It gets in easier. You come to under the canopy. The hours are gone. |
| plat | night | 23:30 | road | card | In the ditch, something on two legs keeps your pace. One pale eye, where a porch light would catch it. |
| glass | night | 22:00 | lot | card | Through the glass: a clerk in your uniform. Cooler faced. Till counted twice. It does not lunge. |
| note9 | night | 22:00 | lot | note | SHIFTS KEPT. WEEKEND COVERED. |
| cam2 | night | 22:00 | lot | cam | CAM 2 holds on the register. The face on the tape is yours. The picture is a half-second late. |
| till | night | 22:00 | lot | npc | Count the till twice. |
| already | night | 22:00 | lot | card | ALREADY IN |

## data/town-npcs.json — townsfolk

> Act II M3 townsfolk for Main Street, Saturday Oct 29 2005. Coordinates are metres from the Main Street origin (x = 200). Minutes count from Saturday 00:00. Lines are captions (no new voice). 'after'/'before' gate by minute, 'req' by a town or act2 flag ('!' negates), 'once' plays a line one time, 'set' marks a flag, 'give' hands the player an item.

Times are game time (Sat/Sun/Mon). "once" = plays one time. "req" = needs a flag ("!" = must not have it). Variants replace the line when their flag is set.

### SHERIFF BOONE (`boone`, zone: main, present Sat 8:00 AM–10:00 AM)

- Leaves: {"kind":"car","car":"patrol","door":[-3.55,12.2]}
- **early** [before 9:00 AM, once]: "Morning." / "He blows across a paper cup and looks past you, down the street. "Little early for the county.""
- **d1** [after 9:00 AM, once]: "You're the Route 9 clerk. Anything worth writing down?"
  - Choices: [Nothing worth writing.] [Something came by the lot.] → reply: "Didn't think so."
  - Variant (req bossServed): "Heard you let somebody sit down Friday."
  - sets flag: `metBoone`
- **rep**: "Go on and sleep. It's Saturday."

### DEPUTY TYLER BOONE (`tyler`, zone: main, present Sat 9:00 AM–10:00 AM)

- Arrives: [-4.6,44]
- Leaves: {"kind":"walk","to":[-4.6,47]}
- **d1** [once]: "Tyler waits until his uncle looks away. Low: "Man in a suit come by your place? Not the station. Your place.""
  - Choices: [No.] [Not that I saw.] → reply: "Okay. Okay. If he does—" / "He glances at the sheriff. "Never mind.""
  - sets flag: `tylerAsked`
- **rep**: "Tyler keeps looking up the street, toward the post office."

### LORETTA GAINES (`loretta`, zone: main, present Sat 9:00 AM–3:00 PM)

- Arrives: [-6.25,22.5]
- Leaves: {"kind":"walk","to":[-6.3,22.5]}
- **early** [before 11:30 AM, req !envelope]: "Mail truck's late on Saturdays. Come back about half past eleven. I might have something for the station."
- **env** [after 11:30 AM, req !envelope, once]: "Hold on. This one's addressed to the station, but it says your name." / "She holds out a small envelope. "Came Friday.""
  - sets flag: `envelope`
  - gives: `"envelope"`
- **rep**: "Tell Miss Bernie I said hey."

### JUNE BUG PIKE (`junebug`, zone: main, present Sat 8:00 AM–6:00 PM)

- Leaves: {"kind":"walk","to":[-6,35]}
- **salt** [req !salt, random pick of 2]: "Salt? Box is thirty-nine cents. Halloween's Monday, you know."
  - Pick 1: "He bags it before you finish asking. "Back door. Not the front. Folks get that wrong.""
  - Pick 2: "Suit yourself. Monday comes either way."
  - Choices: [Buy the salt.] [Not today.]
- **rep**: "Halloween's Monday."

### ANDRE WHITFIELD (`andre`, zone: main, present Sat 8:00 AM–5:00 PM)

- Leaves: {"kind":"walk","to":[9,52]}
- **d1** [once]: "Big game Friday? Hornets won. Whole town was there but you." / "He turns the porch radio down a notch."
  - sets flag: `metAndre`
- **tyler** [req tylerAsked, once]: "Tyler on you about a man in a suit? Don't let him. That's porch talk. Old men and the radio."
- **rep**: "Off duty. Ask me Monday."

### Miss Dess (`dess`, zone: diner, present Sat and Sun 7:00 AM–3:00 PM, day "both")

- **d1** [once]: "You eating? Sit. There's a booth by the window." / "And check your door when you get home. I mean that."
- **who** [req sawPhoto, once, random pick of 2]: 
  - Pick 1: "Somebody who used to work here." / "Eat your fish."
  - Pick 2: "Mm-hm. Looking's free. Fish is four ninety-five."
  - Choices: [Who's in the picture behind the register?] [Nothing. Just looking.]
- **closing** [after 2:30 PM]: "Kitchen closes at three, baby. Last call on cobbler."
- **fed** [req dinerFed]: "You look better with something in you. Go on home before dark."
- **idle**: "Coffee's on. Holler if you need me."

### Earl (`earl`, zone: diner, present Sat 10:00 AM–3:00 PM, seated)

- **d1** [once]: "Route 9. You the one that kept the week." / "I worked a counter out that way. Long time ago." / "If it looks like you and you aren't, don't argue. Walk out the back."
  - log entry: "Earl, at the diner: \"If it looks like you and you aren't, don't argue. Walk out the back.\""
- **more** [once, random pick of 2]: 
  - Pick 1: "People. Good people." / "Not in here. Not over a plate."
  - Pick 2: "Back door. Not the front." / "Front door's for customers."
  - Choices: [Who else worked out there?] [Out the back?]
- **idle**: "If it looks like you and you aren't, don't argue. Walk out the back."

### Mabel (`mabel`, zone: diner, present Sat 10:00 AM–3:00 PM, seated)

- **d1** [once]: "Don't mind him. He tells that to the mailman." / "You're the station. Bernie talks about you. Eat something."
- **idle**: "He'll be on our porch after church tomorrow, if you want more of it." / "I'd rather you just ate."

### DeMarcus Peck (`demarcus`, zone: diner, present Sat 9:00 AM–1:00 PM, seated)

- **d1** [once]: "Twenty-one, fourteen! You hear it? Fourth quarter, sweep left, gone." / "That's my cousin. I'm telling everybody till Monday."
- **coffee** [once]: "You work that station? Out on 9?" / "Man. Y'all still got the burnt coffee or the real burnt coffee?"
- **idle**: "Hornets twenty-one. Say it with me."

### Diane Coleman (`diane`, zone: diner, present Sat 7:30 AM–2:00 PM, seated)

- **d1** [once]: "Sixteen hours at the county. Don't talk to me till this coffee's gone." / "...You're the Route 9 one. You look how I feel."
- **night** [once, random pick of 2]: 
  - Pick 1: "Nobody died. That's a good night." / "Go home and sleep, baby. Night people sleep in the daytime or not at all."
  - Pick 2: "Bless you."
  - Choices: [Long night?] [I'll let you eat.]
- **idle**: "Eat. Then sleep. That's nurse's orders."

### Brother Harold (`harold`, zone: church, present Sun 10:00 AM–1:00 PM, day "sun")

- Leaves: {"to":[1.7,6]}
- **d1** [once]: "Morning. Morning. Program's on the table, take one." / "You're the one up on the ridge. Welcome to Mt. Zion. Sit anywhere there's room, and if there isn't, somebody will make some."
  - log entry: "Brother Harold, at the door of Mt. Zion: \"Sit anywhere there's room.\""
- **idle** [before 11:00 AM]: "Eleven o'clock. Tamika starts on time and Reverend never ends on time."
- **idle2** [after 11:00 AM]: "Go on in, baby. They're singing."

### Tamika (`tamika`, zone: church, present Sun 10:40 AM–12:35 PM, day "sun")

- **busy**: "(Tamika has both hands up and does not look round.)"

### Rev. Odom (`odom`, zone: church, present Sun 10:50 AM–12:35 PM, day "sun")

- **pulpit**: "(Reverend Odom is in the pulpit. He finds you with his eyes and nods once.)"

### Rev. Odom (`odom_s`, zone: church, present Sun 12:40 PM–1:30 PM, day "sun")

- Leaves: {"to":[0.3,2]}
- **d1** [once]: "There you are. I saw you. I always see the new ones." / "Samuel Odom. Homecoming is for whoever comes home, and this morning that was you, too." / "Go eat. Tamika will be hurt if you don't."
  - log entry: "Rev. Odom, on the steps: \"Homecoming is for whoever comes home.\""
- **idle**: "Keep your door, and keep your people. That's the whole sermon, if you missed it."

### Deacon Alvin (`alvin`, zone: church, present Sun 12:40 PM–2:00 PM, day "sun")

- Leaves: {"to":[-0.4,2]}
- **d1** [once, random pick of 2]: "Alvin Mayfield. Deacon here since before Tamika was born, and she's my grandbaby, so that's a while." / "You're Bernie's new one, out at the station."
  - Pick 1: "(He looks at the tables a long second.)" / "Did you get some of Tamika's macaroni? Go on, before it's gone."
  - Pick 2: "Mm-hm. Eat something. That's an order from the deacon board."
  - Choices: [What's the canopy for, out there?] [Good to meet you, Deacon.]
  - log entry: "Deacon Alvin, asked about the canopy: \"Did you get some of Tamika's macaroni?\""
- **again** [req askedCanopy]: "Macaroni's on the first table. Greens are on the second. That's all I know about anything today."
- **idle**: "Macaroni's on the first table. Get some before the Atlanta cousins find it."

### Tamika (`tamika_t`, zone: church, present Sun 12:40 PM–3:30 PM, day "sun")

- Leaves: {"to":[6.5,2]}
- **plate** [once]: "You were at the back. I saw you. You didn't sing, but you didn't leave either, so that counts." / "Here. Macaroni, greens, pound cake. Don't argue. Bring the plate back whenever."
  - gives: `"plate"`
  - log entry: "Tamika fixed a plate: macaroni, greens, pound cake. \"Don't argue.\""
- **idle**: "Grandaddy Alvin will tell you he made the greens. He didn't."

### LaShonda (`lashonda`, zone: church, present Sun 12:40 PM–2:30 PM, day "sun")

- Leaves: {"to":[4,-6]}
- **d1** [once]: "LaShonda. LaShonda Tillman. I came by the station that Tuesday? With the medicine?" / "Baby's better. Fever broke Wednesday. My mama's got her today so I could come eat." / "Thank you. I don't think I said it."
  - log entry: "LaShonda, at the tables: \"Baby's better.\""
- **idle**: "Baby's better. That's all I wanted to tell you."

### Mother Ruth (`ruth`, zone: church, present Sun 1:10 PM–2:40 PM, day "sun", seated)

- Hidden if: "ruthPushed"
- **bye** [after 2:00 PM, req !ruthPushed, once]: "Go on home before the light goes, baby. Porch light on. I'll see you again."
  - log entry: "Mother Ruth, as the tables thinned: \"Go on home before the light goes.\""
  - (h) "h6"
- **r1** [req !ruthAsked1, random pick of 2]: "You're the one up on the ridge. Sit if you want. The chair's mine; the step is the Lord's."
  - Pick 1: "(Her hand goes flat on the bag.)" / "It isn't for today."
  - Pick 2: "Mm-hm. You eat yet? Go see Tamika."
  - Choices: [What's in the bag, Mother?] [Nice to meet you, Mother Ruth.]
- **r2** [req ruthAsked1&!ruthAsked2, random pick of 2]: "(She is watching the tables.)"
  - Pick 1: "(She draws the bag closed with both hands and sets it behind her heels.)" / "I said it isn't for today."
  - Pick 2: "Good. Some things keep."
  - Choices: [The bag. Please, Mother.] [All right. Not today.]
- **r3** [req ruthAsked2&!ruthPushed, random pick of 2]: "(The bag is closed. Her hands are on her knees.)"
  - Pick 1: "Then you'll need to want it a long time."
  - Pick 2: "That's a good child. Some things keep."
  - Choices: [I need to see what's in it.] [Leave it.]

### Earl (`earl_s`, zone: church, present Sun 2:30 PM–4:00 PM, day "sun", seated)

- **wait** [req !satTables]: "(Earl has a plate and an empty chair across from him. He looks at the chair, then at you.)"
- **n10** [req satTables, once, random pick of 2]: "Tamika don't skimp. Eat." / "That old card wasn't anybody's timesheet. We had our own. His just never went out. Friday it did, and I don't like what that means."
  - Pick 1: "Some names you don't say on a Sunday afternoon to somebody new." / "Ask me when you've been here a winter."
  - Pick 2: "That's the first smart thing you've said to me."
  - Choices: [Who was the seventh name?] [I'll let it be.]
  - gives: `"note10"`
  - log entry: "Earl, at the covered-dish table: he would not give the seventh name. He gave you a note."
- **idle**: "Looking is how you know to go home."

### Miss Bernie (`bernie_c`, zone: creek, present Sun 9:30 PM–2:00 AM (next day), day "sun", Bernie rig)

- Arrives: [0,-14.8]
- **c0** [req triedDig&!shovelTaken, once]: "(The flashlight finds the shovel, then your hands. It stays on your hands.)" / "Give me that." / "(She takes it and holds it out away from her body, like it might still be hot.)"
  - sets flag: `shovelTaken`
  - gives: `"shovel"`
- **c1** [once]: "Baby. Come up out of the frost. Come stand by me." / "Those are our people. Don't thank it. Don't dig."
- **c2** [once]: "(She looks at the foundation a long time. Whatever she was about to say, she keeps.)" / "Some of this I need to say right. Not tonight."
  - (h) "h8"
- **c3** [once]: "I stood that counter in '68 when I was fifteen. Me and Luke. We used our own cards. His sat there IN until Friday." / "Thirty-seven years it sat there. And it went OUT the week you came. I would like to know what it went out to."
  - Variant (req riderIn): "And you didn't sleep Saturday. Don't tell me you did. You've got the look."
- **c4** [once]: "Go on up to the house. Porch light. Broom. I'll stand right here till I see your light come on." / "Don't look back at the water. It isn't rude. They know."
  - log entry: "Miss Bernie found you at the creek with a flashlight. \"Those are our people. Don't thank it. Don't dig.\""
- **c5**: "Go on, baby. I'm right here."

### Sheriff Boone (`boone_m`, zone: main, present Mon 10:00 AM–12:00 PM, day "mon")

- **b1** [once, random pick of 2]: "(Boone is on the step with a paper cup, watching the fog like it owes him money.)" / "That folder on the ledge is for whoever reads it. I didn't leave it for you. I didn't not."
  - Pick 1: "I don't write Halloween reports." / "(He drinks his coffee.) I knew one of the seven, you know. On that list. Never mind which. I was twenty-six. Nobody wrote that one down either."
  - Pick 2: "Mm. Stay off Pratt Mill Road tonight."
  - Choices: [Anything worth writing down, Sheriff?] [Happy Halloween.]
  - log entry: "Sheriff Boone, on his step: \"I don't write Halloween reports.\""
- **b2**: "I don't write Halloween reports."

### Tyler (`tyler_m`, zone: main, present Mon 10:30 AM–12:00 PM, day "mon")

- **t1** [once]: "(Low, with his back to his uncle.) I seen him. The man in the suit. Daylight. Outside the post office."
  - Variant (req copyLow): "He had a name tag on. Gas-N-Go, like yours. Pinned on the wrong side."
  - Variant (req !copyLow): "He had one of y'all's name tags pinned on his suit. Gas-N-Go. I couldn't read the name. I didn't want to."
  - log entry: "Tyler saw the man in the suit in daylight, wearing a Gas-N-Go name tag."
- **t2**: "Uncle Ray says go home. I'm going to do something. I don't know what yet."

### Otis Lang (`otis`, zone: church, present Mon 2:30 PM–5:30 PM, day "mon")

- **o1** [once]: "Otis Lang. You'd be the clerk." / "Take a handful. Full-size. I don't believe in fun-size; life is fun-size enough." / "(He looks past you at the road, then back.) Kids go home at dark. That's the rule. Not my rule. It's older than me, and I'm old."
  - gives: `"candy"`
- **o2**: "Go on, take another. Then get yourself home before the light goes."

### Tamika (`tamika_m`, zone: church, present Mon 2:30 PM–5:30 PM, day "mon")

- **m1** [once]: "Coffee's hot, cake's from yesterday. Pound cake is better the second day. It's the only thing that is."
  - Variant (req triedDig): "(She looks at your hands a second too long.) Bernie says you went down to the creek last night. ...Wash your hands before you eat, baby."
  - gives: `"cake"`
- **m2**: "Get on home before dark, now. Porch light."

### Miss Bernie (`bernie_h`, zone: house, present Mon 5:15 PM–7:00 PM, day "mon", Bernie rig)

- Arrives: [0,14.2]
- **h1** [once]: "(Bernie, on your porch, with a foil plate and her purse on her arm.)" / "Baked chicken. Don't argue with me."
  - gives: `"plate-mon"`
- **h2** [once]: "(She takes your hand, presses a salt packet into it and closes your fingers over it.)" / "Stay in tonight, baby. It's a thin one. Put a line at your back door."
  - gives: `"saltpack"`
- **h3** [req note11, once, random pick of 2]: "(She looks at you the way she looks at the canopy when it flickers.)"
  - Pick 1: "(She looks at your hands, not your face.)" / "I write my notes in my hand, baby. Not in yours."
  - Pick 2: "Good."
  - Choices: [Did you leave me a note last night?] [Yes ma'am.]
- **h4** [req readLetter, once]: "You read that letter. I can see it on you." / "Every Sunday morning in '68 there was a letter on the counter. Stamped. Addressed to Dayton, in his hand. Somebody had to put them in the box." / "I was fifteen. I put them in the box." / "Thirty-seven years, and I still don't know whose hand I was mailing."
  - log entry: "Bernie mailed Dennis Albright's letters in 1968. \"I still don't know whose hand I was mailing.\""
- **h5** [once]: "When I come back tonight I'll knock. Three, then two. Anything else, you don't open. Not if it calls your name. Not if it sounds like me."
  - log entry: "Bernie came at 5:15 with a plate and a salt packet. \"Stay in tonight, baby. It's a thin one.\""
- **h6**: "Go on in. Line at the back door. I'll see you in the morning, Lord willing."

## Town radios

- **andre** — 101.3 BIG REG: "Hornets twenty-one, Eagles fourteen, and that's your Friday. Trick-or-treat on Main is Monday, four to six. Porch lights on if you're giving."
- **patrol** — COUNTY DISPATCH: "County, nothing on Route 9. ... Nothing on the night shift, either. Ten-four."
- **diner** — 96.9 WSOL: "Mr. Cleo, Saturday lunch hour on Soul 96.9. Quiet storm comes later tonight. Right now, something easy for the counter."
- **homecoming** — 1170 WGHC: "WGHC 1170, live from Mt. Zion A.M.E., homecoming Sunday. Here's Sister Tamika and the Mt. Zion Choir with "Cool Water.""
- **homecomingDrop** — 1170 WGHC: "WGHC 1170, live from Mt. Zion... (the signal goes under, a long hiss) ...and when it comes back, the hymn is still the hymn."

## Timed street beats (Saturday)

- Sat 9:00 AM (tyler): A deputy comes up the sidewalk to the sheriff's steps.
- Sat 10:00 AM (boone): Ten. Boone drops his cup in the can and gets in the cruiser.
- Sat 10:00 AM (dess): Across the street, Miss Dess's fills up for the late breakfast.
- Sat 11:30 AM (mail): Half past eleven. The mail truck pulls away from the post office.

## Rev. Odom homecoming sermon (five captions)

1. "Good morning, Mt. Zion. Welcome home."
2. "Some of you drove up from Atlanta. Some of you came from Detroit. And some of you just walked down off the ridge."
3. "Homecoming is about who comes back, and who keeps the door for the ones who can't."
4. "Keep your lamps trimmed. Keep your doors. And keep each other."
5. "Now let the choir carry us out. Then go eat. Tamika made macaroni."

## Gated history texts (data/town-npcs.json "history")

> Slavery-era texts (ACT2 section 7). H5/H6/H7/H8 approved by Bobby Dec 14, 2026. Any unreviewed entry shows a neutral placeholder in game and is blanked by tools/release.sh.

- **H5** (reviewed: true; Mt. Zion homecoming program, 'Our History'): "Mt. Zion was gathered in 1867 by freedpeople on the ridge. Before that our people were made to sit in the back of the church by the water, and some were laid down below it. When that church burned in October 1847, nobody built by the water again. We came up the hill. We did not forget the way down."
- **H6** (reviewed: true; Mother Ruth, only if not ruthPushed, as she leaves): "My grandmother said they sang going down to the water so the names wouldn't go in by themselves. That's what the other verses are. You don't sing them for company."
- **H7** (reviewed: true; D3, Judith's folder (copied 1853 ledger page)): "Ground below the mill road closed to burial by order of the court. The old ground of Pratt's people let lie as it is. No count was made."
- **H8** (reviewed: true; N2, Bernie at the foundation): "Granddaddy Silas said the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."

### Painted signs, menus and programs (canvas text)

- **js/town/church.js** painted text: "MT. ZION A.M.E. CHURCH", "EST. 1867", "Rev. Samuel Odom, Pastor", "HOMECOMING SUNDAY · 11 AM", "HYMNS", "Welcome Home", "MT. ZION A.M.E.", "Homecoming", "October 30, 2005", "HOMECOMING 2005", "PEACE IN", "THE VALLEY"
- **js/town/diner.js** painted text: "MISS DESS'S", "1967", "OPEN 7-3 · THU-SUN", "PIE OF THE DAY", "Paid."

### Verbatim in-game strings from code


### js/town/weekend.js — every in-game string of 25+ characters, in source order

Angle brackets are shown as ‹ › so embedded HTML stays readable. L = source line.

- L58: Eat Bernie's plate anyway
- L59: Stand the broom up, straws up
- L72: Locked. A card in the glass: CALL 911 OR WAIT ON THE STEPS.
- L74: Closed. A sign: BACK 7 A.M.
- L80: ‹ul›‹li›‹b›Fried fish plate‹/b› — 4.95‹/li›‹li›‹b›Smothered chops‹/b› — 5.75‹/li›‹li›‹b›Greens · yams · mac‹/b› — 1.50‹/li›‹li›‹b›Cornbread‹/b› — .75‹/li›‹li›‹b›Sweet tea · coffee‹/b› — .90‹/li›‹li›‹b›Peach cobbler‹/b› — 1.95‹/li›‹/ul›‹p›OPEN 7-3 · THURSDAY THROUGH SUNDAY‹/p›
- L82: OUT OF ORDER. A dime taped to the glass, and somebody's initials.
- L86: ‹p›HOMECOMING SUNDAY · 11:00‹/p›‹p›Covered dish to follow. All welcome.‹/p›
- L88: ‹p›EST. 1867‹/p›‹p›REV. SAMUEL ODOM, PASTOR‹/p›‹p›HOMECOMING SUNDAY · 11 AM‹br›Covered dish to follow. All welcome.‹/p›
- L93: ‹p›Sweet potato, on a tin plate, at the foot of the cedar where the yard stops. One slice gone already. It isn't for you.‹/p›‹p class="dim"›"Grandmama's rule." Andre didn't explain it, and didn't stay.‹/p›
- L155: Miss Dess's. OPEN 7-3, THURSDAY THROUGH SUNDAY. The chairs are up on the tables.
- L161: ‹p›A staff photo, gone brown at the edges. 1967 in pencil on the mat.‹/p›‹p›An older waitress in a white apron, and beside her a young woman who stands the way Miss Dess stands. The older one's face is soft, like the camera moved just for her.‹/p›‹p›No names on the back. You checked.‹/p›
- L162: The 1967 photo behind Miss Dess's register: an older waitress beside a young Dess. No names.
- L167: Grill's off, baby. Come back tomorrow. I open at seven.
- L170: Counter's fine. What you having?
- L170: Window booth. What you having?
- L173: smothered chops, greens and cornbread
- L173: the fish plate, mac and greens, a square of cornbread
- L185: . Sweet tea, refilled twice.
- L186: You ate at Miss Dess's. 
- L189: Ticket's on the table. Don't argue with it.
- L287: Sunday, October 30. Frost on the ridge. Homecoming at Mt. Zion, eleven o'clock.
- L288: Sunday. Frost on the ridge. Down in town, Mt. Zion has its doors open for homecoming.
- L290: Saturday, October 29. The ridge house.
- L430: The lot is Dale's until dark. You're off.
- L442: Mt. Zion's lot is roped off. A sign: TRUNK-OR-TREAT 3:00.
- L445: Mt. Zion. HOMECOMING SUNDAY · 11:00.
- L448: Miss Dess's. OPEN 7-3, THURSDAY THROUGH SUNDAY.
- L520: The bell over the door. Grease, coffee, a radio low behind the counter.
- L522: Down the trail through the trees. The frost gets thicker, then stops.
- L523: Up the hill to Mt. Zion. Trunks open in the lot, folding tables, a coffee urn.
- L524: Up the hill to Mt. Zion. Cars on the grass, hats, an organ warming up.
- L526: Eight minutes, down to the lot.
- L537: Come on in, let the heat out. Sit anywhere that's empty.
- L546: The low road, after dark. The book marks it.
- L552: In the ditch, something on two legs keeps your pace. One pale eye.
- L563:  One stop, a little late.
- L564: Through the glass: a clerk in your uniform. It does not lunge.
- L604: On by 5:30. The ridge can see the house.
- L613: You eat. It is still warm. +6 Sanity.
- L613: You were already full. You eat it anyway, cold, standing up. Bernie will ask.
- L628: The Hornets won. Under the bed, barely there: still on the clock.
- L634: Broom stays straws-up here too. Eat something. Don't walk the low road after dark unless you have to. — B.
- L635: Paid. You look tired, baby. Come by before I close.
- L636: I told you not to argue with it. I didn't say don't look. Looking is how you know to go home.
- L638: Miss Dess's ticket: "Paid." In her hand, not yours.
- L640: ‹p›‹i›${esc(text)}‹/i›‹/p›‹p class="dim"›Carpenter's pencil, on the back of a homecoming program. He pushed it across the table and went back to his plate.‹/p›
- L641: ‹p›‹i›${esc(text)}‹/i›‹/p›‹p class="dim"›Green check pad, one line crossed out. No total.‹/p›
- L647: ‹li›‹b›${k}‹/b› — ${v}‹/li›
- L649: ‹ul›
      ${row('Broom by the door', a.routines.broomByDoor ? 'STRAWS UP' : 'DOWN')}
      ${row('Porch light', a.routines.porchLight ? 'ON' : 'OFF')}
      ${row('Salt line', a.routines.saltLine ? 'LAID' : '—')}
      ${row('Fed, Saturday', a.fed.sat ? 'YES' : 'NO')}
      ${row('Notes', a.notes.length ? a.notes.join(', ') : '—')}
      ${a.town && a.town.envelope ? row('Envelope (post office)', 'one spare name tag. You did not order it.') : ''}
      ${a.town && a.town.salt ? row('Salt (Pike's)', 'one box. Back door, not the front.') : ''}
      ${a.weekend && a.weekend.dinerFed ? row('Miss Dess's', a.notes.includes(8) ? 'ate. The ticket said Paid.' : 'ate.') : ''}
      ${a.town && a.town.sawPhoto ? row('The 1967 photo', a.town.askedPhoto ? '"Somebody who used to work here."' : 'no names.') : ''}
      ${a.sunday ? row('Fed, Sunday', a.fed.sun ? (a.sunday.town && a.sunday.town.tamikaPlate ? 'YES. Tamika's plate.' : 'YES') : 'NO') : ''}
      ${a.sunday && a.sunday.town && a.sunday.town.attendedService ? row('Mt. Zion, 11:00', 'sat through the service. The choir sang the verses everyone knows.') : ''}
      ${a.sunday && a.notes.includes(10) ? row('Earl', '"Looking is how you know to go home."') : ''}
      ${a.sunday && a.sunday.town && a.sunday.town.ruthAsked1 ? row('Mother Ruth's bag', a.flags.ruthPushed ? 'you pushed. She went inside.' : '"It isn't for today."') : ''}
      ${this.bookLate(row)}
      ${row('DEBT', a.debt.toFixed(2))}
    ‹/ul›‹p›How close the week sits: ${near}.‹/p›
- L674: Coffee, refilled without asking. 
- L680: Six o'clock. The street is rolling up.
- L691: It's almost midnight. Stay in.
- L707: Not yet. Nine o'clock, at least. The house still ticks.
- L723: The porch light stayed dark past 5:30.
- L757: ‹b›${esc(who)}‹/b› ${esc(txt)}
- L762: Weight on the chest. A short breath. On the porch, the straws.
- L779: The count runs long. You wake at 2:40, grey but whole.
- L802: 2:40. The lot is still lit.
- L813: You spoke to it. (−8 Sanity)
- L822: The clock takes the card and gives it back: ALREADY IN. There is no living clerk on the schedule tonight. There is a clerk on the schedule.
- L822: The clock takes the card and gives it back: ALREADY IN.
- L851: ‹b›${esc(who)}‹/b› ${txt}
- L855: A clerk in your uniform. The till, counted twice.
- L858: ‹span›CAM 2  REGISTER‹/span›‹span class="rec"›● REC‹/span›‹i›SAT 10/29/2005‹/i›
- L864: ‹div class="tc"›‹b›${esc(name)}‹/b›‹span class="st in"›ALREADY IN‹/span›‹/div›
- L865: ‹div class="tc"›‹b›SAT‹/b›‹span class="st in"›IN 10:00 PM‹/span›‹/div›
- L866: ‹div class="tc"›‹b›SUN‹/b›‹span class="st in"›IN 10:00 PM‹/span›‹/div›
- L867: ‹div class="tc old"›‹b›D. ALBRIGHT‹/b›‹span class="st out"›OUT‹/span›‹/div›
- L906: Andre left a pie plate at the tree line. "Grandmama's rule."
- L947: White clapboard, a steeple, cars nosed onto the grass. Hats. Somebody's foil pan going in the side door.
- L948: Through the open doors: the organ, a choir in robes, a whole church on its feet.
- L949: Folding tables on the east lawn, everything under foil. Somebody is already arguing about whose greens.
- L955: ‹p›‹b›OUR HISTORY‹/b›‹/p›‹p›
- L956: ‹p›‹b›OUR HISTORY‹/b›‹/p›‹p class="dim"›The history page is folded back on itself and stapled. A typed slip: ‹i›Corrected page to follow.‹/i›‹/p›
- L957: ‹p›‹b›MT. ZION A.M.E. CHURCH‹/b›‹br›Homecoming Sunday · October 30, 2005 · 11:00 A.M.‹br›Rev. Samuel Odom, Pastor‹/p›
- L958: ‹ul›‹li›Prelude · organ‹/li›‹li›Call to worship · Deacon Alvin Mayfield‹/li›‹li›Hymn · "Cool Water" · Mt. Zion Choir, Sis. Tamika Mayfield-Greer directing‹/li›‹li›Welcome home · visitors, please stand‹/li›‹li›Sermon · Rev. Odom‹/li›‹li›Benediction‹/li›‹li›Covered dish on the east lawn to follow‹/li›‹/ul›
- L977: Good morning, Mt. Zion. Welcome home.
- L980: Tamika lifts both hands and the choir comes up off the risers, and the church comes up with it. "Cool Water": the verses everyone knows, and they stop where everyone stops.
- L990: . Everybody out to the lawn. +3 Sanity.
- L991: You sat through homecoming at Mt. Zion. The choir sang "Cool Water," the verses everyone knows.
- L1005: You sit a while with a paper plate. Somebody's uncle tells you about the winter of 1977. 
- L1008: You sit down across from Earl. He waits until you're settled.
- L1013: The car radio carries the same service you can hear through the doors, a half-second behind it.
- L1013: Gospel on 1170, low, with the windows cracked.
- L1018: Live from Mt. Zion, homecoming Sunday.
- L1031: A paper plate under foil: macaroni, greens, a slab of pound cake. You eat half of it standing up. +6 Sanity.
- L1031: A plate under foil, for later. Tamika will not take no.
- L1034: Earl's note, on the back of a homecoming program: "Looking is how you know to go home."
- L1039: Mother Ruth folds her chair, takes the bag, and goes inside without looking back.
- L1044: you don't remember walking home
- L1054: Sunday night ran past two. You don't remember walking home. (−5 Sanity)
- L1064:  · You picked up the shovel
- L1066: Two o'clock. You don't remember the walk home, only that the broom was up when you got there. ‹br›Tomorrow is Halloween.
- L1066: The house ticks. Down the hill the creek keeps talking to itself. ‹br›Tomorrow is Halloween.
- L1181: Three o'clock. Miss Dess flips the sign and holds the door for you. "Check your door."
- L1185: Five-thirty. Main Street pulls its shades. Home, before the porch light is late.

### js/town/late.js — every in-game string of 25+ characters, in source order

Angle brackets are shown as ‹ › so embedded HTML stays readable. L = source line.

- L18: The trail lets you out above the water. Frost on everything, white as a sheet pulled tight, except one place: a long low rectangle of fieldstone where the ground is dark and soft and the frost will not go. Fog comes off the creek and goes back in. Comes off, goes back.
- L20: ‹p›Fieldstone, laid in courses by people who knew how. A doorsill at the east end, worn hollow in the middle by feet. A chimney stump at the back corner, black on the inside a hundred and fifty years later.‹/p›
- L21: ‹p›Inside the walls the ground is warm. Not warm like sun. Warm like a hand that just let go of yours.‹/p›
- L22: ‹p›Along the back wall, where the last benches would have stood, the dirt is bare in small patches the frost will not take. You count them. You count them again. ‹b›Eleven‹/b› both times.‹/p›
- L23: ‹p class="dim"›A square nail in the sill, fire-blackened, bent where it held. You leave it where it is.‹/p›
- L25: Black water, quick and shallow, talking over stones. Downstream it goes on talking after you stop being able to see it. You notice you have been holding your breath to hear it better.
- L26: In the puddle at your feet, something looks up that is not your reflection. Shoulders. A head. Where a face would be, a mouth, open, and the sound of the creek is going into it. The night gets quieter around you, one sound at a time.
- L27: They are in the creek now too. A row of them under the skin of the water, faces up, mouths open, the way people look up at a ceiling that is burning. None of them move toward you. They are waiting for the sound. The sound is you.
- L28: You put the blade to the frost line and lean on it. Everything stops: the creek, the trees, the fog, your own blood in your ears. In the silence, under the dirt, slow and very large, something breathes out. The handle is warm where you hold it. You did not warm it.
- L29: Got home fine. Broom's up.
- L30: ‹p class="hand"›Got home fine. Broom's up.‹/p›‹p class="dim"›A page off the station's receipt pad, folded once, pushed under the door from the inside. It is your handwriting: the way you cross a 7, the hook on the g, the slant you use on the cooler log at 4 AM.‹/p›‹p class="dim"›You did not write it. At the bottom, in the same hand, a time: ‹b›6:02 AM‹/b›. It isn't six yet.‹/p›
- L31: CAM 4  LOW GROUND. Past the lot lights, the field below the road rises, very slightly, and settles. Rises and settles. The timestamp on the feed is a half-second behind the clock on the wall.
- L32: Through the glass: the clerk is doing your Sunday. It stops at the cooler the way you stop, a beat too long, like it is thinking about Friday. It has learned that from you. It has learned what you do when you are tired.
- L33: Gospel hour on 1170. Under the carrier a hum comes up: a lot of voices, low, holding one note with their mouths closed. The song stops for it. Then the song comes back, whole, at exactly the right place. As if it waited.
- L34: The ridge is black. Down the hill, where the creek is, the fog is white, and it is moving like something sleeping.
- L62: A footpath drops off the road into the trees, toward the sound of water. Bernie's note said the low road. This is lower.
- L63: The creek trail is black, and the fog down there is standing up. Not tonight.
- L64: A footpath into the trees, toward the creek. In daylight it's just woods. You find yourself thinking: after dark.
- L117: The creek trail, after dark. The old foundation is warm.
- L128: Halfway along the ridge, a footpath you didn't notice in daylight goes down into the trees. You can hear the creek from here.
- L143: Sunday evening on 1170: a preacher from Augusta, a long way off, reading the names of the sick and shut-in. He takes his time with every one.
- L152: Note 11, inside your door, in your handwriting: "Got home fine. Broom's up." You did not write it. (−4 Sanity)
- L162: "Got home fine. Broom's up." Your hand. Not yours.
- L178: The foundation by the creek: a doorsill worn by feet, a burned chimney, eleven bare places in the frost along the back wall.
- L193: You put a shovel to the ground by the old church. It breathed. (−15 Sanity, debt +1)
- L197: You are still holding it. You don't want to put it down and you don't want to use it.
- L226: Open Mouths in the puddles by the creek, then in the creek. (−5 Sanity)
- L260: Bernie took the shovel out of your hands and didn't look at it.
- L296: Monday, October 31. Halloween. The fog came up in the night and did not go back down.
- L297: Halloween Monday. No school, Miss Dess's is dark, and no clerk is on the schedule tonight. You are off the clock.
- L302: Bernie's baked chicken, still warm under the foil. +6 Sanity.
- L302: You eat Bernie's chicken anyway. She'll ask.
- L303: Tamika's plate, cold out of the foil, standing at the counter. Macaroni, greens, pound cake. It is still the best thing you have eaten all week. +6 Sanity.
- L316: The answering machine (1)
- L344: Don't open for my voice.
- L344: Open for my knock. 3, then 2.
- L400: Porch lights on in broad daylight. Pumpkins on every step, candy bowls on folding chairs, and beside every bowl, a saucer of salt. Nobody mentions the salt. Miss Dess's is dark, chairs up, the way it always is on a Monday.
- L401: Trunks open in the gravel lot, each one dressed up: crepe paper, a cardboard coffin, a pirate flag. Kids in costumes go car to car with pillowcases. The grown-ups stand in a loose ring around them, talking, laughing, facing out. All of them facing out. Facing the road.
- L402: Through the glass the clerk is not doing chores tonight. It stands behind the counter facing the door, very still, the way you stand at 11:59 waiting for the shift to turn over. It is waiting for midnight too.
- L404: A foil plate on the porch rail and a salt packet weighed down with a stone. On the foil, in Bernie's hand: 5:15.
- L408: Night Watch on 1170. A few Halloween notices. Mt. Zion thanks everybody who came out to the trunk-or-treat. Found in the church lot: one child's mask, a white rabbit; Otis Lang has it. Pratt Mill Road is closed below the bridge until morning. The low ground is thin tonight, folks. Keep your lights on and your doors the way your mama kept them.
- L409: Big Reg on 101.3, Halloween Monday, no school, y'all! Trick-or-treat on Main is four to six, porch lights on if you're giving. And the county asks you keep the little ones off Pratt Mill Road. Don't ask me why. I just read what they hand me.
- L426: The machine picks up. A voice, low, too far from the speaker to make out.
- L431: Bernie came by at 5:15 while you were out. A plate on the porch rail and a salt packet.
- L442: Something pale on the porch rail that wasn't there before.
- L450: Three knocks at the front door. A pause. Then three more. Bernie said three, then two. That isn't her knock.
- L450: Three knocks at the front door. A pause. Then three more. You don't open it. You couldn't say why.
- L451: Something knocked at the ridge house, three and three. You did not open the door. (−4 Sanity)
- L467: Lie down? It isn't even ten. Bernie said stay in. She didn't say sleep.
- L469: You lie down in your clothes. You do not sleep. 11:39.
- L474: A dial tone. You don't have anybody to call.
- L481: (A beep. Twelve-oh-four PM.)
- L485: Mr. Luke called. Payroll paid you for Saturday and Sunday nights, ten to six. Nobody put you on. "Don't cash it."
- L492: This is Luke Hargrove. I'm not calling to put you on, now. It's your weekend. I just wanted to hear the station didn't close.
- L493: (A breath, wet, the way his breath is now.) It didn't. Good. That's good.
- L494: Payroll went in this morning. Your check has Saturday on it, and Sunday. Ten to six, both nights.
- L495: I didn't put you on. Dale didn't put you on. Nobody punched you but the clock.
- L496: In '68 Daddy carried Dennis Albright on the books till Christmas. Paid him every Friday. Said you don't stop paying a thing that's still working your hours.
- L497: His mama got a letter from him every week. The week we stopped paying, the letters stopped.
- L498: Don't cash it. Put it in the record book and leave it there.
- L499: I'll see you Tuesday. (A long pause, like he is listening to something on your end of the line.) ...I'll see you Tuesday.
- L505: ‹/p›‹p class="dim"›In the margin, in pencil, a 1968 hand: ‹i›See 1853.‹/i›‹/p›
- L506: ‹p class="dim"›Under the clip, a photocopy of a ledger page, too grey to read in this fog. One line is underlined twice in pencil. In the margin, a 1968 hand: ‹i›See 1853.‹/i›‹/p›
- L508: Boone's folder: Judith's "See 1853", a copied ledger page, and a 1969 letter from Dennis Albright's mother, stamped NO REPLY. (−4 Sanity)
- L509: ‹p›‹b›NOTE 12‹/b› — a paper clip, a yellow slip: ‹i›See 1853.‹/i› — J.B.T.‹/p›
- L510: ‹hr›‹p›‹b›NOTE 13‹/b› — typed, onionskin, a Dayton postmark, October 1969. Stamped across the top in red: ‹b›NO REPLY‹/b›.‹/p›
- L511: ‹p class="doc"›Dear Sheriff, I am writing again about my son Dennis.‹/p›
- L512: ‹p class="doc"›It has been a year this month. Your office wrote me that he "left the area" and that his automobile was moved from the filling station at Christmas. I want to ask you one thing that nobody will answer.‹/p›
- L513: ‹p class="doc"›His letters did not stop when he did. They came every week through Christmas, the same as always: his hand, his way of making a capital D. They said he was fine. They said the shifts were kept. The last one said only, ‹i›Got home fine. Broom's up.‹/i›‹/p›
- L514: ‹p class="doc"›Sheriff, Dennis never in his life called that place home. And we never kept a broom by any door.‹/p›
- L515: ‹p class="doc"›I am not a foolish woman. I would like to know who was writing to me.‹/p›
- L516: ‹p class="doc"›— Mrs. F. Albright, Dayton, O.‹/p›
- L517: ‹p class="dim"›You think about the note inside your door. Your hand. Your way of crossing a 7.‹/p›
- L522: Empty. The porch boards under it are dry, which they shouldn't be.
- L522: Rainwater, from the fog. Your face in it, and the porch ceiling, haint blue.
- L527: You look down into the rainwater and it is not your face. It is the underneath of a face, looking up, mouth open, the way you'd look up at a porch light from a long way down. The porch goes quiet around you, one sound at a time, into the bucket.
- L530: Open Mouths in the bucket on your porch. You tipped it out. (−3 Sanity)
- L548: Baked chicken, rice, a biscuit wrapped in a napkin. You eat at the door while she watches you do it. +6 Sanity.
- L549: Bernie brought a plate at 5:15: baked chicken. Monday is fed.
- L552: A salt packet from the station, the little paper kind. One line, one door.
- L556: Church coffee and a slab of yesterday's pound cake on a napkin. +6 Sanity.
- L556: More coffee. You don't say no.
- L566: Note 14, on the porch rail, in Bernie's hand: "Don't open for my voice. Open for my knock. Three, then two."
- L567: ‹p class="hand"›Don't open for my voice. Open for my knock. Three, then two.‹/p›‹p class="dim"›Pencil on the back of a church offering envelope, folded around a second salt packet. You did not hear her come up the steps.‹/p›
- L576: SAT 10P–6A, SUN 10P–6A. You did not work them. Don't cash it.
- L577: "I would like to know who was writing to me."
- L609: ‹b›1170 WGHC · NIGHT WATCH‹/b› ...and that's your Halloween notices. Last one. If you're out on the low road tonight, turn back, ‹span id="cliff-name" style="opacity:0"›
- L614: Your name. Said a half-second after the rest of the sentence, as if someone had to look it up.
- L618: Out past the canopy, at the edge of the light, something pale holds still at eye height. 
- L618: It doesn't come closer. It doesn't have to.
- L623: At the gate, at eye height, a pale light holds still. You followed it on Saturday. Now it knows the way to your gate.
- L623: At the far end of the ridge road, at eye height, a pale light holds still. One light. One eye.
- L627: MISS BERNIE (ON THE LINE)
- L633: (Before you can answer, the line clicks. She hung up first. The dial tone sounds like it's coming from a long way down.)
- L637: Stay there. Don't open for my voice.
- L638: (Over the line, the bell on the station door. Then, close to the receiver, in your voice: ‹i›"Evening, Miss Bernie."‹/i›)
- L639: (She doesn't answer it.)
- L640: (Your voice again, patient, the way you talk to regulars: ‹i›"Count the till twice."‹/i›)
- L641: (Away from the phone, to Dale.) Say morning, then. Go on. Say it like you mean it.
- L643: (Back on. Very quietly.) It took the plate.
- L646: ‹span›CAM 2  REGISTER‹/span›‹span class="rec"›● REC‹/span›‹i›MON 10/31/2005 23:58‹/i›
- L648: The clerk at the register, in your uniform, wearing your face. On the monitor it is facing the door. In the room it is facing you.
- L649: ‹span›CAM 4  LOW GROUND‹/span›‹span class="rec"›● REC‹/span›‹i›MON 10/31/2005 23:59‹/i›
- L650: And at the edge of the CAM 4 picture, a second figure in your uniform, walking up the ridge road toward your house. It doesn't hurry. It knows where the key isn't.
- L655: (From the back hall, where you are not standing: ‹i›chunk-chunk‹/i›. The time clock.)
- L655: (Over the line, from the station's back hall: ‹i›chunk-chunk‹/i›. The time clock. Then the line goes dead.)
- L662: Out on the porch, slow and careful, the sound of straws being counted.
- L664: SHERIFF BOONE (ON THE LINE)
- L667: Route 9. This the night clerk? Good. Good, you're there.
- L669: (A pause. The line hisses.) Where are you right now?
- L670: (You tell him. You are standing at the counter. You are looking at the counter, and the clerk behind it, and it is looking back.)
- L670: (You tell him. Home. The ridge house. The broom, the porch light.)
- L671: (He doesn't answer that.) Don't come down the low road tonight. I'll... I won't write it down.
- L677: The front door, unlocked. The canopy on. Someone is behind the counter, and the store is open.
- L680: ‹/b›‹span class="st in"›IN 12:00 AM TUE‹/span›‹/div›
- L681: ‹div class="tc"›‹b›SAT‹/b›‹span class="st in"›IN 10:00 PM‹/span›‹/div›‹div class="tc"›‹b›SUN‹/b›‹span class="st in"›IN 10:00 PM‹/span›‹/div›
- L682: ‹div class="tc old" style="opacity:.35"›‹b›&nbsp;‹/b›‹span class="st"›(empty slot)‹/span›‹/div›
- L684: Your card, stamped IN at midnight: a full shift early. Albright's card is gone from its slot. Not on the floor. Gone.
- L690: The broom has been moved. Not knocked over: moved. Set back down a hand's width from where you left it, straws up, the way you put a thing back after you've counted it.
- L690: The broom you left lying down is standing by the door. Straws up. Somebody counted it, and set it right, and left it for you.
- L694: Under DEBT, a new line, in your handwriting: ‹i›SHIFTS KEPT — 7.‹/i› You worked five.
- L717: END OF ACT II. Tuesday, you clock in anyway.
