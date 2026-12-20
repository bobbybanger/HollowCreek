// Act II M3/M4: named townsfolk on Main Street and in Miss Dess's diner (n.zone, default 'main'). Seated NPCs (n.sit) hold a
// sit_idle pose on a bench or stool, have no body and do not turn. Data: data/town-npcs.json.
// Each NPC is a CC0 chars2k rig dressed by an identity card, present during its window (minutes from Saturday 00:00),
// standing on its spot. Arrivals and departures walk a short straight polyline that stays clear of the street props.
// Talk = USE: caption lines (tap to advance), at most one two-button choice, flags into Ledger.d.act2.town.
import * as THREE from 'three';
import { ID } from '../identity.js';
import { MX } from './mainstreet.js';
import { DX } from './diner.js';
import { CX } from './church.js';
import { CRX } from './creek.js';
import { BERNIE_ID } from '../bernie.js';

const ORIGIN = { main: MX, diner: DX, church: CX, creek: CRX, house: 120 };
const zoneOf = (n) => n.zone || 'main';

const hex = (v) => typeof v === 'string' && v[0] === '#' ? parseInt(v.slice(1), 16) : v;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export function blankTown(){
  return { seen: {}, metBoone: false, tylerAsked: false, envelope: false, spareTag: false, salt: false, metAndre: false, beats: {}, bossServed: false };
}

export class TownNPCs {
  constructor(wk){
    this.wk = wk; this.eng = wk.eng; this.game = wk.game;
    this.data = null; this.live = new Map(); this.talking = false; this.lastMinute = null;
  }
  async load(){
    if (this.data) return;
    try {
      const r = await fetch('data/town-npcs.json');
      if (r.ok) this.data = await r.json();
    } catch (e) { /* the street still stands without them */ }
    if (!this.data) this.data = { npcs: [], radios: {}, beats: [] };
    for (const n of this.data.npcs){
      if (n.bernie){ ID['town-' + n.id] = BERNIE_ID; continue; }
      if (n.cardFrom && ID[n.cardFrom]){ ID['town-' + n.id] = Object.assign({}, ID[n.cardFrom], n.card || {}); continue; }
      const card = {};
      for (const [k, v] of Object.entries(n.card || {})) card[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, hex(b)])) : hex(v);
      ID['town-' + n.id] = card;
    }
  }
  // Saturday's town facts live on act2.town; Sunday keeps its own (act2.sunday.town) so a Sunday replay starts clean
  town(){
    const a = this.wk.act(); if (!a) return blankTown();
    const d = this.wk.day;
    const host = d === 'sun' && a.sunday ? a.sunday : d === 'mon' && a.monday ? a.monday : a;
    if (!host.town) host.town = blankTown();
    for (const [k, v] of Object.entries(blankTown())) if (host.town[k] === undefined) host.town[k] = v;
    return host.town;
  }
  setF(k){
    if (!k) return;
    const a = this.wk.act();
    if (k.startsWith('flags.')){ if (a && a.flags) a.flags[k.slice(6)] = true; }
    else this.town()[k] = true;
  }
  flag(name){
    if (!name) return true;
    if (name.includes('&')) return name.split('&').every(p => this.flag(p.trim()));
    const neg = name[0] === '!'; const k = neg ? name.slice(1) : name;
    const a = this.wk.act() || {}; const t = this.town();
    const sat = a.town || {};
    const v = !!(t[k] || sat[k] || (a.flags && a.flags[k]) || a[k]);
    return neg ? !v : v;
  }
  def(id){ return this.data && this.data.npcs.find(n => n.id === id); }
  // n.day: 'sat' (default), 'sun' or 'both'; n.hideIf: a flag that sends them home for good
  present(n, m){
    const d = n.day || 'sat';
    if (d !== 'both' && d !== this.wk.day) return false;
    if (n.hideIf && this.flag(n.hideIf)) return false;
    return m >= n.window[0] && m < n.window[1];
  }
  ox(n){ return ORIGIN[zoneOf(n)] ?? MX; }
  pos(p, y = 0, n){ return new THREE.Vector3((n ? this.ox(n) : MX) + p[0], y, p[1]); }
  zphys(n){ const o = this.wk.zoneObj ? this.wk.zoneObj(zoneOf(n)) : this.wk.main; return o && o.phys; }
  yawOf(n){
    if (n.face){ const dx = n.face[0] - n.spot[0], dz = n.face[1] - n.spot[1]; return Math.atan2(dx, dz); }
    return n.yaw || 0;
  }

  // keep who is on the street in step with the clock; instant = entering the zone (no walk-ins, no walk-offs)
  sync(minute, instant){
    if (!this.data) return;
    const inMain = this.wk.zone === 'main' && this.wk.active;
    for (const n of this.data.npcs){
      const here = this.wk.active && this.wk.zone === zoneOf(n);
      const want = here && this.present(n, minute);
      const a = this.live.get(n.id);
      // seated regulars are already in their seats when you come in; nobody pops into a booth. Out on the church grounds a
      // seated arrival (Mother Ruth's chair, Earl at the table) settles in while you're well away from the spot.
      const far = (k) => (this.wk.zone === 'church' || this.wk.zone === 'creek' || this.wk.zone === 'house') && Math.hypot(this.eng.player.pos.x - this.ox(n) - n.spot[0], this.eng.player.pos.z - n.spot[1]) > k;
      if (want && !a && n.sit && !instant && far(8)) this.spawn(n, false);
      else if (want && !a && n.sit && !instant){ /* wait until you look away */ }
      else if (want && !a){
        const walkIn = !instant && n.arrive && this.lastMinute != null && this.lastMinute < n.window[0];
        this.spawn(n, walkIn);
      } else if (!want && a && !a.leaving){
        if (!here || instant) this.despawn(n.id);
        else if (n.sit && far(9)) this.despawn(n.id);
        else if (n.sit){ /* a seated regular finishes their plate: they are gone the next time you come in */ }
        else this.leave(n, a);
      }
    }
    this.syncCars(minute, instant);
    if (inMain && this.wk.day === 'sat') this.beats(minute, instant);
    this.lastMinute = minute;
  }
  syncCars(minute, instant){
    const ms = this.wk.main; if (!ms) return;
    const C = ms.cars.patrol; if (!C) return;
    const here = minute < 600 && this.wk.day === 'sat';
    if (here && !C.driving){ this.parkPatrol(true); }
    else if (!here && !C.driving && C.g.visible && (instant || this.wk.zone !== 'main')) this.parkPatrol(false);
  }
  parkPatrol(on){
    const ms = this.wk.main, C = ms.cars.patrol; if (!C) return;
    C.g.visible = on; C.driving = false;
    C.g.position.set(C.home.x, 0, C.home.z);
    const i = ms.colliders.indexOf(C.col);
    if (on && i < 0) ms.colliders.push(C.col);
    if (!on && i >= 0) ms.colliders.splice(i, 1);
  }
  driveOff(){
    const ms = this.wk.main, C = ms.cars.patrol; if (!C || !C.g.visible) return;
    const i = ms.colliders.indexOf(C.col); if (i >= 0) ms.colliders.splice(i, 1);
    C.driving = true; C.v = 0;
  }
  beats(minute, instant){
    const t = this.town();
    for (const b of (this.data.beats || [])){
      if (t.beats[b.id] || minute < b.time) continue;
      t.beats[b.id] = true;
      // arriving after the fact: the beat already happened, no caption
      if (!instant && this.lastMinute != null && this.lastMinute < b.time && minute - b.time < 20) this.game.toastMsg(b.text);
    }
  }

  spawn(n, walkIn){
    const A = this.eng.actors;
    if (!A.base2k || !A.base2k[n.rig]) return null;
    const a = A.spawn({ id: 'town-' + n.id, archetype: 'regular', isMonster: false, name: n.name, tells: [], _rig: n.rig }, new Set());
    a.noClip = true; a.root.userData.act2Keep = true; a.path = []; a.legs = null;
    // the circle body belongs to the zone, not the station
    if (A.phys && a.body) A.phys.remove(a.body);
    if (n.sit){ a.body = null; }
    else { const zp = this.wk.physFor(zoneOf(n)); if (a.body) zp.add(a.body); }
    a.town = n; a.homeYaw = this.yawOf(n); a.baseY = n.y || 0; a.seated = !!n.sit;
    const start = walkIn ? this.pos(n.arrive, 0, n) : this.pos(n.spot, a.baseY, n);
    a.root.position.copy(start); a.root.position.y = walkIn ? 0 : a.baseY;
    a.faceYaw = a.homeYaw; a.root.rotation.y = a.homeYaw;
    if (a.body){ a.body.x = start.x; a.body.z = start.z; }
    // shift props from the station rigs (cigarette, phone, carton) don't belong on Main Street
    a.model.traverse(o => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      if (ms.some(m => m && /^(cig|ember|phone|phone_screen|cardboard)$/.test(m.name || '')) || /prop_|cardboard/i.test(o.name || '')) o.visible = false; });
    if (n.prop === 'cup') this.giveCup(a);
    if (n.pose && A.play(a, n.pose)){ a.pw = 1; if (a.poseAct) a.poseAct.weight = 1; if (a.walk) a.walk.weight = 0; if (a.idle) a.idle.weight = 0; if (a.poseAct && n.poseT != null) a.poseAct.time = n.poseT; }
    // low preset: no sun shadow map work for the town (spec §10); the street has no casters either
    if (this.eng.settings && this.eng.settings.quality === 'low') a.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
    if (walkIn) a.route = this.routeIn(n);
    this.live.set(n.id, a);
    return a;
  }
  routeIn(n){
    if (n.id === 'tyler') return [[-0.8, 44], [-0.8, 9.0], [-4.5, 9.0], n.spot];
    return [n.spot];
  }
  leave(n, a){
    a.leaving = true;
    const L = n.leave || {};
    if (L.kind === 'car'){
      // down off the stoop, round the back of the cruiser to the driver's door (car-left is the street side)
      a.route = [[-4.6, 11.0], [-4.6, 10.2], [-0.85, 10.2], [-0.85, 12.3]];
      a.onDone = () => { this.despawn(n.id); this.driveOff(); };
    } else if (n.id === 'tyler'){
      a.route = [[-4.5, 9.0], [-0.8, 9.0], [-0.8, 47]];
      a.onDone = () => this.despawn(n.id);
    } else {
      a.route = [L.to || n.spot];
      a.onDone = () => this.despawn(n.id);
    }
  }
  despawn(id){
    const a = this.live.get(id); if (!a) return;
    const zp = this.zphys(a.town || {}); if (zp && a.body) zp.remove(a.body);
    this.eng.actors.remove(a);
    this.live.delete(id);
  }
  clear(){ for (const id of [...this.live.keys()]) this.despawn(id); }

  giveCup(a){
    const A = this.eng.actors;
    const hand = A.findBone(a.model, /^hand_r$/) || A.findBone(a.model, /hand.?r/i);
    const cup = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.11, 12), new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.8 }));
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.012, 12), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.5 }));
    lid.position.y = 0.058;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0425, 0.039, 0.035, 12), new THREE.MeshStandardMaterial({ color: 0x8a5a2a, roughness: 0.9 }));
    cup.add(body, lid, band);
    if (hand){
      hand.add(cup);
      a.model.updateMatrixWorld(true);
      const s = new THREE.Vector3(); hand.getWorldScale(s);
      cup.scale.setScalar(1 / Math.max(1e-4, s.x));
      // in the palm: a little forward of the wrist, upright-ish against the hand roll
      const off = new THREE.Vector3(0, 0.085, 0.04).divideScalar(Math.max(1e-4, s.x));
      cup.position.copy(off);
      cup.rotation.set(-0.15, 0, 0.1);
    } else { cup.position.set(0.24, 0.95, 0.12); a.root.add(cup); }
    a.cup = cup;
  }

  update(dt){
    const p = this.eng.player.pos;
    for (const a of this.live.values()){
      let moving = false;
      if (a.seated){ a.root.position.y = a.baseY; a.root.rotation.y = a.homeYaw; continue; }
      const OX = this.ox(a.town);
      if (a.route && a.route.length){
        const t = a.route[0]; const gx = OX + t[0], gz = t[1];
        const P = a.root.position, dx = gx - P.x, dz = gz - P.z, d = Math.hypot(dx, dz);
        const blocked = Math.hypot(p.x - P.x, p.z - P.z) < 0.62 && ((p.x - P.x) * dx + (p.z - P.z) * dz) > 0;
        if (d < 0.08){ a.route.shift(); if (!a.route.length){ if (a.onDone){ const f = a.onDone; a.onDone = null; f(); continue; } a.faceYaw = a.homeYaw; } }
        else if (!blocked){
          const last = a.route.length === 1, sp = last ? Math.max(0.45, Math.min(1.25, d / 0.6 * 1.25)) : 1.25; // ease into the last waypoint
          const step = Math.min(d, sp * dt); a._sp = sp;
          P.x += dx / d * step; P.z += dz / d * step;
          a.faceYaw = Math.atan2(dx, dz); moving = true;
        }
        // stepping down off a stoop / porch
        const onSpot = Math.hypot(P.x - (OX + a.town.spot[0]), P.z - a.town.spot[1]) < 0.3;
        a.root.position.y = onSpot ? a.baseY : Math.max(0, a.root.position.y - dt * 0.8);
      } else if (this.talking === a){
        a.faceYaw = Math.atan2(p.x - a.root.position.x, p.z - a.root.position.z);
        a.root.position.y = a.baseY;
      } else { a.faceYaw = a.homeYaw; a.root.position.y = a.baseY; }
      // turn with a capped angular speed (CHARACTER-FIXES §3): 4 rad/s walking, 2.5 rad/s standing; yaw kept in -PI..PI
      const dy = wrapPi(a.faceYaw - a.root.rotation.y), cap = (moving ? 4.0 : 2.5) * dt;
      a.root.rotation.y = wrapPi(a.root.rotation.y + Math.sign(dy) * Math.min(Math.abs(dy), Math.abs(dy) * Math.min(1, dt * 6) + 0.0001, cap));
      if (a.body){ a.body.x = a.root.position.x; a.body.z = a.root.position.z; }
      a.townTalking = this.talking === a;   // LIFELIKE: nods + small hand gestures while talking to the player
      if (a.walk && a.idle){ const k = 1 - Math.exp(-dt / 0.07); a.mv = (a.mv || 0) + ((moving ? 1 : 0) - (a.mv || 0)) * k; // ~0.2 s crossfade
        a.walk.weight = a.mv; a.idle.weight = 1 - a.mv; a.vel = moving ? (a._sp || 1.25) : 0;
        if (a.clipSpeed) a.walk.timeScale = Math.max(0.6, Math.min(1.6, (a._sp || 1.25) / a.clipSpeed)); }
    }
    // Boone's cruiser pulls out and goes north, out of sight past the trees
    const C = this.wk.main && this.wk.main.cars.patrol;
    if (C && C.driving){
      C.v = Math.min(9, (C.v || 0) + dt * 3.2);
      const g = C.g.position;
      const lane = MX - 1.75; g.x += Math.sign(lane - g.x) * Math.min(Math.abs(lane - g.x), 0.45 * dt * Math.min(1, C.v / 3));
      g.z += C.v * dt;
      if (g.z > 63){ C.g.visible = false; C.driving = false; }
    }
  }

  // ---------- talk ----------
  pick(n){
    const t = this.town(), m = this.wk.minute;
    return (n.talk || []).find(l => (l.after == null || m >= l.after) && (l.before == null || m < l.before) && this.flag(l.req) && !(l.once && t.seen[n.id + ':' + l.id]));
  }
  async talk(id){
    const n = this.def(id), a = this.live.get(id);
    if (!n || !a || this.talking || a.leaving) return;
    const line = this.pick(n); if (!line) return;
    const t = this.town();
    this.talking = a;
    try {
      const hx = line.h && this.wk.hist ? this.wk.hist(line.h) : null;
      for (const s of (hx ? [hx] : line.say) || []) await this.say(n.name, s);
      let picked = -1;
      if (line.ask) picked = await this.choose(line.ask.opts);
      if (line.pick && picked >= 0){
        const P = line.pick[picked] || {};
        for (const s of P.say || []) await this.say(n.name, s);
        if (P.set) this.setF(P.set);
        if (P.give) this.give(P.give);
      } else {
        for (const s of line.then || []) await this.say(n.name, s);
      }
      for (const v of line.variants || []) if (this.flag(v.req)) await this.say(n.name, v.say);
      if (line.set) this.setF(line.set);
      if (line.give) this.give(line.give);
      if (line.once) t.seen[n.id + ':' + line.id] = true;
      if (line.log) this.game.log(line.log, 'TOWN');
      if (n.id === 'boone' && line.id === 'd1') this.game.log('Boone asked if anything was worth writing down. He didn\'t write anything.', 'TOWN');
    } finally {
      this.talking = false;
      this.wk.save();
    }
  }
  say(who, text){ return this.game.say(who, text, { wait: true }); }
  choose(opts){
    const box = document.getElementById('dlg-choices'), dlg = document.getElementById('dialogue');
    if (!box || !opts || !opts.length) return Promise.resolve(0);
    if (this.eng.testMode && window.__townPick != null){ const p = window.__townPick; const i = Array.isArray(p) ? (p.length ? p.shift() : null) : p; if (i != null) return Promise.resolve(Math.max(0, Math.min(opts.length - 1, i | 0))); }
    return new Promise(res => {
      clearTimeout(this.game.dlgHide);
      dlg.hidden = false; dlg.classList.add('choosing'); document.body.classList.add('town-choosing');
      box.innerHTML = opts.map((o, i) => '<button type="button" class="btn dlg-choice" data-i="' + i + '"><span>' + (i + 1) + '</span> ' + esc(o) + '</button>').join('');
      box.hidden = false;
      this.eng.setControl(false, true);
      const done = (i) => {
        box.hidden = true; box.innerHTML = ''; dlg.classList.remove('choosing'); dlg.hidden = true; document.body.classList.remove('town-choosing');
        removeEventListener('keydown', key, true); clearTimeout(pend);
        this.eng.setControl(true);
        res(i);
      };
      // 1-4 / numpad pick; nothing can be accepted in the first 200 ms (a press then is buffered and applied at 200 ms)
      const t0 = performance.now(); let pend = null;
      const pick = (i) => { const w = 200 - (performance.now() - t0); if (w > 0){ clearTimeout(pend); pend = setTimeout(() => done(i), w); } else done(i); };
      const key = (e) => { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code) >= 0 ? ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code) : ['Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(e.code); if (i >= 0 && i < opts.length){ e.preventDefault(); e.stopPropagation(); pick(i); } };
      addEventListener('keydown', key, true);
      box.querySelectorAll('button').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); pick(+b.dataset.i); }));
      this._choose = done;
    });
  }
  give(item){
    const t = this.town(), a = this.wk.act();
    const name = ((a && a.playerName) || this.game.PLAYER || 'CLERK').toUpperCase();
    if (item === 'envelope'){
      t.envelope = true; t.spareTag = true;
      this.game.log('Loretta handed over an envelope. Inside: a spare name tag you did not order.', 'TOWN');
      setTimeout(() => this.game.sheet('ENVELOPE', '<p><b>ROUTE 9 GAS-N-GO — ATTN: ' + esc(name) + '</b><br>No return address. Postmarked FRI OCT 28 2005, HOLLOW CREEK GA.</p>'
        + '<p>Inside: one name tag, the plastic kind the company sends. <b>' + esc(name) + '</b>, spelled right.</p><p>You did not order a spare.</p>'), 60);
    } else if (item === 'salt'){
      t.salt = true;
      this.game.toastMsg('A round box of table salt. 39¢.');
      this.game.log('June Bug sold you salt. "Back door. Not the front."', 'TOWN');
    } else if (this.wk.giveItem) this.wk.giveItem(item);
  }
  radio(id){
    const r = this.data && this.data.radios && this.data.radios[id]; if (!r) return;
    this.game.say(r.label, r.text, { radio: true });
  }
}
function wrapPi(x){ x = (x + Math.PI) % (Math.PI * 2); if (x < 0) x += Math.PI * 2; return x - Math.PI; }
