# Character fixes (handoff)

Goal: human NPCs look and move like people; only creatures (CREATURES.md) are ever "wrong", and only on purpose. Read [CODE-MAP.md](CODE-MAP.md) first. Line numbers are as of commit bf9f820 (branch cursor/act3-m3-records); search for the quoted code if they drift.

## 1. Beards that read as half-spheres

**Where:** `js/actors.js`, `dressHead(acc, id, cust, model, lite)`, about lines 270–280:
```js
if(id.beard){ const full = id.beard==='full';
  const bm = new THREE.MeshStandardMaterial({color: new THREE.Color(id.beardCol||id.hair), roughness: 0.95, transparent: !full, opacity: full?1:0.55});
  const bd = new THREE.Mesh(new THREE.SphereGeometry(full?0.112:0.108, 18, 10, Math.PI*0.5-1.25, 2.5, Math.PI*0.5, Math.PI*0.36), bm);
  ...
```
Beard identities come from `js/identity.js` (`beard:'full'|'stubble'`, `beardCol`), e.g. Earl Hodge, Red Mooney, Hank Loomis, Roy Bell, the Earl mimic. Older v1 data (`js/v1-data.js` `beard:0.6` etc.) is the 2D fallback and is not touched.

**Why it looks wrong:**
1. A sphere segment of fixed radius (0.112) is placed on the accessory group, not fitted to each rig's jaw. The chars2k rigs (`assets/chars2k/*.glb`) have different head sizes, so the shell floats off the face or sinks into it, and its hard edge reads as a half-circle.
2. It is a separate flat-colored material: no texture, no shared roughness/normal with the hair, and a different color pipeline from the skin (the skin comes from the GLB texture + identity tint).
3. Stubble uses `transparent:true, opacity 0.55`, which sorts badly against the face and flickers on phones.
4. The accessory group follows the head at 80% of the head yaw (`a.acc.rotation.y = (a.headYaw||0) * (a.kinds.has('noBlink')?1:0.8)`, about line 464), so beards and hats slide off the face whenever the head turns.

**Fix (do all four):**
1. **Fit per rig.** At load, compute each rig's head bounds once: `new THREE.Box3().setFromObject(headMesh)` in the head bone's space (or sample the skinned head vertices weighted to the Head bone). Store `{jawY, chinZ, radius}` per rig in a cache keyed by rig name (and record the values in `data/characters.json` under a new `beardFit` object so they are documented and tweakable).
2. **Full beard = conforming mesh.** Build a jaw-shaped geometry once per rig: a `LatheGeometry` or a partial `SphereGeometry` whose vertices are pushed onto the measured head surface + 6 mm (raycast from the head center or project to the fitted ellipsoid), cut at the cheekbones and lip line, with a soft lower edge (the lowest ring tapers inward). Reuse the geometry across all NPCs on that rig. Use the **same material instance as the hair** (`hairMat`), tinted with `beardCol` via a cloned material only if the color differs, plus `assets/noise.png` as roughness/bump for strands. Keep `flatShading:false`.
3. **Stubble = decal, not a shell.** Draw a stubble mask into a small shared canvas (128×128, stippled dots fading at the edges), apply it as a `map` on a plane/shell that hugs the jaw with `alphaTest:0.5` (not `transparent`), `depthWrite:true`, `polygonOffset:true, polygonOffsetFactor:-1`. Color = `beardCol` multiplied toward the skin tone (lerp 35% toward `id.skin`) so it reads as shadowed skin, not paint.
4. **Accessories follow the head exactly.** Either parent `acc` to the head bone (compensating the bone's world scale with `acc.scale.setScalar(1/boneWorldScale)`), or keep the current copy-position approach but copy the head's full world quaternion (not 0.8 × yaw). Remove the 0.8 factor.

**Low quality:** one beard draw call per NPC max (merge beard + mustache into one geometry). `lite` actors (`acc.userData.lite`) get the stubble decal only.

**Acceptance:** screenshots of Earl Hodge, Red Mooney, Hank Loomis, Roy Bell and Ray Boone (if bearded variant) at 0.8 m, 2 m and on CAM 2, front and 3/4, at 390x844 low and 1280x800 med: no visible gap or edge between beard and face, no flicker, beard stays on the jaw while the head turns 0.6 rad either way. Draw calls per bearded NPC do not increase.

## 2. Human heads spinning

**Where:** `js/actors.js` `Actors.update` head block, about lines 446–465:
```js
if(!a.headAnimated) a.head.quaternion.copy(a.headBase);
...
a.headYaw = lerp(a.headYaw||0, want, 1 - Math.exp(-dt*rate));
if(Math.abs(a.headYaw) > 0.0005) a.head.rotateOnWorldAxis(new THREE.Vector3(0,1,0), a.headYaw);
```
`headAnimated` is set at actor creation (about line 127) when any clip has a Head quaternion track.

**Root causes (verify each with the repro below):**
1. **Incremental rotation without a reset.** When `headAnimated` is true, the head is not reset to a base pose; it relies on the animation mixer writing the head quaternion every frame. Any frame where the mixer does not write it (actor's mixer not updated that frame, both `walk` and `idle` weights at 0, a seated/posed NPC whose active clip lacks a head track, the town NPC path in `js/town/npcs.js` that `continue`s early for seated NPCs around line 220) leaves last frame's rotated head in place, and `rotateOnWorldAxis` adds the yaw again. The yaw accumulates every frame = the head spins.
2. **`rotateOnWorldAxis` on a bone.** three.js documents that this method assumes the object has no rotated parent. Bones always have rotated parents (spine, root yaw), so the "world Y" turn is applied on a skewed axis: heads roll and tilt, worst when the body is rotated far from 0.
3. **Additive trailer sway.** `js/trailerhooks.js` line 21 does `a.head.rotation.z += ...; a.head.rotation.x += 0.08` every frame. With an animated head that the mixer stops writing, this also accumulates (a rolling head). Trailer-only, but fix it the same way.
4. **Monster stare clamp leaks to humans.** `stare` is true for `noBlink`/`stare` kinds and `cust.boss`, with a clamp of 1.4 rad and rate 10. Make sure human town NPCs and innocent customers never get `stare` kinds (the tells pipeline adds kinds from tells; red-herring tells on innocents must not add `stare`).

**Fix:**
```js
// after mixer.update(dt) for this actor, every frame:
if(a.head){
  if(!a.headAnimated || !a._mixerWroteHead) a.head.quaternion.copy(a.headBase); // always start from a known pose
  a._headPose.copy(a.head.quaternion);               // pose from animation (or base)
  // yaw in the head's PARENT space: world up -> parent local
  a.head.parent.getWorldQuaternion(_pq).invert();
  _up.set(0,1,0).applyQuaternion(_pq).normalize();
  _yq.setFromAxisAngle(_up, a.headYaw);
  _pitchQ.setFromAxisAngle(_right, a.headPitch);       // optional, small
  a.head.quaternion.copy(_yq).multiply(_pitchQ).multiply(a._headPose); // absolute, never +=
}
```
- Set `a._mixerWroteHead = false` before the mixer update and true if the active action weights sum > 0.01 and a head track exists in an active clip (cache per clip).
- Hoist all temporaries (`_pq, _up, _yq, _pitchQ, _right`) to module scope (no per-frame allocation; also see PERFORMANCE.md §6; the current code allocates `new THREE.Vector3` several times per actor per frame).
- **Human limits:** yaw clamp ±0.6 rad (±34°), pitch clamp −0.25…+0.35 rad, angular speed ≤ 2.5 rad/s, ease time constant 0.25 s. Head turns beyond ±0.45 rad also turn the torso 30% (spine bone) so it looks natural. Creatures may exceed this only through `reveal.js` / the Wrong Angle ability.
- **Gaze breaks:** humans look at the player for 1.5–4 s then look away 2–6 s (randomized per actor from the run seed); never stare continuously longer than 4 s unless a story beat asks (Ray at the rack, Judith over the map).
- Trailer sway: compute absolute offsets from `a._headPose`, don't add to `rotation`.

**Repro and test:** `?test&q=low`, stand 1.5 m from a town NPC (Main Street Sunday or Act III Tuesday daytime), circle them for 30 s; log `a.headYaw` and the head bone's world yaw relative to the root each second. Pass: |relative yaw| ≤ 0.6 rad always; no monotonic drift over 60 s with the NPC seated, walking, idle and posed. Add this as `tools/qa/heads.js` (headless: sample every actor in each zone for 600 frames, fail if any human's head-to-root yaw exceeds 0.65 rad or changes by > 0.2 rad in one frame).

## 3. Body turning, sliding, popping

**Where:** `js/town/npcs.js` update loop, about lines 220–245:
```js
let dy = (a.faceYaw - a.root.rotation.y) % (Math.PI * 2);
if (dy > Math.PI) dy -= Math.PI * 2; if (dy < -Math.PI) dy += Math.PI * 2;
a.root.rotation.y += dy * Math.min(1, dt * 6);
...
if (a.walk && a.idle){ a.walk.weight = moving ? 1 : 0; a.idle.weight = moving ? 0 : 1; ... }
```
Problems: (a) proportional turn with no speed cap gives a whip-fast 180° spin when a route changes direction; (b) `root.rotation.y` is never normalized, so after long sessions it is a large number (harmless math-wise, but makes debugging and any code that compares raw angles wrong); (c) walk/idle weights snap 0/1 = visible pose pop; (d) walk `timeScale` is not tied to actual speed in this path = foot sliding (the station path in `js/actors.js` does tie it: `a.walk.timeScale = Math.max(0.2, (a.vel||a.speed)/a.clipSpeed)`).

**Fix:**
- Turn with a capped angular speed: `const step = Math.sign(dy) * Math.min(Math.abs(dy), 4.0 * dt); a.root.rotation.y = wrapPi(a.root.rotation.y + step);` (4 rad/s walking, 2.5 rad/s idle). If |dy| > 2.4 rad and the NPC is about to walk, play a 0.4 s turn-in-place (idle clip at 1.3× with feet planted) before moving.
- Crossfade weights over 0.2 s (exponential, same as the station path line ~443).
- `walk.timeScale = clamp(speed / clipSpeed, 0.6, 1.6)` with `clipSpeed` measured once per clip (root-motion distance per loop; `plantLocomotion` in `js/actors.js` already strips root motion, so measure before stripping and store).
- Slow down approaching the last waypoint (ease over the last 0.6 m) to avoid stopping dead.

## 4. NPC glitch sweep (do every item, log results in TESTING.md format)

| Glitch | Where to look | Fix | Test |
|---|---|---|---|
| T-pose / A-pose | Actors whose GLB has no matching idle clip or whose mixer is never started (Ray in the station pipeline was an A-pose risk, see docs/ACT3-BUILD-SPEC.md §4); `plantLocomotion` in js/actors.js; `data/characters.json` `clips` | Every spawn path must call one `startIdle(actor)` helper; assert in test mode (`console.warn`, never error) if an actor renders 2 frames without an active action | heads.js also checks every actor has an action with weight > 0.5 |
| Sliding | §3 | §3 | Video at 30 fps: foot world position stays within 3 cm during stance |
| Popping (spawn/despawn) | Town NPC spawn/leave (`leave` in town-npcs.json), customer spawns at the door | Spawn out of view or behind a door; fade only on low-cost path (scale 0→1 is forbidden; use door occlusion) | No actor appears within the view frustum < 8 m away without a door/corner |
| Clipping into furniture | Seated NPCs (`n.sit`), counter, pews, records-room table | Per-spot offsets in town-npcs.json (`spot`, `y`, `yaw`); collision radius 0.28 m in js/collision.js for walkers | Screenshot each seated NPC from 3 angles |
| Staring | §2 gaze breaks | §2 | No human stares > 4 s (heads.js) |
| Hair/hat floating | `acc.position.y += 0.08` in actors.js update | Use measured head top from §1 fit | Screenshots |
| Eyes/face planes | Face planes parented to the Head bone in js/town/weekend.js (~1088–1118) | Keep parented to the bone (correct); make sure the plane uses polygonOffset | Screenshots |
| Double actors | Same NPC spawned twice on zone re-entry | `syncPeople(wk)` in js/act3/act3.js and TownNPCs must dedupe by id | Enter/leave each zone 5×, count actors by id |
| Popping LOD/shadows | `castShadow=false` on low (js/town/npcs.js:162) | OK; ensure no shadow toggling at runtime | Visual |

## 5. Acceptance (whole document)
- [ ] All §1–§4 fixes done; `tools/qa/heads.js` added and passing in every zone (house, road, main, diner, church, creek, lot, records) and in the station on nights 1, 5, 6, 7.
- [ ] Screenshot set saved to `docs/handoff/shots/character-fixes/` (≤ 150 KB each, webp) for the README of the PR.
- [ ] Regressions green: regress.js (desk/phone/land), mn1.js, fm.js, uid.js, a3t.js, a3w.js, a3m3.js, perfz.js (no draw-call increase > 2 in any zone).
- [ ] CHANGELOG + README + implementation notes per DOCUMENTATION-STANDARD.md.

Estimate: 3–5% of a weekly limit.
