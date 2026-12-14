# Items, habits and rules

The unwritten rules of the night shift and the objects that carry them. "Nobody explains the rules, because the rules are habits." Each entry: what it is, what the characters say about it, what the game does with it, and where it pays off. (Flag names are save fields.)

## The plate
Bernie brings a foil-wrapped plate to the counter at about 10:05 PM every night she can (Act I N1 whiting, greens, cornbread; N2 smothered chops and rice; N3 Tamika's fried chicken and mac and cheese; N4 baked chicken with a **salt packet**; N5 she calls instead and comes at dawn with breakfast). In Act II the plate is Saturday's biscuits-sausage-grits at the house, Sunday's covered-dish plates (Tamika), Monday's leftover plate and Bernie's baked chicken at 5:15. Act III plates: Tue red rice and smoked sausage, Wed oxtails, Thu Tamika's chicken (and Corinne's tea cakes), Fri Dess's fish by DeMarcus. Rules she gives: **"Eat before midnight, baby."** "Don't set it down by the door." Gameplay: eating once (before midnight / before dark) gives **+6 Sanity** and records the habit (`plateEaten` in Act I, `fed` per day in Act II); ignoring it bumps Rider and lot effects and lowers copy accuracy (−0.15). "Thirty years I been bringing plates to this counter. Not one clerk I fed ever got hurt. The ones who didn't eat... some of 'em never clocked out. Their cards are still on that wall."

## The broom
A straw broom stands by the front door (and later by *your* door), **straws up**. "Don't ask me why." The Rider counts the straws: a long count buys time (straws-up delays the Rider; in Act III, one in-game hour per kept night). Moving it is allowed and noticed. Beats: Night 2 it falls (straws down); Act II sleep with the broom down lets the Rider in (`riderIn`); the Thin Point stills end on the broom "moved... the way you put a thing back after you've counted it." Last words of Act I: **"Put the broom by *your* door."** Note 11: "Got home fine. Broom's up." Ledger routine `broomByDoor`.

## Haint blue
A pale blue-green on the canopy underside, the back-door frame, the restroom door, the ridge-house porch ceiling and back-door frame. Bernie repaints every September; paint cans are in the back hall. Reasons given: Earl: "Mama said spirits can't cross water, and they think that color is water." Bernie: "Don't ask me why, ask Mama's mama." Bernie (Act I N4): "that blue up on the ceiling, you leave it be. Haint blue. Don't nothin' cross it that ain't supposed to." Radio: "Blue Door Blues" ("Paint your door, church. Paint it twice."). Act III bonus: the restroom and back-door frames slow Open Mouths reflections.

## Salt
A small paper packet (from Bernie on N4; one box from Pike's grocery in Act II; the station packet again on Monday and on the Act I dawn). **One line, one door**: back door by default ("not the front"). Barefoot Pilgrim and Plat-Eye forms will not cross it; (D) the Shelf Crawler steals one packet a night. On Halloween Monday a saucer of salt sits beside every candy bowl and "nobody mentions the salt." At the tree line on the first hard frost the old folks leave a plate of food ("Grandmama's rule"). Ledger routine `saltLine`.

## The canopy and the front door
**"Canopy stays on all night. Front stays unlocked, no matter who tells you different."** (Earl's welcome note; Bernie: "I don't care who tells you different.") Albright's 1968 mistake was killing the canopy and locking every door. Earl: **"You don't keep it out. You keep the same hours, so it knows where the edge is."** A dark canopy > 8 game minutes on the storm night = debt and a lot creature. Bernie's grandfather (H8): "the canopy's a porch light. You keep it on so folks know somebody's home. Down there's home for them. Up here's us. The light is the edge."

## The till, the clipboard, "count it twice"
Clipboard (Act I): **"OPENING NOTE: broom by the door. Canopy on all night. Front door stays unlocked. Eat before midnight. Count the till twice."** A second voice on the radio under the Hornets game: "...count it twice..." The Second Shift's one line in Act II is **"Count the till twice."** (Wording varies with copy accuracy: low = "Count the till twice. The drawer was already open.") The Rider "is compelled to count small repeated things (broom straws, seeds, cooler inventory)."

## The time clock, the rack and the cards
The office rack: the player's card, Dale's, Earl's (RETIRED 2003) and **D. ALBRIGHT: IN 10/21/68, no OUT**. The time clock in the back hall punches with a *chunk-chunk*. Key stamps: Act I cliff: player IN 5:58 AM FRI and Albright OUT (first time since 1968). Act II: Saturday and Sunday pre-stamped **IN 10:00 PM** "in the clock's ink"; the clock refuses your card, returns **ALREADY IN**; the Thin Point stamps **IN 12:00 AM TUE** a shift early and Albright's card is gone from its slot. Act III note 15: a blank card, no name, punched IN 10/31/05; Saturday dawn: a second card in your name, typed (D). Design meaning (A3): Albright's card was "an unclosed 1968 line in the Hollow's account," never the timesheet Earl or later clerks punched; the Friday OUT closed that line so the account could move the open slot to a living clerk.

## Payroll
The Hollow's accounts include pay. In Act II "payroll paid you for Saturday and Sunday nights, ten to six" though no one scheduled you; "Nobody punched you but the clock." **"Don't cash it. Put it in the record book and leave it there."** In 1968 Silas carried Albright on the books until Christmas; the week they stopped paying him the letters stopped. (D) Act III's first question is whether you cash the check; the Friday report may come up short (Quiet Accounting).

## The record book, debt and copy accuracy
The house **record book** (and the Act I ledger) tracks habits: broom, porch light, salt line, fed, notes, who you spoke to, where you hid, what you refused. **Debt** is a number: Act II range 0..6 (+0.5 per broken home routine per day, +0.5 arguing with the figure, +1 digging, +0.5 the low road after dark, −0.25 per kept day); Act III 0..10 (+1 missed shift, +0.5 broken routine, +2 digging, −0.25 per kept night); ≥ 6 DVR face-lag; ≥ 8 the Second Shift transacts with customers while you're on the floor. **Copy accuracy** (0..1): 1 − 0.1×refusals − 0.1×failed chores − 0.15×ignored plates, −0.1 per broken Saturday routine; high ≥ 0.66, low < 0.4; decides how right the double's chores, till line and name tag are. "SHIFTS KEPT" counts weeks kept (Act I: n/5; Thin Point: "SHIFTS KEPT — 7. You worked five.").

## The found notes (all, in order)
Act I n1a–n5a and H1–H4: [ACT1.md](ACT1.md) section 4. Act II notes 7–14: [ACT2.md](ACT2.md) section 5. Act III notes 15–22: [ACT3.md](ACT3.md) section 4.

## Radio (the three stations)
**WHCR 101.3** (Big Reg: football, Halloween notices, the late shift); **WGHC 1170** (Night Watch with Brother Elroy: prayer list, notices, "turn back"; gospel hour; Sunday homecoming remote); **WSOL 96.9** (Mr. Cleo: the quiet storm, "Blue Door Blues"). Each interruption is a normal show that goes wrong for about eight seconds, then recovers. Music is fictional or procedural; "Cool Water" is the Hargrove Singers'/Mt. Zion's hymn. Dead air on all three = the thin points (Act I 5:48 AM; Act II 12:00 AM Tue; Act III 2:40 AM Fri).

## "Cool Water" and its verses
Bernie's family hymn; the Mt. Zion choir sings it at homecoming "in the verses everyone knows." The other verses are not sung out loud: Mother Ruth (H6): "they sang going down to the water so the names wouldn't go in by themselves. That's what the other verses are. You don't sing them for company." (D) H11: "Cool water, carry Peter. Cool water, carry Sabra. Cool water, carry Pearl Annie. It goes on. That's all the verses are. Names." Charter: when spoken the music is not distorted and nothing appears.

## Knocks, voices and names (rules of the thin nights)
Bernie's knock is **three, then two**. "Don't open for my voice. Open for my knock." Something else knocks three, then three. "Don't say it back" (Bernie, opening cutscene: "if somebody come in here after three... and they know your name... don't say it back."). The radio says your name "a half-second late." Earl's rule: "If it ever looks like you at the counter and you aren't, don't argue with it. Walk out the back." (Note 10 adds: "I didn't say don't look. Looking is how you know to go home.")

## The spare name tag and the name tag
Loretta's envelope (Saturday) holds one spare Gas-N-Go name tag you didn't order. The Second Shift's tell is the tag on the wrong side.

## The shovel, the foundation and "don't dig"
A shovel leans on the mill stone at the creek foundation. Picking it up and putting it to the frost line (`triedDig`) makes the ground breathe out, costs 15 Sanity and +1 debt, and Bernie takes it from you. Bernie, always: **"Those are our people. Don't thank it. Don't dig."** "Don't look back at the water. It isn't rude. They know." The three lines and the town do not move the graves.

## The Act I meters and the shift
Sanity (0 = lose), Reputation, Sheriff Trust. Each customer: serve / refuse / call (the sheriff takes 20–30 min; limited calls per night). Tells: observe, talk, camera, reflection, shadow, footprint, proximity, purchase, delayed-bathroom (red herrings exist). Chores clipboard. Events: pumps, back-room, breaker, bathroom. Mode differences: Story, Endless, Graveyard (permadeath).

## Home rules
Broom straws-up by *your* door. Porch light on by 5:30. Eat once each day. Sleep with the broom up. Salt a line at one door. Do not answer a knock that isn't three-then-two. Do not cash the payroll check.
