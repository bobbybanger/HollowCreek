# Act I — "The Margin" (Mon Oct 24 – Fri Oct 28, 2005)

**Status:** built and live. Act I is the original five-night game, shipped Dec 4–5, 2026 as the "Hollow Creek MUST/SHOULD" build (see [CHANGELOG](../CHANGELOG.md)) and polished through Dec 7. **Spoiler warning:** this file contains every twist.

**Logline.** You are the new night clerk at the Route 9 Gas-N-Go in Hollow Creek. Five nights, 10 PM to 6 AM. Customers come in; some are not people. Nobody explains the rules, because the rules are habits: eat what Bernie brings, keep the broom by the door straws-up, keep the canopy lit, keep the front door unlocked, count the till twice. On Friday dawn the time clock punches itself, and a copy of you is standing at the register.

## 1. Act I at a glance

| | |
|---|---|
| Dates | Mon Oct 24 – Fri Oct 28, 2005 (five nights, 10:00 PM – 6:00 AM, "the last shift of Halloween week" is Friday) |
| Player | The night clerk. Name typed at New Game ("NAME ON YOUR TAG", 1–12 characters). Hired in September after the last clerk "didn't finish his week" (his card is still in the rack). |
| Meters | Sanity, Reputation, Sheriff Trust |
| Core loop | A customer arrives; study them for **tells** (observe, talk, camera, reflection, shadow, footprint, proximity, purchase, delayed-bathroom); decide **serve / refuse / call the sheriff**. Between customers: chores (clipboard), the pumps, the back room, the breaker, the cameras, the landline. |
| Modes | Story (the five-night arc, ends on the cliffhanger), Endless (random customers), Graveyard (permadeath, one life, save erased on death). Failed Story runs keep rebranded endings (see section 6). |
| Story data | js/story.js (BEATS, NOTES, the Night 5 sequence), data/customers3d.json (31 customers, 18 events), data/monsters.json (17 archetypes with Hollow reframing). All in this repo. |
| Save | localStorage key `gs3d.hollow.v1` (shared by the story layer and the habit ledger). "Forget me" wipes it. |
| Voice | Miss Bernie is a voiced story character (ElevenLabs voice; see [CREDITS](../../CREDITS.md)). |
| Setting | Route 9 Gas-N-Go ("Gas-N-Go · Security DVR" UI, 2005 DVR/CCTV look, not VHS). Setting state is a known conflict, see [README conflicts](README.md#known-conflicts-between-sources). |

## 2. The week in one page (as built)

- **Night 1, Mon Oct 24, rain — "The Rules Nobody Wrote Down."** Opening clock-in cutscene: Miss Bernie hands over the plate (whiting, greens, cornbread) and the rules. Earl's welcome note under the register mat; Bernie's blue-paint note in the back hall; the time-clock rack shows the player's card, Dale's, Earl's (RETIRED 2003) and a yellowed card, **D. ALBRIGHT: IN 10/21/68, no OUT**. Radio: a second voice under the Hornets game says "count it twice". The tutorial monster is Walter Hale, the Pressed Salesman from 1952, dry in the rain, not breathing.
- **Night 2, Tue Oct 25, dry — "Friends of the Station."** Bernie pulls the player down behind the counter to hide when something comes in (she stays in the scene until she finishes speaking). The broom falls over (straws down). Deacon Alvin Mayfield: the station has been open thirty-four years "without a night shut. Nobody ever asks why." Miss Dess calls the landline: "You eating? Good. Now go check your door." Radio 1170: the Mayfield covered-dish homecoming notice and "first hard frost, leave something at the tree line"; Brother Elroy reads a name for the prayer list and the signal drops. Notes: Mt. Zion bulletin ("for our seven"), and the photocopied flyleaf of the Mayfield family Bible (H1).
- **Night 3, Wed Oct 26, rain — "Paperwork."** Tamika brings the plate (Bernie is at the hospital with Mr. Luke). Sheriff Boone: "Some things are better not written down." Tyler asks about a man in a gray suit and hat. The county form, "NO ACTION", with six names and a scratched-out seventh, and the county-map margin note "Below the line: no building. No digging. See 1853." Radio: "Blue Door Blues" ("Paint your door, church. Paint it twice."); a DJ says the clerk's name half a second late.
- **Night 4, Thu Oct 27, storm — "Lights."** Bernie's plate has a salt packet ("put a line of it across the back door"). Bernie tells the town lore (the "Thirty years I been bringing plates" scene). The storm can take the canopy; a dark canopy past 8 game minutes costs debt and spawns a lot creature. Earl Dukes tells the 1968 version, then a mimic Earl appears later in the night. A 1968 note inside the cooler door. Earl's note about the quarters (H3).
- **Night 5, Fri Oct 28, rain — "The Count."** No plate: Bernie phones at 10:05 PM (her father took a turn): "Don't you let nobody sit down in that booth. And if it gets to countin'... you count with it." Radio: the mixshow song repeats its last bar; 1170 reads the six names and loses the seventh to static. The Gentleman arrives after 3:45 AM. Then the cliffhanger (section 6): **SHIFT CHANGE**.

## 3. Beats, as built (js/story.js `BEATS`)

Game time is shown as clock time; the code stores minutes after 10:00 PM. "say" = a character speaks to the player, "radio" = a radio interruption (text chyron plus the existing radio audio), "phone" = the landline, "cine" = a scripted Bernie scene, "broom" = an environmental event.

| Night | Game time | Kind | Who | Text (verbatim from js/story.js) |
|---|---|---|---|---|
| 1 | 10:05 PM | say (plate) (opening) | MISS BERNIE | Evening, baby. I'm Bernie, Mr. Luke's girl. Eat this before midnight and don't set it down by the door. (She sets a foil-wrapped plate on the counter. Fried whiting, greens, cornbread.) Broom stays by the front door, straws up. Canopy stays on all night. And the front stays unlocked, I don't care who tells you different. There's a note on the corkboard in the office. Earl wrote it. |
| 1 | 11:10 PM | radio | WHCR 101.3 | …Hornets up fourteen at the half, y'all, and it's cold out here in Hollow Creek… (under the music, a second voice, very low) …count it twice… |
| 1 | 1:10 AM | radio | WHCR 101.3 | …Big Reg on the late shift, keeping your windows down and your radio up… somebody call in, I know you're out there… |
| 2 | 10:05 PM | say (plate) | MISS BERNIE | Smothered chops tonight. Eat before midnight, baby. Check the broom for me. Wind gets at it. |
| 2 | 10:40 PM | cine (bernieHide) |  | (scripted scene, see below) |
| 2 | 11:00 PM | broom |  | The broom by the front door has fallen over. Straws down. |
| 2 | 11:35 PM | say | DEACON MAYFIELD | Evening. Alvin Mayfield, from Mt. Zion. Coffee, black. This station's been open thirty-four years without a night shut. Nobody ever asks why. I figure that's how it's kept. |
| 2 | 12:40 AM | radio | WGHC 1170 | …community notices: Mt. Zion homecoming Sunday, the Mayfield family asks everyone to bring a covered dish. And a reminder from the old folks: first hard frost, leave something at the tree line… |
| 2 | 1:00 AM | phone | MISS DESS | "Baby, it's Dess. You eating? Good. Now go check your door. Mm-hm. Check it again." (She hangs up.) |
| 2 | 3:00 AM | radio | WGHC 1170 | …Brother Elroy here on the Night Watch. A name for the prayer list… (the signal drops) …and as I was saying, the weather turns Thursday… |
| 3 | 10:05 PM | say (plate) | TAMIKA | Hey, I'm Tamika, Miss Bernie's friend. She's up at the hospital with Mr. Luke, so she sent me. Fried chicken and mac and cheese. Eat before midnight, she said you'd know. |
| 3 | 11:30 PM | radio | WSOL 96.9 | …Mr. Cleo with the quiet storm. Here's "Blue Door Blues." Paint your door, church. Paint it twice… |
| 3 | 12:30 AM | say | SHERIFF BOONE | Evening. Ray Boone. Just coffee. Anything worth writing down tonight? No? Good. Some things are better not written down. And if the lights go out on Pratt Mill Road, you don't need to call it in. |
| 3 | 1:15 AM | radio | WHCR 101.3 | …this one's for the night clerk at the Route 9 station… (a half-second late) …your name… and we hope your night's going smooth… |
| 3 | 2:00 AM | say | DEPUTY TYLER BOONE | Hey. Tyler Boone, the sheriff's nephew. Say, did a man in a suit come by here? Gray suit, hat? No? Never mind. Forget I asked. Lock up... no, don't lock up. Never mind. |
| 4 | 10:05 PM | say (plate) | MISS BERNIE | Baked chicken tonight, and there's a packet of salt in there. Put a line of it across the back door. Don't ask me, ask my mama's mama. The storm's coming, baby. Keep the canopy on. |
| 4 | 12:00 AM | cine (bernieLore) |  | (scripted scene, see below) |
| 4 | 11:15 PM | radio | WGHC 1170 | …(static, and under the carrier a low hum that is not music)… |
| 4 | 12:05 AM | say | EARL DUKES | Night, son. I worked this counter twenty-nine years. In '68 there was a boy here, Albright, from Ohio. Locked every door and killed the canopy. He wasn't wrong that something was out there. He was wrong about the doors. You don't keep it out. You keep the same hours, so it knows where the edge is. |
| 4 | 2:25 AM | radio | WGHC 1170 | …if you're out on the low road tonight, turn back… |
| 5 | 10:05 PM | phone | MISS BERNIE | "Baby, it's Bernie. I can't come tonight, Daddy took a turn. Listen to me. No plate tonight, so you hold on. Don't you let nobody sit down in that booth. And if it gets to countin'... you count with it. I'll be there before the sun. I promise you." |
| 5 | 11:10 PM | radio | WHCR 101.3 | …Friday night mixshow, y'all, the last shift of Halloween week… (the song finishes its last bar, and finishes it again)… |
| 5 | 2:50 AM | radio | WGHC 1170 | …we remember seven from the fall of sixty-eight. Hattie Rawls. Floyd Mayfield. Wendell Boone. Josie Tate. Roy Lee Gaines. Eugene Pike. And the seventh… (static) …thank you for listening… |

The opening cutscene and the two Bernie scenes (not in the table, because they are scripted in code; text verbatim from js/story.js):

- L198: Well, evenin', baby. Welcome to Hollow Creek. Come on in out of that fog... let me look at you.
- L212: Now eat this. Whiting, greens, and cornbread, still warm. You eat it before midnight, you hear me?
- L215: And keep that broom by the door. Straws up. Don't ask me why. Just keep it there.
- L217: And, baby... if somebody come in here after three... and they know your name... don't say it back.
- L302: ‹i›(whispering)‹/i› Come here, baby...
- L309: ‹i›(whispering)‹/i› Come here, baby... Don't&mdash; don't look at the register. Don't... don't say nothin' to it.
- L338: Sit down a minute, baby. Daddy's resting. ‹i›(sighs)‹/i› I can't sit up there no more tonight.
- L340: Thirty years I been bringing plates to this counter. Thirty years. Not one clerk I fed ever got hurt. The ones who didn't eat... some of 'em never clocked out. Their cards are still on that wall.
- L341: So. You eat before midnight. Broom by the door, straws up. And that blue up on the ceiling, you leave it be. Haint blue. Don't nothin' cross it that ain't supposed to.
- L342: And whatever's out there tonight... it's not yours to fix. You just keep the lights on. And you keep breathin'.

*Reading the scene lines:* L198–L217 are the **opening clock-in** (Night 1, Bernie, voiced). L302 and L309 are the **Night 2 hide** (she pulls the player down behind the counter and whispers). L338–L342 are the **Night 4 lore scene** (Bernie sits down: "Daddy's resting").

## 4. Found notes, as built (js/story.js `NOTES`)

The corkboard in the office ("OFFICE WALL") shows every note up to the current night. Numbering in the design docs counts them 1–6 and the history texts H1–H4; the code splits them into ids like n2a, n2b.

| Id | Night | Title | Text (verbatim) |
|---|---|---|---|
| n1a | 1 | Welcome (Earl) | Welcome. Broom by the door. Canopy stays on all night. Front stays unlocked, no matter who tells you different. Eat what Bernie brings. If the cooler drips, it's the pipes. It's always the pipes. — E.D. |
| n1b | 1 | Back hall (Bernie) | Blue paint is for the back door and the canopy. Don't ask me why, ask Mama's mama. — B. |
| n2a | 2 | Mt. Zion bulletin | Mt. Zion Missionary Baptist. Day of prayer, October 27. For our seven. All welcome. |
| n2b | 2 | Flyleaf of the Mayfield family Bible (photocopy) | Written by Abram Mayfield in 1866, so it is not lost. Peter and Sabra, my mother's people, were held by Elias Pratt and worked his mill race. They were laid down by the water. Pratt wrote no names. We write them. We have not moved them. We do not move them. |
| n3a | 3 | County form | INCIDENT: Route 9 station, 10/21 to 10/31/1968. Disposition: NO ACTION. Entries 1 to 7 (7 withheld). Initialed J.B.T. Names on the attached page: Hattie Rawls, Floyd Mayfield, Wendell Boone, Josie Tate, Roy Lee Gaines, Eugene Pike. The seventh line has been scratched out in pencil. |
| n3b | 3 | County map, margin note | Below the line: no building. No digging. See 1853. |
| n4a | 4 | Cooler door (1968) | Taped inside the cooler door, in a hand that isn't anyone's here: "I locked the doors. It was already inside the count." |
| n4b | 4 | Earl | The low side was the quarters, before. Anybody over sixty will tell you not to dig down there. They won't tell you why unless you ask them right. |
| n5a | 5 | Taped to the till (Earl) | If it ever looks like you at the counter and you aren't, don't argue with it. Walk out the back. — E. |

Mapping to design numbering: note 1 = n1a (Earl's welcome); note 2 = n1b (Bernie, blue paint); note 3 = n2a (bulletin); **H1** = n2b (Bible flyleaf); note 4 = n3a (county form; the code adds the six names and the scratched-out seventh line to the text); **H2** = n3b (map margin); note 5 = n4a (cooler door, 1968); **H3** = n4b (Earl, the quarters); note 6 = n5a (taped to the till). **H4** (Bernie at dawn, "Those are our people down there...") is spoken in the cliffhanger, not a note.

Time-clock rack as built: `TIME CLOCK: [player]: IN 10:00 PM (this week) / DALE: day shift / E. DUKES: RETIRED 2003 / D. ALBRIGHT: IN 10/21/68 ... no OUT`. Clipboard line: "OPENING NOTE: broom by the door. Canopy on all night. Front door stays unlocked. Eat before midnight. Count the till twice."

## 5. Weekday texture (js/hollow.js `DAYS` and `SCHEDULE`)

Each night has a one-line weekday note and ambient events (toasts, extra traffic). None changes who is a monster.

| Night | Weekday note (as built) | Ambient events (time after 10 PM clock) |
|---|---|---|
| 1 Mon | "Slow. The county has not noticed you yet." | 10:18 PM Monday call-in on WGHC: someone reads the prayer list (radio). 1:20 AM a county plow truck idles at the road and moves on. |
| 2 Tue | "Trash night. The old soul station plays low." | 10:25 PM trash night, a truck grinds past on Route 9. 1:30 AM a porch light goes off across the road. |
| 3 Wed | "Prayer night at Mt. Zion. Church folks gas up late." | 10:40 PM Mt. Zion lets out Wednesday prayer night; two cars pull toward the pumps. 2:00 AM somebody hums a hymn out in the fog. The radio is off. |
| 4 Thu | "Payday. Lottery line and paper checks." | 10:30 PM payday Thursday, the lottery line is long. 12:30 AM a truck drags a chain down Route 9. |
| 5 Fri | "Friday-night football lets out. Horns on Route 9." | 10:35 PM Friday football lets out; horns on Route 9. 11:30 PM two trucks race past the lot. 3:00 AM the last of the Friday crowd goes home. It gets very quiet. |

## 6. The Night 5 cliffhanger, "SHIFT CHANGE", as built

Triggered when a Story run reaches 6:00 AM on Night 5 alive and employed. About 90 seconds, scripted, **skippable after the first viewing** (the SKIP button appears once `act1Seen` is saved). Verbatim from js/story.js `shiftChange()`:

1. **5:36 AM** — CAM 4 BACK LOT (stamp "05:36 AM FRI 10/28/2005"). The camera looks down the back lot toward the low ground. The fog breathes in and out; low noise bed. Held about 6.5 seconds. No figures.
2. **5:48 AM** — Same camera, stamp "05:48 AM". Caption: "RADIO — WHCR 101.3 ... WGHC 1170 ... WSOL 96.9 ... (dead air on all three)". Audio muted for about 3 seconds.
3. The breaker sound, then two thuds (the time clock): **chunk-chunk**. Camera to the back-hall time clock. Overlay: the player's card **IN 5:58 AM FRI**; below it **D. ALBRIGHT, IN 10/21/68, stamped OUT** (first time since 1968).
4. **CAM 2 COUNTER** (stamp "05:58 AM FRI 10/28/2005"): a clerk in the player's uniform and name (a spawned copy of the Gentleman actor, id `second-shift`) stands at the register where the player should be. **If the week was ragged** (any mistake or any monster served: `totalMistakes > 0 or served > 0`), caption: "CAM 2 — The name tag is on the wrong side."
5. The door bell. **MISS BERNIE:** "Morning, baby." (said to the clerk at the register). Caption: "She says it to the clerk at the register. Then she sees you in the hall. Her smile goes." Then, whispering: "Come here. Don't look at the register. Don't say anything to it."
6. Back lot at dawn (sky and fog shift to a cold blue-gray). Bernie presses a packet of salt into the player's hand: **"Those are our people down there. They've been waiting a long time to be counted. Don't thank it. Don't dig."** (H4.) Low sine tones and filtered noise (the ground breathing out). Then: **"Go home. Sleep. Put the broom by *your* door."**
7. Caption: "At six, Dale walks in the front, hangs up his jacket, and says *"Morning"* to the register. He does not look toward the hall."
8. Title card **HOLLOW CREEK — END OF ACT I** over the dawn lot, then the Coming Soon screen. The save keeps the ledger, the notes found, and `act1Seen`/`act1Done`.

**Design vs as-built differences:** the design (STORY.md `8) specifies a "perfectly kept week = flawless copy, ragged week = one wrong detail" split by the ledger; as built, the wrong-detail caption keys off mistakes/served counters. The design's "Cool Water" hum under the exhale is not present in the story.js sequence (it uses low sine tones and noise); "Cool Water" first sounds in Act II. The design variants (Bernie: "You let it sit down, didn't you." if `bossServed`; colder if the plate was never eaten) are not in story.js. The five-variant Act I ending screens below belong to the generic game ending, not to the Story-mode cliffhanger.

### Failed or non-story endings (js/game.js `ending()`, verbatim)

Title shown over the HOLLOW CREEK logo, then the stats line ("Nights worked / Pay / Monsters served / Bad calls") and CLOCK IN AGAIN / TITLE.

| Kind | Heading | Body |
|---|---|---|
| dead (boss served) | DIDN'T MAKE IT TO 6AM | You said it: "Come in." Dale found the register drawer open at six, the coffee still warm, and your name tag pinned to the corkboard, though you never wore one. |
| dead (3+ served) | DIDN'T MAKE IT TO 6AM | Three of them are inside with you now. They wait in the aisles until the tubes buzz off, then they come for the counter. The Gas-N-Go is hiring again. |
| dead (other) | DIDN'T MAKE IT TO 6AM | Your mind went somewhere the fluorescent light doesn't reach. Dale found you at six, still staring at CAM 2, smiling at something only you could see. |
| fired | YOU'RE FIRED | Too many complaints. The regional manager drives up in a brown Buick and takes your keys. "You turned away half the county, [name]." You drive home at dawn. Something in your rear-view mirror waves. |
| tainted | SURVIVED… MOSTLY | You made it to November. But you let one of them / some of them through, and the Gas-N-Go never quite smells like coffee again. Some nights the store tape shows a customer in aisle two that nobody rang up. |
| survived | SURVIVED | Halloween's over. The sun burns the fog off the pumps. You made $[pay], you're still mostly you, and you made [n] bad call(s). Dale says they're looking for somebody for November. |
| perfect | THE PERFECT SHIFT | Five full nights without a single mistake. Sheriff Boone leaves donuts and a deputy's star on the counter: "For the only one who could see them." On CAM 3, at the far end of the lot, something tall tips its hat and walks into the woods for good. |

(Story mode routes survivors through `act1End(kind)` and the cliffhanger above; "tainted" = at least one monster served; "perfect" = zero mistakes over five completed nights.)

## 7. The Coming Soon screen shown after Act I (as built, index.html `coming-soon`)

> **BOBBYBANGERR PRESENTS — HOLLOW CREEK — ACT II: THE WEEKEND OFF**
> *Part One plays after Friday dawn. Part Two is still ahead.* (The design copy in STORY.md `9 used the quote "You kept the shift. The shift noticed. The night is not the whole town."; the as-built quote line is the one shown here.)
> **WALK THE TOWN** — Step outside the lot. Main Street, the diner, the steps of Mt. Zion, the ridge road. Porch lights, and neighbors who know what time you get off.
> **DAYS AND WEEKENDS** — Sleep, eat, visit, listen. Cookouts, the radio on the porch, Sunday service. The week has a shape, and so does what keeps it.
> **MORE OF THE HOLLOW** — Things are coming up from the low ground that weren't there before. Some of them know your habits already.
> **THE RECORDS** — Somebody is keeping count. Your week carries over.
> COMING SOON · Your save and your habits will carry over. [BACK TO TITLE] [CLOCK IN AGAIN] · © 2026 BOBBYBANGERR

## 8. Branches, ledger and save flags (Act I)

- **The plate.** Eaten before midnight: +6 Sanity and `plateEaten` recorded. Ignored: a small bump to Rider-type and lot effects; the plate is cold by 2 AM; it also lowers copy accuracy (−0.15 per ignored plate).
- **The broom.** Moveable. Ledger routine `broomByDoor`. Night 2 the broom falls (straws down) as a beat.
- **The canopy.** Dark more than 8 game minutes on the storm night: debt + a lot creature.
- **Copy accuracy** (js/town/schedule.js `copyAccuracy`): 1 − 0.1 × refusals − 0.1 × failed clipboard chores − 0.15 × ignored plates, clamped 0..1. High ≥ 0.66, low < 0.4. This number carries into Act II and controls how accurately the Second Shift copies you.
- **Ledger** (js/hollow.js): `shiftsKept` (the "SHIFTS KEPT n/5" count), `totals`, `spots` (where you hide), `nights`, `seenAt`. Story layer adds `seen`, `act1Seen`, `act1Done`.
- **Monster reframing:** each of the 17 archetypes has a `hollowKind` and a Hollow-voiced note (see [CREATURES.md](CREATURES.md)); ordinary lot creatures are the "early" Hollow births, and Act I's endgame creature is the Second Shift (the Gentleman, the Night Manager).

## 9. Twists and mysteries planted in Act I (all answered later; see [MYSTERIES.md](MYSTERIES.md))

1. The **1968 clerk**, Dennis Albright, and the card that was never punched OUT until the Friday morning the player's week was kept.
2. The **seven** who disappeared or were "found wrong" in the eleven nights of October 1968 — six names are read on the radio and written on the county form; the seventh is scratched out and lost to static.
3. **"See 1853."**
4. **Who the copy is.** Dale says "Morning" to it; Bernie says "Morning, baby" to it before she sees the real clerk.
5. **Why Bernie knows.** She was fifteen in 1968 and stood the counter with her father.
6. **The low ground** ("Those are our people down there") and the instruction not to dig and not to thank it.
7. **Earl's rule:** "You don't keep it out. You keep the same hours, so it knows where the edge is."

## 10. Appendices

- **[Customers, tells and events (all 31 customers and 18 events, verbatim)](ACT1-CUSTOMERS-AND-EVENTS.md)**
- Customer index (night, order, name, human/monster):

| Night | # | Name | Human / monster | Archetype | Arrives |
|---|---|---|---|---|---|
| 1 | 1 | Earl Dukes | human | regular | 22:12 |
| 1 | 2 | Diane Coleman | human | nurse | 23:05 |
| 1 | 3 | Walter Hale | MONSTER | salesman-from-1952 | 00:38 |
| 1 | 4 | Roosevelt Belcher | human | farmer | 02:05 |
| 1 | 5 | Red Mooney | human | trucker | 04:20 |
| 2 | 1 | LaShonda Tillman | human | mom | 22:20 |
| 2 | 2 | DeMarcus Peck | human | teen | 23:10 |
| 2 | 3 | Curtis Hall | MONSTER | mill-worker | 00:05 |
| 2 | 4 | Brother Harold Oates | human | priest | 01:00 |
| 2 | 5 | Sol Reyes | human | hippie | 02:15 |
| 2 | 6 | Hank Loomis | MONSTER | trucker | 03:20 |
| 3 | 1 | Tom Briggs | human | trucker | 22:15 |
| 3 | 2 | Clara Whitlock | MONSTER | drowned-woman | 22:55 |
| 3 | 3 | Gwen Stover | human | worker | 23:40 |
| 3 | 4 | Terrance Flynn | human | teen | 00:30 |
| 3 | 5 | Vic Haskell | MONSTER | farmer | 01:20 |
| 3 | 6 | Mother Ruth Pembroke | human | oldlady | 02:25 |
| 3 | 7 | June Calder | MONSTER | mom | 03:35 |
| 4 | 1 | Earl Dukes | MONSTER | mimic-regular | 22:12 |
| 4 | 2 | Patrice Shaw | human | nurse | 23:00 |
| 4 | 3 | Dee Cho | human | worker | 23:50 |
| 4 | 4 | Otis Lang | human | farmer | 00:40 |
| 4 | 5 | Rev. Ellis Calhoun | MONSTER | salesman-from-1952 | 01:50 |
| 4 | 6 | Vivian Lyle | MONSTER | waitress | 03:00 |
| 4 | 7 | Connie Alvarez | human | hippie | 04:20 |
| 5 | 1 | Toby Meeks | human | kid-in-mask | 22:20 |
| 5 | 2 | Helen Reeve | MONSTER | mom | 23:10 |
| 5 | 3 | Roy Bell | human | worker | 00:05 |
| 5 | 4 | Loyd Osterman | MONSTER | suit | 00:50 |
| 5 | 5 | Ivy Quinn | MONSTER | teen | 02:00 |
| 5 | 6 | The Gentleman | MONSTER | the-gentleman | 03:45 |

## 11. The Act I design bible (verbatim snapshot of docs/STORY.md)

The design document Act I was built from: the charter, the families, the roster, the night-by-night beat sheet, the 1968 clerk, Bernie's plate, the notes and radio table, the history texts H1–H4, the cliffhanger design and the hooks. Where it differs from the as-built sections above, the as-built sections win.


> **Snapshot of docs/STORY.md as of main 97337e7 (Dec 14, 2026).** Headings below are demoted one level.

## HOLLOW CREEK — story bible (Act I)

This is the Act I story document for Hollow Creek: characters, nights, lore, and the Night 5 cliffhanger. It is included in full. This repository is public by the owner's choice, spoilers included.

Source document: Act I, "The Margin" (Mon Oct 24 – Fri Oct 28, 2005).

---

## HOLLOW CREEK — ACT I: "THE MARGIN" (Mon Oct 24 – Fri Oct 28, 2005)

Five nights, story present from minute one. Built on the existing 5 nights, 31 customers, 18 events and the radio/notes channels. Lore is LORE.md; nothing here contradicts it. The big mysteries stay open on purpose (§10).

### 0. Charter for the history  (applies to every line in this file and every later one)
1. The history is the source of the horror. The enslaved dead are never monsters, never jump-scare fodder, never a visual gag, never "angry ghosts".
2. The Foundation That Breathes is the Hollow *using* their remains. Write and stage it as grief: slow, warm, heavy, mournful. It does not chase or grab in Act 1; it is sound, fog, ground.
3. Black characters are neighbors with jobs, humor, flaws and knowledge. Not mystics, not exposition machines. No caricature, no heavy phonetic dialect, no slurs, anywhere, ever.
4. Church and gospel are sincere. They are never distorted into scares (the signal may drop; the song stays whole).
5. White characters (Boone line) are secondary, human, and complicit through paperwork, not cartoon villains.
6. The word "slavery" is used plainly when the history is spoken (Bible flyleaf, §7). Names matter: where the dead are named, they are named with dignity.
7. Review gate: every §7 text is shown to Bobby before it ships.

### 1. How the story is delivered
No cutscenes. Environmental, conversational, habitual: the plate, the clipboard, the broom, the notes, the phone, the radio, regulars' small talk, the camera feeds. Data: `data/story.json` (beats `{id, night, time, kind: note|radio|npc|plate|sfx|card|cam, text, once}`), played by a small `js/story.js` hooked to `game.startNight`, the clock `advance()`, `arrive()`, and the `INTER` interactions. All beats are optional to see; none block the loop.

### 2. The families (2005)
**Boone line (county paper):** *Sheriff Ray Boone* (63, white; already in the game: "Sheriff Boone"). Tired, courteous, keeps the low-ground roads dark and the reports short. *Deputy Tyler Boone* (29, white, his nephew). Honest, jumpy, doesn't know the whole ledger. *County Clerk Judith Boone Tate* (66, Ray's sister). Never seen on screen in Act 1: her handwriting and stamps are on forms ("J.B.T." initials). The second deputy, *Andre Whitfield* (34, Black), is outside the lines: a normal cop who thinks the old stories are folklore.
**Mayfield line (church and diner):** *Deacon Alvin Mayfield* (72). Mt. Zion Missionary Baptist, soft-spoken, kind, evasive about "why the canopy stays on". *Odessa "Miss Dess" Mayfield* (69). Runs the diner Thursday to Sunday, calls the clerk "baby" and the landline at 1 AM to ask if they ate. *Tamika Mayfield-Greer* (33). Choir director and school-bus driver; covers the plate when Miss Bernie can't. The family descends from Peter and Sabra (§7).
**Hargrove line (the station):** *Lucius "Mr. Luke" Hargrove* (78). Bought the station in 1971, never closed it, now home with a bad heart; heard by phone. *Bernice "Miss Bernie" Hargrove-Cole* (52). Was 15 in 1968. Paints the haint blue every September, **brings the plate**. *Earl Dukes* (71, old night clerk 1974–2003; the game's "Earl", wife Mabel). Regular, storyteller, kind. *Dale* (day man, Bernie's nephew; already in the game).
The three lines never meet on screen in a planned way; they just keep turning up in each other's errands (Tamika brings Miss Bernie's plate).
**Player:** the night clerk, hired in September after the last clerk "didn't finish his week" (his card still in the rack). Name chosen at New Game (existing flow). Customization hooks are CUT for this week (§ BUILD-ORDER).

### 3. Customer roster (31 ids, names change; keep ids and tells)
Locals are mostly Black, in many ages/jobs; wrong-decade and through-traffic characters stay as they are. `data/customers3d.json` `name`, `appearance`, `dialogue`, `purchase` updated; monster tells unchanged.
| Night | id → new name (role) |
|---|---|
| 1 | c1 Earl Hodge → **Earl Dukes** (old clerk, regular) · c2 Diane Cole → **Diane Coleman** (Black ER nurse, home from county seat) · c3 Walter Hale (Pressed Salesman) keep · c4 Ray Belcher → **Roosevelt "Rosie" Belcher** (farmer, 60s) · c5 Red Mooney keep (trucker, passing through) |
| 2 | c1 Linda Voss → **LaShonda Tillman** (mom, baby with croup) · c2 Jimmy Peck → **DeMarcus Peck** (17, football jersey, snacks after a game) · c3 Curtis Hall keep (Static Man) · c4 Fr. Donnelly → **Brother Harold Oates** (deacon, candles for a vigil) · c5 Sol Reyes keep (drifter) · c6 Hank Loomis keep (Echo Trucker) |
| 3 | c1 Tom Briggs keep (trucker) · c2 Clara Whitlock keep (Drowned Hitcher) · c3 Peg Stover → **Gwen Stover** (plant shift) · c4 Andy Flynn → **Terrance Flynn** (17) · c5 Vic Harlan → **Vic Haskell** (monster) · c6 Ruth Pembroke → **Mother Ruth Pembroke** (church mother, 80s) · c7 June Calder keep (monster) |
| 4 | c1 Earl mimic → Earl Dukes (mimic) · c2 Patty Shaw → **Patrice Shaw** (nurse) · c3 Dee Cho keep · c4 Bud Lang → **Otis Lang** (retired mill hand) · c5 Rev. Ellis Calhoun keep (wrong-decade) · c6 Vivian Lyle keep ("waitress at Miss Dess's", she isn't) · c7 Connie Alvarez keep |
| 5 | c1 Toby Meeks keep (kid in a Halloween mask, with his aunt) · c2 Helen Reeve keep (monster) · c3 Roy Bell keep (worker) · c4 Loyd Osterman keep (monster) · c5 Ivy Quinn keep · c6 The Gentleman → **The Gentleman** (the Second Shift's first form) |
Dialogue pass rules: 2005 Southern speech with light rhythm ("y'all", "baby", "mm-hm", "I'm fixing to"), local food, Friday-night football, church, hospital shifts, cookouts; no caricature.

### 4. Night-by-night beat sheet (existing events in *italics*)
**N1 Mon Oct 24, rain: "The Rules Nobody Wrote Down."** 10:05 Miss Bernie arrives, hands over **the plate** (§5), checks the **broom** (§6), points at the clipboard where a new line is written in pencil. 10:40 radio: WHCR rotation, Big Reg talks Friday-night football. Found note #1 under the register mat (Earl's welcome). *12:50 back-room drip*: haint-blue paint cans, note #2. *3:10 breaker* (tutorial walk). 5:55 Dale. Office time-clock rack shows the player's card, Dale's, Earl's (retired) and a yellowed card **D. ALBRIGHT: IN 10/21/68, no OUT** (§4 mystery).
**N2 Tue Oct 25, dry: "Friends of the Station."** 11:30 Deacon Alvin comes in for coffee, says the station has "been open thirty-four years; nobody asks why." Brother Harold buys candles for a vigil. 1:00 landline: Miss Dess, "You eating? Check your door." *3:35 pumps*. First camera oddity: CAM 3 (lot) shows a figure standing in the space between two lights, gone on the next sweep (Lot Creature). Radio 1170: Night Watch reads community notices (§6). Note #3 (Mt. Zion bulletin) and the **Bible flyleaf** if the player walks to the office (§7, H1).
**N3 Wed Oct 26, rain: "Paperwork."** 12:30 Sheriff Boone's cruiser pulls in for coffee: "anything worth writing down?" asks the player not to call about "lights out on Pratt Mill Road." 2:00 Deputy Tyler Boone, nervous, asks if a man in a suit came by. The plate comes from Tamika, not Miss Bernie. In the office file cabinet: **county form "NO ACTION"**, 7 lines, 1968, initials J.B.T. (note #4). Radio 96.9: Mr. Cleo plays "Blue Door Blues" and jokes "paint your door, church."
**N4 Thu Oct 27, storm: "Lights."** *1:30 breaker*: storm takes the canopy. If the canopy stays dark > 8 game minutes the ledger takes debt and a Lot Creature spawns (§ SPEC 5). Earl Dukes visits (real, then the mimic later in the night). Earl tells the 1968 version he saw (§4 mystery). Miss Bernie's plate has **salt** in it; "put a line at the back door." Note #5: Albright's own note taped inside the cooler door.
**N5 Fri Oct 28, last shift of Halloween week: "The Count."** Toby Meeks in a mask. WHCR mixshow; Night Watch reads the 1968 notice: six names, then the seventh is lost to static. The Gentleman arrives after 4:00. 5:36+ the cliffhanger (§8).

#### The 1968 clerk (early mystery)
Facts the *game* can state: Oct 21 1968 a clerk named **Dennis Albright**, 23, from Dayton, Ohio, hired a week earlier, locked every door from inside, switched off the canopy, and refused the regulars. For eleven nights seven people disappeared or were found wrong. Silas Hargrove and his son Lucius restored the old routines "with a family member" (Bernie, 15, stood the counter with Lucius). Crossings stopped by spring. Albright's card has no OUT; his Buick sat at pump 3 until Christmas.
Unresolved (hooks, never answered in Act 1): where Albright went; what "wrong" meant; the 7th name; who the Second Shift is copying.
Pieces, ranked by when they appear: N1 the card; N2 bulletin "day of prayer for our seven, Oct 27 1968"; N3 the county form (7 lines, names 1–6 legible: **Hattie Rawls, Floyd Mayfield, Wendell Boone, Josie Tate, Roy Lee Gaines, Eugene Pike**; the 7th scratched out in pencil); N4 Earl: "He wasn't wrong that something was out there. He was wrong about the doors. You don't keep it out. You keep the same hours, so it knows where the edge is." and Albright's cooler note; N5 radio names.

### 5. The person who brings the plate
**Miss Bernie.** Each night a foil-wrapped plate on the counter at ~10:05 (N1 fried whiting, greens, cornbread, sweet tea; N2 smothered chops and rice; N3 Tamika's fried chicken and mac and cheese; N4 baked chicken with the **salt packet**; N5 she is not there at 10, she comes at 5:50 with breakfast). Rules she gives in passing, never as a tutorial: "Eat before midnight, baby." "Don't set it by the door." "Broom stays straws-up." "Leave the front unlocked, I don't care who tells you different."
Gameplay: the plate is an `INTER` item at the counter. Eating it once before 12:00 AM gives +6 Sanity and records `plateEaten` (a ledger routine, SPEC 5). If not eaten, the Rider-type and Lot effects get a small bump; the plate is cold by 2 AM.
Her arc: warm → watchful → she is the first to see the Second Shift (§8).

### 6. Haint blue, the broom, found notes, radio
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

### 7. The slavery-era history (gated text; Bobby reviews before ship)
Delivered in Act 1 as *documents the families wrote*, not as a lecture. Only the minimum; the rest is Act 2+.
- **H1 (N2, flyleaf of the Mayfield family Bible, shown in the office as a photocopy Deacon Alvin left on the corkboard):** "Written by Abram Mayfield in 1866, so it is not lost. Peter and Sabra, my mother's people, were held by Elias Pratt and worked his mill race. They were laid down by the water. Pratt wrote no names. We write them. We have not moved them. We do not move them."
- **H2 (N3, county map margin, J.B.T.):** "Below the line: no building. No digging. See 1853."
- **H3 (N4, Earl):** "The low side was the quarters, before. Anybody over sixty will tell you not to dig down there. They won't tell you why unless you ask them right."
- **H4 (N5, Bernie, at dawn):** "Those are our people down there. They've been waiting a long time to be counted. Don't thank it. Don't dig."
Rules: no depiction of violence against the enslaved; no reenactment; no visual of bodies. The Hollow is the horror (the fog, the count, the accounting), the history is the cause and the weight.

### 8. The cliffhanger: end of Night 5 ("SHIFT CHANGE")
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

### 9. COMING SOON / NEXT UPDATE screen (copy; also reachable from the title menu)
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

### 10. Hooks for the next update (Act II)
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

