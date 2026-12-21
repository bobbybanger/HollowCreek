# HOLLOW CREEK trailer v4: shot list (as built, 166.96 s at 24 fps)

Times are the finished cut. "Locked" is the planned scene time from the locked plan; the cut nudges scene boundaries onto the recorded VO line boundaries (the locked boundaries are scaled by 166.96/168).

| # | Scene | Locked | In cut | Shots (cut time) | What is on screen | Hooks / staging used |
|---|---|---|---|---|---|---|
| 1 | Station Arrival | 0:00–0:16 | 0:00.0–0:15.9 | 01a canopy 0:00.0, 01b haint 0:04.6, 01c door 0:07.2, 01d plate 0:10.0, 01e clock-in 0:13.0 | Fog under the canopy (fade in), haint-blue canopy trim, front door from inside, Miss Bernie's plate on the counter, clerk's-eye push to the counter as the player clocks in | `?test&trailer`, station night, fog density x1.5, `st.plateMesh.visible = true`, `cine.to` cameras |
| 2 | Counter & CCTV | 0:16–0:30 | 0:15.9–0:29.8 | 02a counter 0:15.9, 02b CCTV 0:23.9 | Customer (Earl Hodge, n1-c1) at the counter facing the clerk, then the same customer on the CCTV monitor wall | customer staged at (-5.2, 0.85), store CCTV cameras rendered onto the monitors (`fx.renderCam`) |
| 3 | Main Street (Day) | 0:30–0:42 | 0:29.8–0:41.7 | 03a main 0:29.8, 03b cruiser 0:36.3 | Ordinary daytime Main Street at 11 AM, sheriff's cruiser parked, people out | Act II weekend `enter('main')`, minute 660 |
| 4 | Diner | 0:42–0:54 | 0:41.7–0:53.7 | 04a diner 0:41.7, 04b regular 0:47.4 | Miss Dess's, warm light, push to the counter, regulars in the booth | `enter('diner')`, minute 720, warm grade |
| 5 | Church | 0:54–1:06 | 0:53.7–1:05.6 | 05a church 0:53.7, 05b lawn 0:59.6 | Mt. Zion sanctuary down the aisle, covered-dish lawn, higher ground | `enter('church')`, Sunday 10:40 AM; Mt. Zion hymn in the mix |
| 6 | Ridge into Creek | 1:06–1:18 | 1:05.6–1:17.5 | 06a ridge 1:05.6, 06b creek 1:09.1, 06c mouths 1:13.5 | Dusk ridge road (7:10 PM), night creek trail, fog on the water, Open Mouths at the water's edge | `enter('road')` 19:10, `enter('creek')` 22:00 Sunday, creek `mouths` made visible, moonlit exposure |
| 7 | Hide | 1:18–1:32 | 1:17.5–1:31.4 | 07a hide 1:17.5 | Bernie pulls the clerk down behind the counter while the wrong customer is at the register | `GS3D.cine.bernieHide()` (slowed to 0.90x to fill the slot) |
| 8 | Lights Out | 1:32–1:46 | 1:31.4–1:45.3 | 08a lights out 1:31.4 | Aisle, lights flicker and die, the night manager moves in the dark | `GS3D.spawnMonster('night-manager')`, scripted power/light flicker pattern; music drops out |
| 9 | Chase Through the Store | 1:46–2:02 | 1:45.3–2:01.2 | 09a reveal 1:45.3, 09b escape 1:51.5 | Disguise drop at the counter (true form), then the run out through the store | `GS3D.game.decide('serve')` reveal; `GS3D.cine.backroomEscape({})`; handheld shake; monster scream |
| 10 | Lot Chase | 2:02–2:14 | 2:01.2–2:13.2 | 10a lot chase 2:01.2 | First-person run across the wet lot under the canopy, glance back once | `GS3D.spawnMonster('lot-lurker')` + `chase(4.6)`, player path animated, fog x1.6, shake |
| 11 | Sheriff Arrival | 2:14–2:26 | 2:13.2–2:25.1 | 11a sheriff 2:13.2 | Boone's cruiser rolls in with the light bar flashing, under the canopy, stops; lights strobe across the fog | `traffic.sheriffVisit(300)`, `lightsOn`, car placed along a path; synthesized siren + engine |
| 12 | Second Shift | 2:26–2:36 | 2:25.1–2:35.0 | 12a second shift 2:25.1 | Through the glass: the Second Shift double is already at the register | `GS3D.cine.double()` |
| 13 | Empty Lot / Title | 2:36–2:48 | 2:35.0–2:46.96 | 13a empty lot 2:35.0 | Wide shot, canopy lights on, heavy fog, slow push; **HOLLOW CREEK** title fades in at 2:37.6; fade to black | `sheriffLeave()`, `clearMonsters()`, canopy/sign lights on; Rye title font |

Clips shorter than their slot were gently slowed (never below 0.6x): 02a 0.88x, 07a 0.90x, 09a 0.82x.

9:16 is the same edit, centre-cropped (404 of 1280 px) and scaled to 1080x1920.
