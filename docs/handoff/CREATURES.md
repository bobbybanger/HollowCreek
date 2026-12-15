# HOLLOW CREEK — Creature Bible (handoff)

> **Status: APPROVED CANON (Bobby, Dec 14, 2026, 9:08 PM ET).** All 27 creature names are approved. (Original note follows.) Everything in this file that is new (every creature except the lineage notes that quote existing canon) is a proposal. Do not ship any creature's story text, name or reveal until Bobby approves the roster (see "Decisions for Bobby" at the end). Systems (randomizer, state machine, ability framework) can be built and tested behind test mode before approval.
>
> Written Dec 14, 2026 (ET) for the implementing agent. Read [README.md](README.md) first, then this file, then [CODE-MAP.md](CODE-MAP.md).

## 0. Ground rules (non-negotiable)

1. **The Hollow makes the monsters.** Lore (docs/LORE.md, docs/story/CREATURES.md): "All but one are born from the Hollow; they adapt to the player's patterns." The Hollow is a condition bound to the saturated ground, the water and the repetition of human habit. It keeps accounts by presence and absence.
2. **The enslaved dead are never monsters.** No creature is a ghost of, a stand-in for, or a reference to the people buried below the line, the eleven of 1847, or the seven of 1968. Pearl Annie Shorter is never a creature. The Foundation That Breathes is the only earth creature and it is NOT part of this roster (it stays a mournful set piece; see docs/ACT3.md §0). Run every creature text through this charter check before shipping.
3. **No creature in Mt. Zion's sanctuary or side room, ever.** No distortion of "Cool Water" or the hymn.
4. **Concealment first.** Every creature looks and moves like an ordinary 2005 townsperson until a reveal trigger (§3). No glowing eyes, no visible fangs, no "monster pose" while concealed. Tells are small and must be noticed.
5. **Always identifiable, never trivially.** Every creature instance is solvable with enough evidence (fairness rules, §4.3). No single tell is ever conclusive on its own except "hard tells" (§4.2), which cost something to obtain.
6. **Free and phone-friendly.** True forms come from one shared low-poly distortion kit (§2) on the existing CC0 rigs (assets/chars2k, assets/monsters2k, Quaternius rigs). No new paid assets. Each true form adds at most +4 draw calls and 0 new shader programs after prewarm.
7. **Cultural care.** "Skinwalker" is a Diné (Navajo) sacred and sensitive concept; it is NOT used. It is replaced by **The Slipped Skin** (§5, #12), rooted in the skin-shedding hag tale told across the Georgia and Carolina Lowcountry (the boo hag, which the game already uses as the Rider's logic). Treat that tradition with the same respect: no caricature, no dialect mockery, no real religious practice shown as evil.

## 0.1 Creature names (Dec 14, 2026) - APPROVED canon

Section headings below still use the design IDs. The names players see are:

| # | Design ID (old label) | Name (approved canon) | data id | Tier | Status / where |
|---|---|---|---|---|---|
| 1 | mimic | **The Borrowed Face** | `borrowed-face` | 2 | designed |
| 2 | double | **The Second Shift** | `second-shift` | 4 | canon (Act III M2) |
| 3 | mirror | **The One in the Glass** | `one-in-the-glass` | 2 | **in game**: Act I night 5: Ivy Quinn (n5-c5) |
| 4 | hollow-smile | **The Company Smile** | `company-smile` | 2 | designed |
| 5 | counter | **The Tally** | `the-tally` | 1 | designed |
| 6 | ledger | **The Book-Keeper** | `book-keeper` | 3 | designed |
| 7 | toll | **The Toll Man** | `toll-man` | 2 | canon (Act III M2) |
| 8 | visitor | **The Creep-Up** | `creep-up` | 3 | designed |
| 9 | echo | **The Mockingbird** | `mockingbird` | 2 | designed |
| 10 | repeater | **The Skipping Record** | `skipping-record` | 1 | **in game**: Act I night 1: Walter Hale (n1-c3), the 1952 salesman |
| 11 | haint | **The Haint** | `haint` | 2 | designed |
| 12 | slipped-skin | **The Slipped Skin** | `slipped-skin` | 3 | designed |
| 13 | still | **The Stone-Still** | `stone-still` | 2 | designed |
| 14 | familiar | **The Yard Dog** | `yard-dog` | 3 | designed |
| 15 | late | **The Old Clock** | `old-clock` | 2 | designed |
| 16 | whisper | **The Porch Whisper** | `porch-whisper` | 2 | designed |
| 17 | cold | **The Creek Chill** | `creek-chill` | 1 | **in game**: Act III night 6 (Tuesday), at the pumps from 11:00 PM (test mode only while Act III is hidden) |
| 18 | wrong-angle | **The Crooked Man** | `crooked-man` | 3 | designed |
| 19 | shadow | **The Long Shadow** | `long-shadow` | 2 | designed |
| 20 | name | **The Name-Taker** | `name-taker` | 3 | designed |
| 21 | child | **The Lost Lamb** | `lost-lamb` | 3 | designed |
| 22 | camera-blind | **The Static Man** | `static-man` | 1 | **in game**: Act I night 2: Curtis Hall (n2-c3), the mill worker missing from CAM 2 |
| 23 | memory | **Somebody's Cousin** | `somebodys-cousin` | 4 | designed |
| 24 | night-walker | **The Barefoot Pilgrim** | `barefoot-pilgrim` | 1 | **in game**: Act II: the station lot after 6 PM, Saturday and Sunday (walks up from the tree line toward the pumps) |
| 25 | open-mouth | **The Drowned Hitcher** | `drowned-hitcher` | 2 | **in game**: Act I night 3: Clara Whitlock (n3-c2) |
| 26 | sweet-tooth | **The Sweet Tooth** | `sweet-tooth` | 1 | designed |
| 27 | lurker | **Between-the-Lights** | `between-the-lights` | 3 | designed |

Naming notes: names are plain-spoken, the way a Route 9 regular, an old-timer on the diner stool, or a line in the station log would say them ("a skipping record", "somebody's cousin", "the creep-up"). Georgia and Lowcountry folk speech; no labels from Native or other living sacred traditions ("Skinwalker" stays retired; The Slipped Skin keeps the boo-hag lineage). Canon names kept unchanged: **The Toll Man**, **The Haint**, **The Second Shift** (the Double's lore name). Lore names already in the game were reused where they fit (The Static Man, The Barefoot Pilgrim, The Drowned Hitcher, The Long Shadow).

## 1. Roster overview (27 types)

Lineage = the existing lore creature (docs/story/CREATURES.md) and Act I archetype (data/monsters.json id) it descends from. Tier: 1 easy, 2 medium, 3 hard, 4 expert. Night = first night it may appear in a Story run (Act I nights 1–5, Act III nights 6–9 = Tue–Fri). Endless/Graveyard modes may draw any unlocked type.

| # | Name | Lineage (lore / archetype) | Core ability (one line) | Tier | First night |
|---|---|---|---|---|---|
| 1 | The Mimic | Plat-Eye / hollow-regular | Wears a townsperson you already cleared | 2 | 3 |
| 2 | The Double | Second Shift / night-manager | Wears YOU; does your chores, takes your place | 4 | 5 (boss), Act III all nights |
| 3 | The Mirror | Open Mouths / glass-widow | Exists properly only in reflections | 2 | 2 |
| 4 | The Hollow Smile | lot / static-man (variant) | Perfect up close, wrong on camera | 2 | 2 |
| 5 | The Counter | Rider / shelf-crawler | Compelled to count; disturbs counts | 1 | 1 |
| 6 | The Ledger | Quiet Accounting (records) | Rewrites logs, timestamps, the sign-in sheet | 3 | 6 |
| 7 | The Toll | Quiet Accounting / toll-man | Wants payment; "already paid" | 2 | 3 (Toll Man canon) |
| 8 | The Visitor | lot / lot-lurker (variant) | Moves only while unobserved | 3 | 4 |
| 9 | The Echo | Hollow Has Your Shape / echo-trucker | Repeats lines heard earlier tonight, word for word | 2 | 2 |
| 10 | The Repeater | lot (new) | Loops its own actions on a fixed cycle | 1 | 1 |
| 11 | The Haint | Open Mouths (new) | Cannot cross haint blue; tests cost you | 2 | 7 |
| 12 | The Slipped Skin | Rider (boo hag) | Leaves its skin; wears a borrowed one badly by dawn | 3 | 7 |
| 13 | The Still | lot (new) | No micro-motion: no breath, blink, weight shift | 2 | 3 |
| 14 | The Familiar | Plat-Eye (dog/animal form) | An animal that steers a person | 3 | 6 |
| 15 | The Late | Quiet Accounting (time) | Lives on an older clock; 1968 bleeds through | 2 | 6 |
| 16 | The Whisper | Plat-Eye (voice) | Voice-only lure; wants you off your post | 2 | 4 |
| 17 | The Cold | Open Mouths (new) | Carries cold; frost and visible breath indoors | 1 | 2 |
| 18 | The Wrong Angle | lot (new) | Joints, facing and gaze are geometrically wrong | 3 | 5 |
| 19 | The Shadow | lot / long-shadow + breaker-eater | Its shadow is the real thing | 2 | 3 |
| 20 | The Name | Hollow Has Your Shape | Knows names it shouldn't; collects yours | 3 | 7 |
| 21 | The Child | Open Mouths / choir-children | A lost child who needs to be invited in | 3 | 5 |
| 22 | The Camera Blind | lot / static-man | Missing from one or more cameras | 1 | 2 |
| 23 | The Memory | Quiet Accounting (memory) | Everyone remembers it; no record exists | 4 | 8 |
| 24 | The Night Walker | Plat-Eye / barefoot-pilgrim | Walked up from the low ground; wet tracks | 1 | 1 |
| 25 | The Open Mouth | Open Mouths / drowned-hitcher | Water follows it; pulls sound down | 2 | 2 |
| 26 | The Sweet Tooth | lot / sweet-tooth | Hungry for stock; wrong purchases | 1 | 1 |
| 27 | The Lurker | lot / lot-lurker | Hunts people between the lights | 3 | 2 (lot only) |

**Merges and renames (why each is distinct):**
- *Toll* is reconciled with canon: **The Toll Man** (data/monsters.json `toll-man`, Act III Wednesday customer `a3-n2-c1`, line "Your ticket's already paid. Tonight, too.") is the canonical instance of the Toll type. His existing lines, night and behavior do not change. Other Toll instances are new faces of the same type.
- *Second Shift* (canon) is the lore name; **The Double** is its creature-type name in this system. The canon behaviors (already at the register, finishes chores, debt ≥ 8 serves customers) are kept exactly.
- *Mimic vs Double vs Memory:* the Mimic copies a cleared NPC; the Double copies the player; the Memory copies nobody, it inserts a person who never existed.
- *Counter vs Ledger:* the Counter physically counts objects (salt, change, straws); the Ledger edits paper and logs.
- *Echo vs Repeater vs Name:* the Echo repeats other people's words; the Repeater repeats its own actions; the Name is about names only.
- *Visitor vs Still vs Night Walker:* the Visitor moves when unwatched; the Still never moves its micro-muscles; the Night Walker is a traveler identified by its route and tracks.
- *Cold vs Still:* the Still has no breath; the Cold has too much (frost breath indoors).
- *Shadow vs Wrong Angle:* the Shadow's shadow is wrong; the Wrong Angle's body is wrong.
- *Hollow Smile vs Camera Blind vs Mirror:* the Hollow Smile is present but wrong on camera; the Camera Blind is absent from camera; the Mirror is wrong in reflections (glass, mirrors, puddles), not on the CCTV.
- *Haint vs Open Mouth vs Mirror:* all are water-lineage. The Haint is the only one blocked by haint blue (a test). The Open Mouth is wet and pulls sound. The Mirror is reflection-only. (Canon: haint blue slows Open Mouths reflections. Keep that as a minor bonus; the Haint is the only one fully stopped.)

## 2. The shared distortion kit (true forms)

All true forms are built at runtime from the actor's existing rig plus these modules. Code home: `js/creatures/reveal.js` (new). Every material variant must be compiled during the existing prewarm (see PERFORMANCE.md §4: "Δprog 0").

| Module | What it does | Implementation | Cost budget |
|---|---|---|---|
| K1 Stretch | Lengthens limbs/neck/fingers over 0.6–1.2 s | Scale bones (`UpperArm`, `LowerArm`, `Neck`, `UpperLeg`) on the skeleton found with `actors.findBone(model, /Neck/i)` etc.; compensate child scale to avoid ballooning hands | 0 draw calls |
| K2 Wrong Face | Replaces face read with a blank/smeared/too-wide face | Decal plane parented to the head bone (pattern already used in `js/town/weekend.js` ~line 1088–1118 for the face plane and eye) with one shared 256×256 atlas of 8 face cards | +1 draw call |
| K3 Shadow Skin | Darkens and "drinks" light; edges noisy | `onBeforeCompile` patch on the actor's MeshStandardMaterial: uniform `uReveal` 0..1 mixes albedo to near-black, adds rim noise from `assets/noise.png`. One shared program for all rigs | 0 new programs after prewarm |
| K4 Glitch Motion | Stepped, wrong-rate animation | Sample the mixer at 8 fps (accumulate dt, call `mixer.update(step)` in steps), plus 1–2 cm positional jitter, occasional 1-frame pose snap to a different clip time | 0 |
| K5 Wrong Joint | Reverse knee/elbow, head roll >90° | Additive bone rotation on revealed actors ONLY (never on humans; see CHARACTER-FIXES.md) | 0 |
| K6 Silhouette | Long thin shape in fog | A single billboard quad with a soft alpha silhouette texture, pooled (max 2 live) | +1 |
| K7 Audio sting | Reveal cue | Reuse `assets/audio/monster-scream.mp3` sparingly; new stings ≤150 KB mono mp3 from Bobby's ElevenLabs plan (sound effects) | — |

**Reveal sequence (default, 2.4 s, skippable input buffered after 1.2 s):**
1. t=0: freeze the actor's animation for 300 ms (the "held breath"). Ambient audio ducks −12 dB.
2. t=0.3: K4 starts; K3 ramps `uReveal` 0→1 over 0.8 s; the type's unique twist starts.
3. t=0.8: K1 stretch ramps over 0.8 s; K2 face swap on a single frame (a cut, not a fade).
4. t=1.6: sting (K7) and, if the trigger was "attack", hand off to the existing chase (`js/p2/chase.js`, `js/p2/survival.js`, `js/gs2k/death.js`). Otherwise the creature leaves (walks out at 0.6× speed, never runs) and is removed.
5. Reduced-motion setting (`settings.fx === false`): no K4 jitter, no camera shake, reveal shown as 3 stills.

## 3. Concealment and reveal state machine

Per creature instance, in `js/creatures/conceal.js` (new):

```
CONCEALED ──(player gathers ≥1 tell)──▶ NOTICED ──(player acts: refuse / call sheriff / salt / haint-blue test / accuse in town)
   │                                        │
   │                                        ├─ correct ID ─▶ DISMISSED (leaves still human; one "wrong frame" confirm: 1 frame of K2 at exit, 50% chance, never on tier 1)
   │                                        └─ wrong action on an innocent ─▶ (innocent) MISJUDGED: no reveal; cost (§6)
   ├─(served / let in / allowed behind counter / followed off post / gave your name)─▶ REVEAL(trigger:"failed")
   ├─(bold timer expires: escalation clock §5 per type)─▶ REVEAL(trigger:"bold")
   └─(attack condition: type-specific, e.g. Lurker sees you outside alone)─▶ REVEAL(trigger:"attack") ─▶ CHASE
REVEAL ─▶ AFTERMATH (consequence applied, creature removed, log + note written, debt/sanity changed)
```

- States are stored on the actor (`a.creature = {type, state, tellsSeen:Set, boldAt, seed}`) and mirrored into the run save only as counts (save budget: `LIMITS.stateBytes = 8192` in `js/integration/save.js`).
- **Bold timer:** each type has `boldAfterMin` (game minutes in view). It shortens by 15% per night after the first night it appears, and by 10% per debt point above 4 (Act III debt).
- **No double reveals:** only one REVEAL may play at a time; queue others (input stays live).
- **Charter guard:** REVEAL is suppressed (creature simply leaves) in church zones (`church`, the side room) and during history texts (H-texts) and the plate scene.

## 4. Per-run randomization

### 4.1 Seed
- One run seed per Story run/Endless run: reuse `js/integration/seed.js` (seeded RNG already used for runs). Store it in the run save. Same seed ⇒ same plan (needed for QA reproduction: `?seed=1234` in test mode).
- Keep the last 3 seeds' tell mappings in `localStorage['hc.tellHistory']`; at plan time, reroll (max 8 tries) if more than 40% of the (type → tell) pairs match any of those runs.

### 4.2 Tell model
Each type has:
- **Signature tell (1, fixed):** tied to the ability; always present; always "hard" or "medium". Example: Camera Blind is always missing from at least one camera. Players learn the *ability*, not a fixed checklist.
- **Pool tells (2–4 drawn from 6–10):** drawn per run from the type's pool, weighted. These change every playthrough.
- **Shared tells:** a global list of tells that innocents may also show (false positives). Each type lists which shared tells it can show.

Tell strength: **hard** (verifiable, conclusive, costs time/sanity/a test, e.g. the haint-blue doorway test, the cooler mirror, pulling the DVR log), **medium** (strong but has an innocent explanation), **soft** (atmosphere; innocents show these often).

### 4.3 Fairness rules (enforced by `js/creatures/plan.js` at seed time; reroll on violation)
1. Every creature instance has ≥3 real tells across ≥2 channels (camera, logs/notes, conversation, behavior), and ≥1 of them is hard.
2. Every hard tell is obtainable inside the observation window (MECHANICS-POLISH.md §7: ≥20 s in view at the counter, ≥2 full camera sweeps).
3. Innocents carry at most 1 false-positive tell at a time, never a hard tell, and never two tells from the same channel.
4. No two creature instances in the same night have the same full tell set.
5. A hard tell is never only on a camera the player cannot reach that night (e.g. CAM 3 when the breaker is out); the planner checks the night's event list (data/customers3d.json `events`).
6. The signature tell is never removed by the randomizer, only its wording varies.
7. Night 1 of a new type: its signature tell uses the "obvious" wording (the existing `obvious/subtle` convention in data/customers3d.json); afterwards "subtle".
8. A solver test (`tools/qa/creatures.js`, new) runs 1,000 seeds and asserts rules 1–7 plus "every night has ≤1 creature that needs a hard test to separate from an innocent".

### 4.4 Global shared (false-positive) tell list
`noBreathOnce` (forgot to breathe once in cold; innocents with a scarf), `lateName` (says your name late; tired regulars), `wrongChange` (miscounts change; drunk customers), `stareLong` (stares >4 s; lonely regulars), `wetShoes` (rain nights; anyone), `oldPhrase` (old-fashioned phrase; elders), `camFlicker` (feed noise near them; the DVR does that), `coldHands` (cold night; anyone), `slowBlink`, `repeatsOrder`, `wrongDate` (says the wrong day, Halloween hangover), `noReflectionGlare` (glare angle hides reflection). Innocent customers in data/customers3d.json already carry 0–1 red-herring tells; map those onto this list.

## 5. The roster in detail

Format per creature: **Concept** · **Human guise** · **True form** (kit modules + unique twist) · **Abilities** · **Escalation** · **Tells** by channel (S = signature, P = pool; [h]/[m]/[s] = hard/medium/soft) · **Shares with innocents** · **Counterplay / tests** · **Reveal triggers** · **Failure consequence** · **Tier / night**.

### 1. The Mimic
- **Concept:** Plat-Eye: "an almost-familiar face whose disguise is slightly wrong. It follows." It copies a person the player has already met and cleared this run (requires that NPC to exist in the run log).
- **Human guise:** Exact identity card (`js/identity.js` entry of the source NPC), cloned with one randomized wrong detail (wedding band on the wrong hand, cap text misspelled, plaid colors swapped).
- **True form:** K1+K2+K3. Twist: the face card is the source person's face, stretched sideways like wet paper.
- **Abilities:** reuses the source NPC's dialogue pool but answers memory questions from a corrupted copy; can follow the player across zones in town (one zone behind).
- **Escalation:** Tue: one wrong detail. Wed: two. Thu: it arrives *before* the real person, so the real one looks like the copy. Fri: it brings up a conversation you never had.
- **Tells:** Conversation S[m]: gets a fact from your earlier talk wrong (the planner picks a fact the player actually heard; dialogue system marks "memory hooks"). Camera P[s]: the source and the copy appear on two feeds within 2 game minutes. Logs P[h]: the sign-in/log says the source person was elsewhere at that time (cross-check the notebook). Behavior P[m]: uses the wrong hand for the usual purchase; P[s]: doesn't react to their own nickname.
- **Shares:** `stareLong`, `oldPhrase`.
- **Counterplay:** ask a memory question (new "Remember…" talk option, generated from the run log); check the log; refuse. Calling the sheriff on the real person costs Sheriff Trust and the person stops coming (§6).
- **Reveal:** failed (served it) / bold (60 min in view) / attack: never attacks at the counter; follows you to the back room on nights ≥ 8.
- **Failure:** the source NPC is "replaced" for the rest of the run: their next appearance is the Mimic, and their real lines are gone.
- **Tier 2, night 3.**

### 2. The Double (lore: the Second Shift)
- **Concept:** canon (docs/story/CREATURES.md). A Hollow-born double of the player that performs the routine first. Copies more accurately the more consistently the player has worked (`copyAccuracy`).
- **Human guise:** the player's uniform and build (existing `spawnSecond()` in `js/act3/act3.js`).
- **True form:** K3+K4. Twist: it never transforms fully; its face is the player's, half a second behind (render the face card from a ring buffer of 30 frames on CAM 2 only). Keep CAM 2 lag canon (debt ≥ 6).
- **Abilities:** already at the register if you're late or argued with it in Act II; finishes chores; at debt ≥ 8 serves customers beside you (all existing, Act III M2).
- **Escalation:** canon per night (docs/ACT3.md §4). New: on Friday it starts answering the phone.
- **Tells:** Camera S[h]: on CAM 2 it is at the register while you are elsewhere (existing). Logs P[h]: chores marked done that you didn't do; time-clock punches you didn't make. Conversation P[m]: regulars (Dale) defer to it. Behavior P[s]: it does chores in your usual order.
- **Shares:** none (unique to the player).
- **Counterplay:** keep the routine but break order once a night (the habits system); take the counter (it steps back into the hall); keep the plate.
- **Reveal:** never a full reveal in Act III (canon ends on "THE NAME ON THE CLOCK"). In Endless: bold at debt 10 → K3 reveal and the run ends ("Somebody else clocked out").
- **Failure:** debt and copyAccuracy changes as already built.
- **Tier 4, nights 5 (as the Night Manager) and 6–9.**

### 3. The Mirror
- **Concept:** Open Mouths: "reflections show them before the eye does."
- **Human guise:** ordinary; its reflection is a fraction behind or facing the wrong way.
- **True form:** K2+K6. Twist: in reflections it stands one step closer to the player than in the room; on reveal the reflection keeps walking after the body stops.
- **Abilities:** can only be "seen" properly in mirrors (`world.mirrors`, the convex mirrors, door glass, puddles when `Q.puddles`). Low-quality has 1 mirror (`PRESETS.low.mirrors`): the planner must place its signature tell in that mirror on low.
- **Escalation:** later nights the lag grows from 0.3 s to 1.2 s and it starts appearing in the store-room glass alone.
- **Tells:** Reflection S[h]: mirror lag/facing. Camera P[s]: normal on CCTV (that's the clue: CCTV disagrees with the mirror). Conversation P[m]: avoids standing near glass ("Too bright by the window"). Behavior P[m]: waits for you to look away from the mirror to step forward.
- **Shares:** `noReflectionGlare`.
- **Counterplay:** check the convex mirror before serving; haint blue on the restroom frame slows it (canon bonus).
- **Reveal:** failed/bold(45 min)/attack: never attacks; on failure it leaves the reflection behind in the store glass for the rest of the night (sanity drain 1/min while looking at glass).
- **Tier 2, night 2.**

### 4. The Hollow Smile
- **Concept:** a lot creature that has learned faces perfectly and cameras not at all.
- **Human guise:** the most polite customer of the night; smiles a bit too long.
- **True form:** K2 (too-wide smile card)+K1 neck. Twist: on reveal the head stays facing the camera while the body turns away (counter-rotation on the head bone, revealed actors only).
- **Abilities:** on any camera (store DVR, CAM 1–4) it does something impossible: stands perfectly still for a whole sweep, faces the wall, or appears on two feeds at once.
- **Escalation:** subtler each night; Fri it is also wrong on the dashcam/town camcorder overlay.
- **Tells:** Camera S[h]: one impossible camera behavior (pool of 4). Conversation P[s]: compliments you by name. Behavior P[m]: never looks at the monitor bank. Logs P[m]: the DVR log shows a timestamp gap when it's on screen.
- **Shares:** `stareLong`, `camFlicker`.
- **Counterplay:** check the office CRT/monitors before serving.
- **Reveal:** failed/bold(40 min)/attack (only if you watch it on camera for >20 s continuously on nights ≥ 7: it looks up into the camera; jump-cut to the room, it's behind you, chase).
- **Failure:** CAM feed it was on stays "wrong" (frozen frame) for the rest of the night.
- **Tier 2, night 2.**

### 5. The Counter (Rider logic)
- **Concept:** the Rider is "compelled to count small repeated things." The Shelf Crawler canon (steals salt Thursday) is a Counter instance.
- **Human guise:** fidgety, organized customer; taps things.
- **True form:** K1 fingers (long)+K4. Twist: its fingers keep counting in the air at 4 Hz after the reveal; whispered numbers.
- **Abilities:** disturbs counts: salt packets, the till's change, broom straws, cooler stock. Spilled small objects force it to stop and count (folk logic).
- **Escalation:** night by night it takes more (1 salt packet → the whole salt line gap on Fri).
- **Tells:** Behavior S[m]: stops to count anything spilled (new interaction: knock over the toothpick jar). Logs P[h]: the till count is off by an exact repeating number (e.g. 7¢ every sale). Camera P[m]: on CAM 1 its lips move constantly. Conversation P[s]: answers with numbers ("Four, no, five of those").
- **Shares:** `wrongChange`, `repeatsOrder`.
- **Counterplay:** the spill test (costs 10 game minutes and the jar); salt line; broom straws-up (canon: delays the Rider an hour per kept night).
- **Reveal:** failed/bold(70 min)/attack: never.
- **Failure:** removes one habit bonus for the next night (salt or broom).
- **Tier 1, night 1.**

### 6. The Ledger
- **Concept:** Quiet Accounting, made into a creature: "a note they wrote is rewritten." It edits paper.
- **Human guise:** a neat person with a pen; asks to sign something (the gas drive-off sheet, a lottery claim, a delivery slip).
- **True form:** K3+K2 (blank face card). Twist: ink runs from its sleeves; paper props near it go blank.
- **Abilities:** after it visits, one log/note/sign-in entry changes: a timestamp jumps, a name appears that nobody wrote, a chore you did becomes undone.
- **Escalation:** Wed edits 1 entry; Thu edits 2 and the notebook; Fri edits the time card.
- **Tells:** Logs S[h]: an entry changed after it touched paper (the notebook keeps a "diff": the player can see a struck line if they check within 30 game minutes; see MECHANICS-POLISH.md §5 cross-check). Conversation P[m]: asks what time it is twice. Behavior P[s]: lines up pens. Camera P[m]: its hand is never visible on the DVR when signing.
- **Shares:** `wrongDate`.
- **Counterplay:** keep your own copy (new habit: photocopy the log at the office, 5 minutes); refuse to let it sign.
- **Reveal:** failed/bold(50)/attack: never.
- **Failure:** one true note in the player's notebook is permanently rewritten (save it in the run). In Act III this can rewrite a story note's *display* only; never alter H-texts or the names in H10.
- **Tier 3, night 6.**

### 7. The Toll (canon instance: The Toll Man)
- **Concept:** Quiet Accounting: "It wants payment and records, not you."
- **Human guise:** pressed salesman's rig (canon reuses the salesman rig).
- **True form:** K1+K3. Twist: coins fall out of its cuffs constantly, without sound.
- **Abilities:** "Your ticket's already paid. Tonight, too." Pays with money that is short later; pay short on the Friday report (canon). Offers the player something for nothing.
- **Escalation:** canon Wednesday; later instances offer to pay your debt (Act III debt −1 now, +2 later).
- **Tells:** Conversation S[m]: insists something is already paid. Logs P[h]: the drawer count after it leaves is short by exactly what it "paid". Behavior P[m]: never touches the counter. Camera P[s]: its money doesn't render on the DVR.
- **Shares:** `wrongChange`.
- **Counterplay:** refuse the payment / refuse service (existing serve/refuse; `tools/qa/a3w.js TOLL`).
- **Reveal:** failed = accepting the payment (no immediate reveal: the reveal is the short pay at dawn, a "delayed reveal"); bold(60)/attack: never.
- **Failure:** pay short; debt +0.5.
- **Tier 2, night 3 (archetype), 7 (Toll Man canon).**

### 8. The Visitor
- **Concept:** a lot thing that only moves when no one is looking.
- **Human guise:** a person standing at the pumps or by the ice chest, looking at their phone.
- **True form:** K1+K6. Twist: each time you look back it is in a new pose, never mid-motion.
- **Abilities:** when outside the player's view frustum (and not on an actively viewed camera) it advances 1.5 m per 2 s toward the door/counter.
- **Escalation:** later nights it also moves during camera switching.
- **Tells:** Behavior S[h]: position changes between glances with no walking animation (no footstep audio). Camera P[m]: on a camera it is still; between sweeps it jumps. Logs P[s]: pump log shows a pump "in use" with no sale. Conversation: it never comes in to talk unless invited (P[m]: "Could you open the door?").
- **Shares:** `stareLong`.
- **Counterplay:** keep eyes/camera on it while doing chores; lock the door (existing door action) at the cost of reputation.
- **Reveal:** failed (opened the door)/bold (reaches the door)/attack (it reaches you): chase.
- **Failure:** chase; on escape it is gone, sanity −10.
- **Tier 3, night 4.** Note: frustum check is cheap (`camera.frustum` once per frame; use `Frustum.containsPoint` on its head position).

### 9. The Echo
- **Concept:** Hollow Has Your Shape: "Repeats what you say." Canon instance: Hank Loomis (Echo Trucker).
- **Human guise:** a trucker or traveler; easygoing.
- **True form:** K2 (mouth-only face card)+K4. Twist: on reveal it speaks every line you've heard tonight at once (layered captions, no audio overlap needed: captions stack).
- **Abilities:** repeats a line spoken earlier tonight by someone else, word for word (the dialogue system keeps a ring buffer of the night's spoken lines).
- **Escalation:** Tue repeats a customer's line; Thu repeats Bernie's plate line; Fri repeats a line *you* chose.
- **Tells:** Conversation S[h]: an exact repeat (UI: the line is highlighted in the conversation log so a player who opens the log can verify; MECHANICS-POLISH.md §4). Conversation P[m]: says your name late (canon). Camera P[s]: lips out of sync on DVR. Behavior P[s]: copies the previous customer's purchase.
- **Shares:** `lateName`, `repeatsOrder`.
- **Counterplay:** open the conversation log; ask it something new ("What did you say your name was?").
- **Reveal:** failed/bold(45)/attack: never.
- **Failure:** the next customer's lines are replaced by the Echo's for the night (the player can't trust anyone's words).
- **Tier 2, night 2.**

### 10. The Repeater
- **Concept:** a lot creature stuck in a loop, like a skipping record.
- **Human guise:** shopper browsing.
- **True form:** K4 (extreme). Twist: three copies of it overlap on the same route, offset by 1 s (3 instances share one skinned mesh via the existing actor pool; budget 2 extra draw calls).
- **Abilities:** loops the exact same route and gestures on a fixed cycle (e.g. 90 s), including picking up the same item and putting it back.
- **Escalation:** cycles shorten; on later nights the loop includes walking behind the counter.
- **Tells:** Behavior S[h]: identical loop (repeat precisely; innocents use `data/npc-life.json` randomized browse routes). Camera P[m]: identical on two consecutive sweeps. Conversation P[m]: answers the same thing whatever you ask. Logs P[s]: the door chime logs at exact intervals.
- **Shares:** `repeatsOrder`.
- **Counterplay:** watch two loops (≥2 cycles is the observation window); interrupt its route with a mop bucket (it walks into it and resets).
- **Reveal:** failed/bold(30)/attack: never.
- **Tier 1, night 1.**

### 11. The Haint
- **Concept:** in Southern folk practice, porch ceilings and door frames are painted haint blue to keep restless things out. In Hollow Creek, the Haint is a Hollow-born water thing that *wears the shape of the ghost stories people tell*. It is explicitly NOT a dead person (charter §0.2). In-game wording must say "the Hollow" or "it", never "a spirit of the dead".
- **Human guise:** someone damp, polite, who waits at a doorway.
- **True form:** K3+K6. Twist: it is translucent blue-grey at the edges, and water runs *up* it.
- **Abilities:** cannot cross a haint-blue frame (the restroom and back door frames at the station; the ridge-house porch). Lures you through a door it cannot pass.
- **Escalation:** later nights it asks you to repaint/scrape the frame ("That color's peeling").
- **Tells:** Behavior S[h]: will not pass a painted frame (the haint-blue test: invite it to use the restroom; costs 10 minutes, −5 reputation if it's an innocent and they're offended, and you cannot use that frame's bonus for the rest of the night). Conversation P[m]: asks about the paint. Camera P[s]: water spots where it stood. Logs P[s]: restroom key log shows it asked but never went.
- **Shares:** `wetShoes`.
- **Counterplay:** the test (its cost is the point: you can only run it twice a night).
- **Reveal:** failed (you scraped the paint or let it through the back door)/bold(50)/attack: never.
- **Failure:** the next Open Mouths/water creature that night is not slowed.
- **Tier 2, night 7 (Thursday rain night, matching the canon haint-blue payoff in M4).**

### 12. The Slipped Skin (replaces "Skinwalker")
- **Why renamed:** "skinwalker" belongs to Diné tradition and is sacred and sensitive; using it would be disrespectful and would pull the game out of its Georgia setting. The game already uses the Lowcountry skin-shedding hag (the boo hag) as the Rider's logic. The Slipped Skin is the daytime half of that same tale, original to Hollow Creek.
- **Concept:** a Rider that has slipped out of its own skin at night and borrowed a person's. It must get back to its own skin before full light. In the tale, salting the shed skin keeps it out.
- **Human guise:** a real townsperson who looks tired and grey (canon: "can wear an almost-correct daytime face").
- **True form:** K1+K3+K5. Twist: the borrowed skin hangs loose; on reveal it slides half a hand lower than the body under it (offset the outer clothing mesh down 4 cm while the head stays).
- **Abilities:** borrows an NPC's look for one night; by 5:00 AM its seams show; drains sanity when you sleep in the day at the ridge house (ties to the Act II Rider scene and broom).
- **Escalation:** Thu it wears a customer; Fri it wears someone close to the player (Tamika, Dale) — the planner may pick only NPCs with no story beat that night.
- **Tells:** Behavior S[m]: in a hurry before dawn; keeps checking the window for light. Camera P[m]: clothing clips through the body on DVR. Conversation P[m]: doesn't know something the real person said yesterday. Logs P[h]: the real person's alibi (another zone/time in the town log). Hard test: salt on the counter (it won't touch salted change).
- **Shares:** `coldHands`, `slowBlink` (tired people).
- **Counterplay:** salt; the broom straws-up at home; daylight (keep it talking until 5:30).
- **Reveal:** failed/bold (5:30 AM)/attack (only at the ridge house during day sleep: you wake grey, sanity −15, no chase).
- **Failure:** the real person it borrowed is "grey" the next day (dialogue variant, no lines about their Act story).
- **Tier 3, night 7.**

### 13. The Still
- **Concept:** a thing that has learned shapes but not life.
- **Human guise:** a quiet customer, statuesque.
- **True form:** K2+K4. Twist: the reveal is the first time it moves fast: one snap from rest to 2 m closer in a single frame.
- **Abilities:** no idle animation; no breath puffs in cold (`ctx.cold` breath system in `js/actors.js` ~line 466 already supports `noBreath`); no blinking.
- **Tells:** Behavior S[h]: zero micro-motion for ≥10 s at the counter. Camera P[m]: identical pixels across a sweep. Conversation P[m]: speaks without breath pauses (captions appear in one block with no ellipses). Logs P[s]: none.
- **Shares:** `noBreathOnce`, `slowBlink`.
- **Counterplay:** wait and watch (time pressure is the cost); cold nights make it easier.
- **Reveal:** failed/bold(35)/attack: nights ≥ 7, if you turn your back for >5 s at the counter.
- **Tier 2, night 3.**

### 14. The Familiar
- **Concept:** canon Plat-Eye appears "as dogs, people, lights." The Familiar is an animal (dog, crow, cat) that accompanies an innocent person and steers them.
- **Human guise:** the animal plus its "owner" (an innocent who is being used). The animal is the creature.
- **True form:** the animal: K1+K6 (one pale plate-eye: canon). Twist: its shadow is a person's.
- **Abilities:** makes its human act strange (the human gets 1–2 false tells while the real tells are on the animal); the trap is to refuse the innocent.
- **Escalation:** later nights the animal comes in alone.
- **Tells:** Behavior S[h]: the animal never blinks and always faces the player. Camera P[m]: on CAM 3 the animal is standing upright. Conversation P[m]: the owner says "he's not mine, he just follows me." Logs P[s]: no pet in the earlier logs.
- **Shares:** `stareLong` (on the owner).
- **Counterplay:** serve the human, refuse the animal (new action: "Not the dog."); salt at the door.
- **Reveal:** failed (letting the animal in)/bold(40)/attack: it follows you onto the lot at night ≥ 8 (chase, short).
- **Failure:** the owner never returns (they were taken); sanity −8.
- **Tier 3, night 6.** Assets: one low-poly dog (CC0 Quaternius animal pack), budget ≤ 2,000 tris, one material.

### 15. The Late
- **Concept:** Quiet Accounting of time. It runs on an older clock. 1968 bleeds through it (never Pearl Annie or the seven; only objects: prices, phrases, money).
- **Human guise:** dated clothes plausible for an older man/woman in 2005.
- **True form:** K3+K4 with a sepia tint uniform. Twist: the DVR timestamp over it reads 1968.
- **Abilities:** arrives at a time the clock says is wrong; references yesterday as today; pays in old coins.
- **Tells:** Conversation S[m]: wrong date/day or 1968 prices. Logs P[h]: its sale timestamps print as an earlier time than the previous sale. Camera P[m]: the DVR OSD clock jumps back while it's on screen. Behavior P[s]: winds a wristwatch.
- **Shares:** `wrongDate`, `oldPhrase` (elders!). This is the main innocent-collision type: Earl and elders talk this way.
- **Counterplay:** check the receipt/log timestamps; ask "What day is it?" (existing date talk prompt).
- **Reveal:** failed/bold(60)/attack: never.
- **Failure:** the station clock runs 10 minutes behind for the night (time pressure).
- **Tier 2, night 6.**

### 16. The Whisper
- **Concept:** Plat-Eye logic: "refusal to follow them limits them." A voice that wants you off your post.
- **Human guise:** none at first: a voice from the back room, intercom, drive-off speaker or radio (`js/radio.js`). Later a person at the edge of the lot.
- **True form:** K6 silhouette at the edge of the lights. Twist: when revealed it speaks in the player's own name-voice (caption shows your name in its line).
- **Abilities:** lures you away (back room, pumps, the creek trail in town).
- **Tells:** Conversation S[h]: the voice comes from where no one is (camera check shows the room empty). Behavior P[m]: it knows what you're doing. Logs P[s]: phone log shows no call. Camera P[m]: audio meter on DVR is flat.
- **Shares:** none (voices are rare).
- **Counterplay:** refuse to follow (canon); check the camera first.
- **Reveal:** failed (followed)/bold(30)/attack: if followed onto the lot → chase.
- **Tier 2, night 4.**

### 17. The Cold
- **Concept:** water lineage; it carries the creek's cold.
- **Human guise:** bundled-up person.
- **True form:** K3+K6 with frost particles (reuse the breath-puff pool). Twist: everything near it frosts, including the camera lens (DVR post: add frost vignette uniform).
- **Abilities:** frosts glass where it stands; coffee goes cold; breath puffs indoors.
- **Tells:** Behavior S[h]: visible breath indoors (the only one); Camera P[m]: frost on the lens on the camera nearest it. Conversation P[s]: "Warm in here." Logs P[m]: cooler temperature log spikes when it's near.
- **Shares:** `coldHands`.
- **Counterplay:** look at its breath at the counter; hand it hot coffee (it won't hold it).
- **Reveal:** failed/bold(45)/attack: never.
- **Tier 1, night 2.**

### 18. The Wrong Angle
- **Concept:** the lot creature that never learned how people bend.
- **Human guise:** normal at a distance.
- **True form:** K5+K1. Twist: on reveal it walks backwards with its face forward.
- **Abilities:** subtle wrong geometry while concealed: an elbow 10° too far, head tracks you while shoulders don't. IMPORTANT: this behavior must be explicit creature logic, separate from the human head-look fix (CHARACTER-FIXES.md §2), so the fix doesn't remove it and humans never show it.
- **Tells:** Behavior S[h]: a joint bends past human range when it reaches for an item (scripted reach). Camera P[m]: on overhead CAM 1 its feet face the other way. Conversation P[s]: tilts its head past 45° when listening. Logs P[s]: none.
- **Shares:** none (humans must never show joint errors; that's the point of the fixes).
- **Tier 3, night 5.**

### 19. The Shadow
- **Concept:** canon Long Shadow ("its shadow is the real thing") + Breaker Eater ("only exists where the lights fail").
- **Human guise:** normal; the shadow is wrong.
- **True form:** K3+K6. Twist: the body collapses into its shadow and the shadow stands up.
- **Abilities:** existing `shadowTwin` in `js/actors.js` (lagging/wrong shadow); grows stronger in power flickers.
- **Tells:** Shadow S[h]: shadow lags/points toward the light. Camera P[m]: on low quality (no env shadows) the shadow tell moves to a blob decal under it that drifts (must exist on low!). Conversation P[s]: asks you to turn the lights down. Logs P[m]: breaker log trips when it arrives.
- **Shares:** `camFlicker`.
- **Counterplay:** keep the canopy lit (breaker chore); flashlight.
- **Reveal:** failed/bold(40)/attack: during a breaker outage → chase.
- **Tier 2, night 3.**

### 20. The Name
- **Concept:** Hollow Has Your Shape. Ties directly into Act III's "THE COUNT INCLUDES THE NAME" and the Act IV hook. Never touches H10's names; it only uses the player's name and living characters' names.
- **Human guise:** friendly, chatty.
- **True form:** K2 (a face card with the player's name scrawled across it) + K4. Twist: the caption box shows the player's name typed by itself, letter by letter.
- **Abilities:** says your name before you've given it; calls regulars by the wrong name; asks you to write your name (sign-in, a "raffle"). Writing it = failure.
- **Escalation:** later it says your name *early* (canon: "name late or early").
- **Tells:** Conversation S[h]: uses your name unprompted on its first line (name tag is hidden in Act III because the Double wears your tag — note this). Conversation P[m]: misnames a regular. Logs P[h]: your name appears in the log at a time you didn't write it. Behavior P[s]: reads your name tag.
- **Shares:** `lateName`.
- **Counterplay:** never give/write your name; Bernie's note 22 ("Say it out loud on the porch") restores 10 sanity in Act III.
- **Reveal:** failed (wrote your name)/bold(50)/attack: never.
- **Failure:** Act III copyAccuracy +0.1.
- **Tier 3, night 7.**

### 21. The Child
- **Concept:** canon "The Choir" (Open Mouths, small actors). A child alone on the lot at 3 AM, asking to come in. Care rules: no harm to a child is ever shown; the Child is a Hollow thing using a shape that makes adults open doors. Real children in town (trunk-or-treat) are never creatures.
- **Human guise:** a child in a too-big coat, by the door.
- **True form:** K1 (only arms) + K2. Twist: there are three of them behind it, small, in the fog, singing a note that pulls the sound down (reuse choir logic, never the hymn).
- **Abilities:** needs an invitation (canon Act I night 5: "Don't say come in."); knocks on the glass in the rhythm of a song.
- **Tells:** Behavior S[h]: won't open the door itself even when it's unlocked. Conversation P[m]: no name, no parent's name, "Mama's at the church by the water." Camera P[m]: no footprints in the wet lot. Logs P[s]: sheriff call log has no missing-child report.
- **Shares:** none.
- **Counterplay:** call the sheriff (Ray in person in Act III: he arrives, no one is there); talk through the glass; never say "come in".
- **Reveal:** failed (said come in)/bold(45)/attack: never inside; if you go outside → the three in the fog, chase.
- **Tier 3, night 5.**

### 22. The Camera Blind
- **Concept:** canon Static Man ("missing on CAM 3"; "the cameras don't know what to do with him").
- **Human guise:** mill worker types.
- **True form:** K3+K4. Twist: on reveal it is visible only on camera, and invisible in the room.
- **Abilities:** missing from at least one camera feed (existing `camMissing` tell, `a.cctvProxy` logic in `js/actors.js`).
- **Tells:** Camera S[h]: missing on 1–3 cameras (randomized which). Conversation P[s]: asks if the cameras work. Behavior P[m]: avoids the camera cone. Logs P[m]: DVR motion log empty while it's in the aisle.
- **Shares:** `camFlicker`.
- **Tier 1, night 2.**

### 23. The Memory
- **Concept:** Quiet Accounting at its furthest: it doesn't copy a person, it inserts one. Everyone in town "remembers" it. Nothing on paper does.
- **Human guise:** a warm, familiar-seeming neighbor with a name the dialogue system invents per run.
- **True form:** K2 (a face card made of other NPCs' faces) + K3. Twist: as it reveals, other NPCs' lines about it in the conversation log turn blank.
- **Abilities:** for the run, NPC dialogue pools get "memory lines" about it ("Haven't seen her since Sunday"), so asking around confirms it. Only records disprove it.
- **Tells:** Logs S[h]: it appears in no record (no town card, no Act I/II notes, not in the church directory, not on the sheriff's list); the player must look. Conversation P[m]: NPCs disagree on one detail about it. Behavior P[s]: it knows the player too well. Camera P[m]: on CAM 4 it's someone else.
- **Shares:** none (unique, expert).
- **Counterplay:** cross-check (MECHANICS-POLISH.md §9: fast cross-checking is designed for this type).
- **Reveal:** failed/bold(90)/attack: never.
- **Failure:** the next night, one real NPC is the one nobody remembers (their lines are gone for the run).
- **Tier 4, night 8.**

### 24. The Night Walker
- **Concept:** canon Barefoot Pilgrim ("tied to the low ground. It will not cross the pattern. The tracks give him away.").
- **Human guise:** traveler walking Route 9 at night.
- **True form:** K1+K6. Twist: its legs stay wet-black up to the knee; it leaves tracks that walk back to the creek on their own.
- **Abilities:** approaches from the low ground on a visible route (pumps cam → lot cam → door).
- **Tells:** Behavior S[h]: wet tracks (existing footprint tell) leading from the low ground. Camera P[m]: seen on the pump cam coming from the tree line, not the road. Conversation P[s]: "Walked up from the water." Logs P[s]: no car on the lot log.
- **Shares:** `wetShoes`.
- **Counterplay:** salt line (canon: stops Pilgrim forms).
- **Tier 1, night 1.**

### 25. The Open Mouth
- **Concept:** canon Drowned Hitcher (Open Mouths).
- **Human guise:** damp hitchhiker.
- **True form:** K2 (mouth card)+K3. Twist: audio around it drops out (low-pass filter on the master bus while within 3 m).
- **Abilities:** a puddle forms under it; sound dulls near it.
- **Tells:** Behavior S[h]: puddle under it on a dry night. Camera P[m]: in glass before it's in the room. Conversation P[m]: lines arrive muffled (caption in grey). Logs P[s]: none.
- **Shares:** `wetShoes`.
- **Counterplay:** haint blue slows reflections (canon); refuse.
- **Tier 2, night 2.**

### 26. The Sweet Tooth
- **Concept:** canon tutorial lot creature: "Hungry for the stock, not for you."
- **Tells:** Behavior S[m]: wrong purchase (raw sugar, a whole tray). Conversation P[s]. Logs P[h]: stock count wrong in an aisle it never visited. Camera P[m]: eating on CAM 1.
- **True form:** K1 jaw + K4. Twist: it keeps eating during the reveal.
- **Tier 1, night 1.**

### 27. The Lurker
- **Concept:** canon Lot Lurker ("hunts NPCs in the parking lot", `js/p2/chase.js`). The only roster creature whose main threat is attack.
- **Human guise:** someone sitting in a parked car.
- **True form:** K1+K4+K5. Twist: it gets out of the car without opening the door.
- **Tells:** Camera S[h]: on the lot cam, it has not moved from the car in 2 hours but the car's engine is cold/no exhaust. Behavior P[m]: watches other customers, not you. Logs P[s]: no pump sale. Conversation: none unless you go out.
- **Counterplay:** warn customers, call the sheriff, don't go to the pumps alone after 3 AM.
- **Reveal:** attack when the player or an NPC is alone on the lot → existing chase.
- **Tier 3, night 2 (lot only).**

## 6. Misjudging an innocent (cost table)
| Action on an innocent | Cost |
|---|---|
| Refuse service | Reputation −5; they don't come back that night; their next dialogue references it |
| Call the sheriff | Sheriff Trust −10; Act III: Ray arrives in person and is short with you; calls left −1 |
| Haint-blue test | 10 minutes; reputation −5 if offended (50%) |
| Salt test | 5 minutes; no cost unless repeated on the same person |
| Accuse in town (new, Act III days) | That NPC stops talking to you for the rest of the run; their remaining lines are lost |

## 7. Data schemas

### 7.1 `data/creatures.json` (new)
```json
{
  "schemaVersion": 1,
  "note": "Creature types. Proposed canon pending Bobby's approval.",
  "kit": { "faceAtlas": "assets/creatures/faces-256.webp", "silhouette": "assets/creatures/silhouette-128.webp" },
  "types": [{
    "id": "mimic",
    "name": "The Mimic",
    "lineage": { "lore": "plat-eye", "archetypes": ["hollow-regular"] },
    "tier": 2,
    "firstNight": 3,
    "boldAfterMin": 60,
    "attack": { "when": "followsToBack", "minNight": 8 },
    "guise": { "source": "clearedNpc", "wrongDetails": 1, "wrongDetailsPerNight": 1 },
    "trueForm": { "kit": ["stretch", "face", "shadow"], "twist": "faceSmear", "face": 3 },
    "ability": { "id": "copyCleared", "params": { "followZonesBehind": 1 } },
    "signature": { "tell": "memoryWrong", "channel": "talk", "strength": "medium" },
    "pool": [
      { "tell": "twoFeeds", "channel": "camera", "strength": "soft", "w": 1 },
      { "tell": "logElsewhere", "channel": "logs", "strength": "hard", "w": 2 },
      { "tell": "wrongHand", "channel": "behavior", "strength": "medium", "w": 1 },
      { "tell": "nicknameMiss", "channel": "behavior", "strength": "soft", "w": 1 }
    ],
    "poolDraw": [2, 3],
    "sharedTells": ["stareLong", "oldPhrase"],
    "counters": ["askMemory", "checkLog", "refuse"],
    "failure": { "effect": "replaceSource" },
    "charter": { "noChurch": true, "neverDead": true }
  }]
}
```

### 7.2 `data/tells.json` (new)
```json
{ "tells": { "memoryWrong": { "channel": "talk", "obvious": "{npc} says you talked about {fact} — you didn't.", "subtle": "Something about what {npc} remembers is off.", "verify": "talkLog", "sanityCost": 0 },
             "logElsewhere": { "channel": "logs", "verify": "notebookCrossCheck", "costMin": 5 } },
  "shared": { "stareLong": { "channel": "behavior", "innocentRate": 0.15 } } }
```

### 7.3 Run plan (computed, saved in the run state, ≤ 1 KB)
```json
{ "seed": 123456, "plan": { "6": [{ "slot": "a3-n1-c5", "type": "camera-blind", "tells": ["camMissing:3", "dvrEmpty"], "fp": [] }], "innocentFp": { "a3-n1-c2": "lateName" } } }
```

### 7.4 Dialogue line pools (extends `js/dialogue/`)
```json
{ "pools": { "greet.regular": [
    { "id": "g1", "text": "Evenin'. Cold one.", "w": 2, "req": "night>=6 && weather!='rain'", "cooldownRuns": 1 },
    { "id": "g2", "text": "{playerName}. Didn't see your car.", "req": "debt>=3", "tags": ["name"] } ],
  "branch": { "ask.where": { "options": [{ "id": "home", "pool": "where.home" }, { "id": "creek", "pool": "where.creek", "req": "creature=='night-walker'" }] } } } }
```

## 8. Varied-dialogue system (no two playthroughs alike)
- **Build on what exists:** `js/dialogue/engine.js` (578 lines), `grammar.js` (template grammar), `tells.js` (tell phrasing), `banks/*.js` (common, monster, archetypes-a/-b, gore), `era.js`, `save.js`, and the integration bridge `js/integration/dialogue-adapter.js` / `js/dialogue/director-bridge.js`. Read those first; add pools, don't replace the engine.
- **Slots:** every conversation has slots (greet, smalltalk, where, date, memory, purchase, goodbye, tell-insert). Each slot draws from a pool with weights and `req` conditions (night, weather, debt, flags, relationship, creature type).
- **No-repeat:** a per-run "used" set; plus cross-run memory `localStorage['hc.lineHistory']` (last 3 runs, line ids only, cap 4 KB) that halves the weight of lines used last run.
- **Story lines are fixed.** Canon story beats (H-texts, Bernie's plate lines, Ray, Judith, Corinne, the Toll Man's canon line, the cliffhanger) never vary. Variation applies to ambient/customer/townsfolk smalltalk and creature tells only.
- **Memory hooks:** the engine records facts the player actually heard (`{npc, fact, night}`) so the Mimic/Memory/Echo can reference or corrupt them.
- **Pool sizes (minimums):** every ambient slot ≥ 6 lines per character group; every tell insert ≥ 3 wordings (obvious and subtle).
- **Authoring:** lines live in JSON (`data/dialogue-pools.json`, new) so non-coders can add them; ship a validator (`tools/qa/dlg.js`) that checks every `req` parses and every pool has enough lines for its max draw.

## 9. Code architecture: shared ability system
```
js/creatures/
  registry.js   loads data/creatures.json + data/tells.json; exposes getType(id)
  plan.js       seeded per-run/per-night plan; fairness solver (§4.3); rerolls
  conceal.js    state machine per instance (§3); bold timers; triggers
  reveal.js     distortion kit K1–K7 (§2); prewarm(); playReveal(actor, type, trigger)
  abilities/
    index.js    ability interface: { id, attach(actor, ctx, params), tick(dt, ctx), detach() }
    copyCleared.js, copyPlayer.js(wraps act3 spawnSecond), reflectionOnly.js, cameraWrong.js,
    countCompulsion.js, editRecords.js, tollPaid.js, moveUnseen.js, echoLines.js, loopRoute.js,
    blockedByBlue.js, slippedSkin.js, noMicroMotion.js, animalSteer.js, oldClock.js, voiceLure.js,
    carryCold.js, wrongAngle.js, shadowTwin.js, knowsNames.js, needsInvite.js, cameraBlind.js,
    falseMemory.js, lowGroundRoute.js, wetMouth.js, stockHunger.js, lotHunt.js
  tells.js      maps planned tells onto the existing tell system (js/dialogue/tells.js, actor kinds Set in js/actors.js)
```
- **Ability ticks are budgeted:** all abilities tick inside the existing `Actors.update` loop (`js/actors.js`), no per-ability `requestAnimationFrame`. No allocation in `tick` (reuse module-level Vector3s).
- **Integration points:** customers are created from `data/customers3d.json` (Act I) and `data/story3.json` `customers` (Act III, injected in `Act3.inject()` in `js/act3/act3.js`). Add an optional `creature` field to a customer (`"creature": "mimic"`) or let the planner fill `"creature": "auto"` slots. Existing `archetype` ids keep working: `registry.fromArchetype(id)` maps the 17 archetypes to types (pressed-salesman→repeater, drowned-hitcher→open-mouth, static-man→camera-blind, glass-widow→mirror, hollow-regular→mimic, long-shadow→shadow, barefoot-pilgrim→night-walker, cold-caller→whisper (asks for a house that burned; stands too close — keep canon lines), sweet-tooth→sweet-tooth, lot-lurker→lurker, restroom-tenant→slipped-skin, echo-trucker→echo, choir-children→child, breaker-eater→shadow, toll-man→toll, shelf-crawler→counter, night-manager→double).
- **Director:** `js/p2/director.js` decides pacing; it asks `plan.js` which instance spawns. Act III canon customers (data/story3.json) are placed first; auto slots fill the rest.

## 10. Build order for creatures (batches)
1. **Batch 0 (systems, 3–4%):** registry, plan + fairness solver + `tools/qa/creatures.js`, conceal state machine, reveal kit with prewarm, misjudge costs. Port the 17 archetypes through `fromArchetype` with zero visible change (regression must be identical).
2. **Batch A (Act I/II–compatible, tier 1–2):** Counter, Repeater, Night Walker, Sweet Tooth, Camera Blind, Cold, Open Mouth, Mirror.
3. **Batch B (tier 2–3, station):** Hollow Smile, Echo, Still, Shadow, Visitor, Toll, Whisper, Mimic.
4. **Batch C (Act III–tied, tier 3–4):** Ledger, Late, Familiar, Haint, Slipped Skin, Name, Child, Wrong Angle, Memory, Lurker, Double (port).
Each batch: per-type test in test mode (`?test&creature=<id>&seed=<n>`), screenshot of guise and true form at 390x844 / 844x390 / 1280x800, perf delta ≤ +4 draw calls, Δprog 0.

## 11. Acceptance criteria
- [ ] 27 types in data/creatures.json; schema validated by `tools/qa/creatures.js`.
- [ ] 1,000-seed fairness run passes rules 1–8.
- [ ] Each type: concealed look indistinguishable from a human at 3 m except for its planned tells (screenshot review).
- [ ] Each reveal plays in ≤ 2.4 s, skippable after 1.2 s, reduced-motion variant works.
- [ ] No reveal in church zones; no creature text references the dead below the line (grep check for banned words list in `tools/qa/charter.js`: "slave", "grave", "Pearl", the H10 names, in creature data).
- [ ] Act I `regress.js`, Act II `mn1.js`/`fm.js`, Act III `a3t.js`/`a3w.js`/`a3m3.js` all still pass with 0 errors, 0 missing.

## 12. Decisions for Bobby (do not ship these without his answer)
1. Approve the 27-type roster and names (especially **The Slipped Skin** replacing "Skinwalker", **The Haint** framing, and **The Child**).
2. Should creature reveals happen in Act III Story mode, or only in Endless/Graveyard until Act III is complete? (Recommended: systems and Batch A in all modes; new Act III–tied creatures only after Act III ships, so they don't collide with canon customers.)
3. Is "accuse in town" (Act III days) wanted? It adds a town-side deduction loop.


## 13. Accuse in town (approved by Bobby, Dec 14, 2026 7:24 PM ET) - spec for the next build

**Unlock point: Act III Wednesday, after the records room's H9 gate ("Show them"; the H9 flag set in Act3 when the ledger is shown).** Why there: in Acts I and II the player is a new night clerk with no standing in a town that keeps its own counsel, and accusing a neighbor would be wrong for the character and the tone. In the records room the player finally holds proof that the town's paper lies (the 1853 map, the 1968 form), and Judith Boone Tate has shown it to them in front of Ray. From Wednesday afternoon the player has both the knowledge and a witness. It also lands as the Act III-tied creatures (Batch C) arrive, so the loop has something to find.

Design (MECHANICS-POLISH sections 4 and 9; CREATURES sections 3 and 6):
1. **Where:** Act III daytime zones only, never Mt. Zion (sanctuary, side room), never during H-texts or the plate scene (charter guard). Not at the station (the counter already has serve / refuse / call).
2. **How:** a talk option "Something's not right with you." appears for NPCs the player has gathered at least one tell on (a.creature.seen, or a town tell flag). Hold-to-confirm (settings.hold) so it is never an accident; Esc / X cancels with no cost.
3. **Correct (a creature):** a town reveal at reduced intensity (no attack, no chase), the creature walks off toward the low ground and never returns this run; +1 copyAccuracy; a plain-words notebook entry.
4. **Wrong (an innocent):** the section 6 cost: that NPC stops talking to you for the rest of the run (remaining lines lost), word gets around (-1 trust with the next NPC you talk to that day), Ray mentions it at the station that night. Never a reveal on an innocent.
5. **Limits:** one accusation per in-game day. Canon characters (Ray, Judith, Corinne, Dess, Odom, Bernie, Tyler) can only ever be innocent, and each needs a written in-character response (data/town-npcs.json talk.accused, reviewed by Bobby before ship).
6. **Code:** creature types gain town: { zones, days }; js/creatures/index.js gets accuse(npcId) running the state machine; js/town/npcs.js adds the talk option behind the H9 flag.
7. **Tests:** extend tools/qa/creatures.js: locked before H9, unlocked after; correct path reveals and removes; wrong path silences the NPC and survives reload; never offered in church zones.
Estimate: 1.5-2.5% (together with Batch C town creatures).
