# Act II M3 (Main Street, Saturday day) + station restroom: progress log

Branch: `cursor/act2-m3-main-street` from `origin/main` @ 4d989c3. Worktree on the box: `/workspace/hollowcreek-m3`.
Tests: `/workspace/hollowcreek-m3-test` (Playwright + system Chrome, SwiftShader). Dev server: `python3 -m http.server 8801` in the worktree.

## Stages
- [x] (a) Station restroom reachable
- [x] (b) Main Street zone + walkable street
- [x] (c) NPC talk system + Sheriff Boone
- [x] (d) Tyler, Loretta, June Bug, Andre, D1 beats 9:00-11:30, radios
- [ ] (e) QA, polish, deploy, PR

## (a) Restroom
- Cause: the back-run shelf along the back-of-house wall ran x 0.2..8.16 at z -6.3..-5.85, straight across the restroom door (x 5.0..5.9, z -6.5). Its base collider blocked the doorway.
- Fix (`js/world.js`): the back run is two runs (x 0.2..4.6 and 6.3..8.16) with end panels; one 1.7 m gap in front of the door. Colliders follow the two bases.
- Stock (`js/inventory.js`): the BR face keeps its 4 bays but lays them out on the solid length and maps across the gap, so nothing floats in the doorway. Grab points `grab:BR:N:3/4` moved to the new bay centres (`data/waypoints-2000s.json`).
- The restroom already had a vestibule, an auto-opening inner door, toilet, sink, mirror and stall. Added tile wainscot on all walls, a seat/lid, a paper roll, a towel box and an EMPLOYEES MUST WASH HANDS sign.
- Verified (bath.js): player walks aisle -> door -> vestibule -> restroom -> back, desktop 1280x800 and phone 390x844 touch, 0 errors.

## (b)-(d) Main Street, Saturday day
Built together because the weekend controller, the street and the NPC system depend on each other; committed as one change.
- `js/town/mainstreet.js`: Main Street at x=200. Six facades (Sheriff's Office, U.S. Post Office, Pike's Grocery; Miss Dess's, Feed & Seed, Leon's Barber) with canvas signs from one atlas, merged into a few meshes (walls, signs, windows). Boone's patrol car, a sedan and a pickup (traffic rigs) with colliders. Whitfield porch with a radio, church sign, bench, lamps, trees, boundary walls. No lights added (no shader recompiles).
- `js/town/zones.js`: the ridge road gets a dirt turn-off and a "MAIN ST" signpost on the east bank.
- `js/town/npcs.js` + `data/town-npcs.json`: data-driven NPCs (windows, spots, walk-ins, walk-offs, line sets with conditions, two-button choices, give items, radios, timed beats). Saved in `act2.town`.
- Sheriff Boone: male-clerk rig re-tinted tan/brown, campaign hat, star, shoulder patch, glasses, paper cup in his right hand; stands on the office stoop 8:00-10:00, then walks to the cruiser and drives north. Tyler walks in at 9:00 and asks about the man in the suit. Loretta (post office) hands over the envelope with the spare name tag after 11:30. June Bug sells salt. Andre on the porch with the radio.
- Weekend: Main Street open 7:00-17:30 (forced home at 17:30 so the porch/supper checks still work); the lot stays dusk-only. Diner (M4) door answers "later today".
- Checked: house -> road -> Main Street -> road -> house walk, 17:30 kick-out, lot after 18:00, every talk path, save + reload on Main Street restores zone, time and flags. 0 console errors, 0 404s.
