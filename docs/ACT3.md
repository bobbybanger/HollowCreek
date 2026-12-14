# HOLLOW CREEK — story bible (Act III)

This is the Act III story document for Hollow Creek: four required nights, the records opened, the line on the old map, and the Saturday-dawn cliffhanger. It expands `docs/ACT3.md` (draft story plan, Dec 7, 2026) to the length and grain of the Act I bible (`docs/STORY.md`). Every decision in `docs/ACT3.md` is kept. New detail is listed at the end under "What I added". Not yet built.

Source document: Act III, "Below the Line" (Tue Nov 1 – Sat Nov 5, 2005).

---

# HOLLOW CREEK — ACT III: "BELOW THE LINE" (Tue Nov 1 – Sat Nov 5, 2005)

Four required night shifts (Tue–Fri) with the town open by day, ending at Saturday dawn. The title is Judith Boone Tate's map margin: "Below the line: no building. No digging. See 1853." **Logline:** The weekend was covered. Tuesday you have to clock in anyway. The line on the old map is real, the names the county scratched out are still kept somewhere, and the count is no longer only happening at the station. This act answers two questions plainly: what is under the old foundation, and who keeps count. It leaves the player's own name entering that account for Act IV. Lore is LORE.md; the Act I charter applies.

## 0. Charter for the history (Act I §0 applies unchanged; Act III additions)
1. The answer under the ground is said plainly and with dignity: the graves of the enslaved, never moved. Nothing is shown: no bones, no open graves, no grave-robbing set dressing.
2. The Foundation That Breathes rises only if the ground is disturbed (a branch). Even then it is slow, local, mournful. It never hunts through town and is never fought for loot. Bernie never treats it as an enemy.
3. Pearl Annie Shorter, the seventh name, is never a ghost, a monster or a jump scare. She is named, remembered and left in dignity.
4. The unsung verses of "Cool Water" are names. When spoken, the music is not distorted and nothing appears.
5. Ray and Judith Boone are complicit through paper, not villains. No speeches about evil.
6. Review gate: every §7 text is shown to Bobby before it ships.

## 1. How the story is delivered
As Act I and Act II: environmental, conversational, habitual, no cutscenes except the skippable cliffhanger (§8). Data `data/story3.json`, same beat schema as Act II plus `kind: ledger|register|quilt|card`. Readable record props (ledger pages, the register, quilt blocks, time cards) open in the existing note viewer. The `Schedule` now enforces `shiftRequired` Tue–Fri (Monday was a holiday; the next required night is Tuesday): clock-in by 10:00 PM; late = the Second Shift is already working. Day phase 8:00 AM–6:00 PM; the player must sleep some of it or carry exhaustion into the shift. Miss Dess's diner stays Thu–Sun 7–3.

## 2. The cast (families unchanged; new: Judith on screen, Pearl Annie by name)
**The player.** Works Tue–Fri nights again in a town that has started to file them in two places. Act II choices (visits, sleep, whether they saw the figure, debt) set how accurately they are copied and how fast people defer to the other clerk.
**Miss Bernie.** Guide, never an exposition machine. Goes as far as the elevation line. Names "our people" at the ground and still says don't dig, don't thank it. Reckless player: colder. Kept plate and broom: she stays with you at the line.
**Sheriff Ray Boone (63).** On screen in person for the whole act. Tired, courteous, complicit through paperwork. Walks into the station Tuesday and looks at the rack too long. Pulled into "See 1853" whether he wants it or not. Will stand at the line and not cross lightly. His choice: a real report, a name, or another short "NO ACTION." Neither savior nor villain; he has kept the low roads dark and the files thin for years, and he knows it.
**Judith Boone Tate (66).** First appearance. County clerk. Dry, precise, not theatrical. Shows a ledger if you or Ray force the issue; still prefers the file closed. "J.B.T." becomes a person.
**Deputy Tyler Boone.** Learns more of the ledger than he wanted. Jumpiness becomes fear, then a possible bad idea: going below the line to "clear" the foundation. A branch if not stopped.
**Deputy Andre Whitfield.** Thinks it's folklore until a name in the church register is a name he knows from living people. Doesn't become a mystic; becomes quiet.
**Mother Ruth Pembroke.** If not pushed in Act II, shows the older register and enough of the quilt to give the seventh name its dignity. The quilt is a remembering, not a puzzle skin.
**Deacon Alvin, Miss Dess, Tamika.** Daytime continues. Dess still asks if you ate. Alvin goes as far as "the line has always been there." Tamika can take you to Mother Ruth.
**Earl Dukes.** Says what he wouldn't on Sunday, if you sat with him: a few sentences about doors, hours, and why the seventh name was kept out of the county book.
**Dale.** Still says "Morning" to whoever is at the register. By Friday he may hesitate. That hesitation matters.
**Mr. Luke.** A phone call if the station's habits slip; he cannot come in.
**The Second Shift.** Works when you're late or is already standing when you arrive. A rival pattern Tue–Fri, not a boss. The Night 5 Gentleman logic can recur; the horror is substitution.
**Pearl Annie Shorter (the seventh name, 1968).** 41 in 1968, worked at the diner, walked down to the station when the canopy went dark, and was "found wrong." The county scratched her out after "NO ACTION." Her family asked the paper to stop; the church register did not. Never on screen.
**New minor (Act III):** *Corinne Shorter Bell* (60s, Pearl Annie's niece; sings alto at Mt. Zion; one scene Thursday, her choice to be there). Act II's Rev. Odom, Loretta Gaines and June Bug Pike continue.

## 3. Customer roster (4 nights; Act I ids and tells reused; new ids `a3-n#-c#`)
| Night | Customers (role, use) |
|---|---|
| Tue Nov 1 | Ray Boone (in person, coffee) · Diane Coleman (n1-c2, back on nights) · Tom Briggs (n3-c1, trucker) · Hank Loomis (n2-c6, Echo Trucker: says your name late; Hollow Has Your Shape) · Curtis Hall (n2-c3, Static Man: missing on CAM 3) · a3-n1-c1 Corinne Bell (buys stamps and gas, says nothing about Pearl) |
| Wed Nov 2 | Tyler Boone (asks about shovels) · LaShonda Tillman (n2-c1) · Terrance Flynn (n3-c4) · a3-n2-c1 The Toll Man (Quiet Accounting: "Your ticket's already paid. Tonight, too.") · Vivian Lyle (n4-c6, Plat-Eye: "Dess is short a girl") · Brother Harold Oates (n2-c4) |
| Thu Nov 3 | Tamika (brings the plate) · Gwen Stover (n3-c3) · Otis Lang (n4-c4) · a3-n3-c1 Shelf Crawler (Rider: counts the salt, "steals the salt") · a3-n3-c2 Cold Caller (asks for "the church by the water") · Patrice Shaw (n4-c2) |
| Fri Nov 4 | DeMarcus Peck (n2-c2, after the region playoff) · Roosevelt Belcher (n1-c4) · Andre Whitfield (off duty, quiet) · Long Shadow / Breaker Eater (only if the canopy fails) · The Gentleman (n5-c6, the Second Shift) · Dale (early) |
Serve / Refuse / Sheriff loop unchanged. Calling the sheriff now brings Ray in person, not just the cruiser.

## 4. Night-by-night beat sheet (day attached)
**T Tue Nov 1, fog late: "Clock In Again."** *Day:* the town after Halloween; candy wrappers in the gutters. The diner is closed (Thu–Sun). 1:00 Dess comes by the ridge house with leftover cake: "You eating? You look like you slept in your shoes." The ridge-house broom may not be where you left it (moved if `riderIn` or debt ≥ 3). *Night:* 9:50 arrive. The figure may already be at the register (always if late; if `arguedFigure`, always). You can work the night anyway. Your card reads **IN 10:00 PM** before you touch it. Take the counter: the figure steps back into the hall; on CAM 2 it holds the register for three more sweeps. You cannot make the cameras unsee what they saw. 10:05 Bernie's plate. 12:30 **Boone comes in, in person**, coffee, looks at the rack: Albright's slot empty, your IN from a time you may not have been standing there. "Anything worth writing down?" He says your name on time, or slightly late, depending on debt. Then, quietly: "Don't take the low road without telling me." That's as close as he comes to care. 2:15 radio (§6). 3:00 Echo Trucker. 4:40 Static Man off CAM 3. 5:55 Dale: "Morning," to you; his eyes go to the hall.

**W Wed Nov 2, dry and cold: "See 1853."** *Day:* 1:00 PM the county clerk's records room, an annex behind the sheriff's office. Judith on screen. She lays out the 1853 map: the line is a real elevation line; no building, no digging below it. The 1968 form, still "NO ACTION," seventh line scratched. Judith: "The scratch was requested. It wasn't an accident. I don't scratch by accident." Ray arrives or is present; a Boone-family scene, paper on the table, Ray silent too long. The player learns the station was built at the margin in 1958, not below the line, and that the old foundation (mill, burned church, burying ground) is below it. Judith hands over H9 (§7) only if Ray says "Show them." Mrs. Albright's letters, 1968–1974, all stamped NO REPLY, are in the same box. *Night:* the Quiet Accounting starts small: a line short on a ticket, a chore marked "done" that you didn't do, the Toll Man's "already paid." 2:00 Tyler: "Somebody ought to dig it up and settle it. Uncle Ray won't." Talking him down (`tylerStopped`) vs. shrugging (`tylerLoose`).

**Th Thu Nov 3, rain after dark: "The Quilt and the Register."** *Day:* gate: not `ruthPushed` and church trust (homecoming attended or two Sunday-area visits). 3:00 Tamika or Alvin walks you to Mt. Zion. In the side room Mother Ruth opens the older register and enough of the quilt to name **Pearl Annie Shorter** properly (H10, H11). If the player saw the 1967 diner photo, they can recognize her; the name was never given in Act II. Corinne Bell is there by her own choice; she says one thing: "Aunt Pearl made the best tea cakes in this county. Put that in your book too." The quilt is memory work. "Cool Water": the verses nobody sings out loud, if spoken, are a listing of names, including the ones the county would not keep; the music is not distorted. Andre, if he came with Tamika, reads a name he knows from a living family and goes quiet. Earl, if sought after, adds only: "The family asked the courthouse to stop writing. Stopping the writing didn't stop the count." *Gate failed:* Mother Ruth sends a sealed envelope by Tamika with one line: "Shorter. 1968. We keep her." *Night:* Plat-Eye or Rider pressure rises. 10:05 Tamika's plate. 1:40 Shelf Crawler counts the salt. The Second Shift may finish a chore you left mid-way; CAM 1 shows the mop moving.

**F Fri Nov 4, cold, clear, then fog: "The Warm Ground."** *Day/dusk:* 4:30 PM the foundation set piece. Bernie goes to the line. Boone goes as far as the line; whether he steps below depends on the branch (reluctant, not cowardly). What's under the foundation, stated plainly: the unmarked and barely marked graves of the enslaved, never moved after 1853; later burials from the 1847 church fire closer to the water; the mill abandoned; the Hollow bound to that saturated ground. The set piece is breath, warmth, weight, steam, and living people saying names with dignity. If Tyler (`tylerLoose`) or the player digs, the rise is slow, local, mournful, and it costs; Bernie still refuses to treat it as an enemy. This is the answer to **who keeps count** (H12): not Judith, not Boone, not a single clerk. The Hollow keeps accounts by presence, absence and habit. The three lines keep the margin by repetition. The paper is only a shadow. Albright tried to stop the count by locking the doors and killing the canopy; the seven were the cost. His Friday **OUT** closed that unfinished 1968 line — it was never the timesheet Earl (1974–2003) or any later clerk punched — so the account could move the open slot to a living clerk who had just kept a full week. The night presence itself had gone on the whole time, on other people's cards. The Second Shift is how the margin stays lit when the living clerk steps off the pattern. *Night:* playoff night; 101.3 carries the game. 10:05 no plate (Bernie stayed late at the line); Dess sends one by DeMarcus at 11:30. 2:40 radio dead-air bed (§6). 5:36+ the cliffhanger (§8).

### Albright and the seventh name (Act III pieces)
Pieces, in order: T the empty slot and Boone's look; W the requested scratch, the 1958 siting, Mrs. Albright's unanswered letters (1968–1974, the last in the year Earl's own card begins); Th the register and quilt (if the player saw the 1967 diner photo, this is when the unnamed waitress is named); F the count, and the meaning of the OUT stamp. Answered: what's under the foundation; who keeps count; who the seventh was; that Albright's card was an unclosed 1968 line, not an open job. Still open (Act IV): where Albright is buried; what "found wrong" meant; whether the Second Shift wears Albright's habits under the player's face; whether the player remains a person in the valley or only a shift.

## 5. The person who brings the plate
**Tue:** Bernie, 10:05, red rice and smoked sausage. **Wed:** Bernie, oxtails ("Dess made too many on Sunday"). **Thu:** Tamika, fried chicken and macaroni, plus a slice of Corinne's tea cakes if the showing happened. **Fri:** no Bernie; Dess's plate by DeMarcus at 11:30 (fish, cornbread). Rules unchanged: eat before midnight, don't set it by the door. `plateEaten` returns; +6 Sanity. Bernie's arc: frightened → steady at the line → a new fear she won't dress up (§8).

## 6. Haint blue, the broom, salt, found notes, radio
**Habits now carry their documented bonuses.** *Salt line:* at the station back door or the ridge-house door; Barefoot Pilgrim and Plat-Eye forms stop at it; Shelf Crawler steals one packet per night. *Refusal:* not following a Plat-Eye off the lot ends its pursuit. *Broom:* straws-up delays the Rider by one in-game hour per kept night. *Haint blue:* the restroom and back door frames slow Open Mouths reflections.
**Found notes (continuing numbering):**
15. (T, rack, Albright's slot) A blank card, no name, punched IN 10/31/05.
16. (W, Judith's ledger tab) "Below the line: no building. No digging. See 1853."
17. (W, 1968 form, reread) "Disposition: NO ACTION. Entries 1–7 (7 withheld)."
18. (W, box, Mrs. Albright, 1974) "This will be my last letter. If anyone knows where he is buried, I would only like to know." NO REPLY.
19. (Th, register) "Shorter, Pearl Annie. October 1968. We keep her here."
20. (F, Boone, if he writes) "Pratt Mill Road remains unlit. No further action at this time." Braver branch: "Canopy was on. The clerk was not alone."
21. (F, unsigned, on the till or the house) "THE COUNT INCLUDES THE WEEK. THE COUNT INCLUDES THE NAME."
22. (Sat dawn, Bernie, salt packet wrapper) "Keep the broom. Keep your name. Say it out loud on the porch."
**Radio:**
| When | Station | Line |
|---|---|---|
| T 2:15 | 101.3 Big Reg | "the night clerk at the Route 9 station," the name late, or early |
| W 12:40 | 1170 Night Watch | notices: Mt. Zion revival Thursday; "the Shorter family thanks you for your prayers" (an old notice reread by mistake; Elroy stops, apologizes) |
| Th 1:30 | 1170 | notices stop, as if counting; then "thank you for listening" |
| F 9:00 | 101.3 | region playoff, Hornets; ordinary joy |
| F 2:40 | all three | brief dead-air bed under an intact hymn or soul instrumental; the song returns whole |

## 7. The slavery-era history (gated text; Bobby reviews before ship)
- **H9 (W, Judith's 1853 ledger, full entry):** "October 1853. Ground below the mill road closed to burial and building by the court after the drownings. Pratt's people lie there as they were laid, about forty in the years of the quarters, and the eleven of '47 nearer the water. No count was made. No names were taken. Line drawn at the old camp height." Judith: "My great-grandfather wrote 'no count was made' like it was a good thing."
- **H10 (Th, Mt. Zion older register, first page, 1867):** "These are the ones laid by the water before freedom, written down from the memory of those who carried them: Peter. Sabra. Hester. Cato. Dinah. Moses. Rhody. Abram. Phillis. Isaac. Mourning. And the ones whose names were known to God and not to us." Later pages add 1968: the seven, Pearl Annie last, "We keep her here."
- **H11 (Th, Mother Ruth, the verses):** "We don't sing these for company. Cool water, carry Peter. Cool water, carry Sabra. Cool water, carry Pearl Annie. It goes on. That's all the verses are. Names, so they don't go in by themselves."
- **H12 (F, Bernie at the line):** "It isn't the paper that counts. It isn't Judith, it isn't Ray, it isn't me. It counts who stays, what's lit, what's left lying. We keep the light on and the hours the same. That's all we ever had. And we say their names, because nobody else would."

## 8. The cliffhanger: Saturday dawn ("THE NAME ON THE CLOCK")
Triggered at 6:00 AM Saturday in a Story run alive and employed. **~90 s**, skippable after first view.
1. **5:36** CAM 4: the low ground breathing, steam in the cold. If anyone dug, the fog holds a shape's height for 2 s, then settles.
2. **5:48** Your face on CAM 2 lags a half second, or belongs to an earlier night (debt-scaled).
3. **5:55** The time clock punches, *chunk-chunk*. On the rack: a new punch you didn't make on your card, or (kept-margin path) a second card in your name, typed. Boone, at the door with a form in Judith's hand: the 1968 page, with a blank eighth line after Pearl Annie's, as if the count has room.
4. **5:58** Boone either files a short truthful page or files nothing (branch). He sets it on the counter: "That's what I've got."
5. **6:00** Dale walks in. He hesitates at the register, or doesn't. If he hesitates, he says your name. If not, he says "Morning" to the counter and you are in the hall.
6. **Back lot, dawn:** Bernie: go home, keep the broom, don't dig. If she's still with you, a new fear she won't dress up: "It's started to include you." Somewhere on the ridge, someone says your name at the wrong time.
7. Title card **HOLLOW CREEK: END OF ACT III**; Coming Soon (§9). Fade.
*Variants:* `tylerLoose` → Tyler's cruiser is parked below the line at dawn, door open, radio on. `ruthPushed` → no register page in the save; Bernie's line ends "and nobody wrote her down for you." Boone wrote → note 20 braver text in the save.

## 9. COMING SOON / NEXT UPDATE screen (draft; Act IV is not written)
**BOBBYBANGERR PRESENTS / HOLLOW CREEK / ACT IV: WHAT STAYS PUT** (title approved by Bobby, Dec 14, 2026, 4:02 PM ET)
> The count has room for one more.
- **YOUR NAME** — Somebody else is answering to it.
- **DAYLIGHT** — Can you still walk the town as yourself?
- **THE GROUND** — What was never supposed to be moved stays put.
Footer as Act I §9. No spoilers.

## 10. Hooks for the next update (Act IV)
1. The Hollow Has Your Shape: records, cameras, other people's speech.
2. The blank eighth line.
3. Whether the player stays a person in the valley or only a shift.
4. Where Dennis Albright is buried; his mother asked.
5. Whether anyone tries to move what was never supposed to be moved.
6. Boone's page, written or not, and what Judith does with it.
7. Tyler, if he went below the line.
8. Pearl Annie's name kept or lost in the county book.

## 11. Systems, branches and build notes
**Systems (Phase 3 living town, Phase 4 escalation, Phase 5 branching):** required shifts Tue–Fri with town days; psychological layer (clock labels, CAM lag, delayed name, rewritten notes, pay short on the Friday report) fed by Acts I–II debt; mid-act gates (Ruth shows the quilt; Boone writes; anyone digs); habit bonuses (§6); records as readable objects; no permadeath, colder text for failed or tainted weeks. **Debt:** +1 missed shift, +0.5 per broken routine, +2 digging, −0.25 per kept night; range 0..10, ≥6 face-lag, ≥8 the Second Shift transacts with customers while you're on the floor.
**Branches (always reach §8):** *Kept margin* → showing available; foundation is grief and knowledge, not a rise; Boone may write an honest line; copy accuracy high and so more frightening; daylight recognition mostly holds. *Broken margin / high debt* → more Quiet Accounting; pay short; names late; Dale doesn't hesitate; Tyler may go below; the Foundation set piece is heavier; Ruth may refuse again. *Boone writes / doesn't* → both carry; writing doesn't solve the Hollow, only changes what the paper knows and how Tyler and Judith treat you. *Digging* → a serious taint, not a puzzle reward. *Confronting the Second Shift* → no boss kill; work beside it, leave by the back, or lose the night to it. Failed weeks use existing endings, rebranded; the hook still names that the count has begun to include the clerk.
**Save:** ledger, debt, notes 15–22, `ruthShowed`, `boonesWrote`, `dug`, `tylerStopped`/`tylerLoose`, `daleHesitated`, `act3Complete`.
**Build notes (free tools only):** visible, animated Boone on a CC0 rig; Judith and a fuller Mother Ruth; records room; church side room; foundation landscape at the line (terrain, steam, fog; no gore). Psychological UI, habit bonuses, Act II branch flags, quilt and register as original 2D readable props. Same stack: three.js, esbuild, CC0 characters, procedural radio; voiced lines only within the existing voice setup.

---

## What I added (new vs. `docs/ACT3.md`)
Kept from their plan: title, dates, logline, every role and arc (Pearl Annie's facts unchanged), locations, creature escalation, systems, all five chapters, the who-keeps-count answer, their notes (here 16, 17, 19, 20, 21) and radio lines, all branches, the Act IV hook and build notes. New: Act I section structure; the four-night customer roster; timed beats; Corinne Shorter Bell; Mrs. Albright's letters; the Tyler `tylerStopped`/`tylerLoose` split; habit bonus numbers; H9–H12; scripted cliffhanger and variants; draft Act IV Coming Soon and hooks; debt and save flags. Fixes: shifts are Tue–Fri (not Mon–Fri); Dess is closed Tue and visits the house; Albright's OUT closes a 1968 line, not the job Earl held.
