# Creatures of the Hollow

Everything the Hollow births, from the lore (docs/LORE.md, Bobby's chat message t65u of Dec 4, 2026), with how each appears in the built game. "All but one are born from the Hollow; they adapt to the player's patterns." The Hollow is "a persistent condition bound to the saturated ground, the water, and the long repetition of human bodies and habits inside its margin... It does not think in human time." It "keeps rough accounts through patterns of presence and absence." The enslaved dead are **never** monsters (see the charter in [HISTORY.md](HISTORY.md)).

## The lore creature list

- **Ordinary Lot Creatures** (early / maintained balance): common Hollow-born forms on the station lot when the margin is thin (fog, October, broken routines). They test doors, coolers and sightlines; forms that linger at the pumps, move wrong on the cameras, occupy the spaces between the lights. Short-lived and mostly contained while the night habits hold.
- **The Rider (Boo-Hag logic):** sheds or borrows a shape; targets sleep or exhaustion; enters through small openings; settles on the chest or breath and drains strength until the person wakes grey; must return to a taken skin before full light; **compelled to count small repeated things** (broom straws, seeds, cooler inventory); can wear an almost-correct daytime face.
- **The One-Eye / Plat-Eye forms:** shape-shifters tied to wronged or improperly buried dead and to the edges of roads, swamps and graves; often one large glowing or plate-like eye; appear as dogs, people, lights or almost-familiar customers, disguise always slightly incorrect; follow; territorial around the low ground and old foundation; **salt, certain powders, or simple refusal to follow them limits them.**
- **The Second Shift:** a Hollow-born double that performs the player's routines before the player finishes them; appears on cameras doing the chores in order, or is already at the counter when the player returns from the cooler; does not attack immediately, occupies the pattern; copies more accurately the more consistently the player has worked; eventually other people treat it as the real clerk.
- **The Open Mouths in the Water:** rise in the creek, ditches and any standing water when the player has walked the low ground; not fully solid; pull sound and breath downward; reflections show them before the eye does; stronger in fog and after rain; do not chase far onto the ridge.
- **The Quiet Accounting:** an attentiveness that removes ordinary pieces of the player's life once understanding is high: a regular stops recognizing them, a note they wrote is rewritten, their name is said a half-second late, pay is short or already collected.
- **The Hollow Has Your Shape:** the furthest common stage: reflections, recordings and other people's speech treat the player as already halfway given to the creek; the player's face on the monitor lags or belongs to an earlier night; a customer asks how long they've worked here in a tone that expects a different answer.
- **The Foundation That Breathes** (the only earth-based creature: mud, creek stone, cloth from the quarters and later decades, partial forms of people buried too close to the water): rises from the old foundation and unmarked graves when disturbed again or when someone digs too far into the real history; slow, heavy, local to the low places; does not roam; even this one answers to the Hollow. **In the game it has never risen**: Act II's shovel makes the ground "breathe out" (sound drops out, warmth, dread only); Act III (design) allows a slow local rise only if someone digs.

## How each appears in the game

| Creature | Act I | Act II | Act III (design) |
|---|---|---|---|
| Lot creatures | Pressed Salesman, Static Man, Long Shadow, Sweet Tooth, Lot Lurker, Breaker Eater: customers on the lot and the CAM 3 "figure between two lights" | The lot at night is the same Act I scene | Long Shadow / Breaker Eater only if the canopy fails |
| Rider | Restroom Tenant, Shelf Crawler (counting) | Sat 2:10 AM at your house: weight on the chest, straws counted; broom up = a long count, wake 2:40 grey but whole; broom down = `riderIn`; Monday the count may be inside the room | Shelf Crawler counts and steals salt (Thu); broom delays it an hour per kept night |
| Plat-Eye | Hollow Regular (almost-Earl), Barefoot Pilgrim, Cold Caller ("the house that burned") | The thing in the ditch on two legs with one pale eye; the pale light at the gate on Monday | Cold Caller asks for "the church by the water" (Thu); Vivian Lyle ("Dess is short a girl") |
| Second Shift | The Gentleman / Night Manager; the clerk at the register at 5:58 AM | The clerk in your uniform at the station; CAM 2 / CAM 4; ALREADY IN; the Thin Point | Already at the register Tue; rival pattern Tue–Fri; Saturday dawn second card in your name |
| Open Mouths | Drowned Hitcher, Glass Widow, Choir (reflections in glass) | Puddles and creek (Sunday night), the porch bucket (Monday) | Reflections slowed by haint blue |
| Quiet Accounting | Toll Man (archetype) | Payroll paid for shifts you didn't work | The Toll Man ("Your ticket's already paid. Tonight, too."), short ticket lines, chores marked done |
| Hollow Has Your Shape | Echo Trucker; the radio saying your name half a second late | The 1170 "turn back" line with your name half a second late | Hank Loomis; names late or early; Act IV hook |
| Foundation | Bernie at dawn: "Those are our people"; the ground exhales at the cliffhanger | The 1847 foundation; the shovel (breath, warmth) | The set piece (breath, warmth, steam; a slow local rise only if someone digs) |

## The 17 monster archetypes (data/monsters.json)

Each has threat 1–5, a range of nights, tells, behaviours, counters and, since the Act I reframe, a "hollowKind" (which lore creature it is) and a "hollowNote" (the in-game wording).

| Id | Name | Threat | Nights | Hollow kind | Hollow note (as-built text) | Lineage |
|---|---|---|---|---|---|---|
| pressed-salesman | The Pressed Salesman | 1 | 1–3 | lot | Ordinary lot creature. The fog sends up things to try the doors. | Generalises Walter Hale (n1-c3). The tutorial monster: polite, out of time, never fully wet. |
| drowned-hitcher | The Drowned Hitcher | 2 | 1–4 | open-mouths | Open Mouths in the Water. It shows in the glass and the puddles before it shows in the room. | Generalises the drowned woman (n3-c2). Came up out of Lake Cumberland. |
| static-man | The Static Man | 2 | 2–4 | lot | Ordinary lot creature. It moves wrong on the cameras. | Generalises the mill worker (n2-c3). The cameras don't know what to do with him. |
| glass-widow | The Glass Widow | 2 | 2–5 | open-mouths | Open Mouths in the Water. Reflections show it before the eye does. | Generalises the truck-stop waitress and Ivy's windowReflection tell (n5-c5). |
| hollow-regular | The Hollow Regular | 3 | 3–5 | plat-eye | Plat-Eye form. An almost-familiar face whose disguise is slightly wrong. It follows. | Generalises Earl's N4 mimic (n4-c1). Wears a regular the player already knows. |
| long-shadow | The Long Shadow | 3 | 3–5 | lot | Ordinary lot creature. It lives in the gap between two lights. | Generalises the farmer (n3-c4). Its shadow is the real thing. |
| barefoot-pilgrim | The Barefoot Pilgrim | 2 | 3–5 | plat-eye | Plat-Eye form. Tied to the low ground. It will not cross the pattern. | New. Walked here from somewhere far. The tracks give him away. |
| cold-caller | The Cold Caller | 3 | 2–5 | plat-eye | Plat-Eye form. It asks for a house that burned. It stands too close. | Generalises the N4 salesman proximity tell (n4-c4). |
| sweet-tooth | The Sweet Tooth | 1 | 1–3 | lot | Ordinary lot creature. Hungry for the stock, not for you. | New tutorial-tier monster built on purchase tells. |
| lot-lurker | The Lot Lurker | 4 | 2–5 | lot | Ordinary lot creature. It waits between the lights. | New. The thing that hunts NPCs in the parking lot (see chase.md). |
| restroom-tenant | The Restroom Tenant | 3 | 3–5 | rider | The Rider. It settles in the quiet rest places, wearing something almost right. | Generalises the waitress delayed-bathroom tell (n4-c6). |
| echo-trucker | The Echo Trucker | 3 | 3–5 | hollow-has-your-shape | The Hollow Has Your Shape. It says your name half a second late. | Generalises the N2 trucker (n2-c6). Repeats what you say. |
| choir-children | The Choir | 3 | 4–5 | open-mouths | Open Mouths in the Water. It pulls sound and breath downward. | New. A group monster (3 small actors share one archetype). |
| breaker-eater | The Breaker Eater | 4 | 4–5 | lot | Ordinary lot creature. It only exists where the lights fail. | New. Lives in the dark the N4 power flicker creates. |
| toll-man | The Toll Man | 3 | 3–5 | quiet-accounting | The Quiet Accounting. It wants payment and records, not you. | New. Wants payment, not you. The appeasement path's main archetype. |
| shelf-crawler | The Shelf Crawler | 3 | 2–5 | rider | The Rider. It counts small repeated things: shelf stock, straws, change. | New. Exploits the chore economy: hides behind stock. |
| night-manager | The Night Manager | 5 | 5–5 | second-shift | The Second Shift. It wants your place on the clock. | Generalises The Gentleman (n5-c6). The N5 boss. The boss failsafe at 05:59 applies. |

All 13 monster customers of Act I are instances of these archetypes; see [ACT1-CUSTOMERS-AND-EVENTS.md](ACT1-CUSTOMERS-AND-EVENTS.md).

## Proposed creature roster (Dec 14, 2026) — proposed canon, pending Bobby's approval

A 27-type creature bible for the next phase is in [docs/handoff/CREATURES.md](../handoff/CREATURES.md). **None of it is canon until Bobby approves it.** It keeps every creature above and maps the 17 archetypes onto new types: The Mimic, The Double (the Second Shift), The Mirror, The Hollow Smile, The Counter, The Ledger, The Toll (canon instance: the Toll Man), The Visitor, The Echo, The Repeater, The Haint, The Slipped Skin (replaces the working name "Skinwalker", which belongs to Diné tradition; rooted instead in the Lowcountry skin-shedding hag tale the Rider already uses), The Still, The Familiar, The Late, The Whisper, The Cold, The Wrong Angle, The Shadow, The Name, The Child, The Camera Blind, The Memory, The Night Walker, The Open Mouth, The Sweet Tooth, The Lurker. Rules carried over: the enslaved dead are never monsters, no creature in Mt. Zion, the Foundation That Breathes is not a roster creature.
