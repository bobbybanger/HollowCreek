# HOLLOW CREEK — story bible (Act I)

This is the Act I story document for Hollow Creek: characters, nights, lore, and the Night 5 cliffhanger. It is included in full. This repository is public by the owner's choice, spoilers included.

Source document: Act I, "The Margin" (Mon Oct 24 – Fri Oct 28, 2005).

---

# HOLLOW CREEK — ACT I: "THE MARGIN" (Mon Oct 24 – Fri Oct 28, 2005)

Five nights, story present from minute one. Built on the existing 5 nights, 31 customers, 18 events and the radio/notes channels. Lore is LORE.md; nothing here contradicts it. The big mysteries stay open on purpose (§10).

## 0. Charter for the history  (applies to every line in this file and every later one)
1. The history is the source of the horror. The enslaved dead are never monsters, never jump-scare fodder, never a visual gag, never "angry ghosts".
2. The Foundation That Breathes is the Hollow *using* their remains. Write and stage it as grief: slow, warm, heavy, mournful. It does not chase or grab in Act 1; it is sound, fog, ground.
3. Black characters are neighbors with jobs, humor, flaws and knowledge. Not mystics, not exposition machines. No caricature, no heavy phonetic dialect, no slurs, anywhere, ever.
4. Church and gospel are sincere. They are never distorted into scares (the signal may drop; the song stays whole).
5. White characters (Boone line) are secondary, human, and complicit through paperwork, not cartoon villains.
6. The word "slavery" is used plainly when the history is spoken (Bible flyleaf, §7). Names matter: where the dead are named, they are named with dignity.
7. Review gate: every §7 text is shown to Bobby before it ships.

## 1. How the story is delivered
No cutscenes. Environmental, conversational, habitual: the plate, the clipboard, the broom, the notes, the phone, the radio, regulars' small talk, the camera feeds. Data: `data/story.json` (beats `{id, night, time, kind: note|radio|npc|plate|sfx|card|cam, text, once}`), played by a small `js/story.js` hooked to `game.startNight`, the clock `advance()`, `arrive()`, and the `INTER` interactions. All beats are optional to see; none block the loop.

## 2. The families (2005)
**Boone line (county paper):** *Sheriff Ray Boone* (63, white; already in the game: "Sheriff Boone"). Tired, courteous, keeps the low-ground roads dark and the reports short. *Deputy Tyler Boone* (29, white, his nephew). Honest, jumpy, doesn't know the whole ledger. *County Clerk Judith Boone Tate* (66, Ray's sister). Never seen on screen in Act 1: her handwriting and stamps are on forms ("J.B.T." initials). The second deputy, *Andre Whitfield* (34, Black), is outside the lines: a normal cop who thinks the old stories are folklore.
**Mayfield line (church and diner):** *Deacon Alvin Mayfield* (72). Mt. Zion Missionary Baptist, soft-spoken, kind, evasive about "why the canopy stays on". *Odessa "Miss Dess" Mayfield* (69). Runs the diner Thursday to Sunday, calls the clerk "baby" and the landline at 1 AM to ask if they ate. *Tamika Mayfield-Greer* (33). Choir director and school-bus driver; covers the plate when Miss Bernie can't. The family descends from Peter and Sabra (§7).
**Hargrove line (the station):** *Lucius "Mr. Luke" Hargrove* (78). Bought the station in 1971, never closed it, now home with a bad heart; heard by phone. *Bernice "Miss Bernie" Hargrove-Cole* (52). Was 15 in 1968. Paints the haint blue every September, **brings the plate**. *Earl Dukes* (71, old night clerk 1974–2003; the game's "Earl", wife Mabel). Regular, storyteller, kind. *Dale* (day man, Bernie's nephew; already in the game).
The three lines never meet on screen in a planned way; they just keep turning up in each other's errands (Tamika brings Miss Bernie's plate).
**Player:** the night clerk, hired in September after the last clerk "didn't finish his week" (his card still in the rack). Name chosen at New Game (existing flow). Customization hooks are CUT for this week (§ BUILD-ORDER).

## 3. Customer roster (31 ids, names change; keep ids and tells)
Locals are mostly Black, in many ages/jobs; wrong-decade and through-traffic characters stay as they are. `data/customers3d.json` `name`, `appearance`, `dialogue`, `purchase` updated; monster tells unchanged.
| Night | id → new name (role) |
|---|---|
| 1 | c1 Earl Hodge → **Earl Dukes** (old clerk, regular) · c2 Diane Cole → **Diane Coleman** (Black ER nurse, home from county seat) · c3 Walter Hale (Pressed Salesman) keep · c4 Ray Belcher → **Roosevelt "Rosie" Belcher** (farmer, 60s) · c5 Red Mooney keep (trucker, passing through) |
| 2 | c1 Linda Voss → **LaShonda Tillman** (mom, baby with croup) · c2 Jimmy Peck → **DeMarcus Peck** (17, football jersey, snacks after a game) · c3 Curtis Hall keep (Static Man) · c4 Fr. Donnelly → **Brother Harold Oates** (deacon, candles for a vigil) · c5 Sol Reyes keep (drifter) · c6 Hank Loomis keep (Echo Trucker) |
| 3 | c1 Tom Briggs keep (trucker) · c2 Clara Whitlock keep (Drowned Hitcher) · c3 Peg Stover → **Gwen Stover** (plant shift) · c4 Andy Flynn → **Terrance Flynn** (17) · c5 Vic Harlan → **Vic Haskell** (monster) · c6 Ruth Pembroke → **Mother Ruth Pembroke** (church mother, 80s) · c7 June Calder keep (monster) |
| 4 | c1 Earl mimic → Earl Dukes (mimic) · c2 Patty Shaw → **Patrice Shaw** (nurse) · c3 Dee Cho keep · c4 Bud Lang → **Otis Lang** (retired mill hand) · c5 Rev. Ellis Calhoun keep (wrong-decade) · c6 Vivian Lyle keep ("waitress at Miss Dess's", she isn't) · c7 Connie Alvarez keep |
| 5 | c1 Toby Meeks keep (kid in a Halloween mask, with his aunt) · c2 Helen Reeve keep (monster) · c3 Roy Bell keep (worker) · c4 Loyd Osterman keep (monster) · c5 Ivy Quinn keep · c6 The Gentleman → **The Gentleman** (the Second Shift's first form) |
Dialogue pass rules: 2005 Southern speech with light rhythm ("y'all", "baby", "mm-hm", "I'm fixing to"), local food, Friday-night football, church, hospital shifts, cookouts; no caricature.

## 4. Night-by-night beat sheet (existing events in *italics*)
**N1 Mon Oct 24, rain: "The Rules Nobody Wrote Down."** 10:05 Miss Bernie arrives, hands over **the plate** (§5), checks the **broom** (§6), points at the clipboard where a new line is written in pencil. 10:40 radio: WHCR rotation, Big Reg talks Friday-night football. Found note #1 under the register mat (Earl's welcome). *12:50 back-room drip*: haint-blue paint cans, note #2. *3:10 breaker* (tutorial walk). 5:55 Dale. Office time-clock rack shows the player's card, Dale's, Earl's (retired) and a yellowed card **D. ALBRIGHT: IN 10/21/68, no OUT** (§4 mystery).
**N2 Tue Oct 25, dry: "Friends of the Station."** 11:30 Deacon Alvin comes in for coffee, says the station has "been open thirty-four years; nobody asks why." Brother Harold buys candles for a vigil. 1:00 landline: Miss Dess, "You eating? Check your door." *3:35 pumps*. First camera oddity: CAM 3 (lot) shows a figure standing in the space between two lights, gone on the next sweep (Lot Creature). Radio 1170: Night Watch reads community notices (§6). Note #3 (Mt. Zion bulletin) and the **Bible flyleaf** if the player walks to the office (§7, H1).
**N3 Wed Oct 26, rain: "Paperwork."** 12:30 Sheriff Boone's cruiser pulls in for coffee: "anything worth writing down?" asks the player not to call about "lights out on Pratt Mill Road." 2:00 Deputy Tyler Boone, nervous, asks if a man in a suit came by. The plate comes from Tamika, not Miss Bernie. In the office file cabinet: **county form "NO ACTION"**, 7 lines, 1968, initials J.B.T. (note #4). Radio 96.9: Mr. Cleo plays "Blue Door Blues" and jokes "paint your door, church."
**N4 Thu Oct 27, storm: "Lights."** *1:30 breaker*: storm takes the canopy. If the canopy stays dark > 8 game minutes the ledger takes debt and a Lot Creature spawns (§ SPEC 5). Earl Dukes visits (real, then the mimic later in the night). Earl tells the 1968 version he saw (§4 mystery). Miss Bernie's plate has **salt** in it; "put a line at the back door." Note #5: Albright's own note taped inside the cooler door.
**N5 Fri Oct 28, last shift of Halloween week: "The Count."** Toby Meeks in a mask. WHCR mixshow; Night Watch reads the 1968 notice: six names, then the seventh is lost to static. The Gentleman arrives after 4:00. 5:36+ the cliffhanger (§8).

### The 1968 clerk (early mystery)
Facts the *game* can state: Oct 21 1968 a clerk named **Dennis Albright**, 23, from Dayton, Ohio, hired a week earlier, locked every door from inside, switched off the canopy, and refused the regulars. For eleven nights seven people disappeared or were found wrong. Silas Hargrove and his son Lucius restored the old routines "with a family member" (Bernie, 15, stood the counter with Lucius). Crossings stopped by spring. Albright's card has no OUT; his Buick sat at pump 3 until Christmas.
Unresolved (hooks, never answered in Act 1): where Albright went; what "wrong" meant; the 7th name; who the Second Shift is copying.
Pieces, ranked by when they appear: N1 the card; N2 bulletin "day of prayer for our seven, Oct 27 1968"; N3 the county form (7 lines, names 1–6 legible: **Hattie Rawls, Floyd Mayfield, Wendell Boone, Josie Tate, Roy Lee Gaines, Eugene Pike**; the 7th scratched out in pencil); N4 Earl: "He wasn't wrong that something was out there. He was wrong about the doors. You don't keep it out. You keep the same hours, so it knows where the edge is." and Albright's cooler note; N5 radio names.

## 5. The person who brings the plate
**Miss Bernie.** Each night a foil-wrapped plate on the counter at ~10:05 (N1 fried whiting, greens, cornbread, sweet tea; N2 smothered chops and rice; N3 Tamika's fried chicken and mac and cheese; N4 baked chicken with the **salt packet**; N5 she is not there at 10, she comes at 5:50 with breakfast). Rules she gives in passing, never as a tutorial: "Eat before midnight, baby." "Don't set it by the door." "Broom stays straws-up." "Leave the front unlocked, I don't care who tells you different."
Gameplay: the plate is an `INTER` item at the counter. Eating it once before 12:00 AM gives +6 Sanity and records `plateEaten` (a ledger routine, SPEC 5). If not eaten, the Rider-type and Lot effects get a small bump; the plate is cold by 2 AM.
Her arc: warm → watchful → she is the first to see the Second Shift (§8).

## 6. Haint blue, the broom, found notes, radio
**Haint blue.** The canopy underside, the back-door frame and the restroom door are a pale blue-green. Paint cans are in the back hall. Bernie repaints in September. Nobody explains it; Earl says "Mama said spirits can't cross water, and they think that color is water."
**The broom.** A straw broom stands by the front door, straws up. The player can move it. Bernie fixes it; Earl notes it. Ledger routine `broomByDoor`. Rider flavor: it counts the straws.
**Clipboard line added:** "OPENING: broom by the door. Canopy on all night. Front door stays unlocked. Eat before midnight. Count the till twice."
**Found notes (short, readable):**
1. (N1, register mat, Earl) "Welcome. Broom by the door. Canopy stays on all night. Front stays unlocked, no matter who tells you different. Eat what Bernie brings. If the cooler drips, it's the pipes. It's always the pipes. — E.D."
2. (N1, back hall, Bernie) "Blue paint is for the back door and the canopy. Don't ask me why, ask Mama's mama. — B."
3. (N2, bulletin) "Mt. Zion. Day of prayer, October 27. For our seven. All welcome."
4. (N3, county form) "INCIDENT: Route 9 station, 10/21–10/31/68. Disposition: NO ACTION. Entries 1–7 (7 withheld). — J.B.T." Names 1–6 as in §4.
5. (N4, cooler door, 1968, D. Albright's hand) "I locked the doors. It was already inside the count."
6. (N5, till, Earl) "If it ever looks like you at the counter and you aren't, don't argue with it. Walk out the back. — E."
**Radio interruptions (existing `Audio.radio()` + `RADIO` table, reworded):** Each is a normal show that goes wrong for ~8 s then recovers.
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
| N5 5:48 | all | dead air on all three stations (cliffhanger, §8). |
Gospel Sundays are not in the nights (no Sunday shift); the church bulletin and Dess's call carry that texture.

## 7. The slavery-era history (gated text; Bobby reviews before ship)
Delivered in Act 1 as *documents the families wrote*, not as a lecture. Only the minimum; the rest is Act 2+.
- **H1 (N2, flyleaf of the Mayfield family Bible, shown in the office as a photocopy Deacon Alvin left on the corkboard):** "Written by Abram Mayfield in 1866, so it is not lost. Peter and Sabra, my mother's people, were held by Elias Pratt and worked his mill race. They were laid down by the water. Pratt wrote no names. We write them. We have not moved them. We do not move them."
- **H2 (N3, county map margin, J.B.T.):** "Below the line: no building. No digging. See 1853."
- **H3 (N4, Earl):** "The low side was the quarters, before. Anybody over sixty will tell you not to dig down there. They won't tell you why unless you ask them right."
- **H4 (N5, Bernie, at dawn):** "Those are our people down there. They've been waiting a long time to be counted. Don't thank it. Don't dig."
Rules: no depiction of violence against the enslaved; no reenactment; no visual of bodies. The Hollow is the horror (the fog, the count, the accounting), the history is the cause and the weight.

## 8. The cliffhanger: end of Night 5 ("SHIFT CHANGE")
Triggered when a Story-mode run reaches 6:00 AM on Night 5 alive and employed (any of survived/tainted/perfect). Failed runs keep their existing endings (rebranded). **Total length ~90 s**, scripted, skippable after first view.
1. **5:36** CAM 4 (behind the building, toward the low ground): fog moves in slow rhythm, in and out, like breathing. Camera feed holds 6 s. No figures.
2. **5:48** All three radio stations go to dead air for 4 s. The canopy hum drops half a step.
3. **5:55** The Gentleman's outcome resolves (existing boss logic). Then, from the back hall, the office **time clock punches**: *chunk-chunk*. Player control locks; the camera turns toward the hall.
4. In the rack: the player's card stamped **IN 5:58 AM FRI**, and **D. ALBRIGHT's** yellowed card stamped **OUT** for the first time since 1968.
5. **CAM 2 (counter):** a clerk in the player's uniform and name tag stands at the register exactly where the player should be. Copy accuracy depends on the ledger: a **perfectly kept week** = flawless; a **ragged week** = one wrong detail (name tag on the wrong side, hair, left hand).
6. **5:58** The door bell. Miss Bernie enters with breakfast. She says "Morning, baby" **to the figure at the counter**. Then she sees the player in the hall, her smile drops. Quietly: "Come here. Don't look at the register. Don't say anything to it." She takes the player out the back door, past the broom, and puts a salt packet in their hand.
7. **6:00** Dale walks in the front, hangs his jacket, says "Morning" to the clerk at the register. He does not look toward the hall.
8. **Dawn, back lot:** Bernie says H4 (§7). Then, from the low ground, one long exhale, many breaths, warm and slow, under it the faint hum of **"Cool Water"** (the Hargrove Singers; Bernie's family hymn). The fog at the old foundation lifts a hand's width off the ground and settles. The ground steams in the cold. No shape. Bernie: "Go home. Sleep. Put the broom by *your* door." The player walks up the ridge. Fade.
9. Title card: **HOLLOW CREEK: END OF ACT I** over a still of the dawn lot; then the Coming Soon screen (§9). The save keeps the ledger, the copy-accuracy flag, the notes found, and `act1Complete`.
Unresolved on purpose: who/what the figure is, whether it is Albright, why Bernie knows, what Dale sees, what the foundation holds, the seventh name, why the player's card was punched.
Variants (text only): if the player let a monster behind the counter (`bossServed`): Bernie says "You let it sit down, didn't you." If the player never ate the plate: she is colder, "I told you to eat."

## 9. COMING SOON / NEXT UPDATE screen (copy; also reachable from the title menu)
Layout: same lockup rules as the title (credit above, centered, non-overlapping at 390x844 and 1440x900). Dark station art or the dawn still behind a scrim.
**BOBBYBANGERR PRESENTS**
**HOLLOW CREEK**
**ACT II: THE WEEKEND OFF**
> You kept the shift. The shift noticed.
> The night is not the whole town.

- **WALK THE TOWN** — Step outside the lot. Main Street, the diner, the steps of Mt. Zion, the ridge road. Real streets, porch lights, and neighbors who know what time you get off.
- **DAYS AND WEEKENDS** — Sleep, eat, visit, listen. Cookouts, radio on the porch, Sunday service. The week has a shape, and so does what keeps it.
- **MORE OF THE HOLLOW** — Things are coming up from the low ground that weren't there before. Some of them know your habits already.
- **THE RECORDS** — Somebody is keeping count. Your week carries over.
Footer: "COMING SOON" · "Your save and your habits will carry over." · `BACK TO TITLE` (primary) · `CLOCK IN AGAIN` (replay Act I). Small credit line: "© 2026 BOBBYBANGERR". No spoilers: no figure, no names, no 1968.

## 10. Hooks for the next update (Act II)
1. The Second Shift is working while you sleep: weekend shifts "kept" by someone else; Dale says "Morning" to it.
2. **Albright's OUT stamp**: he left, or was let go, or something took the slot. Who punched in?
3. The seventh name on the county form.
4. Mt. Zion's older register and the quilt that Mother Ruth won't show you.
5. The old foundation below the station: what Bernie called "our people"; the ground is warm; do not dig.
6. Judith Boone Tate's ledgers: "See 1853."
7. Weekend: Halloween Monday, the annual thin point, with a debt number that now exists.
8. The player's ridge house and the broom on *your* door.
9. The Hargrove Singers: "Cool Water" has verses nobody sings out loud.
10. New birthings "better suited to occupying you" (Plat-Eye follow, Rider in your own bed, Open Mouths at the creek).
