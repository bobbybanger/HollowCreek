// LIFELIKE (Dec 19, 2026): procedural life layered on top of the baked clips for every rig
// (chars2k / monsters2k UBC rig, and the legacy man / woman / farmer rigs).
//  - idle: breathing (chest + shoulders), weight shifts, idle arm postures, glances, talk nods/gestures
//  - locomotion: run clip blended in by ground speed, forward lean when running, head leads turns
//  - items: reach / grasp at shelves, place on the counter, pick the purchase back up
// Runs inside Actors.update: `pre` restores last frame's offsets before the mixer runs, `post` adds this
// frame's offsets after the mixer and the existing head-gaze code. Offsets are absolute (recomputed from the
// clip pose every frame), and a bone is only restored if nothing else rewrote it, so nothing accumulates.
// No per-frame allocations: scratch objects live at module scope.
import * as THREE from 'three';

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _ax = new THREE.Vector3(), _sc = new THREE.Vector3();

const RIGS = {
  ubc:    { hips:'pelvis', spine:['spine_01','spine_02','spine_03'], neck:'neck_01', head:'Head', clav:['clavicle_l','clavicle_r'], uarm:['upperarm_l','upperarm_r'], larm:['lowerarm_l','lowerarm_r'], hand:['hand_l','hand_r'] },
  man:    { hips:'Hips', spine:['Abdomen','Torso'], neck:'Neck', head:'Head', clav:['ShoulderL','ShoulderR'], uarm:['UpperArmL','UpperArmR'], larm:['LowerArmL','LowerArmR'], hand:['PalmL','PalmR'] },
  farmer: { hips:'Hips', spine:['Abdomen','Torso','Chest'], neck:'Neck', head:'Head', clav:['ShoulderL','ShoulderR'], uarm:['UpperArmL','UpperArmR'], larm:['LowerArmL','LowerArmR'], hand:['WristL','WristR'] },
  woman:  { hips:'Hips', spine:['Spine','Spine1','Spine2'], neck:'Neck', head:'Head', clav:['LeftShoulder','RightShoulder'], uarm:['LeftArm','RightArm'], larm:['LeftForeArm','RightForeArm'], hand:['LeftHand','RightHand'] }
};
const TAU = Math.PI * 2;
const clamp = (x, a, b)=> x < a ? a : x > b ? b : x;
const wrap = (x)=>{ while(x > Math.PI) x -= TAU; while(x < -Math.PI) x += TAU; return x; };
const smooth = (x)=>{ x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function hash(s){ let h = 2166136261; s = String(s || ''); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function rngOf(seed){ let s = seed || 1; return ()=>{ s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296); }; }

// rotate bone `b` by `ang` around the WORLD axis (ax,ay,az); children follow
function rotW(b, ax, ay, az, ang){
  if(!b || ang < 1e-5 && ang > -1e-5) return;
  b.parent.getWorldQuaternion(_pq).invert();
  _ax.set(ax, ay, az).applyQuaternion(_pq).normalize();
  b.quaternion.premultiply(_q.setFromAxisAngle(_ax, ang));
  b.updateWorldMatrix(false, true);
}

export class Life {
  constructor(actors){ this.A = actors; this.enabled = true; this.counterProps = []; }

  /* ---------- binding ---------- */
  bind(a){
    if(a._life) return a._life;
    const bones = new Map();
    a.model.traverse(n=>{ if(n.isBone) bones.set(n.name, n); });
    let kind = 'ubc';
    if(bones.has('pelvis') && bones.has('spine_01')) kind = 'ubc';
    else if(bones.has('LeftArm')) kind = 'woman';
    else if(bones.has('PalmL')) kind = 'man';
    else if(bones.has('WristL')) kind = 'farmer';
    const R = RIGS[kind]; const B = (n)=> n ? bones.get(n) || null : null;
    const seed = hash((a.cust && a.cust.id) || a.root.name);
    const rnd = rngOf(seed);
    const L = a._life = {
      kind, bones,
      hips:B(R.hips), spine:R.spine.map(B).filter(Boolean), neck:B(R.neck), head:B(R.head) || a.head,
      clavL:B(R.clav[0]), clavR:B(R.clav[1]), uaL:B(R.uarm[0]), uaR:B(R.uarm[1]), laL:B(R.larm[0]), laR:B(R.larm[1]), hL:B(R.hand[0]), hR:B(R.hand[1]),
      touched: [], saved: [], written: [], dirty: false, hipsMoved: false, hipsSaved: new THREE.Vector3(), hipsWritten: new THREE.Vector3(),
      seed, ph: rnd() * TAU, brRate: 0.21 + rnd() * 0.09, swRate: 0.05 + rnd() * 0.045, swPh: rnd() * TAU,
      temper: Math.floor(rnd() * 4), tempo: 0.8 + rnd() * 0.5,
      t: rnd() * 20, still: 0, spd: 0, px: a.root.position.x, pz: a.root.position.z, yawPrev: a.root.rotation.y, yawRate: 0,
      run: 0, runW: 0, lean: 0, headLead: 0, gy: 0, gp: 0,
      glanceYaw: 0, glancePitch: 0, glanceT: 1 + rnd() * 3, glanceHold: false, talk: 0,
      pose: Math.floor(rnd() * 4), poseT: 3 + rnd() * 8, poseSide: rnd() < 0.5 ? 0 : 1, aw: new Float32Array(6), tg: new Float32Array(6),
      act: null, actT: 0, actDur: 1, actDone: false, actTarget: new THREE.Vector3(), reach: 0, reachSide: 1, look: 0,
      onGrasp: null, counterPos: null, counterItem: null, pendingPlace: null,
      sq: [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()],
      cal: null, frozen: false, frozenTs: 1, headAdd: 0
    };
    // run clip: every rig ships one ('run', 'flee', Man_Run, Running, CharacterArmature|Run)
    const rc = a.clips && (a.clips.find(c=>c.name === 'run') || a.clips.find(c=>/(^|\|)(Man_)?(R|r)un(ning)?$/.test(c.name)) || a.clips.find(c=>c.name === 'flee'));
    if(rc){ L.runAct = a.mixer.clipAction(rc); L.runAct.play(); L.runAct.setEffectiveWeight(0); L.runName = rc.name; }
    const T = L.touched; const add = (b)=>{ if(b && !T.includes(b)) T.push(b); };
    add(L.hips); L.spine.forEach(add); add(L.neck); add(L.head); add(L.clavL); add(L.clavR); add(L.uaL); add(L.uaR); add(L.laL); add(L.laR); add(L.hL); add(L.hR);
    L.saved = T.map(()=>new THREE.Quaternion()); L.written = T.map(()=>new THREE.Quaternion());
    // palm offset of the hand bone: toward its finger bones (bone space), ~7 cm
    L.palm = [L.hL, L.hR].map(h=>{ if(!h) return null; const c = h.children.find(c=>c.isBone); const v = new THREE.Vector3(0, 0.07, 0); if(c && c.position.lengthSq() > 1e-8) v.copy(c.position).normalize().multiplyScalar(0.075); return v; });
    this.calibrate(a, L);
    return L;
  }

  // Measure, once per actor, which rotation sign means "forward", "left", "outward"... on this rig,
  // so one code path works for every skeleton regardless of bone axes.
  calibrate(a, L){
    a.model.updateWorldMatrix(true, true);
    const cal = L.cal = { pitch: 1, yaw: 1, fwdArm: [-1, -1], outArm: [-1, 1], bend: [-1, -1], clav: [1, -1] };
    const probe = L.head || L.neck || L.spine[L.spine.length - 1];
    const trial = (b, ax, ay, az, pt)=>{
      _qi.copy(b.quaternion); const p0 = pt.getWorldPosition(new THREE.Vector3());
      rotW(b, ax, ay, az, 0.3); const p1 = pt.getWorldPosition(new THREE.Vector3());
      b.quaternion.copy(_qi); b.updateWorldMatrix(false, true); return [p0, p1];
    };
    const top = L.spine[L.spine.length - 1] || L.hips;
    // model space: actors face +Z in root space
    if(top && probe){ const [p0, p1] = trial(top, 1, 0, 0, probe); const dz = p1.z - p0.z; if(Math.abs(dz) > 1e-5) cal.pitch = dz > 0 ? 1 : -1; }
    { const c = Math.cos(0.3), s = Math.sin(0.3); const nz = c; void nz; /* +Y rotation by +0.3 turns +Z toward +X (the actor's left) */ cal.yaw = 1; }
    for(let s = 0; s < 2; s++){
      const ua = s ? L.uaR : L.uaL, hand = s ? L.hR : L.hL, la = s ? L.laR : L.laL, cl = s ? L.clavR : L.clavL;
      if(!ua || !hand) continue;
      let [p0, p1] = trial(ua, 1, 0, 0, hand); let d = p1.z - p0.z; if(Math.abs(d) > 1e-5) cal.fwdArm[s] = d > 0 ? 1 : -1;
      [p0, p1] = trial(ua, 0, 0, 1, hand); d = (p1.x - p0.x) * (s ? -1 : 1); const dy = p1.y - p0.y;
      if(Math.abs(d) > 1e-5) cal.outArm[s] = d > 0 ? 1 : -1; else cal.outArm[s] = (dy > 0 ? 1 : -1);
      if(la){ [p0, p1] = trial(la, 1, 0, 0, hand); d = p1.z - p0.z; if(Math.abs(d) > 1e-5) cal.bend[s] = d > 0 ? 1 : -1; }
      if(cl){ [p0, p1] = trial(cl, 0, 0, 1, hand); d = p1.y - p0.y; if(Math.abs(d) > 1e-5) cal.clav[s] = d > 0 ? 1 : -1; }
    }
  }

  /* ---------- restore (before mixer) ---------- */
  pre(a){
    const L = a._life || this.bind(a);
    if(!L.dirty) return; const T = L.touched;
    for(let i = 0; i < T.length; i++){ const b = T[i]; if(b.quaternion.equals(L.written[i])) b.quaternion.copy(L.saved[i]); }
    if(L.hipsMoved && L.hips && L.hips.position.equals(L.hipsWritten)) L.hips.position.copy(L.hipsSaved);
    L.dirty = false;
    // carry items ride in the palm: keep them upright-ish in the hand
  }

  /* ---------- tells ---------- */
  isStill(a){
    const c = a.cust || {}; const cr = c.creature || a.creature;
    if(cr && cr.type === 'stone-still' && !a.creatureRevealed) return true;
    const k = a.kinds; if(k && (k.has('cr-zeroMotion') || k.has('zeroMotion'))) return true;
    if(c.tells) for(let i = 0; i < c.tells.length; i++){ const id = c.tells[i] && c.tells[i].id; if(id && id.indexOf('zeroMotion') >= 0) return true; }
    return false;
  }

  /* ---------- run blend (after the existing locomotion blend) ---------- */
  locomotion(a, dt){
    const L = a._life; if(!L || !L.runAct) return;
    const k = 1 - Math.exp(-dt * 5);
    L.runW += (L.run - L.runW) * k;
    const rw = L.runW * (1 - (a.pose && a.pose !== 'run' && a.pose !== 'flee' ? (a.pw || 0) : 0));
    if(rw < 0.002){ if(L.runAct.getEffectiveWeight() !== 0) L.runAct.setEffectiveWeight(0); return; }
    L.runAct.setEffectiveWeight(rw);
    const rest = 1 - rw;
    a.walk.weight *= rest; a.idle.weight *= rest;
    if(a.walkC){ a.walkC.weight *= rest; a.idleC.weight *= rest; }
    if(a.poseAct && a.pose !== 'run' && a.pose !== 'flee') a.poseAct.weight *= rest;
    L.runAct.timeScale = clamp((L.spd || 2.2) / ((a.clipSpeed || 1) * 1.75), 0.7, 1.7);
  }

  /* ---------- main procedural pass ---------- */
  post(a, dt, camPos, ctx){
    const L = a._life; if(!L) return;
    const root = a.root;
    if(dt > 1e-4){
      const dx = root.position.x - L.px, dz = root.position.z - L.pz;
      const inst = Math.min(Math.hypot(dx, dz) / dt, 8);
      L.spd += (inst - L.spd) * (1 - Math.exp(-dt * 8));
      const yr = clamp(wrap(root.rotation.y - L.yawPrev) / dt, -8, 8);
      L.yawRate += (yr - L.yawRate) * (1 - Math.exp(-dt * 8));
    }
    L.px = root.position.x; L.pz = root.position.z; L.yawPrev = root.rotation.y;
    L.t += dt;
    if(!this.enabled) return;

    // stone-still: "doesn't breathe, doesn't blink, doesn't shift his weight. Not once."
    if(this.isStill(a)){
      if(a.mixer && !a._revealing){ if(!L.frozen){ L.frozenTs = a.mixer.timeScale; L.frozen = true; } a.mixer.timeScale = 0; }
      L.run = 0; return;
    }
    if(L.frozen && a.mixer){ a.mixer.timeScale = L.frozenTs || 1; L.frozen = false; }
    if(a._revealing || !root.visible) return;   // the reveal kit owns the body during a true form

    const T = L.touched;
    for(let i = 0; i < T.length; i++) L.saved[i].copy(T[i].quaternion);
    root.updateWorldMatrix(true, true);

    const monster = !!(a.cust && a.cust.isMonster) || !!a.mon;
    const loco = smooth((L.spd - 0.12) / 0.6), idle = 1 - loco;
    const seated = !!a.seated, pw = a.pw || 0, t = L.t;
    const runPose = a.pose === 'run' || a.pose === 'flee';
    const wantRun = (L.spd > 1.85 || (runPose && L.spd > 0.4)) ? 1 : 0;
    L.run += (wantRun - L.run) * (1 - Math.exp(-dt * 4));

    const yaw = root.rotation.y, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const cal = L.cal;

    // breathing (faster and deeper while walking / running)
    const brRate = L.brRate * (monster ? 0.7 : 1) * (1 + loco * 0.35 + L.run * 0.6);
    L.brPh = (L.brPh || L.ph) + TAU * brRate * dt;
    const inhale = Math.sin(L.brPh) * 0.5 + 0.5;
    const brAmp = (1 + loco * 0.8 + L.run * 0.8) * (seated ? 0.7 : 1);

    // weight shift, only once settled into standing
    L.still = loco < 0.2 ? L.still + dt : 0;
    const standK = idle * smooth(L.still / 1.2) * (seated ? 0.25 : 1) * (1 - pw * 0.4);
    const sw = Math.sin(TAU * L.swRate * t + L.swPh), sw2 = Math.sin(TAU * L.swRate * 0.57 * t + L.swPh * 1.7);

    if(L.hips){
      rotW(L.hips, fx, 0, fz, sw * 0.04 * standK);
      rotW(L.hips, 0, 1, 0, sw2 * 0.06 * standK);
    }
    const ns = L.spine.length || 1;
    L.lean += (L.run * loco - L.lean) * (1 - Math.exp(-dt * 5));
    for(let i = 0; i < L.spine.length; i++){
      const b = L.spine[i], w = (i + 1) / ns;
      rotW(b, rx, 0, rz, cal.pitch * (-(inhale - 0.4) * 0.03 * brAmp * (0.5 + 0.5 * w) + 0.12 * L.lean * (0.5 + 0.5 * w)));
      rotW(b, fx, 0, fz, -sw * 0.025 * standK * w);
      rotW(b, 0, 1, 0, -sw2 * 0.035 * standK * w - L.yawRate * 0.03 * loco * w);
    }
    if(L.clavL) rotW(L.clavL, fx, 0, fz, cal.clav[0] * inhale * 0.035 * brAmp);
    if(L.clavR) rotW(L.clavR, fx, 0, fz, cal.clav[1] * inhale * 0.035 * brAmp);

    // CHARACTER REALISM POLISH: gender- and age-natural stance + damped secondary motion
    const lk = root.userData.look;
    const fem = lk ? !!lk.female : /^female/.test(a.variant || '');
    const age = lk && lk.age ? lk.age : 38;
    const ageK = age >= 65 ? 0.62 : age <= 19 ? 1.18 : 1;
    const monsterK = monster ? 0.55 : 1;
    if(!monster && idle > 0.01){
      const stance = standK * monsterK;
      if(fem){
        // weight on one leg: hip pushed out to the side, opposite shoulder drops a touch, slight head tilt
        const side = (L.seed & 1) ? 1 : -1;
        if(L.hips){ rotW(L.hips, fx, 0, fz, side * 0.07 * stance); rotW(L.hips, 0, 1, 0, -side * 0.05 * stance); }
        for(let i = 0; i < L.spine.length; i++){ const w = (i + 1) / ns; rotW(L.spine[i], fx, 0, fz, -side * 0.035 * stance * w); }
        L.femTilt = side * 0.06 * stance;
      } else {
        // grounded, feet apart: slower heel-to-heel rock, chest carried a little forward
        const rock = Math.sin(TAU * L.swRate * 0.45 * t + L.ph) * 0.018 * stance * ageK;
        if(L.hips) rotW(L.hips, fx, 0, fz, rock);
        if(L.spine.length) rotW(L.spine[0], rx, 0, rz, cal.pitch * -0.025 * stance);
        L.femTilt = 0;
      }
      if(age >= 65){ for(let i = 0; i < L.spine.length; i++) rotW(L.spine[i], rx, 0, rz, cal.pitch * 0.03 * stance / ns); }   // elders: slight forward stoop
    } else L.femTilt = 0;
    // secondary motion: critically-to-lightly damped spring driven by stride bob and turn acceleration
    {
      const body = lk && lk.body;
      const soft = body === 'heavy' || body === 'thick-curvy' || body === 'curvy' || body === 'dadbod' || body === 'full-bust' || body === 'full-hip' ? 1 : body === 'stocky' ? 0.7 : 0.4;
      const bob = loco * Math.sin(t * (L.run > 0.5 ? 15 : 9.5) + L.ph) * (0.6 + L.run * 0.8);
      const drive = bob * 0.9 + clamp(L.yawRate, -4, 4) * 0.12 * loco;
      const w0 = 11, zeta = 0.55;
      const h = Math.min(dt, 1 / 30);
      L.jgV = (L.jgV || 0) + (-2 * zeta * w0 * (L.jgV || 0) - w0 * w0 * ((L.jg || 0) - drive * 0.05)) * h;
      L.jg = (L.jg || 0) + L.jgV * h;
      L.jgS = (L.jgS || 0) + ((L.jg || 0) - (L.jgS || 0)) * (1 - Math.exp(-dt * 14));
      const jk = soft * monsterK * (1 - pw * 0.6);
      if(L.spine.length > 1 && Math.abs(L.jgS) > 1e-4){
        rotW(L.spine[Math.min(1, L.spine.length - 1)], rx, 0, rz, cal.pitch * L.jgS * 0.55 * jk);
        rotW(L.spine[0], fx, 0, fz, L.jgS * 0.35 * jk * (fem ? 1.15 : 0.8));
      }
    }

    // talking?
    const G = this.A.game;
    const talkWant = ((G && G.panelOpen && G.G && G.G.cur && G.G.cur.actor === a) || a.talking || (a.townTalking)) ? 1 : 0;
    L.talk += (talkWant - L.talk) * (1 - Math.exp(-dt * 3));

    this.actionTick(a, L, dt);
    this.arms(a, L, dt, idle, pw, rx, rz, fx, fz, cal);
    this.headLife(a, L, dt, idle, loco, monster, cal, rx, rz, fx, fz);

    this.relaxHands(a, L);

    root.updateWorldMatrix(false, true);
    for(let i = 0; i < T.length; i++) L.written[i].copy(T[i].quaternion);
    L.dirty = true;
  }

  // FIX PASS (Dec 20, 2026): the shared rig's clips keep the fingers balled into tight fists (read as paws / monster hands on the
  // first customer at the counter). For every human and every still-disguised customer, ease the finger joints toward the rig's
  // relaxed bind pose, leaving a natural slight curl. Revealed monsters keep their own claws.
  relaxHands(a, L){
    if(a.mon || a._revealing || a.creatureRevealed || (a.trueForm && a.trueForm.visible)) return;
    if(!L.fingers){
      L.fingers = [];
      const base = this.A.base2k && a.variant && this.A.base2k[a.variant];
      const rest = new Map(); if(base) base.scene.traverse(b => { if(b.isBone) rest.set(b.name, b.quaternion); });
      a.model.traverse(b => { if(!b.isBone) return; if(!/^(index|middle|ring|pinky|thumb)_0[123]_[lr]$/i.test(b.name)) return;
        const q0 = rest.get(b.name); if(!q0) return;
        L.fingers.push({ b, q0: q0.clone(), thumb: /^thumb/i.test(b.name), tip: /_03_/.test(b.name) }); });
    }
    for(const f of L.fingers){ const k = f.thumb ? 0.45 : (f.tip ? 0.7 : 0.62); f.b.quaternion.slerp(f.q0, k); }
  }

  arms(a, L, dt, idle, pw, rx, rz, fx, fz, cal){
    L.poseT -= dt;
    if(L.poseT <= 0){ L.poseT = 6 + Math.random() * 8; L.pose = (L.pose + 1 + Math.floor(Math.random() * 3)) % 4; if(Math.random() < 0.5) L.poseSide ^= 1; }
    const carrying = !!(a.carry || a.cup);
    const posed = pw > 0.05 || !!a.pose;
    const free = idle * (posed ? 0 : 1) * (carrying ? 0.0 : 1) * (a.seated ? 0.3 : 1) * (L.reach > 0.01 ? 0 : 1);
    const tg = L.tg; tg.fill(0);
    const sway = Math.sin(TAU * 0.21 * L.tempo * L.t + L.ph) * 0.03;
    tg[0] = sway; tg[1] = -sway;
    const P = L.pose, S = L.poseSide;
    const lk2 = a.root.userData.look; const fem2 = lk2 ? !!lk2.female : /^female/.test(a.variant || '');
    const elder = lk2 && lk2.age >= 65;
    if(fem2){
      if(P === 1){ tg[2 + S] += 0.26; tg[4 + S] += 1.0; tg[S] += 0.12; }               // hand on hip
      else if(P === 2){ tg[4] += 0.55; tg[5] += 0.55; tg[0] += 0.16; tg[1] += 0.16; }   // hands loosely clasped in front
      else if(P === 3){ tg[4 + S] += 1.35; tg[S] += 0.3; tg[2 + S] += 0.12; }           // touch hair / collar / wrist
    } else {
      if(P === 1){ tg[4] += 0.25; tg[5] += 0.25; tg[2] -= 0.04; tg[3] -= 0.04; tg[0] -= 0.06; tg[1] -= 0.06; }   // thumbs at belt / hands near pockets
      else if(P === 2){ tg[4] += 1.25; tg[5] += 1.25; tg[0] += 0.3; tg[1] += 0.3; tg[2] -= 0.1; tg[3] -= 0.1; } // folded arms
      else if(P === 3){ tg[4 + S] += 1.45; tg[S] += 0.42; }                              // chin / neck rub or watch check
    }
    if(elder) for(let i = 0; i < 6; i++) tg[i] *= 0.75;
    if(L.talk > 0.01 && !carrying){ const g = Math.sin(L.t * 3.1 * L.tempo) * 0.5 + 0.5; tg[5] += 0.4 * g * L.talk; tg[1] += 0.22 * g * L.talk; tg[4] += 0.2 * L.talk; }
    const k = 1 - Math.exp(-dt * 2.0), W = L.aw;
    for(let i = 0; i < 6; i++) W[i] += (tg[i] * free - W[i]) * k;
    for(let s = 0; s < 2; s++){
      const ua = s ? L.uaR : L.uaL, la = s ? L.laR : L.laL;
      if(ua){ rotW(ua, rx, 0, rz, cal.fwdArm[s] * W[s]); rotW(ua, fx, 0, fz, cal.outArm[s] * W[2 + s]); }
      if(la) rotW(la, rx, 0, rz, cal.bend[s] * W[4 + s]);
    }
    if(L.reach > 0.001) this.reachPose(a, L, cal, rx, rz);
  }

  headLife(a, L, dt, idle, loco, monster, cal, rx, rz, fx, fz){
    const head = L.head; if(!head) return;
    L.glanceT -= dt;
    if(L.glanceT <= 0){
      if(L.glanceHold){ L.glanceYaw = 0; L.glancePitch = 0; L.glanceHold = false; L.glanceT = 2.5 + Math.random() * 4; }
      else { L.glanceYaw = (Math.random() - 0.5) * 1.1; L.glancePitch = (Math.random() - 0.35) * 0.35; L.glanceHold = true; L.glanceT = 1.2 + Math.random() * 2.2; }
    }
    const gazeBusy = Math.abs(a.headYaw || 0) > 0.08;
    const posed = (a.pw || 0) > 0.3 && a.pose && /phone|smoke|pump/.test(a.pose);
    const gk = idle * (gazeBusy ? 0.2 : 1) * (L.look > 0.01 ? 0 : 1) * (posed ? 0 : 1) * (L.talk > 0.3 ? 0.3 : 1);
    const rate = monster ? 1.7 : 3.4;                      // monsters turn the head a beat late
    L.gy += (L.glanceYaw * gk - L.gy) * (1 - Math.exp(-dt * rate));
    L.gp += (L.glancePitch * gk - L.gp) * (1 - Math.exp(-dt * rate));
    const leadWant = clamp(L.yawRate * 0.18, -0.5, 0.5);
    L.headLead += (leadWant - L.headLead) * (1 - Math.exp(-dt * 6));
    let nod = 0, tilt = 0;
    if(L.talk > 0.01){ nod = (Math.sin(L.t * 2.3 * L.tempo) * 0.055 + Math.sin(L.t * 0.9) * 0.02) * L.talk; tilt = Math.sin(L.t * 0.7 + L.ph) * 0.07 * L.talk; }
    let lookP = 0, lookY = 0;
    if(L.look > 0.01){
      head.getWorldPosition(_v1); _v2.subVectors(L.actTarget, _v1);
      const ly = wrap(Math.atan2(_v2.x, _v2.z) - a.root.rotation.y - (a.headYaw || 0));
      lookY = clamp(ly, -0.7, 0.7) * L.look;
      const hd = Math.hypot(_v2.x, _v2.z) || 1e-3; lookP = clamp(-Math.atan2(_v2.y, hd), -0.2, 0.65) * L.look;
    }
    const br = Math.sin(L.brPh || 0) * 0.007;
    const yawAdd = L.gy * cal.yaw + L.headLead * cal.yaw + lookY * cal.yaw;
    const pitchAdd = L.gp + nod + lookP + br + L.run * 0.04;
    const nk = L.neck ? 0.35 : 0;
    if(L.neck){ rotW(L.neck, 0, 1, 0, yawAdd * nk); rotW(L.neck, rx, 0, rz, cal.pitch * pitchAdd * nk); }
    rotW(head, 0, 1, 0, yawAdd * (1 - nk));
    rotW(head, rx, 0, rz, cal.pitch * pitchAdd * (1 - nk));
    tilt += (L.femTilt || 0) * (monster ? 0 : 1);
    if(tilt > 1e-4 || tilt < -1e-4) rotW(head, fx, 0, fz, tilt);
    L.headAdd = yawAdd;
    if(a.acc && a.head === head && !a.accBound) a.acc.rotation.y = (a.headYaw || 0) + yawAdd * cal.yaw;
  }

  /* ---------- reaching ---------- */
  aim(b, end, tx, ty, tz, maxAng, w){
    if(!b || !end) return;
    b.getWorldPosition(_v1); end.getWorldPosition(_v2); _v3.set(tx - _v1.x, ty - _v1.y, tz - _v1.z);
    _v2.sub(_v1);
    if(_v2.lengthSq() < 1e-8 || _v3.lengthSq() < 1e-8) return;
    _v2.normalize(); _v3.normalize();
    _q2.setFromUnitVectors(_v2, _v3);
    let ang = 2 * Math.acos(clamp(Math.abs(_q2.w), 0, 1));
    if(ang < 1e-4) return;
    _ax.set(_q2.x, _q2.y, _q2.z); if(_q2.w < 0) _ax.negate(); const len = _ax.length(); if(len < 1e-6) return; _ax.multiplyScalar(1 / len);
    ang = Math.min(ang, maxAng) * w;
    b.parent.getWorldQuaternion(_pq).invert(); _ax.applyQuaternion(_pq).normalize();
    b.quaternion.premultiply(_q.setFromAxisAngle(_ax, ang));
    b.updateWorldMatrix(false, true);
  }
  reachPose(a, L, cal, rx, rz){
    const s = L.reachSide, ua = s ? L.uaR : L.uaL, la = s ? L.laR : L.laL, hand = s ? L.hR : L.hL;
    if(!ua || !hand) return;
    const w = smooth(L.reach);
    const tg = L.actTarget;
    // lean toward the item; more when it's low
    ua.getWorldPosition(_v1);
    const low = clamp((1.2 - tg.y) / 0.8, 0, 1);
    const ns = L.spine.length || 1;
    for(let i = 0; i < L.spine.length; i++) rotW(L.spine[i], rx, 0, rz, cal.pitch * (0.06 + 0.2 * low) * w / ns * 1.4);
    // palm point, not wrist, should meet the item
    for(let it = 0; it < 3; it++){
      this.aim(ua, hand, tg.x, tg.y, tg.z, 1.3, w);
      if(la) this.aim(la, hand, tg.x, tg.y, tg.z, 1.0, w);
    }
  }

  actionTick(a, L, dt){
    if(L.pendingPlace && !L.act){ const p = L.pendingPlace; L.pendingPlace = null; this.place(a, p, 1.2); }
    if(!L.act){ const k = 1 - Math.exp(-dt * 6); L.reach += (0 - L.reach) * k; L.look += (0 - L.look) * k; return; }
    L.actT += dt; const u = clamp(L.actT / L.actDur, 0, 1);
    let env;
    if(u < 0.42) env = u / 0.42; else if(u < 0.6) env = 1; else env = 1 - (u - 0.6) / 0.4;
    L.reach = env;
    L.look = u < 0.85 ? Math.min(1, u / 0.2) : (1 - u) / 0.15;
    if(!L.actDone && u >= 0.5){
      L.actDone = true;
      if(L.act === 'grab'){ if(L.onGrasp){ const f = L.onGrasp; L.onGrasp = null; f(); } }
      else if(L.act === 'place') this.toCounter(a, L);
      else if(L.act === 'take') this.fromCounter(a, L);
    }
    if(u >= 1){ const f = L.onDone; L.act = null; L.onDone = null; if(f) f(); }
  }

  /* ---------- public actions ---------- */
  grab(a, target, dur, onGrasp){
    const L = a._life || this.bind(a);
    L.act = 'grab'; L.actT = 0; L.actDur = dur || 1.0; L.actDone = false; L.onGrasp = onGrasp || null; L.onDone = null;
    if(target) L.actTarget.copy(target); else { const p = a.root.position, y = a.faceYaw != null ? a.faceYaw : a.root.rotation.y; L.actTarget.set(p.x + Math.sin(y) * 0.55, 1.15, p.z + Math.cos(y) * 0.55); }
    // nearer hand
    let side = 1;
    if(L.hL && L.hR){ a.model.updateWorldMatrix(true, true); const dl = L.hL.getWorldPosition(_v1).distanceTo(L.actTarget); const dr = L.hR.getWorldPosition(_v2).distanceTo(L.actTarget); side = dr <= dl + 0.05 ? 1 : 0; }
    L.reachSide = side;
  }
  place(a, counterPos, dur){
    const L = a._life || this.bind(a); if(!a.carryGrp) return false;
    L.act = 'place'; L.actT = 0; L.actDur = dur || 1.2; L.actDone = false; L.onDone = null;
    L.counterPos = counterPos; L.actTarget.copy(counterPos); L.actTarget.y += 0.06; L.reachSide = 1;
    return true;
  }
  take(a, dur){
    const L = a._life; if(!L || !L.counterItem) return false;
    L.act = 'take'; L.actT = 0; L.actDur = dur || 1.0; L.actDone = false; L.onDone = null;
    L.counterItem.getWorldPosition(L.actTarget); L.actTarget.y += 0.05; L.reachSide = 1; return true;
  }
  toCounter(a, L){
    const g = a.carryGrp; if(!g || !L.counterPos) return;
    if(g.parent) g.parent.remove(g);
    this.A.S.add(g); g.position.copy(L.counterPos); g.quaternion.identity(); g.scale.setScalar(1);
    L.counterItem = g; a.carryGrp = null; a.carry = null; a.counterItem = g;
    if(!this.counterProps.includes(g)) this.counterProps.push(g);
  }
  fromCounter(a, L){
    const g = L.counterItem; if(!g) return;
    this.attachToHand(a, g, 1);
    L.counterItem = null; a.counterItem = null; a.carryGrp = g; a.carry = g;
    this.counterProps = this.counterProps.filter(x=>x !== g);
  }
  attachToHand(a, g, s){
    const L = a._life || this.bind(a);
    if(g.parent) g.parent.remove(g);
    const hand = s ? L.hR : L.hL;
    if(hand){
      hand.add(g); hand.updateWorldMatrix(true, false);
      hand.getWorldScale(_sc); const k = 1 / Math.max(1e-4, Math.abs(_sc.x));
      g.scale.setScalar(k);
      g.position.copy(L.palm[s ? 1 : 0]).multiplyScalar(k);
      // keep the item upright in world space: cancel the hand's world rotation
      hand.getWorldQuaternion(_pq); g.quaternion.copy(_pq).invert();
    } else { a.root.add(g); g.scale.setScalar(1); g.position.set(0.28, 1.0, 0.24); g.quaternion.identity(); }
  }
  // an actor leaving / despawning: drop any item it left on the counter and detach held items
  release(a){
    const L = a._life;
    const g = (L && L.counterItem) || a.counterItem;
    if(g){ if(g.parent) g.parent.remove(g); if(L) L.counterItem = null; a.counterItem = null; this.counterProps = this.counterProps.filter(x=>x !== g); }
  }
}
