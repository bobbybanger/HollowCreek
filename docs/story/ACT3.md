# Act III — "Below the Line" (Tue Nov 1 – Sat Nov 5, 2005)

**Status:** fully written, **not built** (as of Dec 14, 2026). Bobby approved the plan on Dec 14, 2026 (message t163u): write a build plan and the history passages for review this week, start the first milestone if there is room, go full speed after the weekly reset on Fri Dec 18, 2026. The build spec and the history review were then merged separately as PR #12 (97337e7): [../ACT3-BUILD-SPEC.md](../ACT3-BUILD-SPEC.md) and [../ACT3-REVIEW.md](../ACT3-REVIEW.md). See "Build plan and review status" below. **Spoiler warning.**

**Logline.** The weekend was covered. Tuesday you clock in anyway. The line on the old map is real, the names the county scratched out are still kept somewhere, and the count is no longer only happening at the station. This act answers two questions plainly — **what is under the old foundation** and **who keeps count** — and leaves the player's own name entering that account for Act IV. The title is Judith Boone Tate's map margin: "Below the line: no building. No digging. See 1853."

## 1. Act III at a glance

| | |
|---|---|
| Dates | Tue Nov 1 – Fri Nov 4 required night shifts (the town is open by day); ends Sat Nov 5 at dawn. Monday Oct 31 was a holiday, so the first required night is Tuesday. |
| Entry state | Your card already reads IN 12:00 AM TUE; Albright's slot is empty; payroll has cut a check for two shifts you did not work. The Act II save writes the handoff (`act2.act3`). **First thing Act III asks: do you cash it?** |
| Chapters | **T** "Clock In Again" (Tue) · **W** "See 1853" (Wed) · **Th** "The Quilt and the Register" (Thu) · **F** "The Warm Ground" (Fri) · **Saturday dawn** cliffhanger "THE NAME ON THE CLOCK" |
| New on screen | Judith Boone Tate (first appearance), Sheriff Boone for the whole act, Corinne Shorter Bell (one scene Thursday). Pearl Annie Shorter is named but never shown. |
| Build constraints | Free tools only; visible animated Boone on a CC0 rig; records room; church side room; foundation landscape at the line (terrain, steam, fog; no gore, no bodies, no open graves). |
| Systems | Required shifts Tue–Fri, psychological layer (clock labels, CAM lag, delayed name, rewritten notes, pay short on Friday's report), mid-act gates, habit bonuses (salt, broom, haint blue, refusal), records as readable objects, no permadeath. |
| Debt | Range 0..10: +1 missed shift, +0.5 per broken routine, +2 digging, −0.25 per kept night. ≥ 6 face-lag; ≥ 8 the Second Shift transacts with customers while you're on the floor. |
| Save keys planned | ledger, debt, notes 15–22, `ruthShowed`, `boonesWrote`, `dug`, `tylerStopped` / `tylerLoose`, `daleHesitated`, `act3Complete` |

## 2. The act in brief (what the design says happens)

- **Tuesday, Nov 1 — "Clock In Again."** Candy wrappers in the gutters; Dess comes to the ridge house with leftover cake ("You look like you slept in your shoes"). At 9:50 you arrive; the figure may already be at the register (always if you are late, or if you argued with it). Take the counter and it steps back into the hall; on CAM 2 it holds the register three more sweeps. Your card reads IN 10:00 PM before you touch it. Bernie's plate (red rice and smoked sausage). **12:30 Boone comes in, in person**, looks at the rack too long (Albright's slot empty, your IN from a time you may not have been standing there): "Anything worth writing down?" — your name on time or slightly late depending on debt — "Don't take the low road without telling me." 2:15 radio: your name late, or early. 3:00 Echo Trucker. 4:40 Static Man off CAM 3. 5:55 Dale says "Morning" to you; his eyes go to the hall. Note 15 on the rack: a blank card, no name, punched IN 10/31/05.
- **Wednesday, Nov 2 — "See 1853."** 1:00 PM the county clerk's records room. **Judith on screen** lays out the 1853 map: the line is a real elevation line; no building, no digging below it. The 1968 form, still "NO ACTION", seventh line scratched: *"The scratch was requested. It wasn't an accident. I don't scratch by accident."* Ray is present, silent too long. The station was built at the margin in 1958, not below the line; the old foundation (mill, burned church, burying ground) is below it. Judith hands over **H9** only if Ray says "Show them." Mrs. Albright's letters, 1968–1974, all stamped NO REPLY, are in the same box (note 18). Night: the **Quiet Accounting** starts small (a line short on a ticket, a chore marked done that you didn't do, the Toll Man's "Your ticket's already paid. Tonight, too."). 2:00 Tyler: "Somebody ought to dig it up and settle it. Uncle Ray won't." Talk him down (`tylerStopped`) or shrug (`tylerLoose`).
- **Thursday, Nov 3 — "The Quilt and the Register."** Day gate: not `ruthPushed` and church trust. 3:00 Tamika or Alvin walks you to Mt. Zion; in the side room **Mother Ruth** opens the older register and enough of the quilt to name **Pearl Annie Shorter** properly (H10, H11). **Corinne Shorter Bell** is there by her own choice: *"Aunt Pearl made the best tea cakes in this county. Put that in your book too."* "Cool Water"'s unsung verses are a listing of names; when spoken the music is not distorted and nothing appears. Andre, if present, reads a name he knows from a living family and goes quiet. Earl: *"The family asked the courthouse to stop writing. Stopping the writing didn't stop the count."* Gate failed: Ruth sends a sealed envelope by Tamika: "Shorter. 1968. We keep her." Night: Tamika's plate (fried chicken, macaroni, Corinne's tea cakes), Shelf Crawler counts the salt, the Second Shift may finish a chore you left half-done (CAM 1 shows the mop moving).
- **Friday, Nov 4 — "The Warm Ground."** 4:30 PM the foundation set piece. Bernie goes to the line; Boone goes as far as the line. What is under the foundation, stated plainly: the unmarked and barely marked graves of the enslaved, never moved after 1853; the 1847 fire's dead nearer the water; the mill abandoned; the Hollow bound to that saturated ground. The set piece is breath, warmth, weight, steam, and living people saying names with dignity. If Tyler (`tylerLoose`) or the player digs, the rise is slow, local, mournful, and costs; Bernie still refuses to treat it as an enemy. **Who keeps count (H12):** not Judith, not Boone, not a single clerk; the Hollow keeps accounts by presence, absence and habit; the three lines keep the margin by repetition; the paper is only a shadow. **What Albright's OUT stamp meant:** it closed an unfinished 1968 line (it was never the timesheet Earl or any later clerk punched) so the account could move the open slot to a living clerk who had just kept a full week; the Second Shift is how the margin stays lit when the living clerk steps off the pattern. Night: no Bernie plate (she stayed late at the line); Dess sends one by DeMarcus at 11:30 (fish, cornbread); Friday playoff on 101.3; 2:40 all three stations dead-air under an intact song.
- **Saturday dawn — "THE NAME ON THE CLOCK."** See section 6.

## 3. Cast (Act III)

See [CHARACTERS.md](CHARACTERS.md) for the full list. New or changed in Act III: **Judith Boone Tate** (66, county clerk, "J.B.T."; dry, precise: "I don't scratch by accident"); **Sheriff Ray Boone** (on screen all act; his choice: a real report, a name, or another short "NO ACTION"); **Deputy Tyler Boone** (jumpiness becomes fear, then a possible bad idea); **Deputy Andre Whitfield** (a name in the register is a name he knows from living people); **Mother Ruth Pembroke** (the older register and the quilt); **Corinne Shorter Bell** (60s, Pearl Annie's niece, alto at Mt. Zion); **Pearl Annie Shorter** (the seventh name: 41 in 1968, worked at the diner, walked down to the station when the canopy went dark, "found wrong"; scratched out after "NO ACTION"; the family asked the paper to stop and the church register did not); **the Toll Man** (Quiet Accounting); **the Second Shift**.

Customers by night (design): **Tue** Ray Boone (in person, coffee), Diane Coleman, Tom Briggs, Hank Loomis (Echo Trucker), Curtis Hall (Static Man, missing on CAM 3), a3-n1-c1 Corinne Bell; **Wed** Tyler (shovels), LaShonda Tillman, Terrance Flynn, a3-n2-c1 The Toll Man ("Your ticket's already paid. Tonight, too."), Vivian Lyle ("Dess is short a girl"), Brother Harold Oates; **Thu** Tamika (plate), Gwen Stover, Otis Lang, a3-n3-c1 Shelf Crawler (steals the salt), a3-n3-c2 Cold Caller (asks for "the church by the water"), Patrice Shaw; **Fri** DeMarcus Peck (after the region playoff), Roosevelt Belcher, Andre (off duty), Long Shadow / Breaker Eater (only if the canopy fails), The Gentleman (the Second Shift), Dale (early). Calling the sheriff now brings Ray in person.

## 4. Notes (15–22), radio, plates and habits (design)

| # | When / where | Text |
|---|---|---|
| 15 | Tue, rack, Albright's slot | A blank card, no name, punched IN 10/31/05. |
| 16 | Wed, Judith's ledger tab | "Below the line: no building. No digging. See 1853." |
| 17 | Wed, the 1968 form reread | "Disposition: NO ACTION. Entries 1–7 (7 withheld)." |
| 18 | Wed, the box, Mrs. Albright, 1974 | "This will be my last letter. If anyone knows where he is buried, I would only like to know." (NO REPLY) |
| 19 | Thu, the register | "Shorter, Pearl Annie. October 1968. We keep her here." |
| 20 | Fri, Boone, if he writes | "Pratt Mill Road remains unlit. No further action at this time." Braver branch: "Canopy was on. The clerk was not alone." |
| 21 | Fri, unsigned, on the till or the house | "THE COUNT INCLUDES THE WEEK. THE COUNT INCLUDES THE NAME." |
| 22 | Sat dawn, Bernie, salt packet wrapper | "Keep the broom. Keep your name. Say it out loud on the porch." |

**Radio:** Tue 2:15 AM 101.3 Big Reg: "the night clerk at the Route 9 station," the name late or early. Wed 12:40 AM 1170 Night Watch: Mt. Zion revival Thursday; "the Shorter family thanks you for your prayers" (an old notice reread by mistake; Elroy stops, apologizes). Thu 1:30 AM 1170: notices stop as if counting; then "thank you for listening." Fri 9:00 PM 101.3: region playoff, ordinary joy. Fri 2:40 AM all three stations: a brief dead-air bed under an intact hymn or soul instrumental; the song returns whole.

**Plates:** Tue Bernie (red rice and smoked sausage); Wed Bernie (oxtails, "Dess made too many on Sunday"); Thu Tamika (fried chicken and macaroni, plus Corinne's tea cakes if the showing happened); Fri none from Bernie, Dess's plate by DeMarcus at 11:30 (fish, cornbread).

**Habit bonuses (now documented):** *Salt line* at the station back door or ridge-house door: Barefoot Pilgrim and Plat-Eye forms stop at it; the Shelf Crawler steals one packet per night. *Refusal:* not following a Plat-Eye off the lot ends its pursuit. *Broom:* straws-up delays the Rider by one in-game hour per kept night. *Haint blue:* the restroom and back-door frames slow Open Mouths reflections.

## 5. The history texts for Act III (gated; Bobby reviews before ship)

**Approved by Bobby on Dec 14, 2026 at 3:26 PM ET, as written. Final canon.** H10's names are the 11-name list (canon). Each ships in the milestone where it plays (H9 M3, H10 and H11 M4, H12 M5). The approved text:

- **H9** (Wed, Judith's 1853 ledger, full entry): *"October 1853. Ground below the mill road closed to burial and building by the court after the drownings. Pratt's people lie there as they were laid, about forty in the years of the quarters, and the eleven of '47 nearer the water. No count was made. No names were taken. Line drawn at the old camp height."* Judith: *"My great-grandfather wrote 'no count was made' like it was a good thing."*
- **H10** (Thu, Mt. Zion's older register, first page, 1867): *"These are the ones laid by the water before freedom, written down from the memory of those who carried them: Peter. Sabra. Hester. Cato. Dinah. Moses. Rhody. Abram. Phillis. Isaac. Mourning. And the ones whose names were known to God and not to us."* Later pages add 1968: the seven, Pearl Annie last, "We keep her here."
- **H11** (Thu, Mother Ruth, the verses): *"We don't sing these for company. Cool water, carry Peter. Cool water, carry Sabra. Cool water, carry Pearl Annie. It goes on. That's all the verses are. Names, so they don't go in by themselves."*
- **H12** (Fri, Bernie at the line): *"It isn't the paper that counts. It isn't Judith, it isn't Ray, it isn't me. It counts who stays, what's lit, what's left lying. We keep the light on and the hours the same. That's all we ever had. And we say their names, because nobody else would."*

## 6. The cliffhanger, "THE NAME ON THE CLOCK" (design)

Triggered at 6:00 AM Saturday in a Story run alive and employed. About 90 seconds, skippable after the first view.

1. **5:36** CAM 4: the low ground breathing, steam in the cold. If anyone dug, the fog holds a shape's height for 2 seconds, then settles.
2. **5:48** Your face on CAM 2 lags half a second, or belongs to an earlier night (debt-scaled).
3. **5:55** The time clock punches, *chunk-chunk*. On the rack: a new punch you didn't make on your card, or (kept-margin path) a second card in your name, typed. Boone, at the door with a form in Judith's hand: the 1968 page, with **a blank eighth line after Pearl Annie's**, as if the count has room.
4. **5:58** Boone either files a short truthful page or files nothing (branch). He sets it on the counter: "That's what I've got."
5. **6:00** Dale walks in. He hesitates at the register, or doesn't. If he hesitates, he says your name. If not, he says "Morning" to the counter and you are in the hall.
6. **Back lot, dawn:** Bernie: go home, keep the broom, don't dig. If she's still with you: *"It's started to include you."* Somewhere on the ridge, someone says your name at the wrong time.
7. Title card **HOLLOW CREEK — END OF ACT III**, Coming Soon (draft in [ACT4-HOOKS.md](ACT4-HOOKS.md)). Fade.

*Variants:* `tylerLoose` → Tyler's cruiser is parked below the line at dawn, door open, radio on. `ruthPushed` → no register page in the save; Bernie's line ends "and nobody wrote her down for you." Boone wrote → note 20 braver text in the save.

## 7. Branches (design)

Every path reaches the cliffhanger. **Kept margin:** the showing is available; the foundation is grief and knowledge, not a rise; Boone may write an honest line; copy accuracy high and so more frightening. **Broken margin / high debt:** more Quiet Accounting, pay short, names late, Dale doesn't hesitate, Tyler may go below, the foundation set piece is heavier, Ruth may refuse again. **Boone writes / doesn't:** both carry; writing changes what the paper knows and how Tyler and Judith treat you, not the Hollow. **Digging:** a serious taint, not a puzzle reward. **Confronting the Second Shift:** no boss kill; work beside it, leave by the back, or lose the night. Failed weeks use the existing endings, rebranded; the hook still names that the count has begun to include the clerk.

## 8. Act III design bible (verbatim snapshot of docs/ACT3.md)

The full planning document: charter, cast, customer roster, night-by-night beats, notes and radio, history texts, cliffhanger, Coming Soon draft, hooks, systems and save flags. Where the design is silent, nothing has been decided.


> **Snapshot of docs/ACT3.md as of main 97337e7 (Dec 14, 2026).** Headings below are demoted one level.

## HOLLOW CREEK — story bible (Act III)

This is the Act III story document for Hollow Creek: four required nights, the records opened, the line on the old map, and the Saturday-dawn cliffhanger. It expands `docs/ACT3.md` (draft story plan, Dec 7, 2026) to the length and grain of the Act I bible (`docs/STORY.md`). Every decision in `docs/ACT3.md` is kept. New detail is listed at the end under "What I added". Not yet built.

Source document: Act III, "Below the Line" (Tue Nov 1 – Sat Nov 5, 2005).

---

## HOLLOW CREEK — ACT III: "BELOW THE LINE" (Tue Nov 1 – Sat Nov 5, 2005)

Four required night shifts (Tue–Fri) with the town open by day, ending at Saturday dawn. The title is Judith Boone Tate's map margin: "Below the line: no building. No digging. See 1853." **Logline:** The weekend was covered. Tuesday you have to clock in anyway. The line on the old map is real, the names the county scratched out are still kept somewhere, and the count is no longer only happening at the station. This act answers two questions plainly: what is under the old foundation, and who keeps count. It leaves the player's own name entering that account for Act IV. Lore is LORE.md; the Act I charter applies.

### 0. Charter for the history (Act I §0 applies unchanged; Act III additions)
1. The answer under the ground is said plainly and with dignity: the graves of the enslaved, never moved. Nothing is shown: no bones, no open graves, no grave-robbing set dressing.
2. The Foundation That Breathes rises only if the ground is disturbed (a branch). Even then it is slow, local, mournful. It never hunts through town and is never fought for loot. Bernie never treats it as an enemy.
3. Pearl Annie Shorter, the seventh name, is never a ghost, a monster or a jump scare. She is named, remembered and left in dignity.
4. The unsung verses of "Cool Water" are names. When spoken, the music is not distorted and nothing appears.
5. Ray and Judith Boone are complicit through paper, not villains. No speeches about evil.
6. Review gate: every §7 text is shown to Bobby before it ships.

### 1. How the story is delivered
As Act I and Act II: environmental, conversational, habitual, no cutscenes except the skippable cliffhanger (§8). Data `data/story3.json`, same beat schema as Act II plus `kind: ledger|register|quilt|card`. Readable record props (ledger pages, the register, quilt blocks, time cards) open in the existing note viewer. The `Schedule` now enforces `shiftRequired` Tue–Fri (Monday was a holiday; the next required night is Tuesday): clock-in by 10:00 PM; late = the Second Shift is already working. Day phase 8:00 AM–6:00 PM; the player must sleep some of it or carry exhaustion into the shift. Miss Dess's diner stays Thu–Sun 7–3.

### 2. The cast (families unchanged; new: Judith on screen, Pearl Annie by name)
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

### 3. Customer roster (4 nights; Act I ids and tells reused; new ids `a3-n#-c#`)
| Night | Customers (role, use) |
|---|---|
| Tue Nov 1 | Ray Boone (in person, coffee) · Diane Coleman (n1-c2, back on nights) · Tom Briggs (n3-c1, trucker) · Hank Loomis (n2-c6, Echo Trucker: says your name late; Hollow Has Your Shape) · Curtis Hall (n2-c3, Static Man: missing on CAM 3) · a3-n1-c1 Corinne Bell (buys stamps and gas, says nothing about Pearl) |
| Wed Nov 2 | Tyler Boone (asks about shovels) · LaShonda Tillman (n2-c1) · Terrance Flynn (n3-c4) · a3-n2-c1 The Toll Man (Quiet Accounting: "Your ticket's already paid. Tonight, too.") · Vivian Lyle (n4-c6, Plat-Eye: "Dess is short a girl") · Brother Harold Oates (n2-c4) |
| Thu Nov 3 | Tamika (brings the plate) · Gwen Stover (n3-c3) · Otis Lang (n4-c4) · a3-n3-c1 Shelf Crawler (Rider: counts the salt, "steals the salt") · a3-n3-c2 Cold Caller (asks for "the church by the water") · Patrice Shaw (n4-c2) |
| Fri Nov 4 | DeMarcus Peck (n2-c2, after the region playoff) · Roosevelt Belcher (n1-c4) · Andre Whitfield (off duty, quiet) · Long Shadow / Breaker Eater (only if the canopy fails) · The Gentleman (n5-c6, the Second Shift) · Dale (early) |
Serve / Refuse / Sheriff loop unchanged. Calling the sheriff now brings Ray in person, not just the cruiser.

### 4. Night-by-night beat sheet (day attached)
**T Tue Nov 1, fog late: "Clock In Again."** *Day:* the town after Halloween; candy wrappers in the gutters. The diner is closed (Thu–Sun). 1:00 Dess comes by the ridge house with leftover cake: "You eating? You look like you slept in your shoes." The ridge-house broom may not be where you left it (moved if `riderIn` or debt ≥ 3). *Night:* 9:50 arrive. The figure may already be at the register (always if late; if `arguedFigure`, always). You can work the night anyway. Your card reads **IN 10:00 PM** before you touch it. Take the counter: the figure steps back into the hall; on CAM 2 it holds the register for three more sweeps. You cannot make the cameras unsee what they saw. 10:05 Bernie's plate. 12:30 **Boone comes in, in person**, coffee, looks at the rack: Albright's slot empty, your IN from a time you may not have been standing there. "Anything worth writing down?" He says your name on time, or slightly late, depending on debt. Then, quietly: "Don't take the low road without telling me." That's as close as he comes to care. 2:15 radio (§6). 3:00 Echo Trucker. 4:40 Static Man off CAM 3. 5:55 Dale: "Morning," to you; his eyes go to the hall.

**W Wed Nov 2, dry and cold: "See 1853."** *Day:* 1:00 PM the county clerk's records room, an annex behind the sheriff's office. Judith on screen. She lays out the 1853 map: the line is a real elevation line; no building, no digging below it. The 1968 form, still "NO ACTION," seventh line scratched. Judith: "The scratch was requested. It wasn't an accident. I don't scratch by accident." Ray arrives or is present; a Boone-family scene, paper on the table, Ray silent too long. The player learns the station was built at the margin in 1958, not below the line, and that the old foundation (mill, burned church, burying ground) is below it. Judith hands over H9 (§7) only if Ray says "Show them." Mrs. Albright's letters, 1968–1974, all stamped NO REPLY, are in the same box. *Night:* the Quiet Accounting starts small: a line short on a ticket, a chore marked "done" that you didn't do, the Toll Man's "already paid." 2:00 Tyler: "Somebody ought to dig it up and settle it. Uncle Ray won't." Talking him down (`tylerStopped`) vs. shrugging (`tylerLoose`).

**Th Thu Nov 3, rain after dark: "The Quilt and the Register."** *Day:* gate: not `ruthPushed` and church trust (homecoming attended or two Sunday-area visits). 3:00 Tamika or Alvin walks you to Mt. Zion. In the side room Mother Ruth opens the older register and enough of the quilt to name **Pearl Annie Shorter** properly (H10, H11). If the player saw the 1967 diner photo, they can recognize her; the name was never given in Act II. Corinne Bell is there by her own choice; she says one thing: "Aunt Pearl made the best tea cakes in this county. Put that in your book too." The quilt is memory work. "Cool Water": the verses nobody sings out loud, if spoken, are a listing of names, including the ones the county would not keep; the music is not distorted. Andre, if he came with Tamika, reads a name he knows from a living family and goes quiet. Earl, if sought after, adds only: "The family asked the courthouse to stop writing. Stopping the writing didn't stop the count." *Gate failed:* Mother Ruth sends a sealed envelope by Tamika with one line: "Shorter. 1968. We keep her." *Night:* Plat-Eye or Rider pressure rises. 10:05 Tamika's plate. 1:40 Shelf Crawler counts the salt. The Second Shift may finish a chore you left mid-way; CAM 1 shows the mop moving.

**F Fri Nov 4, cold, clear, then fog: "The Warm Ground."** *Day/dusk:* 4:30 PM the foundation set piece. Bernie goes to the line. Boone goes as far as the line; whether he steps below depends on the branch (reluctant, not cowardly). What's under the foundation, stated plainly: the unmarked and barely marked graves of the enslaved, never moved after 1853; later burials from the 1847 church fire closer to the water; the mill abandoned; the Hollow bound to that saturated ground. The set piece is breath, warmth, weight, steam, and living people saying names with dignity. If Tyler (`tylerLoose`) or the player digs, the rise is slow, local, mournful, and it costs; Bernie still refuses to treat it as an enemy. This is the answer to **who keeps count** (H12): not Judith, not Boone, not a single clerk. The Hollow keeps accounts by presence, absence and habit. The three lines keep the margin by repetition. The paper is only a shadow. Albright tried to stop the count by locking the doors and killing the canopy; the seven were the cost. His Friday **OUT** closed that unfinished 1968 line — it was never the timesheet Earl (1974–2003) or any later clerk punched — so the account could move the open slot to a living clerk who had just kept a full week. The night presence itself had gone on the whole time, on other people's cards. The Second Shift is how the margin stays lit when the living clerk steps off the pattern. *Night:* playoff night; 101.3 carries the game. 10:05 no plate (Bernie stayed late at the line); Dess sends one by DeMarcus at 11:30. 2:40 radio dead-air bed (§6). 5:36+ the cliffhanger (§8).

#### Albright and the seventh name (Act III pieces)
Pieces, in order: T the empty slot and Boone's look; W the requested scratch, the 1958 siting, Mrs. Albright's unanswered letters (1968–1974, the last in the year Earl's own card begins); Th the register and quilt (if the player saw the 1967 diner photo, this is when the unnamed waitress is named); F the count, and the meaning of the OUT stamp. Answered: what's under the foundation; who keeps count; who the seventh was; that Albright's card was an unclosed 1968 line, not an open job. Still open (Act IV): where Albright is buried; what "found wrong" meant; whether the Second Shift wears Albright's habits under the player's face; whether the player remains a person in the valley or only a shift.

### 5. The person who brings the plate
**Tue:** Bernie, 10:05, red rice and smoked sausage. **Wed:** Bernie, oxtails ("Dess made too many on Sunday"). **Thu:** Tamika, fried chicken and macaroni, plus a slice of Corinne's tea cakes if the showing happened. **Fri:** no Bernie; Dess's plate by DeMarcus at 11:30 (fish, cornbread). Rules unchanged: eat before midnight, don't set it by the door. `plateEaten` returns; +6 Sanity. Bernie's arc: frightened → steady at the line → a new fear she won't dress up (§8).

### 6. Haint blue, the broom, salt, found notes, radio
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

### 7. The slavery-era history (H9–H12 approved Dec 14, 2026, 3:26 PM ET)
- **H9 (W, Judith's 1853 ledger, full entry):** "October 1853. Ground below the mill road closed to burial and building by the court after the drownings. Pratt's people lie there as they were laid, about forty in the years of the quarters, and the eleven of '47 nearer the water. No count was made. No names were taken. Line drawn at the old camp height." Judith: "My great-grandfather wrote 'no count was made' like it was a good thing."
- **H10 (Th, Mt. Zion older register, first page, 1867):** "These are the ones laid by the water before freedom, written down from the memory of those who carried them: Peter. Sabra. Hester. Cato. Dinah. Moses. Rhody. Abram. Phillis. Isaac. Mourning. And the ones whose names were known to God and not to us." Later pages add 1968: the seven, Pearl Annie last, "We keep her here."
- **H11 (Th, Mother Ruth, the verses):** "We don't sing these for company. Cool water, carry Peter. Cool water, carry Sabra. Cool water, carry Pearl Annie. It goes on. That's all the verses are. Names, so they don't go in by themselves."
- **H12 (F, Bernie at the line):** "It isn't the paper that counts. It isn't Judith, it isn't Ray, it isn't me. It counts who stays, what's lit, what's left lying. We keep the light on and the hours the same. That's all we ever had. And we say their names, because nobody else would."

### 8. The cliffhanger: Saturday dawn ("THE NAME ON THE CLOCK")
Triggered at 6:00 AM Saturday in a Story run alive and employed. **~90 s**, skippable after first view.
1. **5:36** CAM 4: the low ground breathing, steam in the cold. If anyone dug, the fog holds a shape's height for 2 s, then settles.
2. **5:48** Your face on CAM 2 lags a half second, or belongs to an earlier night (debt-scaled).
3. **5:55** The time clock punches, *chunk-chunk*. On the rack: a new punch you didn't make on your card, or (kept-margin path) a second card in your name, typed. Boone, at the door with a form in Judith's hand: the 1968 page, with a blank eighth line after Pearl Annie's, as if the count has room.
4. **5:58** Boone either files a short truthful page or files nothing (branch). He sets it on the counter: "That's what I've got."
5. **6:00** Dale walks in. He hesitates at the register, or doesn't. If he hesitates, he says your name. If not, he says "Morning" to the counter and you are in the hall.
6. **Back lot, dawn:** Bernie: go home, keep the broom, don't dig. If she's still with you, a new fear she won't dress up: "It's started to include you." Somewhere on the ridge, someone says your name at the wrong time.
7. Title card **HOLLOW CREEK: END OF ACT III**; Coming Soon (§9). Fade.
*Variants:* `tylerLoose` → Tyler's cruiser is parked below the line at dawn, door open, radio on. `ruthPushed` → no register page in the save; Bernie's line ends "and nobody wrote her down for you." Boone wrote → note 20 braver text in the save.

### 9. COMING SOON / NEXT UPDATE screen (draft; Act IV is not written)
**BOBBYBANGERR PRESENTS / HOLLOW CREEK / ACT IV: WHAT STAYS PUT** (title approved by Bobby, Dec 14, 2026, 4:02 PM ET)
> The count has room for one more.
- **YOUR NAME** — Somebody else is answering to it.
- **DAYLIGHT** — Can you still walk the town as yourself?
- **THE GROUND** — What was never supposed to be moved stays put.
Footer as Act I §9. No spoilers.

### 10. Hooks for the next update (Act IV)
1. The Hollow Has Your Shape: records, cameras, other people's speech.
2. The blank eighth line.
3. Whether the player stays a person in the valley or only a shift.
4. Where Dennis Albright is buried; his mother asked.
5. Whether anyone tries to move what was never supposed to be moved.
6. Boone's page, written or not, and what Judith does with it.
7. Tyler, if he went below the line.
8. Pearl Annie's name kept or lost in the county book.

### 11. Systems, branches and build notes
**Systems (Phase 3 living town, Phase 4 escalation, Phase 5 branching):** required shifts Tue–Fri with town days; psychological layer (clock labels, CAM lag, delayed name, rewritten notes, pay short on the Friday report) fed by Acts I–II debt; mid-act gates (Ruth shows the quilt; Boone writes; anyone digs); habit bonuses (§6); records as readable objects; no permadeath, colder text for failed or tainted weeks. **Debt:** +1 missed shift, +0.5 per broken routine, +2 digging, −0.25 per kept night; range 0..10, ≥6 face-lag, ≥8 the Second Shift transacts with customers while you're on the floor.
**Branches (always reach §8):** *Kept margin* → showing available; foundation is grief and knowledge, not a rise; Boone may write an honest line; copy accuracy high and so more frightening; daylight recognition mostly holds. *Broken margin / high debt* → more Quiet Accounting; pay short; names late; Dale doesn't hesitate; Tyler may go below; the Foundation set piece is heavier; Ruth may refuse again. *Boone writes / doesn't* → both carry; writing doesn't solve the Hollow, only changes what the paper knows and how Tyler and Judith treat you. *Digging* → a serious taint, not a puzzle reward. *Confronting the Second Shift* → no boss kill; work beside it, leave by the back, or lose the night to it. Failed weeks use existing endings, rebranded; the hook still names that the count has begun to include the clerk.
**Save:** ledger, debt, notes 15–22, `ruthShowed`, `boonesWrote`, `dug`, `tylerStopped`/`tylerLoose`, `daleHesitated`, `act3Complete`.
**Build notes (free tools only):** visible, animated Boone on a CC0 rig; Judith and a fuller Mother Ruth; records room; church side room; foundation landscape at the line (terrain, steam, fog; no gore). Psychological UI, habit bonuses, Act II branch flags, quilt and register as original 2D readable props. Same stack: three.js, esbuild, CC0 characters, procedural radio; voiced lines only within the existing voice setup.

---

### What I added (new vs. `docs/ACT3.md`)
Kept from their plan: title, dates, logline, every role and arc (Pearl Annie's facts unchanged), locations, creature escalation, systems, all five chapters, the who-keeps-count answer, their notes (here 16, 17, 19, 20, 21) and radio lines, all branches, the Act IV hook and build notes. New: Act I section structure; the four-night customer roster; timed beats; Corinne Shorter Bell; Mrs. Albright's letters; the Tyler `tylerStopped`/`tylerLoose` split; habit bonus numbers; H9–H12; scripted cliffhanger and variants; draft Act IV Coming Soon and hooks; debt and save flags. Fixes: shifts are Tue–Fri (not Mon–Fri); Dess is closed Tue and visits the house; Albright's OUT closes a 1968 line, not the job Earl held.


## Build plan and review status (summary of PR #12, merged Dec 14, 2026; read the two files for the full text)

This archive does not copy those two files. They belong to the build, and they change as Bobby decides things.

- **[../ACT3-BUILD-SPEC.md](../ACT3-BUILD-SPEC.md)** splits Act III into M1–M7 with usage estimates (percentage points of the weekly limit):

| Milestone | What | Estimate |
|---|---|---|
| M1 | Act III shell and Tuesday, "Clock In Again" | 7–9% |
| M2 | Station systems and Wednesday night | 6–8% |
| M3 | Wednesday day: the records room, "See 1853" (H9) | 6–8% |
| M4 | Thursday day: the register, the quilt, Corinne (H10, H11) | 6–8% |
| M5 | Friday: the foundation at the line, and playoff night (H12) | 7–10% |
| M6 | THE NAME ON THE CLOCK, END OF ACT III, Act IV Coming Soon | 3–5% |
| M7 | Polish, perf, full QA, docs, ship | 3–4% |
| | Total | 38–52% (Bobby chose the full act, Dec 14; the Lite cut is reference only) |

- **[../ACT3-REVIEW.md](../ACT3-REVIEW.md)** holds the exact wording of H9–H12 and other sensitive passages (notes 16–22 and some lines for Judith, Corinne and Earl), **approved by Bobby on Dec 14, 2026 at 3:26 PM ET** (H9–H12 as written; H10's 11-name list is canon). It also says the plain in-game wording of "what's under the foundation", the register page of the seven and the quilt caption are not yet written.
- **Bobby's decisions (Dec 14, 2026, 3:26 PM ET; build spec section 12):** H9–H12 approved; the H10 11-name list is canon; the payroll envelope and cash choice built in M1; 3–4 new Bernie voice lines (ElevenLabs, same voice), each recorded in its milestone; the full act; Act IV title approved at 4:02 PM ET: **WHAT STAYS PUT**.

## Act III M1 as built (Dec 14, 2026): Tuesday night, Nov 1, 2005

Built and tested, **not yet reachable by players** (the live game still ends Act II on the Act III Coming Soon screen). Code: js/acts.js, js/act3/act3.js, data/story3.json. Tuesday day (Miss Dess's cake) moves to M2.

**Calendar.** Night 6 = Tue Nov 1 (clear), 7 = Wed Nov 2, 8 = Thu Nov 3 (rain after dark), 9 = Fri Nov 4. SHIFTS KEPT counts across acts (7 before Act III). **Debt** runs 0–10: missed shift +1, broken routine +0.5, digging +2, a kept night −0.25; at 6 the faces lag, at 8 the Second Shift serves.

**Tuesday customers (in order):**
- Corinne Bell, 22:25 (new): "Evening. A book of stamps, and ten on pump two."
- Diane Coleman, 23:10 (returning): "Back on nights this week. Coffee, two sugars, and don't tell me how I look."
- Tom Briggs, 23:55 (returning): "Evenin'. Back through from Tulsa. Twenty of the jerky, same as last time."
- Sheriff Ray Boone, 00:30 (new): "Evening. Coffee, black. ...Anything worth writing down?"
- Hank Loomis, 03:00 (returning)
- Curtis Hall, 04:40 (returning)

**Timed beats:**
- MISS BERNIE (minute 5) [voiced: bernie-a3-1]: Red rice and smoked sausage. Eat it before midnight, baby. (She holds your eyes a beat too long.) And look at me when I talk to you. I like to know who I'm feeding.
- WHCR 101.3 (minute 255): …this one goes out to the night clerk at the Route 9 station… (your name comes a half-second late, like somebody had to look it up) …hope it's a quiet one, friend.
- DALE (minute 475): "Morning." He says it to you. Then his eyes go to the hall, and stay there a second too long.

**The rack:**
- note15: A blank card in Albright's slot. No name typed on it. Punched IN 10/31/05.
- yourCard: Your card is already in the rack. It reads IN 10:00 PM. You haven't touched it yet.
- secondShift: Someone in your uniform steps back from the register into the hall as you come in. On CAM 2 it stays at the register for three more sweeps.

**The payroll envelope and the cash choice** (approved Dec 14, 3:26 PM ET). The envelope waits at the register ("Pick up the pay envelope"). Cash it: +$96, debt +1, copy accuracy +0.1, flag checkCashed. Keep it uncashed: debt −0.5. Saved in the act3 ledger (payroll, flags) for later nights. The exact text:
- title: PAYROLL — LUKE'S GAS-N-GO, ROUTE 9
- sheet: <p>A brown pay envelope on the counter by the register. Your name is typed in the little window. It's been opened and closed again.</p><p class="doc">SAT 10/29 &nbsp; 10:00 PM – 6:00 AM &nbsp; 8.0<br>SUN 10/30 &nbsp; 10:00 PM – 6:00 AM &nbsp; 8.0<br>GROSS $96.00</p><p class="doc">THANK YOU FOR YOUR CONTINUED SERVICE.</p><p class="dim">Clipped to the stub, in Mr. Luke's pencil: <i>Don't cash it.</i></p><p class="dim">You didn't work Saturday night. You didn't work Sunday night. The hours are right anyway. To the minute.</p>
- gross: 96
- opts 1: Cash it. It has your name on it, and you need the money.
- opts 2: Put it in the record book and leave it there.
- cashed: You sign the back. Your signature comes out neater than you write it. The money is real.
- cashedLog: You cashed the check for Saturday and Sunday nights. Your signature is on file now, next to the hours. (Debt +1)
- kept: You put it in the record book, under the page with the broom. The envelope is warm, like somebody has just been holding it.
- keptLog: You left Saturday and Sunday's pay in the record book, uncashed. (Debt −0.5)
- unopened: The envelope stays by the register all night. Nobody else touches it.
- reportCashed: PAYROLL: Sat + Sun nights cashed, $96.00. Your signature is on file.
- reportKept: PAYROLL: Sat + Sun nights uncashed, in the record book.
- reportOpen: PAYROLL: an envelope by the register, unopened.

**Dawn:**
- night 6: Dale hangs his coat on the hook and doesn't look at the rack. "Go on home. Get some sleep. You look like you already did a shift tonight."

## Act III M2 as built (Dec 14, 2026): Tuesday daytime and Wednesday night, Nov 2, 2005

Built and tested, **still not reachable by players**. Code: js/act3/act3.js (M2 systems), data/story3.json (tuesday, Wednesday customers and beats, wed texts). Wednesday daytime (the records room, "See 1853", H9) is M3.

### Tuesday daytime, 1:00 PM, the ridge house (Miss Dess's cake)

A day scene before Tuesday night. The broom has moved if the Rider got in during Act II or debt is 3 or more. Eat the cake: +4 Sanity, fed. Say you already ate: −2 Sanity. Saved as the dessCake flag.

- town: The town the day after Halloween. Candy wrappers in the gutters all the way up the ridge road, a smashed pumpkin at the foot of the Pikes' mailbox, and on every porch rail you pass, a saucer of salt nobody has emptied yet.
- broomMoved: The broom isn't where you left it. It's on the other side of the door, straws up, leaning just so, like somebody stood it there carefully. You live alone.
- broomKept: The broom is by the door where you left it, straws up.
- dess: At one o'clock Miss Dess's Buick pulls into the yard. The diner's dark on Tuesdays, so she brings the diner to you: half a caramel cake under foil, still in the pan."You eating? You look like you slept in your shoes." She sets the pan on your counter and doesn't sit. She's looking at the calendar on your wall, the free one from the station, at today's square. Somebody has already written 10 PM in it."That your handwriting, baby?"
- choices: Eat a slice with her. Tell her it's yours. / Tell her you already ate.
- ate: She cuts you a slice the size of her hand and watches you eat every bite of it. "There," she says. "Now you're somebody who ate today."On her way out she touches the doorframe once, the way church people touch the end of a pew. (+4 Sanity)
- declined: "Mm-hm." She leaves the cake anyway.At the door she stops. "Mama had a girl at the counter who used to say that. I already ate, Miss Dess. Worked nights." She doesn't say what happened to the girl. The Buick backs out slow. (−2 Sanity)

### Wednesday night systems

- **Quiet Accounting:** at 1:20 AM a chore you didn't do is checked off "in your pen" (no pay). The report's register tape is one sale short and still balances. The Toll Man's ticket is already paid.
- **The Toll Man (1:30 AM):** take his ticket (debt +0.5, copy accuracy +0.05, flag tollPaid) or leave it (copy accuracy −0.05, no complaint).
- **The Second Shift:** if you argued with the figure in Act II it stands at the end of the back hall in your uniform for the first 40 minutes. At **debt 8 or more** it stands beside you at the register and, after 1:00 AM, serves the next customer before you can, even a monster.
- **Habit bonuses:** Bernie's plate brings a salt packet. Lay it across the back door and the Plat-Eye stops at the sill and comes around the front (+2 Sanity). Refuse the Plat-Eye and don't follow: after 45 minutes the waiting ends (+3 Sanity); step out under the canopy and she is closer (−8 Sanity). The broom falls at 11:35 PM; straws up at dawn delays the Rider by one hour (riderDelay), down costs debt +0.5. Haint blue lands with Thursday (M4).
- **Tyler (2:00 AM):** talk him down (tylerStopped) or shrug (tylerLoose, debt +0.5). Refusing to serve him also leaves him loose.

**Wednesday customers (in order):**
- LaShonda Tillman, 22:20: "Milk and diapers again. She's teething. ...You were on last night too? I drove by at four and saw you through the glass. You were standing real still."
- Terrance Flynn, 23:30: "Two cherry slushies. My cousin dared me to run the low road with the lights off. I didn't. ...Is it true y'all got a card on the clock that nobody works?"
- Brother Harold Oates, 00:50: "Candles, if you have them. And a coffee. Revival's tomorrow night at Mt. Zion. Mother Ruth asked for more candles than usual. She says we'll be reading names."
- The Toll Man, 01:30: "Your ticket's already paid. Tonight, too."
- Deputy Tyler Boone, 02:00: "Coffee. ...Y'all sell shovels? Not the little ones. A real one."
- Vivian Lyle, 03:00: "Hey, hon. Key to the ladies', then a coffee to go. Dess is short a girl, you know that? She's been short one since '68."

**Timed beats:**
- MISS BERNIE (minute 5) [voiced: bernie-a3-2]: Oxtails tonight, baby, with rice and gravy. There's a packet of salt folded in the foil. Back door, one line, end to end. (She taps the clipboard without looking at it.) And if that thing starts telling you what you already did, don't you argue with it. Just don't sign under it.
- broom (minute 95): The broom by the front door has fallen over. Straws down. There's no wind tonight.
- 1170 WGHC (minute 160): …Night Watch on 1170, a few notices. Mt. Zion A.M.E. holds revival tomorrow evening, all welcome, bring a covered dish. And the Shorter family thanks you for your prayers in this difficult (paper rustling) …I'm sorry, folks. That's an old card. That card is from October of 1968. I don't know how it got in tonight's stack. (a long pause) …Let's have some music.
- DALE (minute 475): "Morning." He looks at the rack before he looks at you. Then he looks at the clipboard. "You do all that?" He doesn't wait for an answer.

**All Wednesday text:**
- intro: Wednesday. The clipboard is already on the counter.
- ssHall: Someone in your uniform stands at the end of the back hall, facing the store. When you look straight at it, it steps through the hall door. On CAM 2 it stays three more sweeps.
- ssBeside: There are two clerks behind the counter tonight. The other one stands a half-step to your left, and when you breathe, it breathes a half-second later.
- ssServe: Before you can open your mouth, the clerk beside you rings them up. Your hands didn't move. The drawer is warm.
- qaChore: CLIPBOARD: “{chore}” is checked off. The check mark is in your pen, in your hand. You didn't make it. (No pay.)
- ticket: TICKET: the register tape shows {n} sales. You rang up {m}. One line is missing, and the drawer still balances to the penny.
- tollServe: You take the ticket. It's warm, like it came out of somebody's pocket. The drawer opens by itself and closes on nothing. "Settled," he says, and goes out into the dry cold. There's no car.
- tollRefuse: "It's paid either way," he says, kindly, and leaves the ticket on the counter. When you look again it's a blank register ticket with tonight's date.
- tollServeLog: The Toll Man's ticket is in the drawer. Tonight is paid for. You don't know by whom. (Debt +0.5)
- tollRefuseLog: You didn't take the Toll Man's ticket. A blank one sits by the register with tonight's date.
- reportTollPaid: QUIET ACCOUNTING: tonight was paid in advance.
- reportTollLeft: QUIET ACCOUNTING: one blank ticket, dated tonight.
- saltLaid: You pour one line, end to end, across the back door sill. Under these lights it looks whiter than salt should.
- saltStops: On CAM 3 a woman in a waitress dress comes up the back walk first. She stops at the sill. She looks down at the salt for a long time. Then she walks all the way around the building to the front door. (+2 Sanity)
- platWait: She doesn't drive off. Past the canopy, at the very edge of the light, she stands and waits for you to come out after her.
- platGone: You didn't go out. When you look again, the edge of the light is empty. The waiting is over. (+3 Sanity)
- followed: You stepped out under the canopy. She is closer than she was. Much closer, and her coffee is still steaming. You get back inside without remembering the door. (−8 Sanity)
- broomKept: The broom stood straws up at dawn. Whatever counts the beds will come an hour later than it meant to. (Rider delayed +1 hour)
- broomDown: The broom was still down at dawn. (Debt +0.5)
- reportBroom: BROOM: straws up at dawn.
- reportBroomDown: BROOM: down at dawn.
- reportSalt: BACK DOOR: one line of salt, unbroken.
- reportNoSalt: BACK DOOR: no salt. The packet is still in the foil.
- tyler.title: TYLER
- tyler.sheet: Tyler stands with his coffee going cold, looking past you down the hall. The clay on his boots is the red kind, from below the mill road."Somebody ought to dig it up and settle it," he says. "Uncle Ray won't. Aunt Judith says see 1853, like that's an answer. It's a year." His hands won't stay still on the counter.
- tyler.opts: Talk him down. Tell him what Bernie told you: don't dig. / Shrug. It isn't your county.
- tyler.stopped: You tell him. Don't dig. Don't thank it. He laughs once, the wrong way, and then he doesn't. "Bernie said that to me when I was nine," he says. He doesn't buy the shovel.
- tyler.loose: "Yeah," he says. "Nobody's county." He stands in the lot a long time, looking down the road toward the low ground, before the cruiser pulls out the wrong way.
- tyler.stoppedLog: You talked Tyler down. He left without the shovel. (tylerStopped)
- tyler.looseLog: You let Tyler go. His cruiser turned toward the low road. (tylerLoose, Debt +0.5)
- tyler.refusedLog: You wouldn't serve Tyler. He went out without a word, toward the low road. (tylerLoose)
- tyler.reportStopped: TYLER: talked down. No shovel.
- tyler.reportLoose: TYLER: last seen turning toward the low road.
- dawn (night 7): Dale hangs up his coat and doesn't look at the rack this time, which is worse. "Go on home," he says. "Get some sleep. Thursday's the revival. They'll want everybody there that can stand."

## M3 as built (Dec 14, 2026, hidden from players)

- **Walkable Act III days.** Tuesday (Nov 1, from 11:40 AM) and Wednesday (Nov 2, from 10:30 AM) use the Act II town: the ridge house, the ridge road, Main Street, and the new records room. Miss Dess brings the caramel cake to the house on Tuesday from 1:00 PM (eat +4 Sanity, decline −2). The day ends at 9:30 PM and the night shift starts. The station lot is closed during the day ("Not yet. Your shift starts at ten tonight.").
- **The records room (Wednesday).** County clerk's room off Main Street, reached through the sheriff's door. Olive and cream walls, steel cabinets to the ceiling, a reading table. Judith Boone Tate stands behind the table; Ray is by the window, hat in his hands.
- **Documents.** The 1853 map (the red line, "store, 1958" above it, "old foundation" below; margin: "Below the line: no building. No digging. See 1853."), the 1968 county form (seven lines, the seventh scratched out, NO ACTION), and the letters box (1968–1974, NO REPLY). Each adds a note (16–18).
- **The gate.** Judith will not show the county ledger on her own. Only after Ray says "Show them" does she bring it out. The approved H9 text is shown, followed by Judith: "My great-grandfather wrote 'no count was made' like it was a good thing." If Ray does not come, the ledger stays closed.
- **Tone.** The burial ground history is presented plainly, through the county's own papers, without spectacle.

