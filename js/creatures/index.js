// Creature system, batch 1 (CREATURES.md §3/§9): registry + seeded plan + concealment state machine + reveal hand-off.
// Counter creatures ride on authored Act I monster customers (their canon tells stay; the plan adds seeded tells).
// Ambient creatures (Barefoot Pilgrim on the Act II lot after dark, Creek Chill at the Act III night-6 pumps) are spawned here.
import * as THREE from 'three';
import { planNight, hash } from './plan.js';
import { RevealKit } from './reveal.js';
export const STATE = { CONCEALED:'concealed', NOTICED:'noticed', DISMISSED:'dismissed', REVEAL:'reveal', AFTERMATH:'aftermath' };
const NO_REVEAL_ZONES = new Set(['church', 'sideRoom', 'side']);
export class Creatures {
  constructor(eng, game){ this.eng = eng; this.game = game; this.types = []; this.tells = { tells:{}, shared:{} }; this.kit = new RevealKit(eng); this.ambient = null; this.plan = null; this._dayKey = null; }
  async load(){ const [c, t] = await Promise.all(['data/creatures.json', 'data/tells.json'].map(u=>fetch(u).then(r=>r.json()))); this.types = c.types; this.tells = t; return this; }
  type(id){ return this.types.find(t=>t.id === id); }
  byCustomer(id){ return this.types.find(t=>(t.place || []).some(p=>p.act === 1 && p.customer === id)); }
  runSeed(night, resumed){ const p = new URLSearchParams(location.search); if(this.eng.testMode && p.get('seed')) return p.get('seed');
    let s = localStorage.getItem('hc.runSeed'); if(!s || (night === 1 && !resumed)){ s = String(Math.floor(Math.random() * 1e9)); localStorage.setItem('hc.runSeed', s); } return s; }
  history(){ try{ return JSON.parse(localStorage.getItem('hc.tellHistory') || '[]'); }catch(e){ return []; } }
  remember(plan){ const h = this.history(); const m = {}; plan.creatures.forEach(c=>m[c.slot] = c.tells); h.unshift(m); try{ localStorage.setItem('hc.tellHistory', JSON.stringify(h.slice(0, 3))); }catch(e){} }
  // called from Game.startNight after the queue is built (story mode, Act I)
  prepareNight(queue, night, { resumed = false, act = 1 } = {}){
    const seed = this.runSeed(night, resumed) + '|n' + night; const slots = [];
    for(const c of queue){ const T = c.isMonster && act === 1 ? this.byCustomer(c.id) : null; if(T) c.creature = { type: T.id, state: STATE.CONCEALED, seen: new Set() }; slots.push({ id: c.id, type: T && T.id, isMonster: c.isMonster, tells: c.tells || [] }); }
    this.plan = planNight(this.types, this.tells, seed, slots, this.history()); this.remember(this.plan);
    for(const p of this.plan.creatures){ const c = queue.find(q=>q.id === p.slot); if(!c) continue; c.creature.tells = p.tells;
      for(const id of p.tells){ const t = this.tells.tells[id]; if(!t || (c.tells || []).some(x=>x.id && x.id.endsWith('-' + id))) continue; // an authored canon tell already covers it (e.g. Curtis Hall's camMissing)
        c.tells.push({ id: c.id + '-cr-' + id, type: 'observe', creature: true, channel: t.channel, redHerring: false, sanityCost: 0, obvious: (t.channel === 'behavior' ? '' : '[' + t.channel.toUpperCase() + '] ') + t.obvious, subtle: (t.channel === 'behavior' ? '' : '[' + t.channel.toUpperCase() + '] ') + t.subtle }); } }
    for(const [id, fp] of Object.entries(this.plan.innocent)){ const c = queue.find(q=>q.id === id); const s = this.tells.shared[fp]; if(c && s && !(c.tells || []).some(t=>t.redHerring)) (c.tells ||= []).push({ id: id + '-fp-' + fp, type: 'observe', redHerring: true, sanityCost: 0, obvious: s.text, subtle: s.text }); }
    return this.plan;
  }
  // Game.decide hook: serving a creature = REVEAL(failed); refusing / calling it in = DISMISSED (it leaves still human)
  onDecide(c, dec){ const cr = c && c.creature; if(!cr) return null; const T = this.type(cr.type);
    if(dec === 'serve'){ cr.state = STATE.REVEAL; cr.trigger = 'failed'; this.kit.play(c.actor, T, 'failed').then(()=>{ cr.state = STATE.AFTERMATH; }); return T; }
    cr.state = STATE.DISMISSED; return null; }
  revealText(T){ const tw = T && T.trueForm && T.trueForm.twist; return ({
    skip: 'You ring it up. He says thank you. He says thank you. He says thank you, and every time his body jumps back a half step, like a needle in a scratched groove, and his neck is longer each time. The tubes die. When they come back, the groove is empty.',
    cameraOnly: 'You ring him up. He goes dark from the edges in, like a burned negative, and then he is not across the counter at all. On the monitor, CAM 2 still shows him. Standing right where he was. Looking up at the lens.',
    waterFollows: 'You ring her up. The puddle under her spreads to your shoes. Her shape goes dark and long, her arms hang lower than arms hang, and the store sounds like it is under the creek. Then the lights die. The floor is dry when they come back.',
    betweenFrames: 'You ring her up. In the round mirror she is already behind the counter with you. At the register she flickers, there and not, like a bad frame, and goes dark. The mirror keeps her a second longer than the room does.'
  })[tw] || 'You ring them up. As they turn to go, their face slides a little to the left, like a bad tracking line. The tubes die. When they come back on, the customer is gone. You don\'t think they left.'; }
  // ---------- ambient creatures ----------
  spawnAmbient(T, from, to, ctx){
    const A = this.eng.actors; const a = A.spawn({ id: 'cr-' + T.id, archetype: 'worker', isMonster: false, name: '', tells: [], _rig: T.id === 'creek-chill' ? 'female-denim' : 'male-trucker' }, new Set());
    a.root.position.set(from[0], 0, from[1]); a.creature = { type: T.id, state: STATE.CONCEALED, seen: new Set(), t: 0, ctx };
    if(to) A.walkTo(a, [to], ()=>{ a.faceYaw = Math.atan2(-(to[0]), -(to[1] - 2)); }); this.ambient = a; return a;
  }
  despawnAmbient(){ const a = this.ambient; this.ambient = null; if(a && a.root.parent) this.eng.actors.remove(a); }
  told(a, id){ const T = this.type(a.creature.type); const t = this.tells.tells[id]; if(!t || a.creature.seen.has(id)) return; a.creature.seen.add(id); a.creature.state = STATE.NOTICED; this.game.toastMsg(t.obvious); }
  inView(pos, max){ const cam = this.eng.camera; const d = cam.position.distanceTo(pos); if(d > max) return false; const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); return f.dot(pos.clone().sub(cam.position).normalize()) > 0.7; }
  ambientReveal(a, trigger){ const T = this.type(a.creature.type); a.creature.state = STATE.REVEAL; a.creature.trigger = trigger;
    const back = a.creature.ctx && a.creature.ctx.home;
    this.kit.play(a, T, trigger).then(()=>{ a.creature.state = STATE.AFTERMATH; if(!a.root.parent) return; a.speed = 0.66; if(back) this.eng.actors.walkTo(a, [back], ()=>this.despawnAmbient()); else this.despawnAmbient(); }); }
  tick(dt){
    this.kit.tick(dt);
    const g = this.game, W = g.weekend, G = g.G || {};
    // Act II: the station lot after dark, Saturday/Sunday (live). The Pilgrim walks up from the tree line toward the pumps.
    const lotNight = W && W.active && !W.a3day && W.zone === 'lot' && (W.minute || 0) >= 18 * 60 && (W.day === 'sat' || W.day === 'sun');
    const act3n6 = !W?.active && G.phase === 'active' && this.eng.act3Active && this.eng.act3Active() && G.night === 6 && (G.clock || 0) >= 60;
    const key = lotNight ? 'a2-' + W.day : act3n6 ? 'a3-6' : null;
    if(key !== this._dayKey){ if(this.ambient) this.despawnAmbient(); this._dayKey = key; this._done = false; }
    if(key && !this.ambient && !this._done){ this._done = true;
      if(lotNight) this.spawnAmbient(this.type('barefoot-pilgrim'), [-15, 24], [-8.5, 14.5], { home: [-16, 26] });
      else this.spawnAmbient(this.type('creek-chill'), [9.5, 22.5], [7.6, 13.6], { home: [12, 26] }); }
    const a = this.ambient; if(!a || !a.creature || !a.root.parent) return;
    const cr = a.creature; if(cr.state === STATE.REVEAL || cr.state === STATE.AFTERMATH) return;
    cr.t += dt; const pos = a.root.position, me = this.eng.player.pos, d = Math.hypot(me.x - pos.x, me.z - pos.z); const T = this.type(cr.type);
    const head = new THREE.Vector3(pos.x, 1.5, pos.z);
    if(cr.type === 'creek-chill' && Math.random() < dt * 0.7){ this.eng.actors.breath(new THREE.Vector3(pos.x, 1.55, pos.z), new THREE.Vector3(0, 0.2, 1).normalize()); }
    if(this.inView(head, 9)){ cr.watch = (cr.watch || 0) + dt; if(cr.watch > 1.2) this.told(a, T.signature.tell); if(cr.watch > 4 && T.pool[0]) this.told(a, T.pool[0].tell); }
    const zone = W && W.zone; if(NO_REVEAL_ZONES.has(zone)) return; // charter: never in the church
    if(T.attack && d < T.attack.m) return this.ambientReveal(a, 'attack');
    const boldSec = (T.boldAfterMin || 60) * (this.eng.testMode ? 0.05 : 1); // real seconds in view (test mode: fast)
    if((cr.watch || 0) > boldSec && !cr.bold){ cr.bold = true; this.eng.actors.walkTo(a, [[me.x * 0.6 + pos.x * 0.4, me.z * 0.6 + pos.z * 0.4]], ()=>this.ambientReveal(a, 'bold')); }
  }
}
