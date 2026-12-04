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
        if(h.sway){ a.root.rotation.z = Math.sin(t * 0.7 + h.ph) * 0.035; if(a.head){ a.head.rotation.z += Math.sin(t * 0.45 + h.ph) * 0.18 + h.tilt; a.head.rotation.x += 0.08; } } } }
  };
  const spawn = (type, pos = [0, 12], opts = {}) => {
    if(!MONSTER_GLBS.includes(type)) throw new Error('unknown monster type ' + type + ' (use ' + MONSTER_GLBS.join(', ') + ')');
    if(!A.baseMon || !A.baseMon[type]) throw new Error('monster rig not loaded yet: ' + type + ' (wait for GS3D.actors.baseMon)');
    const id = 'hc-' + type + '-' + (++seq);
    const c = { id, name:'Stranger', archetype:type, _monGlb:type, isMonster:true, tells:[], hcTrailer:true };
    const a = A.spawn(c, new Set()); a.root.name = id; a.trailer = true;
    const [x, z] = pos; a.root.position.set(x, 0, z); if(a.body && a.body.x !== undefined){ a.body.x = x; a.body.z = z; }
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
  // ring: { cx, cz, r, n, a0, a1 } (radians, 0 = +z) or 'lot' (the default fog ring around the station and lot)
  const ringPts = (ring, n) => { const R = ring === 'lot' || !ring ? { cx:-1, cz:5, r:19, a0:-1.9, a1:1.9 } : ring; const k = R.n || n, out = [];
    for(let i = 0; i < k; i++){ const u = k === 1 ? 0.5 : i / (k - 1), a = R.a0 + (R.a1 - R.a0) * u, rr = R.r * (0.92 + Math.random() * 0.16); out.push([R.cx + Math.sin(a) * rr, R.cz + Math.cos(a) * rr]); } return out; };
  GS3D.spawnMonster = spawn;
  GS3D.spawnCrowd = (types = MONSTER_GLBS, where = 'lot', opts = {}) => {
    const n = opts.count || (Array.isArray(where) ? where.length : Math.max(types.length, 10)); const pts = Array.isArray(where) ? where : ringPts(where, n);
    return pts.map((p, i) => spawn(types[i % types.length], p, Object.assign({ face:'store', freeze:true, sway:true }, opts)));
  };
  GS3D.clearMonsters = () => { [...list.values()].forEach(h => h.remove()); };
  GS3D.monsterTypes = () => MONSTER_GLBS.filter(t => A.baseMon && A.baseMon[t]);
  GS3D.trailerMonsters = list;
  // GS3D.cine.blackoutCharge({ type, aisle, hold, dark, still }) -> Promise. Lights out, ~1.5 s of dark, red eyes + grin at the end of the aisle,
  // a dead-still beat with a slow head tilt, then a too-fast lurch straight into the camera, hard cut to black, lights back.
  const sleep = ms => new Promise(r => setTimeout(r, ms * (window.__cineSlow || 1)));
  const stage = (n) => { window.__cineStage = n; };
  GS3D.cine = GS3D.cine || {};
  GS3D.cine.blackoutCharge = async (o = {}) => {
    const W = GS3D.world, ax = o.aisle !== undefined ? o.aisle : 2.66, type = o.type || 'night-manager';
    const cam = [ax, 1.6, 1.9], look = [ax, 1.42, -5];
    GS3D.cine.to(cam, look);
    const h = spawn(type, [ax, -5.4], { face:[ax, 9], freeze:true, sway:false }); const a = h.actor;
    stage('bc-lit'); await sleep(o.hold !== undefined ? o.hold : 1200);
    AU.breaker && AU.breaker(); W.power = false; const savedL = W.lights; W.lights = { sales:false, canopy:false, sign:false, back:false };
    const savedAmb = [W.hemi ? W.hemi.intensity : 0, W.scene.environmentIntensity]; if(W.hemi) W.hemi.intensity = 0.07; W.scene.environmentIntensity = 0.04; stage('bc-dark');
    await sleep(o.dark !== undefined ? o.dark : 1500);
    A.setEyes(a, true, { boost:1.0, grin:true }); AU.tone && AU.tone(46, 1.6, 'sine', 0.14, 0);
    // dead still, then the head tilts, slowly, too far
    stage('bc-eyes'); const t0 = performance.now(), still = (o.still !== undefined ? o.still : 2000) * (window.__cineSlow || 1);
    while(performance.now() - t0 < still){ const u = Math.min(1, (performance.now() - t0) / (still * 0.8)); const e = u * u * (3 - 2 * u); a.root.rotation.z = -0.16 * e; a.headTilt = -0.16 * e; await sleep(16); }
    await sleep(350);
    // the lurch: no wind-up, already too fast
    stage('bc-lurch'); h.frozen = false; A.play(a, 'run', { speed:1.6 }); AU.noise && AU.noise(0.5, 0.25, 900);
    let z = -5.4, v = 4.2; const end = cam[2] - 0.55; let last = performance.now();
    while(z < end){ const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; v = Math.min(9.5, v + 14 * dt); z += v * dt / (window.__cineSlow || 1); if(z > -1.5) stage('bc-close');
      a.root.position.set(ax + Math.sin(z * 2.1) * 0.05, 0, Math.min(z, end)); a.root.rotation.y = 0; a.root.rotation.z = -0.16; if(a.body){ a.body.x = ax; a.body.z = z; } await sleep(16); }
    const fade = document.getElementById('open-fade');
    if(fade){ fade.style.transition = 'none'; fade.hidden = false; fade.classList.remove('clear'); }
    AU.noise && AU.noise(0.35, 0.7, 120); AU.tone && AU.tone(38, 0.8, 'square', 0.2, 0);
    await sleep(o.black !== undefined ? o.black : 900);
    h.remove(); W.power = true; W.lights = savedL; if(W.hemi) W.hemi.intensity = savedAmb[0]; W.scene.environmentIntensity = savedAmb[1]; stage('done');
    if(fade){ fade.classList.add('clear'); setTimeout(() => { fade.style.transition = ''; fade.hidden = true; }, 600); }
    return true;
  };
  return true;
}
