# HOLLOW CREEK — Phase 1 (+ early Phase 2) build spec

Base: GRAVE SHIFT 3D at `/workspace/grave-shift-3d` (Three.js r187, vanilla ES modules, esbuild bundle via `tools/release.sh`, Vercel static). Team data: `/workspace/grave-shift-overhaul/`. Source of truth: LOCKED-PLAN.md, LORE.md. Tiers (MUST / SHOULD / CUT) and order are in BUILD-ORDER.md; each section below is tagged.
Hard rules: nothing ships without a full-night playthrough (desktop 1440x900 + phone 390x844, 0 console errors). Slavery-era handling follows the charter at the top of STORY-ACT1.md.

---
## 1. Rename + branding  [MUST]
| Change | Where |
|---|---|
| `<title>`, meta description, `alt="GRAVE SHIFT"` x6 | `index.html`; also `js/game.js` report/ending (`.report-logo`, `.ending-logo`) |
| Location text "Harlan County / Route 9 Gas-N-Go" → "Hollow Creek, Georgia / Route 9 Gas-N-Go" (keep the chain name; it is the 1958 chain) | `index.html` (loading + title), `js/v1-data.js`, `data/customers3d.json` meta/notes, `js/dialogue/**` banks (`rg "Harlan"`) |
| Radio call letters `KXRN 1170` → fictional `WHCR` (see §6) | `js/v1-data.js` RADIO |
| New logo: HOLLOW CREEK wordmark (SVG→PNG + emissive PNG, same filenames pattern as `assets/era2k/logo/logo-2005*.png`, plus a broken variant for death screens). Style: sodium-lit pole-sign lettering, "HOLLOW" over "CREEK", haint-blue underline. Fallback if no art time: CSS text (Monoton for the sign, Special Elite for the tagline) | `assets/era2k/logo/`, `css/styles.css` `.logo-img` |
| Favicon, theme-color (#0d0b08 → #0f1620) | `assets/favicon.svg`, `index.html` |
| localStorage keys stay `gs3d.*` (existing saves keep working); new key `gs3d.hollow.v1` (§5) | `js/integration/storage.js` KEYS + forget list |
| CREDITS.md: add music/credit sources (§6) and "BOBBYBANGERR" creator line | `CREDITS.md` |
| `GRAVE SHIFT` strings that are the game's former name only; "gs3d" internals untouched | — |

Cleanup of leftover 70s content while renaming: `rg -n "1977|Carter|Kools|1951|Truman|Lake Cumberland|Harlan|mill worker" js data` — era strings in `v1-data.js` (DATE_OK, RATE), `customers3d.json` dialogue. Keep deliberate out-of-time lines (Pressed Salesman "1952" is a wrong-decade tell).

## 2. Start page  [MUST]
Existing: `#title` section (`index.html`), wiring `js/main.js` ~L214-232, camera placed at `player.pos (6.5,0,28.8) yaw -0.35` (road view, ~L368). Keep that mechanism; change the content.

**Scene:** well-lit night station from the road, fog, distant town.
- Lighting per §3 (same preset as gameplay; title uses `high` look on desktop, `low` on touch).
- Fog: `FogExp2` color `#27303b`, density 0.012 (title and gameplay; lower than today's 0.035-0.05) so the canopy and pole sign read at 40 m and the far edge fades.
- Distant town (no new asset loads): a `TownBackdrop` group behind and left of the station at z -60..-110: two low ridge silhouettes (flat `PlaneGeometry` cards, vertex-colored, unlit, fog-affected), a church steeple silhouette, ~14 warm porch lights + 6 streetlights as one `Points` object (sprite glow, fog-exempt so they stay visible), 2 haint-blue-lit windows. Slow ground-fog sheet (alpha plane, scrolling noise) at y 0.4.
- One slow dolly: camera drifts 1.5 m over 30 s; one car passes on the road every ~25 s (reuse `traffic.js` ambient). Distant dog bark / radio bleed from station (§6 `WHCR`), low volume after first tap.
- No debug geometry, no shelf grid, no mirror view on the title (render only `LAYER.ENV|MAIN`).

**Lockup (DOM, over canvas), top to bottom, centered, no overlaps:**
1. `BOBBYBANGERR PRESENTS`: smaller, letter-spaced caps, movie-opening style. Font Special Elite (already vendored) or Share Tech Mono, `font-size: clamp(11px, 1.9vw, 16px)`, `letter-spacing: .42em`, color cream `--cream` at 85%, faint warm text-shadow. Fades in at t = 0.3 s (0.9 s fade), the logo follows at t = 1.6 s. A subtle flicker (3-4 opacity dips of 8-15% over a 6 s loop, `steps()` keyframes; disabled under `prefers-reduced-motion`). Sits in its own block above the logo with `margin-bottom: clamp(8px, 2vh, 18px)`; never positioned absolutely.
2. HOLLOW CREEK logo (`.logo-img`, `width: min(86vw, 520px)`), emissive flicker on the sign only.
3. Tagline: `NIGHT CLERK WANTED. 10PM TO 6AM.` + `Route 9 Gas-N-Go · Hollow Creek, Georgia · October 2005`.
4. Menu, in order: **CLOCK IN** (new game / continue), **CONTINUE** (when a save exists), **COMING SOON** (opens the Next Update screen, STORY-ACT1 §9), **HOW TO PLAY**, **SETTINGS**.
5. Fineprint line (controls hint) last.

Layout: the `.col` is a flex column with `gap: clamp(8px,1.6vh,16px)`, `max-height: 100dvh`, `padding: env(safe-area-inset-*)`. At 390x844 (touch) the credit + logo + tagline + 4-5 stacked full-width buttons (min 48 px tall, 10 px apart) fit above the fold with the station still visible behind (scrim gradient only on the lower 55%). At 1440x900 the lockup sits left-of-center or centered with the station on the right; pick one and Playwright-assert it. Playwright asserts: bounding boxes of credit, logo, tagline, every button do not intersect pairwise at both viewports and each is inside the viewport.

## 2b. Coming Soon screen + end-of-Act-I sequence  [MUST]
- New screen `#coming-soon` (section in `index.html`, styled in `css/gs2k.css`, mounted like the other `js/gs2k/*` screens). Reachable from the title menu (**COMING SOON**) and shown automatically after the Night-5 cliffhanger (STORY-ACT1 §8) and its "END OF ACT I" card. Copy is STORY-ACT1 §9.
- Layout reuses the title lockup rules: `BOBBYBANGERR PRESENTS` above `HOLLOW CREEK`, then "ACT II: THE WEEKEND OFF", the four preview blocks, the `© 2026 BOBBYBANGERR` credit line, and the buttons (BACK TO TITLE primary, CLOCK IN AGAIN). Same overlap test at both viewports.
- Cliffhanger sequence: `js/story.js` `playShiftChange()` driven by timers and the existing camera/DVR code (CAM 4 feed hold, radio dead air via `Audio`, time-clock `chunk-chunk` sfx, scripted door bell, Bernie/Dale actors from `actors.js` with a clerk-clone made by cloning the player's customer rig with the clerk GLB `male-clerk`/`female-clerk` and the player's name tag via `name-badge-2005-template.png`). Controls locked for ~60 s, Skip button after first view. Saves `act1Complete`, ledger, `copyAccuracy` in the integration save (`js/integration/save.js`).

## 3. Lighting standard  [MUST]
Problem today: `renderer.toneMappingExposure = 0.7` (main.js L45), `HemisphereLight(.. 0.09)` (world.js L128), `FogExp2(0x0d0b08, Q.fog 0.035-0.05)` (world.js L122, config.js PRESETS), orange sodium canopy spots, `S.background 0x05070a`. Change to "real station at night":

| Item | Now | Target (start values; tune with screenshot metrics below) |
|---|---|---|
| Exposure | 0.7 | 1.05 |
| Hemisphere (sky/ground/intensity) | 0x1a2420 / 0x2a1a0e / 0.09 | 0x5a6b82 / 0x2b2a28 / 0.55 (0.35 on `low`) |
| Background / fog | 0x05070a / 0x0d0b08, 0.035-0.05 | 0x0f1620 / 0x27303b, 0.012 (low 0.016) |
| Canopy | 3 orange spots 26-55 cd, 0xe8a33d | white-metal-halide look: 0xf4f6e8, canopy underside as 6 emissive LED panel meshes (emissiveIntensity 3) + 3 spots at y 4.3 (intensity 90 / 60 / 60, angle 0.9, penumbra 0.7, decay 2) + 1 soft downward `RectAreaLight` 18x6 (med/high) or extra spot (low). Fascia `fasciaMat` emissive 2.5. Pump toppers + price sign emissive. |
| Pole sign | dim | emissive 3.5, plus a `Sprite` halo; visible at 50 m |
| Interior troffers | RectArea 4.5 (first `Q.rect` fixtures) | RectArea 7.0 on every fixture on med/high; on low, all troffer ligths replaced by 4 wide `PointLight`s (3.5) + emissive tubes. Lens emissive 0.6. Tube color 0xe8efe0 (4100K). Floor VCT albedo +15%, ceiling tile albedo +10% |
| Window spill | RectArea 0.8 green | 2.0, 0xe8efe0; also a light-cone `Mesh` (additive, very low alpha) from each window onto the lot |
| Back rooms | warm bulbs 2.2 | 3.5, 0xffe9c8, each room gets a second bulb on `low` |
| Streetlight (`world.streetLight`) | 14 | 28 + a second one at the east edge; porch light x3 on the lot edge as emissive-only meshes |
| Fog glow | none | additive "light shaft" cones under the canopy and at the pole sign (2 meshes, alpha 0.06, `depthWrite:false`) so fog visibly catches light |
| Blackout (`world.power=false`) | near-black | still readable: emergency level = hemisphere 0.2 + 2 red-white exit lights + canopy stays on (separate circuit) unless the scripted Night-4/5 breaker event says otherwise |
| Flicker | `world.flickerables`, 7 s cycle | keep, but never below 60% of base outside scripted events; scripted dip max 2 s |

Measurable acceptance (add `tools/lightcheck.mjs`, Playwright screenshots at fixed cameras: title, counter, aisle 2, cooler row, back hall, pumps, lot edge, road):
- mean luma ≥ 0.22 (0-1 sRGB) in every interior and canopy shot; ≥ 0.12 at the lot edge and road.
- ≤ 3% of pixels at luma < 0.03 in any interior shot (no crushed black).
- ≤ 1.5% of pixels clipped at 1.0 (no bloom blowout).
- readable text: the price sign and pump faces are legible in a 390x844 screenshot.
- RectAreaLight count stays ≤ 8 (shader cost); total dynamic lights ≤ 14 on `med`, ≤ 8 on `low`. Lights are never added or removed at runtime (intensity only) to avoid shader recompile hitches.

## 4. Cleanup checklist  [MUST]
Each line is a Playwright or screenshot check at both viewports.
**Customers**
- [ ] Every customer GLB in `assets/chars2k/` plays idle, walk, reach, and exit-car without T-pose, stretched verts, floating props or missing hands (`rg actors.js` clip names; run a headless pose sweep over all 6 rigs x all `data/characters.json` variants).
- [ ] No clipping hats/hair through heads; `prop_*` nodes hidden unless a clip needs them (characters.json `clipProps`).
- [ ] Procedural placeholders removed: the box-and-capsule beard/hair/hand meshes in `actors.js` L241-325 are replaced by variant meshes or hidden for all customers; hands render fully (no `fingers` stubs unless the tell is the six-finger tell).
- [ ] Skin tones: replace `identity.js skinTone()` random pastel/pallor with a curated palette of 8 Black skin tones (light brown → deep brown, same value range as real skin, sRGB-checked) + 3 for others, per-customer picked from the roster table (STORY-ACT1 §3); monsters keep `PALLOR/MONSTER`. Hair presets: low cut, fade, braids, locs, twist-out, natural/afro, press, bun, bald, cap/durag-free (cap OK). All must be clean meshes (no sphere hair).
- [ ] Customer wardrobe 2005: oversized tee/jersey, fitted cap, work uniforms, scrubs, church clothes, hoodie, jeans, Air Force 1-style sneaker (generic, no logos).
**Store geometry / debug**
- [ ] No grid lines: confirm none are `GridHelper`/nav-grid overlays (`rg Helper|wireframe` returned none, so look at floor texture seams and coplanar planes): z-fight pairs get `polygonOffset` or 1 mm offsets; floor tiling texture uses `wrapS/T=Repeat` with mipmaps, `anisotropy = Q.aniso` and no `repeat` seams (use a power-of-two texture, `generateMipmaps = true`); shelf "grid" from `inventory.js` instanced slots is hidden when empty; no `Box3Helper`/`collider` visualization in release bundles.
- [ ] Shadow acne/peter-panning: keep `shadow.bias -0.0008 / normalBias 0.02`; fixed shadow cameras; no shadow on emissive-only meshes.
- [ ] Texture stability under light: all PBR maps loaded with correct `colorSpace` (diffuse sRGB, ARM/normal linear); KTX2 transcoder path verified on iOS; no animated `repeat`; emissive maps clamped; no `toneMapped:false` surprises on lit surfaces.
- [ ] Props: remove duplicate props at same position (overlapping canopy meshes: old procedural canopy vs `canopy-2005.glb`); swap remaining 70s procedural props for the 2005 GLBs in `assets/era2k/props/` (manifest in `assets-p2/era-2000s/props/manifest.json`).
- [ ] Camera/DVR: post effect (`js/era/dvr-post.js`) never darkens the main view; CCTV render targets show a lit scene.
**UI (polished, non-overlapping)**
- [ ] Playwright overlap test: for each screen (title, new game, how-to, HUD, belt/clipboard, dialogue, DVR, phone, report, ending, coming-soon, settings), collect bounding rects of all visible interactive/text elements and assert pairwise non-intersection and inside viewport at 390x844 touch and 1440x900. Extend Aaliyah's existing suite (`/workspace/grave-shift-overhaul/ui-p2/verify`, 133 checks) rather than writing new.
- [ ] Touch targets ≥ 44 px, ≥ 8 px gaps; safe-area insets; `dvh` units; no horizontal scroll.
- [ ] Rebrand `GAS-N-GO · SECURITY DVR` OSD header text in `js/gs2k/newgame.js` stays (it is the in-world DVR) but menu titles say HOLLOW CREEK.
- [ ] Contrast: all HUD text ≥ 4.5:1 on its panel.

## 5. Clock, schedule, pattern/debt  [SHOULD]  (home stub and town: CUT this week)
**Clock and schedule.** Existing: `SHIFT = 480` min (22:00-06:00), `game.dateForNight` (L71-77: `Date.UTC(year,9,26+n)`, night 1 = Thu Oct 27), `data/customers3d.json nights[].date`, `v1-data.js NIGHTS[].date`.
- Re-date the 5 story nights to **Mon Oct 24 → Fri Oct 28, 2005** (`26+n` → `23+n`; update the date strings). Night 5 stops being "Halloween"; it is "the last shift before Halloween weekend" (intro, radio, ending text). Halloween (Mon Oct 31) is the Act 2 hook.
- HUD shows weekday + time (`MON 10:00 PM`). Each night's report shows "SHIFTS KEPT n/5".
- Enforcement in Act 1 is thin by design (Story mode forces all 5 nights): the player cannot skip. The `Schedule` object still exists so Phase 3 can use it: `{day, shiftRequired: Mon-Fri, weekend:false}`; Fri dawn → "WEEKEND OFF" card; Endless/Graveyard modes get weekday labels only.
- Weekend and day phases: a single 2D "WEEKEND" interstitial in Act 1 (text card with the ridge porch art: broom by the door, haint-blue trim); no playable day. Real day/home/town = CUT (Act 2).
**Pattern/debt (extend the director).** Existing: `js/p2/director.js` (habits, EMA profile, `plan()` weights, `gs3d.director.v1`), `js/gs2k/chores.js`, `js/dialogue/director-bridge.js`.
- New `js/hollow.js`: `HollowLedger` with `{debt, kept, broken, places:Set, spoken:Set, history:Set(uncovered note ids), routines:{doorsLocked, canopyOn, broomByDoor, plateEaten, choreOrder}}`, persisted at `gs3d.hollow.v1`, wiped by Forget me (register with `registerForgetKeys`).
- Routine checks at 06:00: front door locked-from-outside state not left open, canopy lights on all night, broom still by the door (a prop from `era2k` or a simple cylinder+straw mesh at SPOT.door; player can move it), plate eaten before midnight (see STORY-ACT1 §5), chores done in the order of the clipboard.
- Debt: +1 missed shift, +0.5 each broken routine/night, -0.25 each fully kept night, clamp 0..10. Thresholds: ≥2 radio glitches more, ≥4 `plan.archetypeWeights` for Plat-Eye/Second Shift ×1.4 (cap stays 2.0, the fairness rules in `director.md` stay), ≥6 DVR face-lag effect on the player's own cam picture (`DVRPost.hitch/scramble`). Act 1 range stays 0..4 so nothing is unfair; thresholds ≥6 are tested in a unit test only.
- Telemetry hooks only (cheap): `ledger.noteVisit(area)`, `noteSpoke(npcId)`, `noteNote(id)` called from the existing `INTER` handlers and `dialogue` events (`js/integration/events.js`).
- Tests: extend `design/test-director.js` pattern: ledger load/save/forget, thresholds, deterministic by seed.

## 6. Station radio + free music  [MUST for fictional stations + interruptions, SHOULD for music beds]
**Constraint:** no real 2005 recordings, melodies, lyrics, samples, or song titles. All songs below are fictional and original. "Soundalike era" means genre and production feel (slow-jam R&B, southern hip-hop bounce, gospel quartet/choir, soul/blues), never a recreated hook.
**Free-licensed approach (ranked):**
1. **Original procedural beds (preferred, zero download, no license risk).** Extend `js/audio.js` with a `Radio` module: WebAudio step sequencer (808-style kick/sub, snare/clap, hat swing, pads, Rhodes/organ via oscillators + filters) generating 8-12 short loops per genre from seeded chord/pattern tables; ~16 kbit/s equivalent CPU cost. Played through a radio filter chain (band-pass 300-3400 Hz, soft saturation, AM-hiss) at the counter radio position `[-5.65,1.1,-1.05]`; car stereos and diner use the same engine with a `bassBoost`.
2. **Original rendered loops** (optional): export 20-30 s loops with FluidSynth + a CC0/permissive soundfont (e.g., GeneralUser GS, license check at download) or from our own synth; encode Opus 48 kbit/s mono, ~180 KB each, budget ≤ 3 MB total.
3. **Royalty-free packs** (check license per file, record in CREDITS.md): CC0 on OpenGameArt/Freesound/FMA; CC-BY 4.0 (Kevin MacLeod / Incompetech, credit required); Pixabay content license (no standalone redistribution; fine inside the game but record it). Musopen/Library-of-Congress public-domain recordings for older material only when the recording itself is PD.
4. **Gospel Sundays:** compose original gospel-style pieces (organ + hand claps + choir "oohs"/syllables via formant synth; no sung words needed) plus public-domain traditional spirituals as *instrumental* organ/piano arrangements we write ourselves (compositions are PD; do not use modern recorded arrangements). Gospel is never distorted into a scare; the Hollow only makes the station *lose* the signal under it or lets a low hum bleed beneath it, and the music resumes whole.
**DJ voice:** (a) text-only "on air" chyron on the radio's OSD + muffled talk-bed (formant-synth babble, ducked under static) for MVP; (b) pre-rendered DJ lines from an open TTS voice only after its model license is verified for redistribution (Piper voice cards vary; do not assume), else (c) record voice lines (Bobby or friends) later. Keep DJ lines ≤ 30 s, 40-60 total, in `data/radio.json`.
**Stations (all fictional):**
| Dial | Call sign | Format | Host |
|---|---|---|---|
| FM 101.3 | WHCR "The Creek" | R&B / southern hip-hop (default rotation) | DJ Big Reg, evenings; mixshow Fri |
| AM 1170 | WGHC "Gospel 1170" | gospel, church broadcasts, obits and community notices; all day Sunday | Sister Lorraine; overnight "Night Watch" with Brother Elroy |
| FM 96.9 | WSOL "Old School 96.9" | soul / blues / quiet storm | Mr. Cleo |
**Fictional title bank (parody-name style, original; seed for `data/radio.json`, lyrics not needed):** "Porch Light Love" (Ky'Mari), "Sweet Tea & You" (Tamia Rae), "Windows Down, Radio Up" (Lil Dre & Co), "Slide Over Slowly" (Vaughn), "Cadillac Sunday" (Big Moe Tolliver), "Twenty-Two Inches" (Spinz Jr.), "Choir Practice Love" (Danielle Ashe), "Stay Till the Fog Lifts" (Marcus Dupree), "Pay Me in Peaches" (Southern Hush), "Crunk Cornbread" (Dirty Dozen Dre), "Mama's Plate" (Ms. Pearl), "Back Road Bounce" (T-Tone), "Cool Water" (The Hargrove Singers; fictional gospel, also a plot nod, see STORY), "Ain't No Hurry Now" (Cleo Banks), "Let the Light Stay On" (Mt. Zion Mass Choir), "Bring It to the Altar" (Sister Bell & Co), "Count the Stars Twice" (Aisha Monroe), "Hold On to the Rail" (Fred-style gospel quartet: **"The Gospel Five"**), "Blue Door Blues" (Lightnin' Pete Calloway), "Third Shift Soul" (Mr. Cleo's pick). Never use real artist names (Mario, Mariah, Ciara, T.I., Jeezy, Fantasia, Bobby Valentino, Fred Hammond, CeCe Winans).
**Radio behavior (hooks into existing):** current `v1-data.js RADIO` (per-night strings) + `Audio.radio()` blip become the "interruption" channel. Normal rotation plays; at scripted times and when debt thresholds are hit the radio: (1) bleeds a second station, (2) repeats the last 2 s of a lyric-less phrase, (3) a DJ line addressed to "the night clerk at the Route 9 station" using the player's name half a second late, (4) reads a community notice (STORY §6). Controls: radio is an `INTER` item at the counter (already exists); tap cycles stations; volume ducks during customer speech.
**Files:** `js/radio.js`, `data/radio.json`, extend `js/audio.js`; CREDITS.md entries.

## 7. Monster reframing: existing 17 → Hollow-born  [MUST, text/flavor only; no new monster AI]
Data: add `hollowKind`, `hollowNote` fields to each archetype in `data/monsters.json` (+ the design copy and `js/p2/data.gen.js` regenerated). Logbook/DVR/ending text uses `hollowNote`; tells and chase rules are unchanged. Uses existing tell/dialogue systems.
| Hollow kind (LORE) | Existing archetype(s) | Reframe line (logbook / radio) |
|---|---|---|
| Ordinary Lot Creatures | pressed-salesman, sweet-tooth, lot-lurker, breaker-eater, long-shadow, static-man | "Things the fog sends up to try the doors." Salesman and Sweet Tooth are the early, mild forms; Lot Lurker is the one that waits between the lights; Breaker Eater and Long Shadow only exist where the lights fail; Static Man "moves wrong on the cameras". |
| The Rider | shelf-crawler, restroom-tenant | Counts stock (shelf-crawler: cooler/shelf counts, "steals the salt"), hides in quiet rest places (back room, restroom); a regular's face "almost right". |
| Plat-Eye forms | hollow-regular, cold-caller, barefoot-pilgrim | Almost-familiar customers whose disguise is slightly wrong; follow you; one large pale eye in reflections; barefoot-pilgrim won't cross the cross-hatch mat (use as the salt-line tell); cold-caller asks for a house that burned (links to the 1847 church fire). |
| The Second Shift | night-manager (boss) | "Wants to be behind the counter" becomes "wants your place on the clock". Its Night 5 arrival sets up the cliffhanger (STORY §8). |
| Open Mouths in the Water | drowned-hitcher, glass-widow, choir-children | Wet, partial, show in puddles and windows first. **Choir-children is reframed as adult-height, un-childlike figures that hum; drop the child silhouettes** (no children as monsters, no mockery of church choirs). |
| The Quiet Accounting | toll-man | Wants payment/records, not you. Offering path = the "paid up" ledger beat; adds the short-pay/record-edit effects (pay line on the report is $ short on a debt threshold). |
| The Hollow Has Your Shape | echo-trucker | Repeats your name late; ending-tier effect of face lag on CAM 2. |
| The Foundation That Breathes | none (new, Act 1 scripted beat only) | Ambient/cinematic only: sound, fog, CAM 4. Never an AI enemy in Act 1, never jump-scare (see STORY §8, charter). |
Systems: Salt line + haint-blue + broom as small "habit" interactions that give a small, documented bonus vs the right kind (Plat-Eye refuse-to-follow; Rider counting broom straws delays it ~20 s) are SHOULD; not required for Act 1.

## 8. Customer roster reframe  [MUST]
`data/customers3d.json` has 31 customers (ids stay; names, `appearance`, `dialogue`, `purchase` change). Targets: ~70% Black locals (varied ages/jobs), ~20% other locals/through traffic, out-of-time wrongs unchanged. Table in STORY-ACT1 §3. Dialogue edits are in the 2005 Southern idiom, affectionate, specific (food, church, football, hospital shifts), never caricature, no dialect spellings beyond light rhythm.

## 9. Early Phase 2 hooks  [CUT this week; reserved]
Walkable lot/road/main street, 4-5 interactive spots (diner, church steps, payphone, sheriff door, woods trail), simple NPCs, music in diner/cars. Only reserve: `SPOT` anchors for `mainStreetStart`, `ridgeHome`, `creekPath` in `js/config.js` set to `null`; `NAV_BOUNDS` unchanged; nothing else.

## 10. Quality gates (every increment)
1. `node tools` unit tests + director/ledger tests green. 2. Playwright: full night on desktop and phone, 0 console errors, overlap suite, lightcheck. 3. Frame budget: ≥ 30 fps on `low` mid-phone profile (existing `eng.fps`). 4. Build via `tools/release.sh`, bundle size ≤ +2.5 MB over current. 5. Slavery-era text (STORY §7) reviewed by Bobby before it ships.
