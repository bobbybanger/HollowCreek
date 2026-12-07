# HOLLOW CREEK

**BOBBYBANGERR PRESENTS** — a free, browser-based first-person horror game.

Formerly **GRAVE SHIFT** / **GRAVE SHIFT 3D**. You work the night shift at a roadside gas station in Hollow Creek, October 2005. Customers come in. Some of them aren't people.

**Play it live:** [https://grave-shift-3d.vercel.app](https://grave-shift-3d.vercel.app)

It runs in any modern browser. There is no install. Development needs no build step.

---

## Premise and setting

It is Monday, October 24 through Friday, October 28, 2005 — five nights of the graveyard shift at the Route 9 station. Lucius "Mr. Luke" Hargrove bought the place in 1971 and never closed it. You were hired in September after the last clerk "didn't finish his week." His time card is still in the rack.

Your job is simple on paper: greet the regulars, watch them, talk to them, check the cameras, keep the shelves stocked and the chores done, then **SERVE**, **REFUSE**, or **call the SHERIFF**. Keep **Sanity**, **Reputation**, and **Law** (trust) up until 6 AM.

The town has its own rules, the ones nobody wrote down: the broom stays by the door, straws up. The canopy stays on all night. The front door stays unlocked. Eat what Miss Bernie brings before midnight. Something under the low ground is keeping count.

Act I is titled **The Margin**. The story is told through notes, the radio, regulars' small talk, camera feeds, and Miss Bernie — not through cutscenes you have to sit through (the opening and the Night 5 cliffhanger are skippable). A full story bible is in [`docs/STORY.md`](docs/STORY.md).

---

## How to play

1. Clock in with your name (required; max 12 characters).
2. Work five nights, 10 PM to 6 AM. Each night the station fills with a mix of locals, through-traffic, and things that only look like people.
3. At the counter, **Observe**, **Talk**, and check **Items**. Walk the aisles, the stock room, and the lot. Check the four CCTV cameras.
4. Decide: hold **SERVE**, **REFUSE**, or **SHERIFF**. A wrong call costs you. A right one keeps the shift going.
5. Do the clipboard chores, restock shelves from the back room, and follow Miss Bernie's small rules when you can.
6. Survive until dawn. Night 5 ends on the **SHIFT CHANGE** cliffhanger and an End of Act I / Coming Soon card.

Failed runs still have their existing endings. Story beats are optional to see; none of them block the loop.

### The nights (Act I)

| Night | Date | Tone |
|---|---|---|
| 1 | Mon Oct 24, rain | "The Rules Nobody Wrote Down." Miss Bernie brings the plate. Earl's welcome note. A yellowed time card: **D. ALBRIGHT, IN 10/21/68, no OUT.** |
| 2 | Tue Oct 25, dry | "Friends of the Station." Deacon Alvin, a landline from Miss Dess, the first camera oddity, and Miss Bernie pulling you down behind the counter when the wrong customer is at the register. |
| 3 | Wed Oct 26, rain | "Paperwork." Sheriff Ray Boone's cruiser pulls in. A 1968 county form in the office, initials J.B.T., seven lines, the seventh withheld. |
| 4 | Thu Oct 27, storm | "Lights." The canopy dies in the storm. Earl tells the 1968 version he saw. Miss Bernie talks about the low ground, the plates, and clerks who never clocked out. |
| 5 | Fri Oct 28, Halloween week | "The Count." A landline from Bernie, the Gentleman after 4 AM, and the **SHIFT CHANGE** cliffhanger at dawn. |

---

## Controls

| | Desktop | Phone / touch |
|---|---|---|
| Move | WASD / arrows (Shift = hurry) | left joystick |
| Look | mouse (click to lock pointer) | drag anywhere on the right |
| Use / interact | E or Space (or click) | USE button / tap |
| Observe / Talk / Items | O / T / I (at the counter panel) | panel buttons |
| Serve / Refuse / Sheriff | **hold** F / X / H (or hold the button) | hold the button |
| Cameras | walk to the monitors; 1–4 switch feeds | tap a thumbnail |
| Wait (fast-forward) | Z | WAIT button |
| Set down a carried case | Q | DROP |
| Logbook / pause / settings | L / Esc | icons top-right |

Hold time is 400, 600 (default), or 900 ms. Settings also cover sound, the VHS effect, big text, quality (Low / Med / High), look speed, and inverted Y.

The settings / pause panel has a sticky **CLOSE / BACK** header, a scrollable body, and can be dismissed with the button, **Esc**, or a tap outside. It is built to fit and close on desktop (1280×800), phone (390×844), and landscape (844×390).

---

## Features and mechanics

- First-person 3D station, forecourt, and back of house, with rain, fog, lights, mirrors, and four CCTV cameras.
- A 31-customer roster with authored tells. Some are regulars. Some are the wrong decade. Some are not people.
- Judgment loop: greet, observe, talk, items, cameras, then Serve / Refuse / Sheriff.
- Meters: Sanity, Reputation, and Law, plus a night report and multiple endings.
- Shelf inventory, NPC pickup, and player restock from labelled back-room cases.
- Clipboard chores, a landline and flip-phone, a weekday HUD clock, and a sky that runs from 22:00 to dawn.
- Three radio stations with procedural beds (WHCR 101.3, WGHC 1170, WSOL 96.9). Song titles and artists are fictional.
- Miss Bernie's arc: the opening, the plate, the Night 2 hide, Night 4 lore, the Night 5 call, and the dawn cliffhanger.
- Collision: players, customers, and monsters slide along walls, shelves, counters, and pump islands instead of walking through them.
- Phone and desktop UI, including a scrollable settings page that can always be closed.
- Quality presets (`?q=low`, `med`, or `high`). Low downloads about 6 MB; Med/High about 15 MB in the release build.

---

## Tech stack

- **three.js r187** (MIT), with a post stack (bloom, film, VHS, FXAA).
- Character and monster rigs are **CC0** (Quaternius bases and project-authored looks). Cars and props are CC0 (Grab3D, tevy, Kenney, Poly Haven) plus one CC-BY car credited in [`CREDITS.md`](CREDITS.md).
- All gameplay audio is generated in code with Web Audio and positioned in 3D, except the authored voice lines and the monster scream.
- Miss Bernie's voice is ElevenLabs (voice **Kelli LaShae**). Other trailer voices used a terrified source take, then speech-to-speech.
- Development is a static tree: no bundler required. Releases go through `tools/release.sh` (esbuild), which bundles `js/` and three.js into one `app.js`, merges the CSS, and writes a flat copy for Vercel. **Use root-relative paths.** A deploy that published files under `/src/` 404'd the live site.
- Free and open-source tools and free hosting only.

### Project structure

| Path | What it is |
|---|---|
| `index.html`, `css/` | Shell, game UI, VHS loading card, self-hosted fonts |
| `js/main.js` | Boot, renderer, input, CCTV loop, `GS3D` test API |
| `js/world.js` | Station, forecourt, lights, rain, mirrors, cameras, props |
| `js/actors.js`, `js/identity.js` | Customers, tells, identity cards, cars, breath, footprints |
| `js/game.js` | Nights, queue, decisions, events, meters, reports, endings |
| `js/player.js`, `js/collision.js`, `js/collguard.js` | Movement, static/dynamic collision, swept slide-along-wall guard |
| `js/story.js`, `js/bernie.js`, `js/hollow.js`, `js/radio.js` | Act I beats, Miss Bernie, weekday clock and ledger, radio |
| `js/inventory.js`, `js/chores3d.js`, `js/traffic.js` | Stock, chores, lot graph and cars |
| `js/trailerhooks.js` | Debug-only cinematic hooks (`?trailer`, `?test`, or `?cinematic`) |
| `data/` | Customer roster, chores, store layout, story beats |
| `assets/` | Packed glTF props, characters, cars, monsters, textures, audio, fonts |
| `vendor/three` | three.js r187 |
| `tools/release.sh` | Production bundle for Vercel |

---

## Run locally

```bash
cd grave-shift-3d && python3 -m http.server 8777
# open http://localhost:8777/   (add ?q=low|med|high to force a quality preset)
```

Useful query flags:

- `?test` — instant text, short banners, and the `window.GS3D` test API (`state()`, `teleport(x,z,yaw)`, `sim(seconds)`, `interact(id)`, `hot()`, plus `game` / `world` / `player`).
- `?cinematic=1` — hides the HUD for filming.
- `?trailer` — enables cinematic debug hooks (`GS3D.spawnMonster`, `spawnCrowd`, `clearMonsters`, `GS3D.cine.bernieHide()`, `blackoutCharge()`, `backroomEscape()`).

## Test

Playwright scripts live in a sibling folder, `/workspace/grave-shift-3d-test` (not copied into this repo; they are local QA tools). The usual gate before calling a build done is a full night locally and on the live site, at 1280 and 390 px, with 0 console errors.

Key scripts:

- `play.js` / `play-live.js` — a full Night 1, desktop or phone width
- `hc-cliff.js` — forced Night 5 through the cliffhanger and Coming Soon
- `hc-open.js` — opening cutscene, play and skip
- `collision-check.js` — sampled position checks against the collision guard
- Opening, tells, and other QA scripts in the same folder

## Deploy

```bash
tools/release.sh
```

esbuild bundles `js/` and three.js into one `app.js`, merges the CSS, inlines the radio data, and writes a flat release tree (historically `/workspace/grave-shift-3d-release`). That tree is what gets published to the Vercel project **grave-shift-3d**, production alias [grave-shift-3d.vercel.app](https://grave-shift-3d.vercel.app). Serve files at the site root, not under `/src/`.

---

## Upgrade history

A detailed, dated changelog with deploy IDs is in [`docs/CHANGELOG.md`](docs/CHANGELOG.md). Raw working logs are in [`docs/dev-logs/`](docs/dev-logs/). Short version:

- **Pass 3 (Nov 27, 2026).** Identity cards for all 31 customers (skin, hair, clothes, hats, props). Jamal's station, pump, canopy, and counter textures. Title camera from the road shoulder. Deploy `dpl_24xahzTgP4gutC9KMCBQ1ApwTsXK`.
- **Overhaul P1 — layout, collision, traffic (Nov 27).** The store rebuilt to Jamal's floor plan (sales floor, stock, office, restroom, six-pump canopy). Static collision, nav grid, CC0 cars in the lot. Deploy `dpl_8XCb5yX6mZeWnceKvin5Y9x9p27K`.
- **Stock and restock (Dec 4).** Shelf inventory, NPC pickup, player restock from back-room cases. Deploy `dpl_Ega7pLajmzHviAVuoDf33F8BDmWq`.
- **2005 era, NPC life, GS2K UI (Dec 4).** October 2005 dating, Employee Clock-In, DVR stamp, landline and flip-phone, NPC browse / bathroom / parking. Deploy `dpl_9QNaQFoD9b5KbVrRKhsqi6YS1wUp`. Hotfix for a first-customer crash and stuck cars: `dpl_FXYUJrDvg2DVXx2ZbZx55FkBytkw`.
- **Assets-p2 and era-2000s (Dec 4).** 2005 character rigs, cars, monsters, and store textures. Deploy `dpl_G22TU1nYL3tua4Ua8R4eCEgfN4Xi`. p2 gameplay on by default: `dpl_5NWjgubaYX2GRRtk4krfumBt84Qe`.
- **Hollow Creek MUST (Dec 4).** Rebrand, start page ("BOBBYBANGERR PRESENTS"), Act I story, Miss Bernie's plate and broom, Night 5 cliffhanger, Coming Soon. Re-dated to Mon Oct 24 – Fri Oct 28, 2005. Deploy `dpl_3CYpAUKYg77z6xAjiDQeuKGW2Vgw`.
- **SHOULD tier and QA (Dec 4).** Ceiling z-fight, motion smoothing, clothing color, cutscene SKIP, Miss Bernie model and opening voice, weekday clock, procedural radio, completable chores. Deploy `dpl_5mYX75z4625kFWcTTpvVqkxhdWi2`.
- **P1-5 (Dec 4).** Trailer hooks, additional monster types, Miss Bernie hide (N2), lore (N4), Night 5 call, and a lights-out charge. (Red eyes and a grin shipped in this round and were removed in P1-6.) Deploy `dpl_EPs9Uoe7Py5FfBtseikDotGbB9VP`.
- **P1-6 (Dec 4).** Swept collision guard so the player, customers, and monsters cannot walk through walls, shelves, or counters. Eyes and grin removed. Bernie's hide holds until she finishes her line. `backroomEscape`: lights out, a monster scream, then a run from the back room through the aisles and out to the lot. Deploy `dpl_2oeyvNmKguMaqMFL5w54UiKcHPkk`.
- **P1-7 (Dec 5).** Scrollable settings page with a close button that stays visible, plus Esc and tap-outside to exit. Phone UI fixes (WAIT, radio ticker, report chrome, sticky CLOCK IN). This source tree includes those changes (`dce7eb8`). No production deploy ID was logged for this round.

The cinematic trailer (how it was filmed and cut) is summarized in [`docs/TRAILER.md`](docs/TRAILER.md).

---

## Credits and licenses

Every third-party file is either **CC0** or **CC-BY**. No Mixamo or other non-free content is used. The one required attribution is **Old Car** by Attila Dobák, CC-BY 3.0 (via Poly Pizza); that model was later removed from the pack, and in-world cars are CC0 (Grab3D, tevy, Kenney).

Characters are Quaternius CC0 rigs. Props, textures, and the night HDRI are Poly Haven CC0, plus Kenney Mini Shop and Car Kit (CC0). Fonts (Monoton, Special Elite, VT323) are self-hosted under the SIL Open Font License 1.1. three.js r187 is MIT.

The building, counter, gondolas, pumps, canopy, sign, phones, rain, CRT/VHS shaders, and almost all audio are original procedural work for this project. Pass-3 textures, the logo, the customer roster, and the UI are original team work (Jamal, Imani, Aaliyah). Radio music is original procedural WebAudio; titles and artists are fictional.

The full list, with links, is in [`CREDITS.md`](CREDITS.md).

---

© 2026 BOBBYBANGERR
