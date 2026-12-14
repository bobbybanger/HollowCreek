# Act II M3 (Main Street, Saturday day) + station restroom: progress log

Branch: `cursor/act2-m3-main-street` from `origin/main` @ 4d989c3. Worktree on the box: `/workspace/hollowcreek-m3`.
Tests: `/workspace/hollowcreek-m3-test` (Playwright + system Chrome, SwiftShader). Dev server: `python3 -m http.server 8801` in the worktree.

## Stages
- [x] (a) Station restroom reachable
- [ ] (b) Main Street zone + walkable street
- [ ] (c) NPC talk system + Sheriff Boone
- [ ] (d) Tyler, Loretta, June Bug, Andre, D1 beats 9:00-11:30, radios
- [ ] (e) QA, polish, deploy, PR

## (a) Restroom
- Cause: the back-run shelf along the back-of-house wall ran x 0.2..8.16 at z -6.3..-5.85, straight across the restroom door (x 5.0..5.9, z -6.5). Its base collider blocked the doorway.
- Fix (`js/world.js`): the back run is two runs (x 0.2..4.6 and 6.3..8.16) with end panels; one 1.7 m gap in front of the door. Colliders follow the two bases.
- Stock (`js/inventory.js`): the BR face keeps its 4 bays but lays them out on the solid length and maps across the gap, so nothing floats in the doorway. Grab points `grab:BR:N:3/4` moved to the new bay centres (`data/waypoints-2000s.json`).
- The restroom already had a vestibule, an auto-opening inner door, toilet, sink, mirror and stall. Added tile wainscot on all walls, a seat/lid, a paper roll, a towel box and an EMPLOYEES MUST WASH HANDS sign.
- Verified (bath.js): player walks aisle -> door -> vestibule -> restroom -> back, desktop 1280x800 and phone 390x844 touch, 0 errors.
