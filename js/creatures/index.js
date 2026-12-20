// Creature system, batch 1 (CREATURES.md §3/§9): registry + seeded plan + concealment state machine + reveal hand-off.
// Counter creatures ride on authored Act I monster customers (their canon tells stay; the plan adds seeded tells).
// Ambient creatures (Barefoot Pilgrim on the Act II lot after dark, Creek Chill at the Act III night-6 pumps) are spawned here.
import * as THREE from 'three';
import { planNight, hash } from './plan.js';
import { RevealKit } from './reveal.js';
import { TownAccusations } from './accuse.js';
import { ACT1_MAP, ARCH_MAP, ENDLESS_POOL, GALLERY, boldMinutes } from './roster.js';
const ACTS_DEBT = (g)=>{ try{ const s = g.act3 && g.act3.st && g.act3.st(); return (s && s.debt) || 0; }catch(e){ return 0; } };
import { hash as rhash } from './plan.js';
export const STATE = { CONCEALED:'concealed', NOTICED:'noticed', DISMISSED:'dismissed', REVEAL:'reveal', AFTERMATH:'aftermath' };
const NO_REVEAL_ZONES = new Set(['church', 'sideRoom', 'side']);
export class Creatures {
  constructor(eng, game){ this.eng = eng; this.game = game; this.types = []; this.tells = { tells:{}, shared:{} }; this.kit = new RevealKit(eng); this.accuse = new TownAccusations(this); this.ambient = null; this.plan = null; this._dayKey = null; }
  async load(){ const [c, t] = await Promise.all(['data/creatures.json', 'data/tells.json'].map(u=>fetch(u).then(r=>r.json()))); this.types = c.types; this.tells = t; return this; }
  type(id){ return this.types.find(t=>t.id === id); }
  byCustomer(id){ return this.types.find(t=>(t.place || []).some(p=>p.act === 1 && p.customer === id)); }
  // batch 2: which type an Act I / Endless monster customer is
  typeForCustomer(c, { endless = false, night = 1 } = {}){
    if(!c || !c.isMonster) return null;
    if(!endless && ACT1_MAP[c.id]) return this.type(ACT1_MAP[c.id]);
    const direct = this.byCustomer(c.id); if(direct && !endless) return direct;
    const arch = c.p2Arch || c.archetype; if(ARCH_MAP[arch]) return this.type(ARCH_MAP[arch]);
    const pool = ENDLESS_POOL.filter(id=>{ const T = this.type(id); return T && (T.firstNight || 1) <= Math.max(1, ((night - 1) % 5) + 1) + 3; });
    return this.type(pool[rhash(String(c.id)) % pool.length]);
  }
  runSeed(night, resumed){ const p = new URLSearchParams(location.search); if(this.eng.testMode && p.get('seed')) return p.get('seed');
    let s = localStorage.getItem('hc.runSeed'); if(!s || (night === 1 && !resumed)){ s = String(Math.floor(Math.random() * 1e9)); localStorage.setItem('hc.runSeed', s); } return s; }
  history(){ try{ return JSON.parse(localStorage.getItem('hc.tellHistory') || '[]'); }catch(e){ return []; } }
  remember(plan){ const h = this.history(); const m = {}; plan.creatures.forEach(c=>m[c.slot] = c.tells); h.unshift(m); try{ localStorage.setItem('hc.tellHistory', JSON.stringify(h.slice(0, 3))); }catch(e){} }
  // called from Game.startNight after the queue is built (story mode, Act I)
  prepareNight(queue, night, { resumed = false, act = 1, endless = false } = {}){
    const seed = this.runSeed(night, resumed) + '|n' + night + (endless ? '|e' : ''); const slots = [];
    for(const c of queue){ const T = c.isMonster && (act === 1 || endless) ? this.typeForCustomer(c, { endless, night }) : null;
      if(T){ if(!c.creature || c.creature.type !== T.id) c.creature = { type: T.id, state: STATE.CONCEALED, seen: new Set() }; }
      else if(c.creature && !c.creature.keep) delete c.creature;
      slots.push({ id: c.id, type: T && T.id, isMonster: c.isMonster, tells: c.tells || [] }); }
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
    betweenFrames: 'You ring her up. In the round mirror she is already behind the counter with you. At the register she flickers, there and not, like a bad frame, and goes dark. The mirror keeps her a second longer than the room does.',
    faceSmear: 'You ring them up. The face slides sideways like wet paper, stretching into the person you know, and then past them. The tubes die. When they come back, the counter is empty.',
    faceLag: 'You ring it up. It wears your face, half a second behind, still finishing the smile you already finished. On the monitor it is still standing at the register.',
    headCounter: 'You ring her up. She turns to go, and her head stays facing you, smiling, while her body walks the other way. The smile is wider than a mouth.',
    countingFingers: 'You ring him up. His fingers keep moving over the counter, counting nothing, and the whisper of numbers goes on after his mouth stops. The tubes die.',
    inkRuns: 'You ring her up. Ink runs out of her sleeves onto the counter and the receipt curls blank. The tubes die. The log has a line in it you did not write.',
    coinsFall: 'You ring him up. Coins fall out of his cuffs, one after another, and none of them makes a sound when it lands. The tubes die.',
    snapCloser: 'You look down to count the change. When you look up it is close enough to touch, and you never saw it move. The tubes die.',
    mouthLoop: 'You ring her up. Her mouth keeps shaping the same word after the sound has stopped, a beat behind itself. The tubes die.',
    blueRecoil: 'You ring it up. It leans toward you and stops short, like it met glass, and draws back toward the door. What the Hollow makes does not like the blue.',
    looseSkin: 'You ring her up. The skin of her face hangs loose, a half inch lower than the face under it, and slips. The tubes die.',
    stillSnap: 'You ring him up. He has not moved all night. Then, in one frame, he is two steps closer, and still again. The tubes die.',
    personShadow: 'You ring them up. Under the dog on the floor, the shadow is not a dog. It stands up like a person. The tubes die.',
    sepia: 'You ring him up. The color drains out of him to old sepia, and the clock on the monitor reads a year that ended a long time ago. The tubes die.',
    nameVoice: 'You ring it up. It says your name in your own voice, the way you say it to yourself. The tubes die.',
    walkBackwards: 'You ring him up. He walks out backwards, face still toward you, knees bending the wrong way. The door swings shut.',
    shadowStands: 'You ring him up. His body sinks into the shadow on the floor, and the shadow stands up where he was. The tubes die.',
    nameScrawl: 'You ring her up. Your own name writes itself across her face, letter by letter, and the caption box types it too. The tubes die.',
    threeInFog: 'You ring it up. Behind it, out past the glass, three small shapes stand in the fog, singing one note that pulls every sound in the store down low.',
    patchworkFace: 'You ring her up. Her face is made of other faces, a little of everybody in town, and none of them her. The tubes die.',
    keepsEating: 'You ring him up. He keeps eating while his jaw drops lower than a jaw drops, and keeps eating while the tubes die.',
    outNoDoor: 'Out on the lot, the car door never opens. Something gets out of the car anyway, and it is between you and the lights.',
    wetLegs: 'It turns, and its legs are wet-black to the knee. The tracks behind it start walking back toward the creek on their own.',
    frost: 'The cold comes off her all at once. Frost feathers across the glass, and her breath keeps coming, white and thick.',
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
  // ---------- batch 2: escalation for counter creatures (bold timer, §3) ----------
  counterEscalation(dt){
    const g = this.game, G = g.G || {}; const c = G.cur;
    if(!c || !c.creature || !c.actor || G.phase !== 'active' || c.state !== 'counter') return;
    const cr = c.creature; if(cr.state !== STATE.CONCEALED && cr.state !== STATE.NOTICED) return;
    if(c.found && c.found.size && cr.state === STATE.CONCEALED) cr.state = STATE.NOTICED;
    cr.view = (cr.view || 0) + dt;
    const T = this.type(cr.type); if(!T) return;
    const limit = boldMinutes(T, G.night || 1, ACTS_DEBT(g)) * (this.eng.testMode && this.fastEscalation ? 0.08 : 1.0); // seconds at the counter (QA can set creatures.fastEscalation)
    if(cr.view > limit && !cr.bold){ cr.bold = true; cr.state = STATE.REVEAL; cr.trigger = 'bold';
      this.kit.play(c.actor, T, 'bold').then(()=>{ cr.state = STATE.AFTERMATH; });
      try{ g.log(T.name + ': it stopped waiting to be found out.', 'CREATURE'); g.toastMsg('It stops pretending. ' + T.name + '.'); }catch(e){}
    }
  }
  // ---------- batch 2: test gallery (?test&creature=<id>) ----------
  galleryWanted(){ if(!this.eng.testMode) return null; const id = new URLSearchParams(location.search).get('creature'); return id && this.type(id) ? id : null; }
  spawnGallery(id){
    const T = this.type(id); const A = this.eng.actors;
    const a = A.spawn({ id: 'cr-gallery-' + id, archetype: 'worker', isMonster: false, name: T.name, tells: [], _rig: GALLERY.rigs[id] || 'male-hoodie' }, new Set());
    a.root.position.set(GALLERY.from[0], 0, GALLERY.from[1]); a.creature = { type: id, state: STATE.CONCEALED, seen: new Set(), t: 0, gallery: true, ctx: { home: GALLERY.home } };
    A.walkTo(a, [GALLERY.to], ()=>{ a.faceYaw = Math.atan2(-(GALLERY.to[0]), -(GALLERY.to[1] - 2)); });
    if(id === 'yard-dog') this.addDog(a);
    this.gallery = a; return a;
  }
  // Yard Dog: one small low-poly dog built from primitives (no new assets), walking beside its person
  addDog(a){
    const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.7), m); body.position.y = 0.42; g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.26), m); head.position.set(0, 0.6, 0.44); g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.14), m); snout.position.set(0, 0.56, 0.62); g.add(snout);
    for(const [x, z] of [[-0.09, 0.24], [0.09, 0.24], [-0.09, -0.24], [0.09, -0.24]]){ const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.07), m); l.position.set(x, 0.15, z); g.add(l); }
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.3), m); tail.position.set(0, 0.55, -0.45); tail.rotation.x = 0.6; g.add(tail);
    a.root.add(g); g.position.set(0.75, 0, 0.1); a.dog = g; return g;
  }
  tick(dt){
    this.kit.tick(dt);
    try{ this.counterEscalation(dt); }catch(e){ if(!this._escWarn){ this._escWarn = true; console.warn('creature escalation', e && e.message); } }
    try{ if(this.accuse) this.accuse.tick(dt); }catch(e){ if(!this._accWarn){ this._accWarn = true; console.warn('accuse', e && e.message); } }
    const g = this.game, W = g.weekend, G = g.G || {};
    // test gallery: replaces the scheduled ambient creature while ?creature= is set
    const gal = this.galleryWanted();
    if(gal){ const onLot = G.phase === 'active' && !(W && W.active);
      if(!onLot){ if(this.gallery){ const x = this.gallery; this.gallery = null; if(x.root.parent) this.eng.actors.remove(x); } return; }
      if(!this.gallery || !this.gallery.root.parent){ if(this.ambient) this.despawnAmbient(); this.spawnGallery(gal); }
      return this.tickAmbientActor(this.gallery, dt); }
    // Act II: the station lot after dark, Saturday/Sunday (live). The Pilgrim walks up from the tree line toward the pumps.
    const lotNight = W && W.active && !W.a3day && W.zone === 'lot' && (W.minute || 0) >= 18 * 60 && (W.day === 'sat' || W.day === 'sun');
    const act3n6 = !W?.active && G.phase === 'active' && this.eng.act3Active && this.eng.act3Active() && G.night === 6 && (G.clock || 0) >= 60;
    const key = lotNight ? 'a2-' + W.day : act3n6 ? 'a3-6' : null;
    if(key !== this._dayKey){ if(this.ambient) this.despawnAmbient(); this._dayKey = key; this._done = false; }
    if(key && !this.ambient && !this._done){ this._done = true;
      if(lotNight) this.spawnAmbient(this.type('barefoot-pilgrim'), [-15, 24], [-8.5, 14.5], { home: [-16, 26] });
      else this.spawnAmbient(this.type('creek-chill'), [9.5, 22.5], [7.6, 13.6], { home: [12, 26] }); }
    this.tickAmbientActor(this.ambient, dt);
  }
  tickAmbientActor(a, dt){
    if(!a || !a.creature || !a.root.parent) return;
    const cr = a.creature; if(cr.state === STATE.REVEAL || cr.state === STATE.AFTERMATH) return;
    cr.t += dt; const pos = a.root.position, me = this.eng.player.pos, d = Math.hypot(me.x - pos.x, me.z - pos.z); const T = this.type(cr.type); if(!T) return;
    const head = new THREE.Vector3(pos.x, 1.5, pos.z);
    if((cr.type === 'creek-chill') && Math.random() < dt * 0.7){ this.eng.actors.breath(new THREE.Vector3(pos.x, 1.55, pos.z), new THREE.Vector3(0, 0.2, 1).normalize()); }
    if(a.dog){ const me2 = this.eng.player.pos; a.dog.rotation.y = Math.atan2(me2.x - pos.x, me2.z - pos.z) - a.root.rotation.y; }
    if(this.inView(head, 9)){ cr.watch = (cr.watch || 0) + dt; if(cr.watch > 1.2 && T.signature) this.told(a, T.signature.tell); if(cr.watch > 4 && T.pool && T.pool[0]) this.told(a, T.pool[0].tell); }
    const W = this.game.weekend; const zone = W && W.zone; if(NO_REVEAL_ZONES.has(zone)) return; // charter: never in the church
    if(T.attack && d < T.attack.m) return this.ambientReveal(a, 'attack');
    const boldSec = boldMinutes(T, (this.game.G && this.game.G.night) || 1, 0) * (this.eng.testMode ? 0.05 : 1); // escalation: seconds in view (test mode: fast)
    if((cr.watch || 0) > boldSec && !cr.bold){ cr.bold = true; this.eng.actors.walkTo(a, [[me.x * 0.6 + pos.x * 0.4, me.z * 0.6 + pos.z * 0.4]], ()=>this.ambientReveal(a, 'bold')); }
  }
}
