// HOLLOW CREEK: trailer/debug monster hooks. Installed ONLY when the URL has ?test, ?trailer or ?cinematic (never in normal play).
// GS3D.spawnMonster(type, [x,z], opts)  -> handle { id, type, actor, pos(), face(target), walkTo(pts, speed), chase(speed), pastHide(spotId, speed), freeze(on), remove() }
// GS3D.spawnCrowd(types[], ring|positions[], { face:'store'|[x,z], freeze:true, sway:true }) -> handles[]
// GS3D.clearMonsters(), GS3D.monsterTypes()
import { MONSTER_GLBS } from './p2rt.js';
import { Audio as AU } from './audio.js';

const STORE = [-3.5, -3.0];          // middle of the store: what a crowd faces
const yawTo = (x, z, t) => Math.atan2(t[0] - x, t[1] - z);
let seq = 0;

export function installTrailerHooks(GS3D){
  const q = location.search; if(!/[?&](test|trailer|cinematic)\b/.test(q)) return false;
  const A = GS3D.actors, list = new Map();
  // crowd idle: each frame after the actors update, sway + head tilt the frozen ones (the mixer has already posed them)
  const baseUpdate = A.update.bind(A);
  A.update = (dt, camPos, ctx) => { baseUpdate(dt, camPos, ctx); const t = performance.now() / 1000;
    for(const h of list.values()){ const a = h.actor; if(!a || !a.root.parent) continue;
      if(h.chasing && GS3D.player){ h.chaseT -= dt; if(h.chaseT <= 0){ h.chaseT = 0.6; const p = GS3D.player.pos; A.walkTo(a, [[p.x, p.z]], () => {}); } }
      if(h.frozen){ a.path = []; a.legs = []; a.root.rotation.y = h.yaw; a.faceYaw = h.yaw;
        if(h.sway){ a.root.rotation.z = Math.sin(t * 0.7 + h.ph) * 0.035; if(a.head){ a.head.rotation.z += Math.sin(t * 0.45 + h.ph) * 0.18 + h.tilt; a.head.rotation.x += 0.08; if(a._lastQ) a._lastQ.copy(a.head.quaternion); } /* absolute: Actors restores the pose next frame, no accumulation */ } } }
  };
  const spawn = (type, pos = [0, 12], opts = {}) => {
    if(!MONSTER_GLBS.includes(type)) throw new Error('unknown monster type ' + type + ' (use ' + MONSTER_GLBS.join(', ') + ')');
    if(!A.baseMon || !A.baseMon[type]) throw new Error('monster rig not loaded yet: ' + type + ' (wait for GS3D.actors.baseMon)');
    const id = 'hc-' + type + '-' + (++seq);
    const c = { id, name:'Stranger', archetype:type, _monGlb:type, isMonster:true, tells:[], hcTrailer:true };
    const a = A.spawn(c, new Set()); a.root.name = id; a.trailer = true;
    const [x, z] = GS3D.guard ? GS3D.guard.snap(pos[0], pos[1], 0.3, a.body, true) : pos; a.root.position.set(x, 0, z); if(a.body && a.body.x !== undefined){ a.body.x = x; a.body.z = z; }
    a.root.visible = true; a.root.traverse(n => { if(n.isMesh) n.frustumCulled = false; });
    a.path = []; a.speed = opts.speed || 1.15;
    const tgt = opts.face === 'store' || !opts.face ? STORE : Array.isArray(opts.face) ? opts.face : null;
    const yaw = opts.yaw !== undefined ? opts.yaw : tgt ? yawTo(x, z, tgt) : Math.PI;
    a.root.rotation.y = yaw; a.faceYaw = yaw;
    if(opts.clip) A.play(a, opts.clip); else A.play(a, 'idle');
    const h = { id, type, actor:a, yaw, frozen: opts.freeze !== false, sway: opts.sway !== false, ph: Math.random() * 6.28, tilt: (Math.random() - 0.5) * 0.3, chasing:false, chaseT:0,
      pos: () => a.root.position.toArray(),
      face: (t) => { h.yaw = yawTo(a.root.position.x, a.root.position.z, t === 'store' ? STORE : t); a.faceYaw = h.yaw; return h; },
      freeze: (on = true) => { h.frozen = on; if(on){ a.path = []; A.play(a, 'idle'); } else a.root.rotation.z = 0; return h; },
      walkTo: (pts, speed) => { h.frozen = false; h.chasing = false; a.root.rotation.z = 0; if(speed) a.speed = speed; A.walkTo(a, pts, () => { h.yaw = a.root.rotation.y; }); return h; },
      chase: (speed = 3.0) => { h.frozen = false; h.chasing = true; h.chaseT = 0; a.root.rotation.z = 0; a.speed = speed; return h; },
      pastHide: (spotId = 'closet', speed = 1.0) => { const s = (GS3D.p2 && GS3D.p2.hideSpots ? GS3D.p2.hideSpots() : []).find(v => v.id === spotId); if(!s) throw new Error('no hide spot ' + spotId);
        const ex = s.exit || s.at; return h.walkTo([[ex[0] + 1.2, ex[1] + 0.8], [s.at[0] + 0.6, s.at[1] + 0.6], [ex[0] - 1.5, ex[1] - 1.0]], speed); },
      remove: () => { list.delete(id); A.remove(a); } };
    list.set(id, h); return h;
  };
  // ring: 'lot' (default: ~70% in the lot in FRONT of the store, the rest down both sides and behind, all on free ground, 9-16 m out, facing the store)
  // or { cx, cz, rx, rz, a0, a1, n } (radians, 0 = +z). Every point is snapped onto free ground and spread at least 1.6 m apart.
  const ringPts = (ring, n) => {
    const R = ring === 'lot' || !ring ? { cx:-0.5, cz:4.5, rx:14.5, rz:16.5, n } : Object.assign({ cx:-0.5, cz:4.5, rx:14.5, rz:16.5, a0:0, a1:Math.PI * 2, n }, ring);
    const k = R.n || n, out = [], full = (R.a1 - R.a0) > 6;
    for(let i = 0; i < k; i++){ let a;
      if(ring === 'lot' || !ring || full){ const front = i < Math.ceil(k * 0.7); const j = front ? i / Math.max(1, Math.ceil(k * 0.7) - 1) : (i - Math.ceil(k * 0.7)) / Math.max(1, k - Math.ceil(k * 0.7));
        a = front ? -1.75 + 3.5 * j : (j < 0.5 ? 1.95 + (1.0 * j / 0.5) : -2.95 + (1.0 * (j - 0.5) / 0.5)); }
      else a = R.a0 + (R.a1 - R.a0) * (k === 1 ? 0.5 : i / (k - 1));
      const jit = 0.9 + Math.random() * 0.2; let p = [R.cx + Math.sin(a) * R.rx * jit, R.cz + Math.cos(a) * R.rz * jit];
      p = GS3D.guard ? GS3D.guard.snap(p[0], p[1], 0.3, null, true) : p;
      for(let t = 0; t < 12 && out.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.6); t++){ p = GS3D.guard ? GS3D.guard.snap(p[0] + (Math.random() - 0.5) * 2.4, p[1] + (Math.random() - 0.5) * 2.4, 0.3, null, true) : p; }
      out.push(p); }
    return out; };
  GS3D.spawnMonster = spawn;
  GS3D.spawnCrowd = (types = MONSTER_GLBS, where = 'lot', opts = {}) => {
    const n = opts.count || (Array.isArray(where) ? where.length : Math.max(types.length, 10)); const pts = Array.isArray(where) ? where : ringPts(where, n);
    return pts.map((p, i) => spawn(types[i % types.length], p, Object.assign({ face:'store', freeze:true, sway:true }, opts)));
  };
  GS3D.clearMonsters = () => { [...list.values()].forEach(h => h.remove()); };
  GS3D.monsterTypes = () => MONSTER_GLBS.filter(t => A.baseMon && A.baseMon[t]);
  GS3D.trailerMonsters = list;
  // GS3D.cine.blackoutCharge({ type, aisle, hold, dark, still }) -> Promise. The store lights die (breaker, rumble), ~1.5 s of dark with a faint cold
  // ambient so the shape is just readable, a dead-still silhouette at the end of the aisle (slow head tilt), then a too-fast, heavy-footed charge into the lens,
  // a hard cut to black, lights back. No eyes, no face effects. The path stays inside the aisle (free ground, snapped), the collision guard keeps it out of the shelves.
  const sleep = ms => new Promise(r => setTimeout(r, ms * (window.__cineSlow || 1)));
  const stage = (n) => { window.__cineStage = n; };
  GS3D.cine = GS3D.cine || {};
  GS3D.cine.blackoutCharge = async (o = {}) => {
    const W = GS3D.world, ax = o.aisle !== undefined ? o.aisle : 2.66, type = o.type || 'night-manager';
    const cam = [ax, 1.6, 1.9], look = [ax, 1.42, -5];
    GS3D.cine.to(cam, look);
    const z0 = -4.35; const h = spawn(type, [ax, z0], { face:[ax, 9], freeze:true, sway:false }); const a = h.actor; const startX = h.pos()[0];
    stage('bc-lit'); await sleep(o.hold !== undefined ? o.hold : 1200);
    AU.breaker && AU.breaker(); W.power = false; const savedL = W.lights; W.lights = { sales:false, canopy:false, sign:false, back:false };
    const savedAmb = [W.hemi ? W.hemi.intensity : 0, W.scene.environmentIntensity]; if(W.hemi) W.hemi.intensity = 0.34; W.scene.environmentIntensity = 0.17;
    AU.noise && AU.noise(1.6, 0.16, 70); AU.tone && AU.tone(42, 1.8, 'sine', 0.16, 0); stage('bc-dark');
    await sleep(o.dark !== undefined ? o.dark : 1500);
    // dead still, then the head tilts, slowly, too far
    stage('bc-still'); const t0 = performance.now(), still = (o.still !== undefined ? o.still : 2000) * (window.__cineSlow || 1);
    while(performance.now() - t0 < still){ const u = Math.min(1, (performance.now() - t0) / (still * 0.8)); const e = u * u * (3 - 2 * u); a.root.rotation.z = -0.16 * e; a.headTilt = -0.16 * e; await sleep(16); }
    await sleep(350);
    // the lurch: no wind-up, already too fast, every stride a thud and a low rumble
    stage('bc-lurch'); h.frozen = false; A.play(a, 'run', { speed:1.6 }); AU.noise && AU.noise(0.5, 0.25, 900);
    let z = z0, v = 4.2, stepD = 0; const end = cam[2] - 0.7; let last = performance.now();
    while(z < end){ const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; v = Math.min(9.5, v + 14 * dt); const dz = v * dt / (window.__cineSlow || 1); z += dz; stepD += dz; if(z > -1.5) stage('bc-close');
      if(stepD > 1.1){ stepD = 0; AU.step && AU.step({ x:ax, z }, false); AU.noise && AU.noise(0.12, 0.28, 140); }
      a.root.position.set(startX, 0, Math.min(z, end)); a.root.rotation.y = 0; a.root.rotation.z = -0.16; if(a.body){ a.body.x = startX; a.body.z = Math.min(z, end); } await sleep(16); }
    const fade = document.getElementById('open-fade');
    if(fade){ fade.style.transition = 'none'; fade.hidden = false; fade.classList.remove('clear'); }
    AU.noise && AU.noise(0.35, 0.7, 120); AU.tone && AU.tone(38, 0.8, 'square', 0.2, 0);
    await sleep(o.black !== undefined ? o.black : 900);
    h.remove(); W.power = true; W.lights = savedL; if(W.hemi) W.hemi.intensity = savedAmb[0]; W.scene.environmentIntensity = savedAmb[1]; stage('done');
    if(fade){ fade.classList.add('clear'); setTimeout(() => { fade.style.transition = ''; fade.hidden = true; }, 600); }
    return true;
  };
  // GS3D.cine.backroomEscape({ speed, dark, scream, from }) -> Promise (~12 s). First person. The lights die, a monster scream hits, then the player bolts from the
  // back/stock room, through the stock-room door, down the cross aisle and the long aisle, out the front door and into the lit lot. The route is a nav-grid path
  // (A*, string-pulled) through waypoints snapped onto free ground, every step goes through the collision guard (slides along walls and shelves), the doors are held open
  // as the runner approaches, the camera runs on a natural head bob (vertical + side sway + a little yaw wobble) and each stride lands a footstep and a breath.
  GS3D.cine.backroomEscape = async (o = {}) => {
    const W = GS3D.world, P = GS3D.player, N = GS3D.eng.nav, G = GS3D.guard, speed = o.speed || 5.4;
    const way = (o.route || [[-4.3, -9.4], [-4.1, -6.2], [-3.0, -5.3], [2.66, -5.2], [2.66, 1.7], [4.6, 2.1], [4.6, 4.4], [4.4, 8.5], [3.6, 15]]).map(p => G.snap(p[0], p[1], 0.3));
    let pts = [way[0]]; for(let i = 1; i < way.length; i++){ const r = N ? N.findPath(way[i - 1][0], way[i - 1][1], way[i][0], way[i][1]) : null; (r || [way[i]]).forEach(q => pts.push(q)); }
    const segs = []; let total = 0; for(let i = 1; i < pts.length; i++){ const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if(d > 1e-3){ segs.push({ a:pts[i - 1], b:pts[i], d, s:total }); total += d; } }
    const at = (u) => { u = Math.min(total, Math.max(0, u)); const sg = segs.find(s => u <= s.s + s.d) || segs[segs.length - 1]; const t = (u - sg.s) / sg.d; return [sg.a[0] + (sg.b[0] - sg.a[0]) * t, sg.a[1] + (sg.b[1] - sg.a[1]) * t, Math.atan2(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1])]; };
    // lights out
    const savedL = W.lights, savedPow = W.power, savedAmb = [W.hemi ? W.hemi.intensity : 0, W.scene.environmentIntensity];
    P.enabled = false; P.pos.set(way[0][0], 0, way[0][1]); if(P.body){ P.body.x = P.pos.x; P.body.z = P.pos.z; } let yaw = at(0.6)[2];
    const cam = (x, z, y, yw, pitch, roll) => { const lx = x + Math.sin(yw) * 3, lz = z + Math.cos(yw) * 3; GS3D.cine.to([x, y, z], [lx, y - 3 * Math.tan(-pitch), lz]); };
    cam(P.pos.x, P.pos.z, 1.6, yaw, 0, 0); stage('esc-lit'); await sleep(o.lit !== undefined ? o.lit : 900);
    AU.breaker && AU.breaker(); W.power = false; W.lights = { sales:false, canopy:false, sign:false, back:false };
    if(W.hemi) W.hemi.intensity = 0.34; W.scene.environmentIntensity = 0.17; stage('esc-dark');
    await sleep(o.dark !== undefined ? o.dark : 1100);
    // the scream: the file plus a synthesized low screech under it, a flinch (camera snaps to the side), then a beat of held breath
    stage('esc-scream'); try{ const a = new Audio('assets/audio/monster-scream.mp3'); a.volume = 1.0; a.play().catch(() => {}); }catch(e){}
    AU.tone && AU.tone(180, 1.6, 'sawtooth', 0.12, 0); AU.tone && AU.tone(95, 2.0, 'sawtooth', 0.1, 0.1); AU.noise && AU.noise(1.4, 0.3, 1800);
    const flinch = performance.now(); while(performance.now() - flinch < 700 * (window.__cineSlow || 1)){ const u = (performance.now() - flinch) / (700 * (window.__cineSlow || 1)); cam(P.pos.x, P.pos.z, 1.6 - 0.12 * Math.sin(u * 3.1), yaw + 0.45 * Math.sin(u * 3.1) * (1 - u), 0.05, 0); await sleep(16); }
    await sleep(o.beat !== undefined ? o.beat : 500);
    // run
    stage('esc-run'); let u = 0, phase = 0, last = performance.now(), stepD = 0, lit = false, v = 0;
    const holdDoors = (x, z) => W.doors.forEach(d => { d.hold = Math.hypot(x - d.cx, z - d.cz) < 3.2; });
    while(u < total){ const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000) / (window.__cineSlow || 1); last = now;
      v = Math.min(speed, v + 9 * dt); const du = v * dt; u += du; const [x, z, yw] = at(u);
      let dy = yw - yaw; while(dy > Math.PI) dy -= 2 * Math.PI; while(dy < -Math.PI) dy += 2 * Math.PI; yaw += dy * Math.min(1, dt * 7);
      P.pos.set(x, 0, z); G.player(); holdDoors(P.pos.x, P.pos.z);
      phase += du * 4.1; stepD += du; const bob = Math.abs(Math.sin(phase)); const sway = Math.sin(phase) * 0.035;
      const rx = Math.cos(yaw), rz = -Math.sin(yaw);
      cam(P.pos.x + rx * sway, P.pos.z + rz * sway, 1.58 + bob * 0.075, yaw + Math.sin(phase * 0.5) * 0.035, -0.04 + Math.sin(phase) * 0.025, 0);
      if(stepD > 0.95){ stepD = 0; AU.step && AU.step(P.pos, false); AU.noise && AU.noise(0.18, 0.1, 500); }
      if(!lit && P.pos.z > 3.6){ lit = true; W.lights = Object.assign({}, savedL, { sales:false }); W.power = true; stage('esc-lot'); }   // out the front door: the canopy and sign are on
      await sleep(16); }
    await sleep(o.settle !== undefined ? o.settle : 400);
    W.doors.forEach(d => { d.hold = false; }); W.lights = savedL; W.power = savedPow; if(W.hemi) W.hemi.intensity = savedAmb[0]; W.scene.environmentIntensity = savedAmb[1];
    P.enabled = true; P.yaw = yaw; GS3D.cine.free(); stage('done'); return true;
  };
  return true;
}
