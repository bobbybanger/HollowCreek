# HOLLOW CREEK — Act II build spec: "The Weekend Off"

Status: **M1 and M2 are in the game** (Act II Part One, Saturday Oct 29 only). M3 onward (Main Street, diner, church, creek, Monday, the full thin-point cliffhanger) are not built. `copyAccuracy` is defined in `js/town/schedule.js`. Based on repo `bobbybanger/HollowCreek` (static three.js r187, no build step in dev, `tools/release.sh` esbuild flat bundle). Story canon: `docs/ACT2.md` (Sat Oct 29 – Mon Oct 31, 2005). Style modeled on `docs/PHASE1-SPEC.md`. Written Dec 7, 2026 (ET). Part One landed the same day.

**Size unit.** 1 **HUD-fix unit (HFU)** = mobile HUD overhaul PR #2: +418/-6 across 4 files, one cloud-agent run plus a deploy/verify pass. Ranges are low–high; high assumes a visual-iteration loop (map/art work needs more screenshot QA than a CSS/layout PR).

---

## 0. One-paragraph summary
Act I is a single-location night-shift game: one `World` (station + forecourt + road, bounds `NAV_BOUNDS = [-17,-15,17,23.5]`), a nightly `Game` loop on a shift clock of minutes since 22:00, a `Story` layer of timed beats, the `Ledger` of habits and a scripted Night-5 cliffhanger. Act II needs the first **day**, the first **absolute calendar clock**, a **home**, a **small town**, and **named non-customer NPCs**. The cheapest sound design is a **hub of small zones** (ridge house, ridge road, Main Street, diner, Mt. Zion, creek, station lot) loaded one at a time behind a short fade, not one continuous open world. The story already assumes this (`town.enter(place)`, `INTER`, "wait/sleep until" at the house). Everything is data-driven from a new `data/story2.json`, reusing the Act I beat player, dialogue/NPC stack, monster rigs and cliffhanger overlay.

---

## 1. What already exists and can be reused (verified in code)

| Need | Existing piece | Notes |
|---|---|---|
| Interaction | `INTER` list in `js/main.js`, `world.interact`, hot-spot prompt with touch USE button | Reuse for every doorway, plate, note, phone, shovel. |
| Walking + collision | `js/player.js` (WASD / touch stick, AABB), `js/collision.js` `Physics`, `NavGrid(bounds, 0.25)` | Bounds are a constant today; make them per-zone. |
| Scene builder helpers | `World.canvasTex`, `World.sign`, box/wall helpers pushing to `colliders`/`interact`; `World` "town-backdrop" (distant town, ridges, light shafts, no asset loads, `world.js` ~564) | Build zones with the same procedural-box + canvas-texture style. No new asset downloads needed for geometry. |
| Static story beats | `js/story.js` (`BEATS`, `Story`, plate/broom/office-wall dressing, `Story.save`) | Act II beats move to `data/story2.json`; same `say / radio / phone / broom` kinds plus `note, npc, plate, sfx, card, cam`. |
| Habit record | `js/hollow.js` `Ledger` (`note(kind,detail)`, `habits()`, wipes on `EV.FORGET`), `DAYS`, `SCHEDULE`, `skyAt/applySky` | `habits()` is explicitly "what Act II consumes". |
| NPCs | `js/actors.js` (`Actors`, 6 `chars2k` rigs ~1.4 MB each, shared Quaternius rig, 22 clips incl. walk/idle/sit_idle/loiter_*), `js/identity.js` (skin/hair/hats/glasses/plaid per customer), `js/bernie.js` (`dressBernie`), `data/customers3d.json` | Townsfolk = same rigs, dressed by identity cards. 11 Bernie voice mp3s already exist. |
| Life/loiter/routes | `js/npclife.js` (seeded loiter, browse routes, spots via `resolveSpot`), `js/p2/npc.js`, `data/npc-life.json`, `waypoints-2000s.json` | Reuse for diner/church-lot idlers with new spot ids. |
| Monsters | `js/p2rt.js` (8 rigs: pressed-salesman, static-man, glass-widow, lot-lurker, echo-trucker, cold-caller, breaker-eater, night-manager), `js/p2/monsters.js/chase.js/hide.js`, `data/monsters.json` (17 archetypes incl. hollow-regular, barefoot-pilgrim, drowned-hitcher, shelf-crawler, restroom-tenant), `js/trailerhooks.js` (`spawnMonster`, `spawnCrowd`, freeze/sway) | Archetypes without their own rig already map to the 8 rigs. Charter: no red eyes/grin (removed in P1-6); silhouettes. |
| Director | `js/p2/director.js` (habits decay x0.8/run, x0.97/day away, `forgetMe`) | Feeds Plat-Eye/Rider pressure. |
| Cliffhanger machinery | `Story.shiftChange()`, `#cliff` overlay (letterbox, `#cliff-cam`, `#cliff-card`, caption, SKIP), `eng.camOverride`, clone-clerk staging, time-clock chunk, radio dead air via `Audio` | Act II §8 is a re-skin plus a phone sequence. |
| Phone | `js/gs2k/landline.js`, `phone.js` | Landline/ring/hangup events exist for the ridge-house phone call. |
| Chores | `js/chores3d.js`, `js/gs2k/chores.js` | Second Shift "chores in the right order" = scripted run of the same chore waypoints on a clone actor. |
| Traffic / sheriff car | `js/traffic.js` (`sheriffVisit()`, 2000s patrol car, pickups, pooled headlight spots) | Boone's car on Main Street. |
| Radio | `js/radio.js` + WGHC/WHCR/WSOL beds | Add porch/diner/car sources, new station lines. |
| Save | `Ledger` key `gs3d.hollow.v1`, `Story` same key, `integration/save.js` (`gs3d.integration.v1`), `gs2k/newgame.js`, `gs2k/prefs.js`, Forget-me | See §7 and risk R1. |
| Mobile | `IS_TOUCH`/`IS_SMALL`, `PRESETS.low` for phones (pr 1.0, 512 shadow, no bloom, `minLights`, rain 1800), joystick + right-drag look, 44 px targets, HUD zones from PR #2 | New HUD items (day clock, DEBT, fed) must slot into the PR #2 top zone. |
| Coming Soon | `index.html #coming-soon` already titled "ACT II: THE WEEKEND OFF" | Rewrite to the "ACT III: BELOW THE LINE" lockup (ACT2 §9). |
| Release | `tools/release.sh` (bundles `js/main.js`), `tools/opt.sh`, `tools/pack.mjs` (GLB packing) | Zone modules must be statically imported or dynamic-`import()`ed with a path esbuild can bundle (watch for the `/src/` 404 history). |

## 2. What is missing (gaps, ordered by how much they block)

1. **Absolute calendar clock + `Schedule`.** Today `G.clock` = minutes since 22:00 within a shift; `DAYS` covers n=1..5; `SCHEDULE` is a weekday event list. README says a `Schedule` object "should exist" and it does not. Need: day number, weekday, 24 h time, phases `day` 8:00–18:00 / `night` 18:00–06:00, wait/sleep-until, time passing per action.
2. **Daylight look.** `skyAt(clock, night)` is a 10 PM–6 AM curve (moonless HDR, fog 0.9–1.25). Need a day preset: sun directional light, brighter hemi, pale fog, frost tint, and a dusk/night blend that does not recompile shaders (Phase 1 spec rule).
3. **Zone loader.** No concept of more than one place. `Game` assumes one `World`.
4. **Weekend mode controller.** `Game.runNight` assumes customers, shift timer, report/ending screens. Act II needs a "no-shift" loop: no customer generator, no fail states, optional station visit with no clock-in.
5. **Town geometry**: ridge house (interior + porch + back door), ridge road, Main Street (6 facades), diner interior, Mt. Zion exterior + vestibule, sheriff stoop, creek/foundation trail. None exists beyond the distant backdrop.
6. **Named-NPC conversation.** The dialogue engine (`js/dialogue/*`) is customer-archetype driven (grammar, tells, moods). Act II NPCs are authored: need a lightweight `talk` interaction (1–3 lines, once flags, variants by ledger) from `story2.json`. Do **not** route them through the customer grammar.
7. **Visible Sheriff Boone.** No body today (trailer notes: only the cruiser). Needs a dressed `male-clerk`/`male-hoodie` rig: tan uniform, campaign hat, paper cup prop, idle + sit clips.
8. **Records carryover pieces.** `copyAccuracy` is referenced by ACT2 but **does not exist in code** (only in docs). Needs defining (see §7). DEBT, `fed`, home routines (`broomByDoor` exists as a station routine; the others are new), record-book UI.
9. **Creature behaviours** (§6): Plat-Eye follow, Rider home test, Open Mouths in water, weekend Second Shift.
10. **Asset gaps**: day/frost/foundation textures, house interior props, diner set, church exterior, 4–6 new costume variants, ambience/SFX, a handful of new voice lines (see §10).
11. **Act II cliffhanger sequence + End-of-Act card + Act III Coming Soon.**

---

## 3. Architecture

### 3.1 Zones, not one open world
```
js/town/
  index.js      Town: zone registry, enter(zoneId, spawn), fade/transition, per-zone dispose
  zone.js       Zone base: build(scene helpers) -> {group, colliders, interact[], navBounds, lights, npcSpots, ambience}
  zones/ridge-house.js  ridge-road.js  main-street.js  diner.js  mt-zion.js  creek.js
  schedule.js   absolute clock, phases, wait/sleep, per-day tables
  weekend.js    WeekendController: mode loop, beat player (story2), debt/fed/routines
  npcs.js       townsfolk roster -> Actors via identity cards; talk interaction
  threats.js    PlatEye, Rider, OpenMouths, SecondShift (reuse p2 monsters + trailerhooks spawn code)
data/story2.json  data/town-npcs.json  data/town-spots.json
```
- **Hub-and-spoke:** exits are trigger volumes at road edges/doors → `Town.enter()` (fade 300 ms → dispose previous zone → build next → place player). Walking time between zones is **simulated**: clock advances 3–10 in-game minutes per hop (tunable), shown by a small clock tick, so we get "the town is walkable" without 200 m of geometry.
- **Station lot** stays the existing `World` instance, kept alive and reused ("visit-only": `Game` in `visit` mode: no customers, no punch-in; time clock shows "ALREADY IN"). Lot is entered from ridge road.
- **One zone resident at a time.** The existing `World` is large; the station stays built but hidden (`scene.visible=false`/layers) when elsewhere to avoid rebuild. Verify memory on a mid-range phone in M1 before choosing hide vs. dispose.
- `NAV_BOUNDS`, `SPOT` become per-zone (`zone.navBounds`, `zone.spots`); `resolveSpot` takes the active spot table. Fill the reserved null anchors `SPOT.mainStreetStart/ridgeHome/creekPath` as zone entry points.

### 3.2 Zone content (all procedural boxes + canvas textures first; swap GLB later only if cheap)
| Zone | Size target | Contents |
|---|---|---|
| Ridge house | interior 7×9 m (2 rooms), porch 3×6 m, back door, yard 14×14 m | table (plate, note 7), bed (sleep), broom stand, record book, porch light switch, salt shelf, porch radio, landline, haint-blue porch ceiling/back-door frame (reuse Act I haint-blue material from `Story.build`), bucket (puddle for Open Mouths N3). |
| Ridge road | 120 m strip, bounded by ditches/trees as fog walls | houses as silhouettes, ditch with Plat-Eye path, gate, path to station lot (door trigger), path to creek (trigger). |
| Main Street | 70 m long × 14 m wide, 6 facades (sheriff, post office, grocery, diner front, 2 dressing), church lot via road end | facades are single textured boxes with doors as triggers; 2 parked cars (reuse traffic models); Halloween dressing is a texture/prop swap (pumpkins, bowls). |
| Diner | 9×7 m | counter, 4 booths, register, **1967 photo** (canvas texture, no name), radio, 5 seated NPC slots. |
| Mt. Zion | steps + lot + vestibule (not a full sanctuary — see §9) | steps, doors ajar, programs, folding chairs (Ruth), covered-dish tables (Sun), trunk-or-treat (Mon). |
| Creek/foundation | 60×40 m, one trail | old foundation (warm: emissive-free, uses fog + frost-edge decal), mill stone + shovel, creek (animated plane), puddles, tree wall. |

### 3.3 Calendar and flow (Schedule)
```
Schedule { day: 0..2 (Sat,Sun,Mon), minute: 0..1440, phase: 'day'|'night',
           tick(dt), advance(mins, reason), waitUntil(h), sleepUntil(h), onPhaseChange }
```
- Real-time scale in zones: 1 game minute = 2.5 s (tunable), paused in conversations/menus. Hops and sleeping advance the clock directly.
- Entry: Act I ends (Night 5 cliffhanger) → "WEEKEND OFF" card (exists as 2D interstitial) → Sat 8:10 AM in the ridge house.
- Each day: 8:00 AM–6:00 PM day; at 6 PM dusk blend; night choices at the house: **Sleep / Walk the road / Visit the creek / Go to the lot** (N1 all four, N2 creek-first, N3 any → cliffhanger 11:40 PM).
- Day beats are **timed + placed** (`{id,day,phase,time,place,kind,text,once,req}`); beats are **optional** (ACT2 §1). Beat player = port of `Story` firing logic keyed on `(day, minute, zone)`.
- Hours enforced: diner Thu–Sun 7–3 (closed Mon); Sunday service 11:00; Boone on steps 8–10 AM (Sat).

### 3.4 Lighting and sky
- Add `daySky(minute)` returning the same struct as `skyAt` (bg, fog, hemiCol, fogK, hemiI, envI, exp) plus `sunDir/sunI`. Use **one** directional light that exists in the scene already at intensity 0 at night (no light add/remove → no recompile).
- Day shadows: Low = **no sun shadow map** (blob/baked under NPCs); Med/High = one 1024 shadow cascade. Frost: tint + a ground texture variant, not particles.
- Dusk 5:30–6:30 PM blends day→night using existing night values.

---

## 4. NPCs (cast from ACT2 §2–3)

- `data/town-npcs.json`: id, display name, identity card (skin/hair/hats from `identity.js`), rig (`chars2k` model), home zone/spot per day/time, idle clip, prop, `talk` lines with `once`/`req`.
- Rig reuse: 6 `chars2k` rigs × identity dressing = enough variety for ~20 named townsfolk. Ledger-dependent variants (e.g. Dale hesitates at low `copyAccuracy`, Boone's `bossServed` line) are `req` expressions on ledger/flags.
- **Talk interaction:** look + USE → 1–3 line chyron/captions (reuse the Act I `say` UI, `wait:true`), optional follow-up choice (2 buttons max for ACT2's "Ask again" Ruth logic, "Whatever you say" for Boone).
- **Visible Sheriff Boone:** `male-clerk` rig, tan uniform (texture re-tint + shirt patch via identity shader hooks), campaign hat (hat mesh from Earl's cap approach), paper cup prop (the bone-parented props mechanism). Appears: Sat steps 8–10; Mon sheriff's door 10:00. Phone voice at cliffhanger.
- **Children:** there are **no child rigs**. Toby Meeks/children are not shown close (see §9). Charter: never monsters, never in danger.
- Budget: ≤ 8 skinned NPCs live per zone on `low`, ≤ 14 on Med/High. Seated/idle background NPCs are frozen-pose clones (like `spawnCrowd`) and only the nearest 3 run mixers.

## 5. Day/night weekend flow (summary table of what plays when)

| Slot | Zones touched | Key systems |
|---|---|---|
| Sat day | house → road → Main St (steps, post office, grocery) → diner → lot (day, Dale) → house | beats D1, notes 7–8, rack read (`sawRack`), plate, `fed`, porch light habit |
| Sat night | house sleep (Rider), road (Plat-Eye), lot (Second Shift) | N1 three paths, notes 9, `arguedFigure`, `followedPlatEye`, `riderIn` |
| Sun day | house → Mt. Zion (homecoming) → Earl | D2 beats, Ruth push logic, H5/H6, note 10, plate from Tamika |
| Sun night | creek/foundation, station camera view, house | N2: Open Mouths, shovel (`triedDig`), H8, note 11, porch radio |
| Mon day | Main St (Halloween), sheriff's door, church lot trunk-or-treat, house phone | D3 beats, folder (H7, notes 12–13), DEBT shown on record book, Bernie 5:15 |
| Mon night | any path → cliffhanger by 11:40 PM | thin-point behaviours, §8 sequence, END OF ACT II → Coming Soon |

---

## 6. Creature behaviours (build on existing `p2` monsters; no new AI framework)

| Creature | ACT2 intent | Implementation plan |
|---|---|---|
| **Plat-Eye** (road follow) | A dog that walks like a person paces in the ditch; one pale eye in porch-light reflection | **Eye-only first:** emissive pale disc sprite at ~1 m height, holds a fixed lateral offset in the ditch at 8–12 m, matching player speed (with a 0.5 s lag), stops when player stops; rustling-grass sound panned to it. No mesh. Optional later: reuse the `hollow-regular` silhouette at 25 m in fog only. `followedPlatEye` when the player steps off the road toward it for >2 s. Mon night: spawns earlier and at the gate if followed. |
| **The Rider** (home) | Tests the house at 2:10: weight, breath, straws counted | **Scripted sleep cinematic** using the existing `camOverride`/black-bars machinery: fade, fixed bed-view camera, audio-only + the broom/porch check as ledger branch (broom up → wake 2:40 −4 Sanity; down → 5:50 −12 Sanity, `riderIn`). No rig. Straw-count sound loop on porch. |
| **Open Mouths** | Partial, wet figures in puddles then creek after 90 s by the water; do not follow to ridge | **Fake reflections:** a plane under each puddle/creek patch with an alpha figure texture (reuse `glass-widow`/`drowned-hitcher` silhouettes baked to a texture), fade in on proximity/time, audio ducking ("pulling sound down"). No second render pass (do **not** use `Reflector` on phones). Mon: bucket on the porch. Clara Whitlock appears only as that reflection. |
| **Second Shift** | A clerk in the player's uniform runs chores in order; does not lunge | Clone actor (existing Act I cliffhanger clone) running `chores3d` waypoints on a loop; CAM 2/4 show it; time clock refuses card ("ALREADY IN"). Speaking → `arguedFigure`. |
| **Barefoot Pilgrim / Cold Caller / Hollow Regular** (Mon road) | Stops at salt line; asks for "the church by the water"; almost-Earl | Existing archetype rigs, spawn on ridge road only on Mon night, reuse `chase.js` idle/stalk states with a `salt` blocker. Chase is not required for Act II (it is atmosphere + Sanity). |

Sanity: Act I Sanity meter (`Sanity` costs: −4/−8/−12/−15) is reused; add a small `Sanity` provider for non-shift play (confirm where it lives in `game.js` before M1; if it is shift-bound, factor it out in M1).

---

## 7. Records, flags, save into Act III

**The Records.** Extend `Ledger.d` with a namespaced `act2` object (additive, keeps `v:1`, so Act I data survive and Forget-me still wipes everything because `EV.FORGET` calls `Ledger.wipe()`):
```
act2: { debt, notes:[7..14], visits:{place:count}, slept:{sat,sun}, fed:{sat,sun,mon},
        routines:{broomByDoor,porchLight,saltLine}, flags:{riderIn,sawFigure,sawRack,arguedFigure,
        followedPlatEye,ruthPushed,triedDig,act2Complete}, copyAccuracy }
```
- **Debt** (ACT2 §11): +0.5 per broken home routine/day, +0.5 `arguedFigure`, +1 `triedDig`, +0.5 low road after dark, −0.25 per fully kept day, clamp 0..6; ≥6 gives DVR face-lag on CAM 2 when visiting the lot (reuse DVR lag shader hooks).
- **`copyAccuracy` (needs a definition):** proposed 0..1, starts at 1.0 from Act I `Ledger.habits()` (e.g. 1 − 0.1·refused-ignored − 0.1·choresFailed − 0.15·plateIgnored, clamped), then −0.1 per broken weekend routine. "High" ≥ 0.66, "Low" < 0.4.
- **House record book:** one 2D panel (counter-panel UI pattern) listing routines, `fed`, notes found, and **DEBT** as a number from Monday.
- **Save into Act III:** write all of the above plus `act2Complete`, `weekend: {day,minute}` to `Ledger` and mirror a compact summary into `integration/save.js`. Act III begins Tue Nov 1, 2005. Replay the weekend = clone-and-reset the `act2` namespace only.
- **Branching** (texture only, ACT2 §11): kept / broken / argue / never-night-visit / foundation-warning / force-the-quilt, each a `req` in `story2.json` and a flag, no new scenes.

**Risk R1 (verify in M1).** `Story` (`story.js`: `KEY='gs3d.hollow.v1'`, `save()` writes a fresh `{v:1, seen, act1Seen, act1Done}`) and `Ledger` (`hollow.js`: same key, `save()` writes `d`) share one localStorage key and each writes the whole object. `Story.save` appears to drop `Ledger` totals unless `extra` carries them. Before building on `Ledger.habits()` for carry-over, add a test that plays a night, saves from both, and reloads; if clobbered, merge into one writer. This is cheap and prevents silently losing the player's Act I habits.

---

## 8. The cliffhanger ("THE THIN POINT", ACT2 §8)
Reuse `#cliff` overlay and the clone staging. New: ridge-house phone sequence (landline ring → Bernie call with multi-speaker captions → clock chunk → dead air 4 s → Boone call), lot variant with CAM 2/CAM 4 split and the rack stamp "IN 12:00 AM TUE", fade on three stills (canvas-rendered, not photos), END OF ACT II card, Coming Soon. Skippable after first view. Variants (text-only) by flags. All paths converge by 11:40 PM.

---

## 9. Hard/expensive items in ACT2.md and cheaper equivalents that keep the story

| ACT2 item | Why expensive | Cheaper equivalent |
|---|---|---|
| Continuous walkable town | Streaming, LOD, collision, many NPCs on phones | Hub of small zones with simulated hop time (§3.1). |
| Sunday service with choir, pulpit, Tamika directing, full sanctuary | ~20 NPCs, choir audio, animation set, big interior | Steps + **vestibule with doors ajar**: 6–8 frozen seated figures seen from behind through the door, organ/choir bed from audio, Rev. Odom heard (text captions), Tamika/Alvin/Ruth on the steps and in the vestibule. Ruth on a folding chair on the steps is already in the beat. Homecoming "Cool Water" known verses only. |
| Trunk-or-treat with children and Toby Meeks in a mask | No child rigs; charter forbids danger to children; scaling adults looks wrong | Heard-and-glimpsed: candy bowls, a pumpkin bucket, laughter SFX, Toby's aunt on screen, Toby seen only at a distance as a small silhouette through a window/behind a car; Otis Lang with the candy bowl. |
| Post office, grocery, sheriff office interiors | 3 more interiors | Facade doors only. Counter interactions use the existing **counter-panel 2D UI** (envelope, salt) with a painted window. Folder is on the sheriff's **window ledge** (as written). |
| Plat-Eye as a dog-that-walks-like-a-person | New quad/biped hybrid animation | **Eye-only** + movement + audio (§6); it is literally what the scene says ("one pale eye in the porch-light reflection"). |
| Open Mouths in puddles/creek | Real reflections cost a second render | Textured alpha planes under the water (§6). |
| Bernie's flashlight search at the creek | Dynamic spot light with shadows | One extra SpotLight, no shadows, only in this zone; `low` skips the cone volume. |
| New voiced lines (Boone, Dale, Dess, Odom, player's "Evening, Miss Bernie") | New voice talent / generation; owner said "existing licensed voices only" | Text-only captions for all townsfolk (as Act I does). Voice **only** Bernie (existing 11 clips + 2–3 new from her existing voice, if permitted) and treat the player's "Evening, Miss Bernie" line as a processed/echoed text beat. **Open question 2 below.** |
| "Your face on the monitor is the figure's" (CAM 2) | Face swap | DVR glitch + the clone actor in your uniform standing at the register; the feed never shows a clear face (the DVR shader already smears). |
| Sleep/awake exhaustion model | Many numbers | Keep: 3 states (rested/grey/broken), tied to the §6 Rider outcomes; staying up costs Sanity per hour after 2 AM. |
| 5 radio stations + new songs | Audio | Reuse the procedural WGHC/WHCR/WSOL beds; new stations are text-only chyron lines over existing beds (as Act I). |
| Albright 1968-card lore pieces | Narrative, not engineering | Pure beats/props: card in rack (existing Act I rack/card), a canvas-texture letter. |

---

## 10. Mobile and performance budget (phones must stay smooth)
Targets (to confirm on a mid-range phone and a Chromium software-render proxy; the existing `low` preset is the baseline):
- **≥ 30 fps** on `low` in every zone (iPhone 11 / Pixel 6 class or lower), no frame > 100 ms during zone loads (loads are behind a fade).
- Per zone on `low`: ≤ **150 draw calls**, ≤ **120k triangles visible**, **≤ 4 dynamic lights** (1 key + 2 local + 1 FX), **no shadow-casting lights except the sun on Med/High**; ≤ 8 live skinned NPCs; fog hides the zone edge.
- Textures: canvas textures ≤ 512² on `low`; one shared atlas per zone; `-mobile.glb` variants for any new GLB (existing convention).
- **Zero new always-loaded downloads.** Station assets already total ~55 MB across the repo. Zones are built procedurally (no downloads) or lazy-load ≤ 3 MB each; the loading overlay is reused.
- No shader recompiles at runtime: pre-create the sun light, spot pool, materials per zone; visibility toggles only (Phase 1 lighting rule).
- Day/night changes mutate uniforms only. Rain (`rain: 1800` on low) is disabled in clear/frost day zones.
- Touch UI: new HUD items (weekday + 12 h clock, DEBT/`fed` chips, record book button) live in the PR #2 top zone; the belt/inventory row is reused as the pockets (plate, salt packet, note); talk and enter-door use the existing USE button. Every new modal hides the play controls (rule added in PR #2).
- Trigger: add a perf HUD flag (`?perf`) in M1 showing fps/draw calls/triangles per zone; QA reads it.

## 11. Art and audio needs (free tools only)
**Art (all procedural/canvas unless noted):** haint-blue house trim (reuse), ridge-house interior props (table, bed, shelf, record book), Main Street facades ×6 (canvas signs: SHERIFF, POST OFFICE, grocery, MISS DESS'S), diner set + 1967 photo canvas, Mt. Zion front (white clapboard + steps), foundation + frost-edge decal, creek plane, Halloween dressing, Boone uniform/hat, 3–4 new identity dressings, silhouette textures for Open Mouths, day sky + frost ground textures. Optional CC0 kit (Kenney/Quaternius) for chairs/booths if procedural looks poor.
**Audio:** day ambience (wind, birds, distant football), frost/boot-on-frost steps, diner murmur, church organ/hymn bed (known verses only), straw-count loop, porch radio beds (reuse), creek/water, "breathing ground" low pad, phone ring/hang-up, time-clock chunk (exists), dead-air. Generation tools are available (ElevenLabs SFX/music); keep each new sound ≤ 150 KB, mono, mp3.
**Gated text:** H5–H8 and every §7 text go to Bobby for review before ship (charter rule 5, ACT2 §0). Build them as placeholders with `reviewed:false` and block the ship build on that flag.

---

## 12. QA checklist (every milestone)
- Build with `tools/release.sh`, serve the flat release, **never serve `/src/` or `/js/`**; root-relative `/app.js`, `/app.css` only.
- Playwright at **390×844, 844×390, 1280×800** (add 360×780): 0 console errors; screenshots of every new zone/state; overlap test of every HUD/modal on both viewports.
- Full-weekend run (Sat 8:10 → Mon 11:40 PM → cliffhanger) in one session at the final milestone; per-milestone: its own slice plus an Act I night 1 regression (shift still plays).
- fps/draw-call/triangle check per zone on `low` (via `?perf`).
- Save/reload mid-weekend; Forget-me wipes `act2`; New Game resets; replay weekend works.
- Beats fire once, never block movement; skip works; every `req` branch reachable (flag matrix test via a `?dbg` URL setter).
- Charter checks: no creature in sanctuary or at covered-dish tables; no child in danger; no "Cool Water" unsung verses performed; H-texts flagged unreviewed until approved.
- Collision/pose sweep for each zone (A-pose and clipping were the main trailer-glitch classes; run the pose sweep on every new NPC dressing).
- Roll-back: previous Vercel deployment id noted before every deploy.

---

## 13. Milestones (ordered; each independently playable + deployable)

Units are HFUs (low–high).

### M1 — Weekend shell + Ridge house (Sat day at home)   **3–5**
- **Scope:** `Schedule`, day sky, `Town`/`Zone` loader, `WeekendController` shell, ridge-house zone (interior, porch, yard), plate + note 7 + broom + porch light + salt + record book (no DEBT yet), wait/sleep, `?perf`, Ledger `act2` namespace + save/reload, unify `Story`/`Ledger` writes (R1), Sanity provider outside shifts, entry from the Act I "WEEKEND" card, a temporary "end of weekend (more soon)" card.
- **Files/systems:** new `js/town/*`, `data/story2.json` (beats D1 morning), `hollow.js`, `story.js` (save), `main.js` (mode switch + HUD), `hollow.css`/`gs2k.css` (day HUD chips), `index.html`.
- **Depends on:** nothing new.
- **Playable after:** finish Act I → wake at the ridge house Sat 8:10 AM, read the note, eat, set the broom, wait to dusk, sleep through a minimal scripted Rider test (broom up/down outcome), wake Sunday, save/reload.
- **Risks:** `Game` assumptions about `G.clock`/night ending; localStorage clobber (R1); day lighting on `low` (shader/perf); the biggest foundation cost lands here.

### M2 — Ridge road + the lot at night (Sat night paths)   **2–3**
- **Scope:** ridge-road zone, Plat-Eye eye-only follow (`followedPlatEye`), station "visit mode" (no clock-in, "ALREADY IN"), Second Shift clone doing chores, CAM 2/4 views, note 9, `arguedFigure`, Dale on day register + rack (Albright OUT, pre-stamped weekend slots, `sawRack`), D1 1:00 beat.
- **Files:** `town/zones/ridge-road.js`, `town/threats.js`, `game.js` (visit mode flag), `story.js`/`story2.json`, `chores3d.js` (clone driver).
- **Depends on:** M1.
- **Playable:** all three Saturday-night paths (sleep, road, lot) with branch flags.
- **Risks:** `Game` is built for customers/shift timer; visit mode must not spawn the generator; clone staging code is inside `Story` cutscene helpers and needs extraction.

### M3 — Main Street, daytime (Sat day)   **2–4**
- **Scope:** Main Street zone (6 facades, parked cars, patrol car), NPC talk system + `data/town-npcs.json`, Boone (visible), Tyler, Loretta (post office envelope → spare name tag), June Bug (salt), Andre porch, timed beats D1 9:00–11:30, porch-radio/car radio source.
- **Files:** `town/zones/main-street.js`, `town/npcs.js`, `identity.js` (uniform/hat), `traffic.js` (sheriff car at the stoop), counter-panel reuse.
- **Depends on:** M1 (M2 optional).
- **Playable:** full Saturday day loop between house, road, and Main Street; Boone is on screen.
- **Risks:** NPC count/perf on phones; Boone's dressing quality (A-pose/clipping history); building a believable street from boxes.

### M4 — Miss Dess's diner + eating   **1–2**
- **Scope:** diner zone, Dess, Earl and Mabel, DeMarcus Peck, Diane Coleman, 1967 photo, note 8 (ticket), `fed` effect (+6 Sanity, Rider/Plat-Eye pressure when skipped), diner/car music.
- **Files:** `town/zones/diner.js`, `npcs.js`, `story2.json`.
- **Depends on:** M3.
- **Playable:** Saturday complete day-to-night; Sunday morning reachable.
- **Risks:** seated NPC poses; keeping the interior inside the draw-call budget.

### M5 — Sunday: Mt. Zion homecoming   **2–4**
- **Scope:** Mt. Zion zone (steps, vestibule with doors ajar, covered-dish tables), Rev. Odom/Deacon Alvin/Tamika/Mother Ruth/Brother Harold/LaShonda, Ruth push logic (`ruthPushed`), H5/H6 (reviewed flag), Earl's note 10, Tamika's plate, 11:00 service audio bed, 1170 homecoming radio with debt-drop variant, Andre pie plate beat.
- **Files:** `town/zones/mt-zion.js`, `npcs.js`, `story2.json`, audio.
- **Depends on:** M3, M4 (for Earl/Dess continuity).
- **Playable:** Sunday day beats end to end.
- **Risks:** charter checks (sanctuary stays whole), audio, gated text approval from Bobby, church look.

### M6 — Sunday night: the creek and foundation   **2–4**
- **Scope:** creek/foundation zone, warm stone + frost edge, fog motion, Open Mouths (puddles then creek, 90 s rule), shovel (`triedDig`, −15 Sanity, Bernie takes it), Bernie flashlight at 9:30 + H8, note 11 at the house door, porch radio hum, station CAM 4 low-ground shot.
- **Files:** `town/zones/creek.js`, `town/threats.js` (OpenMouths), `story2.json`, audio.
- **Depends on:** M1, M2 (road), M5 not required.
- **Playable:** all Sunday-night paths.
- **Risks:** fake reflections reading as "real" on a phone; ground-breathing effect; avoiding red-eye/gore (charter).

### M7 — Halloween Monday + the cliffhanger   **3–5**
- **Scope:** Main Street Halloween dressing, Boone's door/folder (H7, notes 12–13), Tyler daylight beat, Mr. Luke call, trunk-or-treat (reduced version), Bernie 5:15 + salt packet, DEBT on the record book, thin-point night behaviours (Pilgrim/Cold Caller/Hollow Regular on the road, bucket Open Mouths, Rider knows broom), §8 cliffhanger with variants, END OF ACT II card, Coming Soon (ACT III lockup), `act2Complete` + Act III save handoff, replay-weekend button.
- **Files:** `town/zones/main-street.js` (variant), `story2.json`, `story.js` (extracted cliffhanger helpers), `landline.js`, `index.html`, `hollow.css`.
- **Depends on:** M1–M6 (can ship with M5/M6 stubbed if needed; see Cut line).
- **Playable:** the entire weekend start to finish with the cliffhanger.
- **Risks:** many `req` variants; phone multi-speaker staging; the cliffhanger is the story's anchor, so it must not regress (Act I's skippable pattern is the template).

### M8 — Polish, perf, full QA, ship   **1–2**
- **Scope:** phone perf pass (all zones, `low`), overlap suite at all viewports, flag-matrix test, Forget-me/New Game/replay, CREDITS.md, bundle size check, review-gate sign-off, docs (`CHANGELOG`, README status), final deploy.
- **Depends on:** M7.
- **Risks:** late perf cuts (reduce NPCs, drop shadows) — decide then.

**Total: 14–29 HFUs** (M1–M8 summed; midpoint about 21).

### Cut lines (if usage is tight)
- **"Weekend Lite" = M1 + M2 + a short M7** (skip towns: cliffhanger fires at the house after Sat night + a day-skip "Sunday/Monday" card): **~7–11 HFUs**, playable end-to-end, and the cliffhanger lands.
- Add M3+M4 next (Main Street + diner) for the first "town" feel; M5/M6 afterwards; each is independently valuable.
- Drop order if capped: trunk-or-treat detail → Mt. Zion vestibule interior (steps only) → creek Bernie flashlight → 1170 radio variants.

## 14. Assumptions and unknowns (verify early, in M1)
1. Where Sanity lives and whether it is shift-bound (affects Act II sleep/creek penalties).
2. The R1 save clobber.
3. Whether a hidden `World` (station) plus a loaded zone fits mobile memory; fallback is dispose/rebuild on lot entry.
4. `copyAccuracy` definition (§7) needs the owner's nod; it affects Dale/Boone variants only.
5. Voice policy for new lines (§9, §11).
6. The repo copy used for this plan has no `.git`; its `COMMIT` file says `b5f978c89387026bad21b11d1f4c6f8e6e313f1a`. Line counts were not re-measured per file; sizes are from file reads.
