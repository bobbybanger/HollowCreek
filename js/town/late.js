// Act II M6/M7: Sunday night (the creek trail and the 1847 foundation), Halloween Monday, and the Thin Point.
// Installed onto Weekend.prototype so weekend.js keeps its zone plumbing and this file holds the late-act story.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';
import { Audio as AU } from '../audio.js';
import { Radio } from '../radio.js';
import { CRX } from './creek.js';
import { fmtMinute } from './schedule.js';

export const MONDAY_LIVE = false;   // M6 ships with the Halloween card; M7 turns Monday on

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OX = 120, OZ = 40;

// ---------- words ----------
const T = {
  creekIntro: 'The trail lets you out above the water. Frost on everything, white as a sheet pulled tight, except one place: a long low rectangle of fieldstone where the ground is dark and soft and the frost will not go. Fog comes off the creek and goes back in. Comes off, goes back.',
  foundation: [
    '<p>Fieldstone, laid in courses by people who knew how. A doorsill at the east end, worn hollow in the middle by feet. A chimney stump at the back corner, black on the inside a hundred and fifty years later.</p>',
    '<p>Inside the walls the ground is warm. Not warm like sun. Warm like a hand that just let go of yours.</p>',
    '<p>Along the back wall, where the last benches would have stood, the dirt is bare in small patches the frost will not take. You count them. You count them again. <b>Eleven</b> both times.</p>',
    '<p class="dim">A square nail in the sill, fire-blackened, bent where it held. You leave it where it is.</p>'
  ].join(''),
  creekLook: 'Black water, quick and shallow, talking over stones. Downstream it goes on talking after you stop being able to see it. You notice you have been holding your breath to hear it better.',
  mouthsFirst: 'In the puddle at your feet, something looks up that is not your reflection. Shoulders. A head. Where a face would be, a mouth, open, and the sound of the creek is going into it. The night gets quieter around you, one sound at a time.',
  mouthsCreek: 'They are in the creek now too. A row of them under the skin of the water, faces up, mouths open, the way people look up at a ceiling that is burning. None of them move toward you. They are waiting for the sound. The sound is you.',
  shovel: 'You put the blade to the frost line and lean on it. Everything stops: the creek, the trees, the fog, your own blood in your ears. In the silence, under the dirt, slow and very large, something breathes out. The handle is warm where you hold it. You did not warm it.',
  note11: 'Got home fine. Broom\'s up.',
  note11Sheet: '<p class="hand">Got home fine. Broom\'s up.</p><p class="dim">A page off the station\'s receipt pad, folded once, pushed under the door from the inside. It is your handwriting: the way you cross a 7, the hook on the g, the slant you use on the cooler log at 4 AM.</p><p class="dim">You did not write it. At the bottom, in the same hand, a time: <b>6:02 AM</b>. It isn\'t six yet.</p>',
  cam4: 'CAM 4  LOW GROUND. Past the lot lights, the field below the road rises, very slightly, and settles. Rises and settles. The timestamp on the feed is a half-second behind the clock on the wall.',
  glassSun: 'Through the glass: the clerk is doing your Sunday. It stops at the cooler the way you stop, a beat too long, like it is thinking about Friday. It has learned that from you. It has learned what you do when you are tired.',
  radioSun: 'Gospel hour on 1170. Under the carrier a hum comes up: a lot of voices, low, holding one note with their mouths closed. The song stops for it. Then the song comes back, whole, at exactly the right place. As if it waited.',
  porchSunNight: 'The ridge is black. Down the hill, where the creek is, the fog is white, and it is moving like something sleeping.'
};

export function installLate(W){ Object.assign(W.prototype, methods); }

const methods = {
  // ---------- plumbing ----------
  mountLate(INTER, item){
    const me = this;
    INTER.push(
      item('a2-trail', 'road', 'trail', 2.6, () => 'The creek trail', () => this.enter('creek')),
      item('cr-exit', 'creek', 'exit', 2.6, () => 'Back up the trail to the ridge road', () => this.enter('road')),
      item('cr-found', 'creek', 'foundation', 3.2, () => 'The old foundation', () => this.lookFoundation()),
      item('cr-water', 'creek', 'creek', 3.0, () => 'The creek', () => this.game.say('THE CREEK', T.creekLook)),
      item('cr-shovel', 'creek', 'shovel', 2.0, () => 'The shovel', () => this.takeShovel(), () => !!(this.creek && this.creek.shovel.visible) && !this.w().shovelHeld),
      item('a2-note11', 'house', 'note11', 2.0, () => 'A folded note inside the door', () => this.readNote(11), () => !!(this.house && this.house.note11 && this.house.note11.visible))
    );
    this.mountMonday && this.mountMonday(INTER, item);
  },
  lateSpot(zone, name){
    if (zone === 'road' && name === 'trail') return this.trailSpot();
    if (zone === 'house' && name === 'note11') return this.house && this.house.note11 ? this.house.note11.position.clone().setY(0.5) : null;
    if (this.mondaySpot){ const m = this.mondaySpot(zone, name); if (m !== undefined) return m; }
    return undefined;
  },
  trailSpot(){ return new THREE.Vector3(OX - 3.2, 1.0, OZ + 30); },
  creekOpen(){ return this.day === 'sun' && this.minute >= 20 * 60; },
  creekNo(){
    if (this.day === 'sat') return 'A footpath drops off the road into the trees, toward the sound of water. Bernie\'s note said the low road. This is lower.';
    if (this.day === 'mon') return 'The creek trail is black, and the fog down there is standing up. Not tonight.';
    return this.minute < 20 * 60 ? 'A footpath into the trees, toward the creek. In daylight it\'s just woods. You find yourself thinking: after dark.' : 'The trail is gone into the fog.';
  },

  bootLate(){
    // the trail head: a leaning post with a split board, a pale gap worn through the ditch weeds
    const g = this.road.group, wood = new THREE.MeshStandardMaterial({ color: 0x4a3a28, roughness: 0.9 });
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.1), wood); post.position.set(OX - 2.6, 0.65, OZ + 30); post.rotation.z = 0.08;
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.18), new THREE.MeshStandardMaterial({ map: this.world.sign('CREEK', 256, 72, '#cfc4ae', '#2a2016', 'bold 40px Georgia'), roughness: 0.9 }));
    board.position.set(OX - 2.54, 1.12, OZ + 30); board.rotation.y = Math.PI / 2; board.rotation.z = -0.1;
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshStandardMaterial({ color: 0x3a3226, roughness: 1 }));
    path.rotation.x = -Math.PI / 2; path.position.set(OX - 3.6, -0.03, OZ + 30);
    g.add(post, board, path);
    // note 11, on the floor inside the door
    const tex = this.world.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a3a'; c.font = 'italic 30px Georgia'; c.fillText('Got home fine.', 18, 52); c.fillText('Broom\'s up.', 18, 92); });
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    note.rotation.x = -Math.PI / 2; note.rotation.z = 0.5; note.position.set(OX + 0.55, 0.012, 4.3); note.visible = false;
    this.house.group.add(note); this.house.note11 = note;
    this.waterT = 0; this.mouthSeen = 0;
    this.bootMonday && this.bootMonday();
  },
  stopLate(){
    this.fogMul = 1; this.waterT = 0;
    if (this.creek){ for (const m of this.creek.mouths){ m.visible = false; m.material.opacity = 0; } this.creek.flash.intensity = 0; }
    this.unduck();
    this.stopMonday && this.stopMonday();
  },
  prewarmLate(zk){
    if (zk === 'creek' && this.creek){
      const ms = this.creek.mouths; ms.forEach(m => { m.visible = true; m.material.opacity = 0.01; });
      return () => ms.forEach(m => { m.visible = false; m.material.opacity = 0; });
    }
    if (this.prewarmMonday) return this.prewarmMonday(zk);
    return null;
  },
  onZoneLate(zone, prev, opt){
    if (zone !== 'creek'){ this.fogMul = 1; this.unduck(); }
    if (prev === 'creek' && this.w() && this.w().shovelHeld){
      this.w().shovelHeld = false;
      if (this.creek) this.creek.shovel.visible = true;
      this.game.toastMsg('You leaned the shovel back on the mill stone before you left. Your palms are still warm.');
    }
    const said = (this._said = this._said || {});
    if (zone === 'creek'){
      this.waterT = 0;
      const w = this.w();
      this.creek.shovel.visible = !w.shovelTaken && !w.shovelHeld;
      this.creek.flash.intensity = 0;
      w.creekSeen = true;
      if (!opt.quiet && !said.creek){ said.creek = true; setTimeout(() => { if (this.zone === 'creek' && !this.npcs.talking) this.game.say('THE FOUNDATION', T.creekIntro); }, 900 * this.k); }
      if (!this.act().notes.includes(11) && this.day === 'sun') this.game.log('The creek trail, after dark. The old foundation is warm.', 'WEEKEND');
    }
    if (zone === 'lot' && this.day === 'sun' && !opt.quiet && !said.cam4){
      said.cam4 = true; said.glass = true;
      setTimeout(() => { if (this.zone === 'lot' && !this.npcs.talking) this.game.say('THE GLASS', T.glassSun); }, 600 * this.k);
      setTimeout(() => { if (this.zone === 'lot' && !this.npcs.talking){ this.game.say('CAM 4', T.cam4); this.w().cam4 = true; this.save(); } }, 9000 * this.k);
    }
    if (zone === 'house' && this.day === 'sun' && this.minute >= 18 * 60 && !opt.quiet && this.house.note11.visible && !said.n11){
      said.n11 = true; this.game.toastMsg('Something white on the floor inside the door.');
    }
    if (zone === 'road' && this.day === 'sun' && this.minute >= 20 * 60 && !opt.quiet && !said.trail){
      said.trail = true; setTimeout(() => { if (this.zone === 'road') this.game.toastMsg('Halfway along the ridge, a footpath you didn\'t notice in daylight goes down into the trees. You can hear the creek from here.'); }, 800 * this.k);
    }
    this.onZoneMonday && this.onZoneMonday(zone, prev, opt);
  },
  syncHouseLate(){
    const a = this.act(); if (!a || !this.house) return;
    this.house.note11.visible = this.day === 'sun' && this.minute >= 18 * 60 && !a.notes.includes(11);
    this.syncHouseMonday && this.syncHouseMonday();
  },
  porchRadioLate(){
    if (this.day === 'sun' && this.minute >= 21 * 60){
      this.game.say('1170 WGHC', T.radioSun, { radio: true });
      setTimeout(() => { try { Radio.glitch('stutter', 2.5); } catch (e) {} }, 300);
      return true;
    }
    if (this.day === 'sun' && this.minute >= 18 * 60){ this.game.say('1170 WGHC', 'Sunday evening on 1170: a preacher from Augusta, a long way off, reading the names of the sick and shut-in. He takes his time with every one.', { radio: true }); return true; }
    return this.porchRadioMonday ? this.porchRadioMonday() : false;
  },
  readNoteLate(n){
    const a = this.act();
    if (n === 11){
      const first = !a.notes.includes(11);
      this.found(11);
      if (this.house && this.house.note11) this.house.note11.visible = false;
      if (first){ this.game.change('sanity', -4); this.game.log('Note 11, inside your door, in your handwriting: "Got home fine. Broom\'s up." You did not write it. (−4 Sanity)', 'NOTE'); }
      this.game.sheet('NOTE', T.note11Sheet);
      this.save(); return;
    }
    if (this.readNoteMonday) return this.readNoteMonday(n);
  },
  bookLate(row){
    const a = this.act(), s = a.sunday || {}, m = a.monday || {};
    let out = '';
    if (s.creekSeen) out += row('The creek, Sunday night', a.flags.triedDig ? 'you picked up the shovel. The ground breathed.' : 'the foundation is warm. Eleven bare places in the frost.');
    if (a.notes.includes(11)) out += row('Note 11', '"Got home fine. Broom\'s up." Your hand. Not yours.');
    if (this.bookMonday) out += this.bookMonday(row);
    return out;
  },

  // ---------- Sunday night ----------
  sundayNight(dt){
    const m = this.minute;
    if (this.zone === 'house' && this.house && this.house.note11 && !this.house.note11.visible && m >= 18 * 60 && !this.act().notes.includes(11)){
      const p = this.eng.player.pos, nn = this.house.note11.position;
      if (Math.hypot(p.x - nn.x, p.z - nn.z) > 3.5) this.syncHouseLate();
    }
  },
  lookFoundation(){
    const w = this.w(); const first = !w.foundSeen; w.foundSeen = true;
    this.game.sheet('THE OLD FOUNDATION', T.foundation);
    if (first){ this.game.log('The foundation by the creek: a doorsill worn by feet, a burned chimney, eleven bare places in the frost along the back wall.', 'WEEKEND'); this.save(); }
  },
  async takeShovel(){
    if (this.busy) return;
    const a = this.act(), w = this.w();
    this.busy = true;
    try {
      w.shovelHeld = true; this.creek.shovel.visible = false;
      const first = !a.flags.triedDig;
      a.flags.triedDig = true;
      this.duck(0.12);
      AU.tone(38, 3.2, 'sine', 0.22, 0.2); AU.noise(2.8, 0.05, 160, null, 0.4);
      await this.game.say('THE GROUND', T.shovel, { wait: true });
      if (first){
        this.game.change('sanity', -15); this.addDebt(1); this.breakRoutine();
        this.game.log('You put a shovel to the ground by the old church. It breathed. (−15 Sanity, debt +1)', 'DEBT');
      }
    } finally { this.unduck(); this.busy = false; this.save(); }
    if (this.npcs.live.has('bernie_c')) setTimeout(() => this.bernieCreek(), 300);
    else this.game.toastMsg('You are still holding it. You don\'t want to put it down and you don\'t want to use it.');
  },
  duck(v){ if (AU.master && AU.ctx){ this._ducked = true; AU.master.gain.setTargetAtTime(AU.muted ? 0 : v, AU.ctx.currentTime, 0.4); } },
  unduck(){ if (this._ducked && AU.master && AU.ctx){ this._ducked = false; AU.master.gain.setTargetAtTime(AU.muted ? 0 : 0.8, AU.ctx.currentTime, 0.6); } },

  lateTick(dt){
    if (!this.active) return;
    if (this.zone === 'creek') this.creekTick(dt);
    if (this.mondayLate) this.mondayLate(dt);
  },
  creekTick(dt){
    const c = this.creek, p = this.eng.player.pos, t = performance.now() / 1000;
    if (!this.busy) this.fogMul = 1.5 + 0.45 * Math.sin(t * 0.7);   // fog like breath
    // time by the water: within reach of a puddle or the bank
    const near = p.z > 8.6 || c.puddles.some(q => Math.hypot(p.x - q.x, p.z - q.z) < q.r + 2.2);
    if (!(this.npcs && this.npcs.talking) && !this.busy) this.waterT = near ? this.waterT + dt : Math.max(0, this.waterT - dt * 0.35);
    const at = this.eng.testMode ? (this.mouthAt ?? 90) : 90;
    const oP = Math.max(0, Math.min(1, (this.waterT - at) / 6)), oC = Math.max(0, Math.min(1, (this.waterT - at - 12) / 8));
    for (const m of c.mouths){
      const o = (m.userData.where === 'creek' ? oC : oP) * (0.78 + 0.12 * Math.sin(t * 1.3 + m.position.x));
      m.material.opacity = o; m.visible = o > 0.004;
    }
    // they pull the sound down: duck the mix while they show
    const pull = Math.max(oP * 0.5, oC);
    if (pull > 0.02 && !this.busy){ if (AU.master && AU.ctx){ this._ducked = true; AU.master.gain.setTargetAtTime(AU.muted ? 0 : 0.8 - 0.55 * pull, AU.ctx.currentTime, 0.5); } }
    else if (this._ducked && !this.busy) this.unduck();
    const w = this.w();
    if (oP > 0.5 && this.mouthSeen < 1){
      this.mouthSeen = 1;
      if (!w.mouths){ w.mouths = true; this.game.change('sanity', -5); this.game.log('Open Mouths in the puddles by the creek, then in the creek. (−5 Sanity)', 'CREATURE'); this.save(); }
      if (!this.npcs.talking) this.game.say('THE WATER', T.mouthsFirst);
    }
    if (oC > 0.6 && this.mouthSeen < 2){ this.mouthSeen = 2; setTimeout(() => { if (this.zone === 'creek' && !this.npcs.talking && !this.busy) this.game.say('THE WATER', T.mouthsCreek); }, 5000 * this.k); }
    if (oP <= 0) this.mouthSeen = 0;
    // Bernie's flashlight, from her hand toward you
    const b = this.npcs && this.npcs.live.get('bernie_c');
    c.flash.intensity = b ? 9 : 0;
    if (b){
      const bp = b.root.position;
      c.flash.position.set(bp.x + 0.25, 1.15, bp.z + 0.1);
      c.flash.target.position.set(p.x, 0.2, p.z);
      if (!w.bernieMet && !this.busy && !this.npcs.talking && !b.route?.length && Math.hypot(p.x - bp.x, p.z - bp.z) < 14) this.bernieCreek();
    }
  },
  async bernieCreek(){
    if (this._bc || this.busy) return; this._bc = true;
    const w = this.w();
    try {
      w.bernieMet = true;
      const n = this.npcs.def('bernie_c');
      for (let i = 0; i < 6; i++){
        const l = n && this.npcs.pick(n);
        if (!l || !l.once || !this.npcs.live.has('bernie_c')) break;
        await this.npcs.talk('bernie_c');
        await sleep(120);
      }
    } finally { this._bc = false; this.save(); }
  },

  giveLate(item){
    if (item === 'shovel'){
      const w = this.w(); w.shovelHeld = false; w.shovelTaken = true;
      if (this.creek) this.creek.shovel.visible = false;
      this.game.log('Bernie took the shovel out of your hands and didn\'t look at it.', 'TOWN');
      return true;
    }
    return this.giveMonday ? this.giveMonday(item) : false;
  },
  // ---------- Monday hooks (M7) ----------
  cliffAt(){ return 23 * 60 + 40; },
  toMonday(){ /* M7 */ },
  startMonday(){ return false; },
  mondayHello(){},
  mondayTick(){},
  sleepMonday(){ this.game.toastMsg('Not tonight.'); }
};
