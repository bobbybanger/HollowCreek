// GRAVE SHIFT 3D — Imani's p2 gameplay modules wired into the live game (monsters, chase, hide, survival, npc, director).
// Every p2 event goes out through gs.p2Emit (the session maps them onto the UI bus). Modules switch on per flag:
//   ?p2=1 → all, ?p2=0 → none, ?p2=monsters,chase → those; no param → P2_DEFAULT.
// Monster visuals: Jamal's 8 rigged monsters (assets/monsters2k, same UAL rig) for the archetypes that have one.
import * as THREE from 'three';
import { createMonster } from './p2/monsters.js';
import { createChase, isFairStart } from './p2/chase.js';
import { createHide } from './p2/hide.js';
import { createSurvival } from './p2/survival.js';
import { attachLife as p2AttachLife, rngFor as p2RngFor } from './p2/npc.js';
import { spotsData, archetypeById, dist } from './p2/data.js';
import { SPOT } from './config.js';
import { EV, emit, on } from './gs2k/index.js';
import { Audio as AU } from './audio.js';
import { plantLocomotion } from './actors.js';

export const P2_MODULES = ['monsters', 'chase', 'hide', 'survival', 'npc', 'director'];
export const P2_DEFAULT = ['monsters', 'chase', 'hide', 'survival', 'director'];   // npc: npclife.js already runs the same seeded life
export function p2Flags(params){
  const v = params.get('p2');
  if(v == null || v === '') return new Set(P2_DEFAULT);
  if(v === '0' || v === 'off') return new Set();
  if(v === '1' || v === 'all') return new Set(P2_MODULES);
  return new Set(v.split(',').map(s => s.trim()).filter(m => P2_MODULES.includes(m)));
}

// rigged monster GLBs (Jamal assets-p2/monsters)
export const MONSTER_GLBS = ['pressed-salesman', 'static-man', 'glass-widow', 'lot-lurker', 'echo-trucker', 'cold-caller', 'breaker-eater', 'night-manager'];
// Story roster → Imani archetype (behaviour) and whether Jamal's rig fits the authored appearance (else the 2005 customer rig).
const STORY_P2 = {
  'n1-c3-walter-hale': ['pressed-salesman', true],     // charcoal wool suit + fedora
  'n2-c3-curtis-hall': ['static-man', true],           // work shirt, face arrives late
  'n2-c6-hank-loomis': ['echo-trucker', true],         // cap, CB
  'n3-c2-clara-whitlock': ['drowned-hitcher', false],
  'n3-c5-vic-harlan': ['long-shadow', false],          // his coat's shadow doesn't quit
  'n4-c1-earl-hodge-mimic': ['hollow-regular', false], // must still look like Earl
  'n4-c5-ellis-calhoun': ['breaker-eater', true],      // black raincoat
  'n5-c2-helen-reeve': ['cold-caller', true],          // dark coat buttoned to the throat
  'n5-c4-loyd-osterman': ['pressed-salesman', false],
  'n5-c5-ivy-quinn': ['glass-widow', false]            // the door-glass reflection
};
const ANIM = { idle: 'idle', stalk: 'walk', warn: 'reach', tell: 'idle', lunge: 'grab', chase: 'run', search: 'browse' };
// hide spots each archetype checks even on the first use (chase.md Q4)
const CHECKS = { counter: ['cold-caller', 'night-manager'], closet: ['long-shadow', 'breaker-eater', 'shelf-crawler'], cooler: ['cold-caller', 'drowned-hitcher'] };
const SPOT_LABEL = { counter: 'under the counter', closet: 'in the broom closet', cooler: 'inside the cooler' };
const GORE_FALLBACK = 'The tape tears. When the picture comes back, the store is empty and the register is still open.';

export class P2Runtime {
  constructor(eng, game, gs, flags){
    this.e = eng; this.game = game; this.gs = gs; this.flags = flags; this.t = 0;
    this.on = m => flags.has(m);
    this.monsters = new Map();            // customer id → { c, m, arch }
    this.chaser = null;                   // { c, m, arch, rec, lostT, losT, target }
    this.searchers = [];                  // monsters searching around a hide spot
    this.hideInfo = null; this.breath = { b: 1, holding: false, heldT: 0 }; this.stamina = 1;
    this.gore = null; this.npcHunts = 0; this.lot = []; this.lightsOff = false;
    const P = eng.player;
    this.spots = { ...spotsData, SPOT: { ...(spotsData.SPOT || spotsData) } };
    this.adapter = {
      getPlayerPos: () => this.hideInfo && this.hideInfo.safe && this.hideInfo.decoy ? { ...this.hideInfo.decoy } : { x: P.pos.x, z: P.pos.z, area: P.area },
      getNavGrid: () => this.grid || null, setNavGrid: g => { this.grid = g; },
      spawnActor: def => String(def.id), playAnim: (id, name) => this.anim(id, name),
      emit: (ev, p) => this.emitP2(ev, p), now: () => this.t
    };
    if(this.on('chase') || this.on('hide')) this.chase = createChase(this.adapter, { spots: this.spots, director: this.on('director') ? gs.director : null, goreLevel: game.gore });
    this.offs = [];
    this.offs.push(on(EV.UI_LEAVE, d => this.leaveHide(!!(d && d.held))));
    this.offs.push(on(EV.UI_BREATH, d => { this.breath.holding = !!(d && d.holding) && this.breath.b > 0; }));
    this.offs.push(on(EV.UI_RUN, d => { P.runLatch = !!(d && d.on); }));
    console.info('p2 modules', [...flags].join(',') || '(none)');
  }

  /* ---------- assets ---------- */
  async preload(){
    if(!this.on('monsters')) return;
    const A = this.e.actors, L = this.e.world.gltf; A.baseMon = A.baseMon || {};
    await Promise.all(MONSTER_GLBS.map(async id => { try { A.baseMon[id] = await L.loadAsync(`assets/monsters2k/${id}.glb`); plantLocomotion(A.baseMon[id]); } catch(e){ console.warn('monster glb', id, e && e.message); } }));
    try { const img = new Image(); img.src = 'assets/monsters2k/name-badge-2005-template.png'; await img.decode(); this.badgeImg = img; } catch(e){ /* text-only badge */ }
    console.info('monsters2k', Object.keys(A.baseMon));
  }

  /* ---------- night lifecycle (game.js hooks) ---------- */
  prepareQueue(queue, { seed, nightNo }){
    // canonical p2 npc life (same PRNG as the browser port in npclife.js)
    if(this.on('npc')){ const r = p2RngFor(seed, nightNo); for(const c of queue){ const occ = c.occupation; p2AttachLife(c, { seed, nightNo, r }); c.occupation = occ; } }
    for(const c of queue){
      const m = this.archOf(c); c.p2Arch = m ? m.id : null;
      c._monGlb = (this.on('monsters') && m && m.glb && this.e.actors.baseMon && this.e.actors.baseMon[m.glb]) ? m.glb : null;
    }
  }
  archOf(c){
    if(!c || !c.isMonster) return null;
    const s = STORY_P2[c.id]; if(s) return { id: s[0], glb: s[1] ? s[0] : null };
    const id = [c.archetype, c.archetypeId, c.monsterArchetype].find(x => x && archetypeById[x]);
    return id ? { id, glb: MONSTER_GLBS.includes(id) ? id : null } : null;
  }
  startNight(n){
    this.t = 0; this.monsters.clear(); this.chaser = null; this.searchers = []; this.npcHunts = 0; this.lot = []; this.gore = null;
    if(this.hideInfo) this.exitHide(true);
    if(this.chase) this.chase.active.splice(0);
    this.lightsOff = false; if(this.e.world.lights) this.e.world.lights.sales = true;
    if(this.on('survival')){ const G = this.game.G; this.surv = createSurvival(this.adapter, { trust: G.trust, rep: G.rep, sanity: G.sanity, nightNo: n, codeWord: 'HOLLOW' }); this.surv.state.callsLeft = G.calls; }
    this.hide = this.on('hide') ? createHide(this.adapter, { spots: this.spots }) : null;
    emit(EV.CHASE, { on: false }); emit(EV.THREAT, { level: 'calm' }); emit(EV.HIDE, { spot: null });
  }
  endNight(){
    this.endChase('dawn', true);
    if(this.hideInfo) this.exitHide(true);
    if(this.surv){ const G = this.game.G; try { this.lastEnding = this.surv.endNight({ sanity: G.sanity, rep: G.rep, trust: G.trust, servedMonsters: G.served }); } catch(e){ /* ignore */ } }
  }
  reportHtml(){
    if(!this.surv) return '';
    const used = Object.entries(this.surv.state.paths).filter(([, n]) => n > 0).map(([p]) => ({ lockIn: 'Lock-in', blackout: 'Lights out', sheriff: "Sheriff's Watch", fled: 'Fled', sanctified: 'Salt', appeased: 'Offering' }[p] || p));
    return used.length ? `<p><b>How you got through it:</b> ${used.join(', ')}</p>` : '';
  }
  cooler(){
    // cooler hide spot = the 3-door glass cooler's anchor_hide_inside (Jamal's hinge + anchors), else spots.json
    const g = this.e.world.era2k && this.e.world.era2k.props && this.e.world.era2k.props.cooler3; if(!g) return null;
    if(!this._cool){
      const get = n => g.getObjectByName(n), v = n => { const o = get(n); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
      g.updateMatrixWorld(true);
      const doors = []; g.traverse(o => { const m = /^door_(\d+)$/.exec(o.name); if(m) doors[+m[1]] = o; });
      const last = doors.length - 1, door = doors[last];
      this._cool = { g, door, base: door ? door.rotation.y : 0, open: 0, target: 0, deg: last === 3 || last === 2 ? 100 : -100,
        bay: get('hide_bay_contents'), inside: v('anchor_hide_inside'), eye: v('anchor_hide_inside_eye'), exit: v('anchor_hide_inside_exit'), lights: [] };
      const c = this._cool; if(c.inside){ this.spots.SPOT.cooler = [c.inside.x, c.inside.z]; }
    }
    return this._cool;
  }

  /* ---------- per frame ---------- */
  update(dt){
    const G = this.game.G; if(!G || (G.phase !== 'active' && G.phase !== 'resolving')) { this.tickVisuals(dt); return; }
    this.t += dt;
    const P = this.e.player, pp = { x: P.pos.x, z: P.pos.z };
    // bind state machines to monster customers on the floor
    for(const c of G.queue){
      if(!c.p2Arch || !c.actor || this.monsters.has(c.id) || !this.on('monsters') && !this.on('chase')) continue;
      try { const m = createMonster(c.p2Arch, this.adapter, { id: c.id, playerName: this.game.PLAYER, x: c.actor.root.position.x, z: c.actor.root.position.z });
        this.monsters.set(c.id, { c, m, arch: m.arch, near: 0, cam: 0 }); } catch(e){ console.warn('p2 monster', c.p2Arch, e && e.message); }
    }
    for(const [id, R] of this.monsters){ if(!R.c.actor || R.c.state === 'gone'){ this.monsters.delete(id); continue; } R.m.setPos({ x: R.c.actor.root.position.x, z: R.c.actor.root.position.z }); }
    if(this.surv){ this.surv.tick(dt); this.surv.state.trust = G.trust; }
    if(this.chase) this.triggers(dt, pp);
    if(this.chase && this.chase.active.length) this.chase.tick(dt);
    if(this.chaser) this.tickChase(dt);
    this.tickHunts();
    this.tickSearch(dt);
    if(this.hideInfo) this.tickHide(dt);
    this.tickStamina(dt);
    this.tickVisuals(dt);
    if(this.on('director')){ const d = this.game.dlgEng(); if(d && d.tick){ const c = G.cur; try { d.tick(dt, P.area, { chore: !!this.game.carry || performance.now() < (this.game.choreBusyUntil||0), counterUnattended: !!(c && c.state === 'counter' && P.area !== 'counter') }); } catch(e){ /* ignore */ } } }
  }

  /* ---------- chase triggers (chase.md §2) ---------- */
  triggers(dt, pp){
    const G = this.game.G; if(this.chaser || this.hideInfo || G.phase !== 'active') return;
    const interior = p => p.x > -9.5 && p.x < 10.5 && p.z > -11.5 && p.z < 3.0;
    for(const R of this.monsters.values()){
      const c = R.c, a = c.actor; if(!a || c.resolved && !c.p2lot) continue;
      const mp = { x: a.root.position.x, z: a.root.position.z }, inStore = interior(mp), id = R.arch.id;
      if(!R.m.canChase) continue;
      if(id === 'static-man' && inStore && this.game.camsOpen){ R.cam += dt; if(R.cam > 8) return this.startChase(R, 'He was there on every monitor. Now he isn’t.'); }
      if(id === 'cold-caller' && inStore){ const lim = this.on('director') && this.gs.director && this.gs.director.dominant && (this.gs.director.dominant() || {}).habit === 'observeSpam' ? 10 : 20;
        if(dist(pp, mp) < 2.0){ R.near += dt; if(R.near > lim) return this.startChase(R, 'You stood too close for too long.'); } }
      if((id === 'long-shadow' || id === 'breaker-eater') && inStore && (!this.e.world.power || this.lightsOff)) return this.startChase(R, 'The lights are out. It isn’t waiting anymore.');
      if(id === 'night-manager' && !c.resolved && G.clock >= 450) return this.startChase(R, 'Five-thirty. He’s done waiting for you.');
      if(c.p2lot && G.clock >= 180){ const outside = !interior(pp);
        if(outside && dist(pp, mp) < 22){ R.lotT = (R.lotT || 0) + dt; if(R.lotT > 10) return this.startChase(R, 'It was waiting in the lot.'); } else R.lotT = 0;
        if(this.on('npc')) this.npcHuntCheck(R, dt); }
    }
  }
  // test hook: force a chase from the nearest bound monster (or a monster customer on the floor)
  forceChase(text){ const R = [...this.monsters.values()].find(R => R.c.actor && R.c.state !== 'gone'); return R ? this.startChase(R, text || 'TEST') : false; }
  onLookDoor(){ if(!this.chase) return; for(const R of this.monsters.values()){ const p = R.c.actor && R.c.actor.root.position; if(R.arch.id === 'glass-widow' && p && p.z < 3 && !R.c.resolved){ this.startChase(R, 'She saw you looking at her in the glass.'); return true; } } return false; }
  interceptCall(c){
    // echo-trucker mimics the sheriff on the CB: the call is spent and he comes for you (chase.md §2)
    const R = this.monsters.get(c && c.id); if(!this.chase || !R || R.arch.id !== 'echo-trucker') return false;
    const G = this.game.G; G.calls--; this.game.closeAll();
    this.game.log('Dispatch answered in Sheriff Boone’s voice. It was coming from the CB on his belt.', 'SHERIFF');
    return this.startChase(R, 'That wasn’t dispatch on the line.');
  }
  onSheriffCall(c){
    if(!this.surv) return; const G = this.game.G; this.surv.state.trust = G.trust; this.surv.state.callsLeft = Math.max(1, G.calls + 1);
    try { this.surv.callSheriff({ from: 'landline', area: 'counter', isHuman: !c.isMonster, archetypeId: c.p2Arch }); } catch(e){ /* ignore */ }
  }
  onRefuse(c){
    // N4+: a refused chaser has a 25% chance to wait in the lot instead of leaving (chase.md §2)
    const R = this.monsters.get(c.id); if(!this.chase || !R || !R.m.canChase || this.game.G.night < 4 || c.boss) return false;
    if(Math.random() >= 0.25) return false;
    const pk = SPOT.parkingWest || [-8, 9]; c.p2lot = true; this.lot.push(R);
    const A = this.e.actors, a = c.actor; a.legs = null; a.task = null;
    A.walkTo(a, [[SPOT.door[0], SPOT.door[1] + 0.8], [pk[0], pk[1]]], () => { a.faceYaw = Math.PI; A.play(a, 'idle'); });
    this.game.log(`${c.name} didn’t drive off. Out by the ${pk[0] < 0 ? 'west' : 'east'} stalls, something is standing very still.`, 'AWAY');
    return true;
  }
  director(kind, c, sec){
    if(!this.on('director')) return; const d = this.game.dlgEng(); if(!d) return;
    try { if(kind === 'observe' && d.observe) d.observe(c); else if(kind === 'talk' && d.talkAction) d.talkAction(c); else if(kind === 'talk' && this.gs.director) this.gs.director.track.action('talk'); else if(kind === 'cams' && d.camView) d.camView(sec); } catch(e){ /* learning is optional */ }
  }
  onBlackout(kind){ if(this.surv) try { this.surv.startBlackout(kind); } catch(e){ /* ignore */ } }

  startChase(R, text){
    const G = this.game.G, P = this.e.player, pp = { x: P.pos.x, z: P.pos.z };
    if(this.chaser || G.phase !== 'active') return false;
    if(!isFairStart(pp, this.spots)) return false;       // fairness: a refuge within 10 m (16 m in the lot) of the player
    const a = R.c.actor, mp = { x: a.root.position.x, z: a.root.position.z };
    const r = this.chase.startWarning(R.m, mp); if(!r.ok) return false;
    const c = R.c; this.game.closeAll(); this.game.dropCarry && this.game.dropCarry();
    // counter: the chaser's own interaction ends with the chase; a human at the counter flees (resolved 'fled')
    const cur = G.cur;
    if(cur && cur !== c && cur.state === 'counter' && !cur.isMonster){ cur.resolved = true; cur.result = 'fled'; G.results.push({ name: cur.name, monster: false, dec: 'none', correct: true, tells: this.game.tellNames(cur), outcome: 'Fled the store' }); this.game.leave(cur, true); }
    a.path = []; a.legs = null; a.task = null; a.onArrive = null; c.p2PrevState = c.state; c.state = 'chasing';
    this.chaser = { R, c, a, rec: r.rec, losT: 0, lostT: 0 };
    AU.sting(); this.e.shake && this.e.shake(); emit(EV.THREAT, { level: 'chase' });
    emit(EV.CHASE, { on: true, text: text || "IT'S INSIDE THE STORE" });
    this.game.log(`${c.name}: ${text}`, 'RUN');
    return true;
  }
  tickChase(dt){
    const ch = this.chaser, rec = ch.rec, P = this.e.player, a = ch.a;
    if(!this.chase.active.includes(rec)){ this.chaseOver(ch, this.game.G.phase === 'ending' ? 'caught' : 'ended'); return; }
    // line of sight (one raycast per 0.2 s against the collider boxes); losRequired chasers give up after searchSec without it
    ch.losT -= dt; if(ch.losT <= 0){ ch.losT = 0.2; ch.los = this.los(rec.pos, P.pos); }
    const needLos = !(ch.R.arch.chaseRules && ch.R.arch.chaseRules.losRequired === false);
    if(rec.phase === 'chase' && needLos && !ch.los && !this.hideInfo){ ch.lostT += dt; if(ch.lostT > ((ch.R.arch.chaseRules && ch.R.arch.chaseRules.givesUpAfterSec) || 8)) return this.endChase('lost'); } else ch.lostT = 0;
    // refuge: reaching an exit breaks it off
    if(!this.hideInfo && rec.phase === 'chase'){ for(const k of ['door', 'rearExit']){ const s = SPOT[k]; if(s && Math.hypot(P.pos.x - s[0], P.pos.z - s[1]) < 0.9) return this.endChase('exit'); } }
    // hidden in a spot this monster checks: it goes straight there
    const ox = a.root.position.x, oz = a.root.position.z;
    a.root.position.set(rec.pos.x, 0, rec.pos.z); if(a.body){ a.body.x = rec.pos.x; a.body.z = rec.pos.z; }
    const dx = rec.pos.x - ox, dz = rec.pos.z - oz;
    if(Math.hypot(dx, dz) > 1e-4) a.faceYaw = Math.atan2(dx, dz); else a.faceYaw = Math.atan2(P.pos.x - rec.pos.x, P.pos.z - rec.pos.z);
    // chaser arrow
    const ang = Math.atan2(rec.pos.x - P.pos.x, rec.pos.z - P.pos.z), fwd = Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw));
    let rel = ang - fwd; while(rel > Math.PI) rel -= 2*Math.PI; while(rel < -Math.PI) rel += 2*Math.PI;
    emit(EV.CHASER, { angle: -rel, dist: Math.hypot(rec.pos.x - P.pos.x, rec.pos.z - P.pos.z), onScreen: Math.abs(rel) < 0.6 });
  }
  endChase(reason, quiet){
    const ch = this.chaser; if(!ch) return;
    const i = this.chase.active.indexOf(ch.rec); if(i >= 0) this.chase.active.splice(i, 1);
    try { this.adapter.emit('chaseEnd', { actorId: ch.R.m.id, reason }); } catch(e){ /* ignore */ }
    this.chaseOver(ch, reason, quiet);
  }
  chaseOver(ch, reason, quiet){
    this.chaser = null; emit(EV.CHASE, { on: false }); emit(EV.THREAT, { level: 'calm' }); this.e.player.runLatch = false;
    if(reason === 'caught') return;
    const c = ch.c, G = this.game.G;
    if(!quiet) this.game.log(({ lost: 'It lost you. You hear it stop, then walk away.', exit: 'You made the door. It didn’t follow you into the open.', hid: 'It stood right there. Then it walked away.', sheriff: 'Headlights sweep the lot. Boone’s light bar. It’s gone.', dawn: 'Grey light in the windows. It burns off like fog.' }[reason] || 'It’s gone.'), 'RUN');
    // the chase is that monster's resolution: refused (correct), no +3 Sanity bonus
    if(!c.resolved){ c.resolved = true; c.result = 'refuse'; G.refused[c.id] = true; G.results.push({ name: c.name, monster: true, dec: 'refuse', correct: true, tells: this.game.tellNames(c), outcome: 'Broke off a chase' }); }
    this.monsterLeaves(c);
  }
  monsterLeaves(c){
    const A = this.e.actors, a = c.actor, G = this.game.G; c.p2lot = false;
    if(G.cur === c) G.cur = null;
    c.state = 'done';
    if(!a) return;
    a.pose = null; A.stopPose(a);
    A.walkTo(a, [[SPOT.door[0], SPOT.door[1] - 0.6], [SPOT.door[0], SPOT.door[1] + 1.2], [SPOT.door[0] + 6, 10]], () => { if(a.hand) A.S.remove(a.hand); A.remove(a); if(c.car) A.leaveCar(c.car); c.actor = null; c.state = 'gone'; });
  }
  los(from, to){
    const W = this.e.world, x0 = from.x, z0 = from.z, x1 = to.x, z1 = to.z;
    for(const b of W.colliders){ if(b.h !== undefined && b.h < 1.2) continue;
      let t0 = 0, t1 = 1; const dx = x1 - x0, dz = z1 - z0; let ok = true;
      for(const [p, q, lo, hi] of [[x0, dx, b.x0, b.x1], [z0, dz, b.z0, b.z1]]){
        if(Math.abs(q) < 1e-9){ if(p < lo || p > hi){ ok = false; break; } continue; }
        let ta = (lo - p) / q, tb = (hi - p) / q; if(ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if(t0 > t1){ ok = false; break; } }
      if(ok && t1 > 0.02 && t0 < 0.98) return false; }
    return true;
  }

  /* ---------- NPC hunts in the lot (chase.md §8) ---------- */
  npcHuntCheck(R, dt){
    const G = this.game.G; if(this.npcHunts >= (G.night >= 5 ? 2 : 1) || this.chase.active.length) return;
    const v = G.queue.find(q => !q.isMonster && q.actor && q.resolved && q.state !== 'gone' && q.actor.root.position.z > 4 && !q.child);
    if(!v) return; v.p2alone = (v.p2alone || 0) + dt; if(v.p2alone < 10) return;
    const p = v.actor.root.position; const r = this.chase.startNpcHunt(R.m, { id: v.id, name: v.name, x: p.x, z: p.z, archetype: v.archetype });
    if(!r.ok) return; this.npcHunts++; R.hunt = { rec: r.rec, v };
    AU.bell && AU.bell(); this.game.log(`The pump bell dings. No car. ${v.name} stops halfway to the car and looks around.`, 'LOT');
  }

  tickHunts(){
    for(const R of this.monsters.values()){
      const H = R.hunt; if(!H) continue; const a = R.c.actor, v = H.v;
      if(!this.chase.active.includes(H.rec)){ R.hunt = null; continue; }   // taken (npcTaken handled the rest)
      if(!v.actor || v.state === 'gone'){ this.chase.active.splice(this.chase.active.indexOf(H.rec), 1); R.hunt = null;
        this.adapter.emit('npcEscaped', { archetypeId: R.arch.id, npcId: v.id }); this.game.log(`${v.name}'s car door slams. Headlights flare across the lot and something steps back out of them.`, 'LOT'); continue; }
      const vp = v.actor.root.position; H.rec.victim.x = vp.x; H.rec.victim.z = vp.z; v.actor.speed = 1.6;
      if(a){ const ox = a.root.position.x, oz = a.root.position.z; a.root.position.set(H.rec.pos.x, 0, H.rec.pos.z); if(a.body){ a.body.x = H.rec.pos.x; a.body.z = H.rec.pos.z; }
        const dx = H.rec.pos.x - ox, dz = H.rec.pos.z - oz; if(Math.hypot(dx, dz) > 1e-4){ a.faceYaw = Math.atan2(dx, dz); a.path = []; this.e.actors.play(a, 'run'); } }
    }
  }

  /* ---------- hiding (chase.md Q4) ---------- */
  hideSpots(){
    const cool = this.cooler();
    return [
      { id: 'counter', pos: [SPOT.clerk[0], SPOT.clerk[1] - 0.35], eye: 0.72, exit: SPOT.clerk, at: [SPOT.clerk[0] + 0.6, SPOT.clerk[1] - 0.5] },
      { id: 'closet', pos: SPOT.mop, eye: 1.5, exit: [SPOT.mop[0] - 0.9, SPOT.mop[1] + 0.2], at: SPOT.mop },
      cool && cool.inside ? { id: 'cooler', pos: [cool.inside.x, cool.inside.z], eye: cool.eye ? cool.eye.y : 1.0, exit: cool.exit ? [cool.exit.x, cool.exit.z] : [cool.inside.x, cool.inside.z + 1.0], at: cool.exit ? [cool.exit.x, cool.exit.z] : [cool.inside.x, cool.inside.z + 0.9], cool }
        : { id: 'cooler', pos: SPOT.cooler, eye: 1.0, exit: [SPOT.cooler[0] - 0.9, SPOT.cooler[1]], at: [SPOT.cooler[0] - 0.9, SPOT.cooler[1]] }
    ];
  }
  hideAvailable(){ return !!this.hide && !this.hideInfo && (!!this.chaser || !!this.searchers.length || !this.e.world.power || this.lightsOff || this.lot.length > 0 || document.body.classList.contains('threat')); }
  interactions(V){
    const out = [];
    if(this.on('hide')){
      for(const id of ['counter', 'closet', 'cooler']) out.push({ id: 'hide-' + id, hold: false,
        pos: () => { const h = this.hideSpots().find(s => s.id === id); return V(h.at[0], 1.0, h.at[1]); }, range: 1.6,
        ok: () => this.hideAvailable(), label: () => `🚪 HIDE ${SPOT_LABEL[id].toUpperCase()}`, use: () => this.enterHide(id) });
    }
    if(this.on('survival')){
      out.push({ id: 'lockdoor', pos: () => V(SPOT.door[0], 1.1, SPOT.door[1] - 0.5), range: 1.5, hold: true, label: () => this.surv.state.locked ? '🔓 Unlock the front door' : '🔒 Lock the front door', ok: () => !!this.surv, use: () => this.toggleLock() });
      out.push({ id: 'lights', pos: () => V(SPOT.lightSwitch[0], 1.2, SPOT.lightSwitch[1]), range: 1.3, label: () => this.lightsOff ? 'Light switch: STORE ON' : 'Light switch: STORE OFF', ok: () => !!this.surv, use: () => this.toggleLights() });
    }
    return out;
  }
  toggleLock(){
    const s = this.surv; if(!s) return;
    if(s.state.locked){ s.unlockDoor(); this.game.toastMsg('🔓 Front door unlocked.'); }
    else { s.lockDoor(); this.game.toastMsg('🔒 Front door locked. Nobody comes in. Nobody.'); }
    this.e.world.frontLocked = s.state.locked; AU.click();
  }
  toggleLights(){
    const W = this.e.world; this.lightsOff = !this.lightsOff; W.lights.sales = !this.lightsOff; AU.click();
    if(this.lightsOff){ this.onBlackout('switch'); this.game.toastMsg('The sales floor goes dark. The coolers keep humming.'); }
  }
  arrivalBlocked(next){
    // lock-in: arrivals wait at the glass; humans give up (-4 Rep via repDelta), lock-breakers get in after 40 s
    const s = this.surv; if(!s || !s.state.locked) return false;
    const G = this.game.G;
    if(next.isMonster){ if(!next.p2Knock){ next.p2Knock = true; AU.knock(); const r = s.monsterAtLockedDoor(next.p2Arch || next.archetype); if(!r.breaksIn) this.game.log('Something taps on the door glass. Patient. It doesn’t try the handle.', 'DOOR'); } return true; }
    if(!next.p2TurnedAt){ next.p2TurnedAt = G.clock; AU.knock(); this.game.log(`${next.name} tries the door, then knocks.`, 'DOOR'); }
    else if(G.clock - next.p2TurnedAt > 30){ next.state = 'done'; next.resolved = true; s.humanTurnedAway(); G.results.push({ name: next.name, monster: false, dec: 'none', correct: true, tells: [], outcome: 'Turned away at a locked door' }); }
    return true;
  }
  enterHide(id){
    if(!this.hide || this.hideInfo) return;
    const h = this.hideSpots().find(s => s.id === id); const P = this.e.player, G = this.game.G;
    const r = this.hide.enter(id); if(!r.ok) return;
    const ch = this.chaser, checks = ch && (r.compromised || (CHECKS[id] || []).includes(ch.R.arch.id) || (ch.los && Math.hypot(P.pos.x - ch.rec.pos.x, P.pos.z - ch.rec.pos.z) < 3));
    this.hideInfo = { id, h, safe: !checks, decoy: { x: P.pos.x, z: P.pos.z }, prevEye: P.eye, prevYaw: P.yaw, ch };
    this.game.closeAll(); this.e.setControl(false, true);
    P.pos.set(h.pos[0], 0, h.pos[1]); if(P.body){ P.body.x = h.pos[0]; P.body.z = h.pos[1]; } P.eye = h.eye;
    if(h.cool){ const c = h.cool; c.target = 1; if(c.bay) c.bay.visible = false; setTimeout(() => { c.target = 0; }, 900); P.yaw = 0; }
    else if(id === 'counter') P.yaw = 0; else P.yaw = Math.PI;
    P.pitch = 0; P.cam.position.set(P.pos.x, P.eye, P.pos.z); P.cam.rotation.set(P.pitch, P.yaw, 0, 'YXZ');
    emit(EV.HIDE, { spot: id, secsLeft: r.maxSec });
    if(ch){
      if(this.hideInfo.safe){ // it searches around where it lost you, then gives up
        this.endChase('hid', true); this.searchers.push({ R: ch.R, c: ch.c, a: ch.a, t: (ch.R.arch.chaseRules && ch.R.arch.chaseRules.givesUpAfterSec) || 8, target: h.at, foundRoll: false });
        ch.R.m.enter('search'); this.e.actors.walkTo(ch.a, [[h.at[0] + 0.8, h.at[1] + 0.8]], () => { this.e.actors.play(ch.a, 'browse'); });
      } // else: it keeps coming; getPlayerPos returns the spot and the lunge lands
    }
  }
  tickHide(dt){
    const HI = this.hideInfo, P = this.e.player; P.pos.set(HI.h.pos[0], 0, HI.h.pos[1]); P.cam.position.set(P.pos.x, P.eye, P.pos.z);
    const mons = [...this.searchers.map(s => ({ id: s.R.m.id, pos: { x: s.a.root.position.x, z: s.a.root.position.z } })), ...(this.chaser ? [{ id: this.chaser.R.m.id, pos: this.chaser.rec.pos }] : [])];
    const r = this.hide.tick(dt, { monsters: mons });
    const near = mons.map(m => Math.hypot(m.pos.x - P.pos.x, m.pos.z - P.pos.z)).sort((a, b) => a - b)[0];
    emit(EV.NEAR, { near: near != null && near <= 6, dist: near });
    // breath: 4 s hold, 6 s recharge
    const B = this.breath; if(B.holding){ B.b = Math.max(0, B.b - dt/4); B.heldT += dt; if(B.b <= 0) B.holding = false; } else { B.b = Math.min(1, B.b + dt/6); B.heldT = 0; }
    emit(EV.BREATH, { b: B.b, secs: B.b * 4, holding: B.holding });
    const left = this.hide.remaining();
    if(Math.floor(left) !== this._lastLeft){ this._lastLeft = Math.floor(left); emit(EV.HIDE, { spot: HI.id, secsLeft: left }); }
    if(HI.id === 'cooler' && left < 15){ HI.cold = (HI.cold || 0) + dt; if(HI.cold >= 20){ HI.cold = 0; this.game.change('sanity', -1); } }
    if(r && r.ok === true && r.forced){ this.game.toastMsg('You can’t stay any longer. You gasp as you come out.'); this.exitHide(false); }
  }
  leaveHide(held){
    if(!this.hideInfo || !this.hide) return;
    const mons = this.searchers.map(s => ({ id: s.R.m.id, pos: { x: s.a.root.position.x, z: s.a.root.position.z } }));
    const r = this.hide.leave({ hold: held, monsters: mons }); if(!r.ok) return;
    this.exitHide(false);
  }
  exitHide(silent){
    const HI = this.hideInfo; if(!HI) return; this.hideInfo = null;
    if(this.hide && this.hide.session) try { this.hide.leave({ hold: true, forced: true, reason: 'night' }); } catch(e){ /* ignore */ }
    const P = this.e.player; P.eye = 1.62; P.pos.set(HI.h.exit[0], 0, HI.h.exit[1]); if(P.body){ P.body.x = HI.h.exit[0]; P.body.z = HI.h.exit[1]; } P.yaw = HI.id === 'cooler' ? 0 : HI.prevYaw;
    if(HI.h.cool){ const c = HI.h.cool; c.target = 1; setTimeout(() => { c.target = 0; if(c.bay) c.bay.visible = true; }, 900); }
    emit(EV.HIDE, { spot: null }); emit(EV.NEAR, { near: false });
    if(!silent && this.game.G.phase === 'active') this.e.setControl(true);
  }
  tickSearch(dt){
    for(const s of this.searchers.slice()){
      s.t -= dt; const P = this.e.player;
      if(this.hideInfo && !s.foundRoll){ const d = Math.hypot(s.a.root.position.x - P.pos.x, s.a.root.position.z - P.pos.z);
        if(d < 1.5 && !this.breath.holding){ s.foundRoll = true; if(Math.random() < 0.3){ this.searchers.splice(this.searchers.indexOf(s), 1); this.exitHide(true); this.chase.catchNow(s.R.m); continue; } } }
      if(s.t <= 0){ this.searchers.splice(this.searchers.indexOf(s), 1); s.R.m.enter('idle'); this.chaseOver({ R: s.R, c: s.c, a: s.a }, 'hid'); }
    }
  }
  tickStamina(dt){
    const P = this.e.player, sprint = !!(P.keys.ShiftLeft || P.keys.ShiftRight || P.runLatch) && P.moving;
    if(this.chaser && sprint){ this.stamina = Math.max(0, this.stamina - dt/6); } else this.stamina = Math.min(1, this.stamina + dt/8);
    P.sprintBlock = this.stamina <= 0.01;
    if(this.chaser){ const s = Math.round(this.stamina*20); if(s !== this._ls){ this._ls = s; emit(EV.STAMINA, { s: this.stamina }); } }
  }

  /* ---------- events: local reaction, then gs.p2Emit ---------- */
  emitP2(ev, p = {}){
    const G = this.game.G;
    try {
      if(ev === 'sanityDelta') this.game.change('sanity', p.amount || 0);
      else if(ev === 'repDelta') this.game.change('rep', p.amount || 0);
      else if(ev === 'gore') this.gore = p;
      else if(ev === 'chaseWarning'){ AU.sting(); }
      else if(ev === 'lungeStart'){ this.e.shake && this.e.shake(); }
      else if(ev === 'sheriffArrived'){ setTimeout(() => this.endChase('sheriff'), 0); }
      else if(ev === 'lockBroken'){ this.e.world.frontLocked = false; AU.thud(); this.game.log('The lock gives. The door swings in on the chime.', 'DOOR'); }
      else if(ev === 'lockThreatened'){ this.game.toastMsg('⚠ Something is working on the lock. 40 seconds, maybe less.'); }
      else if(ev === 'npcTaken'){ const R = [...this.monsters.values()].find(R => R.hunt); const v = R && R.hunt.v; if(v){ const A = this.e.actors; if(v.actor){ A.remove(v.actor); v.actor = null; } v.state = 'gone'; R.hunt = null; }
        const watched = this.game.camsOpen || this.e.player.pos.z > 2.5; this.game.change('sanity', watched ? -6 : -3); this.game.change('rep', -5);
        this.game.log(`${v ? v.name : 'Someone'} never made it to the car. The horn sounds once, long.`, 'LOT'); }
      else if(ev === 'npcEscaped'){ this.game.change('rep', 5); this.game.change('sanity', 3); }
    } catch(e){ console.warn('p2 local', ev, e && e.message); }
    if(ev === 'death'){ this.caught(p); return; }
    try { this.gs && this.gs.p2Emit(ev, p); } catch(e){ console.warn('p2Emit', ev, e && e.message); }
  }
  caught(p){
    const G = this.game.G; if(G.phase === 'ending') return;
    const gore = this.gore && this.gore.text; const ch = this.chaser; if(ch){ this.chaser = null; }
    if(this.hideInfo) this.exitHide(true);
    emit(EV.CHASE, { on: false }); emit(EV.HIDE, { spot: null });
    this.game.caught({ cause: p.cause || 'caught', archetypeId: p.archetypeId, text: gore || GORE_FALLBACK, implied: !!(this.gore && this.gore.level === 'implied') });
    try { this.gs && this.gs.p2Emit('death', p); } catch(e){ console.warn('p2Emit death', e && e.message); }
  }
  anim(id, name){
    const R = this.monsters.get(id); if(!R || !R.c.actor) return;
    const clip = ANIM[name] || name; const A = this.e.actors, a = R.c.actor;
    if(clip === 'idle' || clip === 'walk'){ A.stopPose(a); return; }
    A.play(a, clip, { once: clip === 'grab' });
  }

  /* ---------- monster tells + cooler door ---------- */
  tickVisuals(dt){
    const cool = this._cool; if(cool && cool.door){ cool.open += (cool.target - cool.open) * Math.min(1, dt*5); cool.door.rotation.y = cool.base + cool.open * cool.deg * Math.PI/180; }
    if(!this.on('monsters')) return;
    const P = this.e.player, fx = this.e.fx; let frost = 0;
    for(const R of this.monsters.values()){
      const a = R.c.actor; if(!a || !a.mon) continue; const n = a.monNodes || (a.monNodes = this.monNodes(a)); const d = Math.hypot(a.root.position.x - P.pos.x, a.root.position.z - P.pos.z);
      if(n.fringe) n.fringe.visible = !!(R.c.resolved && this.chaser && this.chaser.c === R.c);   // chroma-fringe body shell only once it has dropped the disguise (chase)
      if(n.veilInner) n.veilInner.visible = !!R.c.resolved || this.chaser && this.chaser.c === R.c;
      if(n.backlight){ const talking = this.game.panelOpen && this.game.G.cur === R.c; n.backlight.forEach(m => { m.emissiveIntensity = talking ? 1.5 + 1.5*Math.sin(this.t*9) : 0; }); }
      if(n.spark){ const on = !this.e.world.power && Math.sin(this.t*7) > 0.8; n.spark.visible = on; }
      if(a.mon === 'cold-caller' && a.root.position.z < 3) frost = 1;
    }
    if(fx) fx.dvrFrost = frost * 0.8;   // cold-caller inside: frost vignette on every DVR feed
  }
  monNodes(a){
    const n = {}, m = a.model; const mats = [];
    m.traverse(o => { if(o.name === 'tell_fringe') n.fringe = o; else if(o.name === 'veil_inner') n.veilInner = o; else if(o.name === 'tell_spark') n.spark = o;
      if(o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(x => mats.push({ o, x })); });
    n.backlight = mats.filter(({ o, x }) => /tell_phone_backlight/.test(o.name + ' ' + (x.name || ''))).map(({ x }) => x);
    const badge = mats.find(({ x }) => x.name === 'badge_player');
    if(badge){ const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const g = cv.getContext('2d');
      if(this.badgeImg) g.drawImage(this.badgeImg, 0, 0, 512, 128); else { g.fillStyle = '#e8e8e0'; g.fillRect(0, 0, 512, 128); }
      g.fillStyle = '#1a1a1a'; g.font = 'bold 56px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(this.game.PLAYER || '').toUpperCase().slice(0, 12), 256, 70);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; badge.x.map = t; badge.x.needsUpdate = true; }
    return n;
  }
}
