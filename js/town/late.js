// Act II M6/M7: Sunday night (the creek trail and the 1847 foundation), Halloween Monday, and the Thin Point.
// Installed onto Weekend.prototype so weekend.js keeps its zone plumbing and this file holds the late-act story.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';
import { Audio as AU } from '../audio.js';
import { Radio } from '../radio.js';
import { CRX } from './creek.js';
import { fmtMinute } from './schedule.js';

export const MONDAY_LIVE = true;   // M7: Sunday night goes on into Halloween Monday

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
    const end = document.getElementById('btn-a2end-next'); if (end) end.onclick = () => { clearTimeout(this._endT); this.eng.show('act3-soon'); };
    const back = document.getElementById('btn-a3-back'); if (back) back.onclick = () => { this.stop(); this.eng.toTitle(); };
    const again = document.getElementById('btn-a3-replay'); if (again) again.onclick = () => this.replay();
    const hal = document.getElementById('btn-a3-halloween'); if (hal) hal.onclick = () => this.replayMonday();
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
      this.found(11); a.flags.note11 = true;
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
      const o = (m.userData.where === 'creek' ? oC : oP) * (0.5 + 0.12 * Math.sin(t * 1.3 + m.position.x));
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
  // ---------- Halloween Monday (M7) ----------
  cliffAt(){ return 23 * 60 + 40; },
  blankMonday(){
    const a = this.act();
    return { minute: 8 * 60 + 10, zone: 'house', broomUp: a.routines ? a.routines.broomByDoor !== false : true, porchOn: false, fed: false, plateEaten: false, dinerFed: false,
      porchJudged: false, fedJudged: false, dayJudged: false, roadDebt: false, punched: true, riderDone: true, done: false, town: null,
      phone: null, luke: false, bernie: false, porchPlate: false, note14: false, knock: false, bucketTipped: false, salt: false };
  },
  toMonday(){
    const a = this.act();
    if (!a.monday){ a.monday = this.blankMonday(); a.monday.debtStart = a.debt; a.monday.sanityStart = a.sanity ?? this.game.G.sanity; a.monday.notesStart = a.notes.slice(); }
    Ledger.save();
    return this.begin({ fresh: false });
  },
  startMonday(){
    const a = this.act(); if (!a || !a.flags.partOne || !a.sunday) return false;
    a.sunday.done = true;
    return this.toMonday();
  },
  replayMonday(){
    const a = this.act(); if (!a || !a.monday) return this.replay();
    const was = a.monday; this.stop();
    a.debt = was.debtStart ?? a.debt; a.notes = (was.notesStart || a.notes).slice(); a.sanity = was.sanityStart ?? a.sanity;
    a.fed.mon = false; a.flags.act2Complete = false; delete a.act3; delete a.monday;
    delete a.flags.readLetter; delete a.flags.lukeCall;
    this.game.G.sanity = a.sanity ?? this.game.G.sanity;
    this.toMonday();
  },
  mondayHello(){
    const a = this.act(), t = this.npcs.town();
    t.copyLow = a.copyAccuracy < 0.4;
    this.game.toastMsg('Monday, October 31. Halloween. The fog came up in the night and did not go back down.');
    this.game.log('Halloween Monday. No school, Miss Dess\'s is dark, and no clerk is on the schedule tonight. You are off the clock.', 'WEEKEND');
  },
  eatLine(first){
    if (this.day !== 'mon') return null;
    const w = this.w();
    if (w.porchPlate) return first ? 'Bernie\'s baked chicken, still warm under the foil. +6 Sanity.' : 'You eat Bernie\'s chicken anyway. She\'ll ask.';
    return first ? 'Tamika\'s plate, cold out of the foil, standing at the counter. Macaroni, greens, pound cake. It is still the best thing you have eaten all week. +6 Sanity.' : 'You finish the leftovers cold.';
  },
  mondaySpot(zone, name){
    const H = this.house, M = this.main;
    if (zone === 'house' && name === 'phone') return H && H.phone ? H.phone.position.clone().setY(1.0) : null;
    if (zone === 'house' && name === 'bucket') return H && H.bucket ? H.bucket.position.clone().setY(0.6) : null;
    if (zone === 'house' && name === 'note14') return H && H.note14 && H.note14.visible ? H.note14.position.clone() : null;
    if (zone === 'main' && name === 'folder') return M && M.folder && M.folder.visible ? M.folder.position.clone() : null;
    return undefined;
  },
  mountMonday(INTER, item){
    const mon = () => this.day === 'mon';
    INTER.push(
      item('a2-phone', 'house', 'phone', 2.0, () => { const p = this.w() && this.w().phone; return p === 'ringing' ? 'Answer the phone' : p === 'message' ? 'The answering machine (1)' : 'The phone'; }, () => this.usePhone()),
      item('a2-bucket', 'house', 'bucket', 1.9, () => this.minute >= 19 * 60 && !this.w().bucketTipped ? 'Look in the bucket' : 'The bucket', () => this.useBucket(), () => mon() && !!this.house.bucket.visible),
      item('a2-note14', 'house', 'note14', 1.9, () => 'A note on the porch rail', () => this.readNote(14), () => mon()),
      item('ms-folder', 'main', 'folder', 2.0, () => 'A folder on the window ledge', () => this.readFolder(), () => mon())
    );
  },
  bootMonday(){
    const H = this.house, M = this.main, C = this.church, std = (c, r = 0.85, e) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r }, e || {}));
    // the house phone: a beige desk phone by the record book, and an answering machine with a red light
    const ph = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.22), std(0xd8cdb4, 0.6)); base.position.y = 0.035;
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.06), std(0xd2c6ac, 0.6)); hand.position.set(0, 0.09, -0.04);
    const mach = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.12), std(0x2a2a2c, 0.5)); mach.position.set(0.2, 0.025, 0.02);
    this.machLed = new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff2010, emissiveIntensity: 0 });
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 0.02), this.machLed); led.position.set(0.25, 0.055, 0.06);
    base.position.x = -0.08; hand.position.x = -0.08; mach.position.set(0.14, 0.025, 0.0); led.position.set(0.19, 0.055, 0.04);
    ph.add(base, hand, mach, led); ph.position.set(OX - 2.85, 0.9, 0.8); ph.userData.hand = hand; H.group.add(ph); H.phone = ph;
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.34), std(0x4a3424, 0.85)); stand.position.set(OX - 2.85, 0.45, 0.8); H.group.add(stand);
    H.colliders.push({ x0: OX - 3.1, x1: OX - 2.6, z0: 0.63, z1: 0.97 });
    // the bucket on the porch: galvanized, rainwater since the fog
    const bucket = new THREE.Group();
    const pail = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14, 1, true), std(0x8a8e92, 0.45, { metalness: 0.6, side: THREE.DoubleSide })); pail.position.y = 0.15;
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.155, 16), std(0x24343c, 0.05, { emissive: 0x0e1a20, metalness: 0.55 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.26;
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), new THREE.MeshBasicMaterial({ map: this.creek.mouthTex, transparent: true, opacity: 0, depthWrite: false }));
    mouth.rotation.x = -Math.PI / 2; mouth.position.y = 0.265; mouth.visible = false; mouth.renderOrder = 2;
    bucket.add(pail, water, mouth); bucket.position.set(OX - 1.5, 0, 6.3); bucket.visible = false; bucket.userData = { water, mouth };
    H.group.add(bucket); H.bucket = bucket;
    // note 14 on the porch rail
    const t14 = this.world.canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#efe8d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a2a5a'; c.font = 'bold 22px Georgia'; c.fillText('Don\'t open for my voice.', 12, 48); c.fillText('Open for my knock. 3, then 2.', 12, 84); });
    const n14 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.09), std(0xffffff, 1, { map: t14 })); n14.rotation.x = -Math.PI / 2; n14.position.set(OX + 1.7, 0.98, 6.0); n14.visible = false;
    H.group.add(n14); H.note14 = n14;
    // the pale light on the ridge road (cliffhanger)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xdff8f2, fog: false, toneMapped: false }));
    eye.visible = false; H.group.add(eye); this.paleLight = eye;
    // Halloween on Main Street: pumpkins on the steps, candy bowls on chairs, each with a little dish of salt
    const pumpk = new THREE.Group(); pumpk.visible = false;
    const orange = std(0xc8641c, 0.7), stem = std(0x3a2a14, 0.9), bowl = std(0xe8e0d0, 0.6), saltM = std(0xf4f4f0, 0.9);
    const pg = new THREE.SphereGeometry(0.2, 10, 8), sg = new THREE.CylinderGeometry(0.02, 0.025, 0.07, 5);
    for (const [x, z] of [[-6.2, 7.6], [-6.2, 14.6], [-6.25, 20.4], [-6.2, 26.6], [-6.2, 33.2], [6.6, 18.5], [6.6, 30.4], [6.7, 44.2], [6.6, 52.0]]){
      const p = new THREE.Mesh(pg, orange); p.scale.y = 0.75; p.position.set(MX_ + x, 0.17, z); pumpk.add(p);
      const s = new THREE.Mesh(sg, stem); s.position.set(MX_ + x, 0.33, z); pumpk.add(s);
    }
    for (const [x, z] of [[-6.0, 17.5], [6.4, 24.8]]){
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.09, 12), bowl); b.position.set(MX_ + x, 0.5, z); pumpk.add(b);
      const sd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), saltM); sd.position.set(MX_ + x + 0.22, 0.47, z); pumpk.add(sd);
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), std(0x3a3a3e, 0.6)); ch.position.set(MX_ + x, 0.22, z); pumpk.add(ch);
    }
    M.group.add(pumpk); M.halloween = pumpk;
    // Boone's folder on the sheriff's window ledge
    const sd = M.spots.sheriffDoor;
    const folder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.32), std(0xc8a868, 0.8)); folder.position.set(sd.x + 0.15, 1.02, sd.z + 1.1); folder.visible = false;
    M.group.add(folder); M.folder = folder;
    // trunk-or-treat in the Mt. Zion lot: a folding table with an urn and a cake, pumpkins on open tailgates
    const tot = new THREE.Group(); tot.visible = false;
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.75), std(0xd8d4c8, 0.7)); tbl.position.set(CX_ - 2.2, 0.74, -9.6); tot.add(tbl);
    for (const [x, z] of [[-1.4, -0.32], [1.4, -0.32], [-1.4, 0.32], [1.4, 0.32]].map(([a, b]) => [a * 0.6, b])){ const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.04), std(0x5a5a5e, 0.5)); l.position.set(CX_ - 2.2 + x, 0.36, -9.6 + z); tot.add(l); }
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 12), std(0xb8bcc0, 0.3, { metalness: 0.8 })); urn.position.set(CX_ - 2.8, 0.98, -9.6); tot.add(urn);
    const cake = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.24), std(0xe8c890, 0.8)); cake.position.set(CX_ - 1.9, 0.82, -9.55); tot.add(cake);
    for (const [x, z] of [[2.2, -8.2], [3.6, -10.8], [-4.4, -11.6], [-5.2, -7.8]]){ const p = new THREE.Mesh(pg, orange); p.scale.y = 0.75; p.position.set(CX_ + x, 0.17, z); tot.add(p); }
    C.group.add(tot); C.tot = tot;
  },
  stopMonday(){ if (this.paleLight) this.paleLight.visible = false; this.cliffCanvas(false); },
  prewarmMonday(zk){
    const H = this.house;
    if (zk === 'house' && H && H.bucket){ const was = [H.bucket.visible, H.bucket.userData.mouth.visible, H.note14.visible, this.paleLight.visible]; H.bucket.visible = true; H.bucket.userData.mouth.visible = true; H.note14.visible = true; this.paleLight.visible = true;
      return () => { H.bucket.visible = was[0]; H.bucket.userData.mouth.visible = was[1]; H.note14.visible = was[2]; this.paleLight.visible = was[3]; }; }
    if (zk === 'main' && this.main.halloween){ const a = this.main.halloween.visible, b = this.main.folder.visible; this.main.halloween.visible = true; this.main.folder.visible = true; return () => { this.main.halloween.visible = a; this.main.folder.visible = b; }; }
    if (zk === 'church' && this.church.tot){ const a = this.church.tot.visible; this.church.tot.visible = true; return () => { this.church.tot.visible = a; }; }
    return null;
  },
  syncHouseMonday(){
    const H = this.house, mon = this.day === 'mon', w = this.w();
    H.phone.visible = true;
    this.machLed.emissiveIntensity = mon && w.phone === 'message' ? 2.5 : 0;
    H.bucket.visible = mon;
    H.bucket.userData.water.visible = mon && !w.bucketTipped;
    H.note14.visible = mon && !!w.note14 && !this.act().notes.includes(14);
  },
  onZoneMonday(zone, prev, opt){
    const mon = this.day === 'mon';
    if (this.main && this.main.halloween){ this.main.halloween.visible = mon; this.main.folder.visible = mon && this.minute >= 600; }
    if (this.church && this.church.tot){ this.church.tot.visible = mon; if (mon){ this.church.choir.mesh.visible = false; this.church.cong.mesh.visible = false; } }
    if (!mon || opt.quiet) return;
    const said = (this._said = this._said || {});
    if (zone === 'main' && !said.mmain){ said.mmain = true; setTimeout(() => { if (this.zone === 'main' && !this.npcs.talking) this.game.say('MAIN STREET', 'Porch lights on in broad daylight. Pumpkins on every step, candy bowls on folding chairs, and beside every bowl, a saucer of salt. Nobody mentions the salt. Miss Dess\'s is dark, chairs up, the way it always is on a Monday.'); }, 800 * this.k); }
    if (zone === 'church' && !said.mtot){ said.mtot = true; setTimeout(() => { if (this.zone === 'church' && !this.npcs.talking) this.game.say('TRUNK-OR-TREAT', 'Trunks open in the gravel lot, each one dressed up: crepe paper, a cardboard coffin, a pirate flag. Kids in costumes go car to car with pillowcases. The grown-ups stand in a loose ring around them, talking, laughing, facing out. All of them facing out. Facing the road.'); }, 800 * this.k); }
    if (zone === 'lot' && !said.mlot){ said.mlot = true; said.glass = true; setTimeout(() => { if (this.zone === 'lot') this.game.say('THE GLASS', 'Through the glass the clerk is not doing chores tonight. It stands behind the counter facing the door, very still, the way you stand at 11:59 waiting for the shift to turn over. It is waiting for midnight too.'); }, 600 * this.k); }
    if (zone === 'house' && this.w().phone === 'message' && !said.msg){ said.msg = true; this.game.toastMsg('The answering machine is blinking.'); }
    if (zone === 'house' && this.w().porchPlate && !said.pplate){ said.pplate = true; this.game.toastMsg('A foil plate on the porch rail and a salt packet weighed down with a stone. On the foil, in Bernie\'s hand: 5:15.'); }
  },
  porchRadioMonday(){
    if (this.day !== 'mon') return false;
    if (this.minute >= 19 * 60) this.game.say('1170 WGHC', 'Night Watch on 1170. A few Halloween notices. Mt. Zion thanks everybody who came out to the trunk-or-treat. Found in the church lot: one child\'s mask, a white rabbit; Otis Lang has it. Pratt Mill Road is closed below the bridge until morning. The low ground is thin tonight, folks. Keep your lights on and your doors the way your mama kept them.', { radio: true });
    else this.game.say('101.3', 'Big Reg on 101.3, Halloween Monday, no school, y\'all! Trick-or-treat on Main is four to six, porch lights on if you\'re giving. And the county asks you keep the little ones off Pratt Mill Road. Don\'t ask me why. I just read what they hand me.', { radio: true });
    return true;
  },
  mondayTick(dt){
    const w = this.w(), m = this.minute, a = this.act(), t = this.npcs.town();
    if (this.zone !== 'creek' && !this.busy) this.fogMul = m >= 18 * 60 ? 1.5 : 1.75;   // the fog that won't lift
    if (this.main && this.main.folder && this.zone === 'main') this.main.folder.visible = m >= 600;
    // 12:00 Mr. Luke calls the house
    if (!w.luke && m >= 720 && !this.npcs.talking){
      w.luke = true;
      if (this.zone === 'house'){ w.phone = 'ringing'; this.ringT = 0; this.game.toastMsg('The phone on the desk is ringing.'); }
      else { w.phone = 'message'; }
      this.syncHouseMonday(); this.save();
    }
    if (w.phone === 'ringing'){
      this.ringT = (this.ringT || 0) + dt;
      if (Math.floor(this.ringT / 3) !== Math.floor((this.ringT - dt) / 3) && AU.started) this.phoneRing();
      if (this.ringT > 18){ w.phone = 'message'; this.syncHouseMonday(); this.game.toastMsg('The machine picks up. A voice, low, too far from the speaker to make out.'); this.save(); }
    }
    // 5:15 Bernie on your porch; if you aren't home, the plate waits on the rail
    if (!w.bernie && m >= 1140 && !this.npcs.live.has('bernie_h')){
      w.bernie = true;
      if (!t.bernieMet){ w.porchPlate = true; w.plateEaten = false; a.routines.saltPacket = true; this.syncMesh(); this.game.log('Bernie came by at 5:15 while you were out. A plate on the porch rail and a salt packet.', 'ROUTINE'); }
      this.save();
    }
    if (this.zone === 'house' && !this.busy && !this.npcs.talking){
      const b = this.npcs.live.get('bernie_h');
      if (b && !t.bernieMet && !(b.route && b.route.length)){ const p = this.eng.player.pos; if (Math.hypot(p.x - b.root.position.x, p.z - b.root.position.z) < 12) this.bernieHouse(); }
    }
    // 9:00 note 14 on the rail (she came back while you weren't looking)
    if (t.bernieMet && !w.note14 && m >= 21 * 60){
      w.note14 = true;
      const p = this.eng.player.pos;
      if (this.zone !== 'house' || Math.hypot(p.x - (OX + 1.7), p.z - 6) > 3){ this.syncHouseMonday(); if (this.zone === 'house') this.game.toastMsg('Something pale on the porch rail that wasn\'t there before.'); }
      else w.note14 = false;
    }
    // 10:45 three knocks, then three more
    if (!w.knock && m >= 22 * 60 + 45 && this.zone === 'house' && !this.npcs.talking){
      w.knock = true;
      if (AU.started){ for (let i = 0; i < 3; i++){ AU.noise(0.08, 0.5, 200, null, i * 0.28); AU.noise(0.08, 0.5, 200, null, 1.6 + i * 0.28); } }
      const n14 = a.notes.includes(14);
      this.game.say('THE DOOR', n14 ? 'Three knocks at the front door. A pause. Then three more. Bernie said three, then two. That isn\'t her knock.' : 'Three knocks at the front door. A pause. Then three more. You don\'t open it. You couldn\'t say why.');
      this.game.change('sanity', -4); this.game.log('Something knocked at the ridge house, three and three. You did not open the door. (−4 Sanity)', 'CREATURE');
      this.save();
    }
    // the bucket on the porch: stand over it after dark and something looks up
    if (this.zone === 'house' && this.house.bucket.visible && m >= 19 * 60 && !w.bucketTipped){
      const p = this.eng.player.pos, bp = this.house.bucket.position;
      const near = Math.hypot(p.x - bp.x, p.z - bp.z) < 2.2;
      this.bucketT = near ? (this.bucketT || 0) + dt : Math.max(0, (this.bucketT || 0) - dt);
      const o = Math.max(0, Math.min(1, ((this.bucketT || 0) - (this.eng.testMode ? 0.5 : 8)) / 3));
      const mo = this.house.bucket.userData.mouth; mo.material.opacity = o * 0.55; mo.visible = o > 0.01;
    }
    if (!this.busy && !this._cliff && m >= this.cliffAt() && !this._entering && !this.npcs.talking) this.cliffMonday();
  },
  mondayLate(dt){},
  phoneRing(){ for (let i = 0; i < 2; i++){ AU.tone(440, 0.4, 'square', 0.05, i * 0.5); AU.tone(480, 0.4, 'square', 0.05, i * 0.5); } },
  sleepMonday(){
    if (this.minute < 22 * 60){ this.game.toastMsg('Lie down? It isn\'t even ten. Bernie said stay in. She didn\'t say sleep.'); return; }
    this.minute = this.cliffAt() - 1; this.applyLook();
    this.game.toastMsg('You lie down in your clothes. You do not sleep. 11:39.');
    this.save();
  },
  async usePhone(){
    const w = this.w();
    if (this.day !== 'mon' || !w.phone){ this.game.toastMsg('A dial tone. You don\'t have anybody to call.'); return; }
    if (this.busy) return;
    const machine = w.phone === 'message';
    w.phone = 'done'; this.syncHouseMonday();
    this.busy = true;
    try {
      const say = (who, txt) => this.game.say(who, txt, { wait: true });
      if (machine) await say('MACHINE', '(A beep. Twelve-oh-four PM.)');
      const L = this.lukeLines();
      for (const [who, txt] of L) await say(who, txt);
      const a = this.act(); a.flags.lukeCall = true;
      this.game.log('Mr. Luke called. Payroll paid you for Saturday and Sunday nights, ten to six. Nobody put you on. "Don\'t cash it."', 'NOTE');
      this.game.change('sanity', -3);
    } finally { this.busy = false; this.save(); }
  },
  lukeLines(){
    const L = 'MR. LUKE';
    return [
      [L, 'This is Luke Hargrove. I\'m not calling to put you on, now. It\'s your weekend. I just wanted to hear the station didn\'t close.'],
      [L, '(A breath, wet, the way his breath is now.) It didn\'t. Good. That\'s good.'],
      [L, 'Payroll went in this morning. Your check has Saturday on it, and Sunday. Ten to six, both nights.'],
      [L, 'I didn\'t put you on. Dale didn\'t put you on. Nobody punched you but the clock.'],
      [L, 'In \'68 Daddy carried Dennis Albright on the books till Christmas. Paid him every Friday. Said you don\'t stop paying a thing that\'s still working your hours.'],
      [L, 'His mama got a letter from him every week. The week we stopped paying, the letters stopped.'],
      [L, 'Don\'t cash it. Put it in the record book and leave it there.'],
      [L, 'I\'ll see you Tuesday. (A long pause, like he is listening to something on your end of the line.) ...I\'ll see you Tuesday.']
    ];
  },
  readFolder(){
    const a = this.act(), w = this.w();
    const h7 = this.hist('h7');
    const page = h7 ? '<p class="doc">' + esc(h7) + '</p><p class="dim">In the margin, in pencil, a 1968 hand: <i>See 1853.</i></p>'
      : '<p class="dim">Under the clip, a photocopy of a ledger page, too grey to read in this fog. One line is underlined twice in pencil. In the margin, a 1968 hand: <i>See 1853.</i></p>';
    this.found(12); this.found(13); a.flags.readLetter = true;
    if (!w.folder){ w.folder = true; this.game.change('sanity', -4); this.game.log('Boone\'s folder: Judith\'s "See 1853", a copied ledger page, and a 1969 letter from Dennis Albright\'s mother, stamped NO REPLY. (−4 Sanity)', 'NOTE'); }
    this.game.sheet('FOLDER — COUNTY SHERIFF', '<p><b>NOTE 12</b> — a paper clip, a yellow slip: <i>See 1853.</i> — J.B.T.</p>' + page
      + '<hr><p><b>NOTE 13</b> — typed, onionskin, a Dayton postmark, October 1969. Stamped across the top in red: <b>NO REPLY</b>.</p>'
      + '<p class="doc">Dear Sheriff, I am writing again about my son Dennis.</p>'
      + '<p class="doc">It has been a year this month. Your office wrote me that he "left the area" and that his automobile was moved from the filling station at Christmas. I want to ask you one thing that nobody will answer.</p>'
      + '<p class="doc">His letters did not stop when he did. They came every week through Christmas, the same as always: his hand, his way of making a capital D. They said he was fine. They said the shifts were kept. The last one said only, <i>Got home fine. Broom\'s up.</i></p>'
      + '<p class="doc">Sheriff, Dennis never in his life called that place home. And we never kept a broom by any door.</p>'
      + '<p class="doc">I am not a foolish woman. I would like to know who was writing to me.</p>'
      + '<p class="doc">— Mrs. F. Albright, Dayton, O.</p>'
      + (a.notes.includes(11) ? '<p class="dim">You think about the note inside your door. Your hand. Your way of crossing a 7.</p>' : ''));
    this.save();
  },
  async useBucket(){
    const w = this.w();
    if (this.minute < 19 * 60 || w.bucketTipped){ this.game.toastMsg(w.bucketTipped ? 'Empty. The porch boards under it are dry, which they shouldn\'t be.' : 'Rainwater, from the fog. Your face in it, and the porch ceiling, haint blue.'); return; }
    if (this.busy) return; this.busy = true;
    try {
      const mo = this.house.bucket.userData.mouth; mo.visible = true; mo.material.opacity = 0.6;
      this.duck(0.2);
      await this.game.say('THE BUCKET', 'You look down into the rainwater and it is not your face. It is the underneath of a face, looking up, mouth open, the way you\'d look up at a porch light from a long way down. The porch goes quiet around you, one sound at a time, into the bucket.', { wait: true });
      w.bucketTipped = true;
      await this.game.say('THE BUCKET', 'You tip it off the porch. The water goes over the edge into the dark and you hear it land a long time after it should.', { wait: true });
      this.game.change('sanity', -3); this.game.log('Open Mouths in the bucket on your porch. You tipped it out. (−3 Sanity)', 'CREATURE');
      mo.visible = false; mo.material.opacity = 0; this.house.bucket.userData.water.visible = false;
    } finally { this.unduck(); this.busy = false; this.save(); }
  },
  async bernieHouse(){
    if (this._bh) return; this._bh = true;
    const t = this.npcs.town();
    try {
      t.bernieMet = true;
      const n = this.npcs.def('bernie_h');
      for (let i = 0; i < 8; i++){ const l = n && this.npcs.pick(n); if (!l || !l.once || !this.npcs.live.has('bernie_h')) break; await this.npcs.talk('bernie_h'); await sleep(120); }
    } finally { this._bh = false; this.save(); }
  },
  giveMonday(item){
    const a = this.act(), w = this.w();
    if (item === 'plate-mon'){
      const first = !w.fed; w.fed = true; a.fed.mon = true; w.porchPlate = false;
      if (first) this.game.change('sanity', 6);
      this.game.toastMsg(first ? 'Baked chicken, rice, a biscuit wrapped in a napkin. You eat at the door while she watches you do it. +6 Sanity.' : 'You take the plate. She watches you put it on the table.');
      this.game.log('Bernie brought a plate at 5:15: baked chicken. Monday is fed.', 'ROUTINE');
      return true;
    }
    if (item === 'saltpack'){ a.routines.saltPacket = true; this.game.toastMsg('A salt packet from the station, the little paper kind. One line, one door.'); return true; }
    if (item === 'candy'){ this.game.toastMsg('A full-size Zero bar. Otis watches the road while you take it.'); return true; }
    if (item === 'cake'){
      const first = !w.fed; w.fed = true; a.fed.mon = true; if (first) this.game.change('sanity', 6);
      this.game.toastMsg(first ? 'Church coffee and a slab of yesterday\'s pound cake on a napkin. +6 Sanity.' : 'More coffee. You don\'t say no.');
      return true;
    }
    return false;
  },
  readNoteMonday(n){
    const a = this.act();
    if (n === 14){
      const first = !a.notes.includes(14); this.found(14);
      if (this.house.note14) this.house.note14.visible = false;
      if (first) this.game.log('Note 14, on the porch rail, in Bernie\'s hand: "Don\'t open for my voice. Open for my knock. Three, then two."', 'NOTE');
      this.game.sheet('NOTE — B.', '<p class="hand">Don\'t open for my voice. Open for my knock. Three, then two.</p><p class="dim">Pencil on the back of a church offering envelope, folded around a second salt packet. You did not hear her come up the steps.</p>');
      this.save(); return;
    }
    if (n === 12 || n === 13) return this.readFolder();
  },
  bookMonday(row){
    const a = this.act(), m = a.monday; if (!m) return '';
    let out = '';
    out += row('Fed, Monday', a.fed.mon ? 'YES' : 'NO');
    if (a.flags.lukeCall) out += row('Paycheck', 'SAT 10P–6A, SUN 10P–6A. You did not work them. Don\'t cash it.');
    if (a.flags.readLetter) out += row('Mrs. Albright, 1969', '"I would like to know who was writing to me."');
    if (a.notes.includes(14)) out += row('Bernie\'s knock', 'three, then two');
    return out;
  },

  // ---------- THE THIN POINT (ACT2 §8) ----------
  cliffCanvas(on){ const c = this.eng.renderer && this.eng.renderer.domElement; if (c) c.style.filter = on ? 'grayscale(1) contrast(1.25) brightness(0.85)' : ''; },
  async cliffMonday(){
    if (this._cliff || this.busy) return;
    this._cliff = true; this.busy = true;
    const a = this.act(), w = this.w(), t = this.npcs.town();
    const name = (a.playerName || this.game.PLAYER || 'CLERK');
    const atLot = this.zone === 'lot';
    const seen = !!a.flags.cliffSeen;
    const neverLot = !((a.visits && a.visits.lot) > 0);
    const ov = document.getElementById('cliff'), cap = document.getElementById('cliff-cap'), frame = document.getElementById('cliff-cam'), stamp = document.getElementById('cliff-card'), skipBtn = document.getElementById('cliff-skip');
    this.eng.setControl(false);
    let skipped = false;
    skipBtn.hidden = !(seen || this.eng.testMode); skipBtn.onclick = () => { skipped = true; };
    const wait = async (ms) => { const end = performance.now() + ms * this.k; while (performance.now() < end && !skipped) await sleep(30); };
    const say = async (who, html, ms) => { if (skipped) return; cap.innerHTML = (who ? '<b>' + esc(who) + '</b> ' : '') + html; cap.classList.add('on'); await wait(ms); cap.classList.remove('on'); await wait(250); };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const cam = (p, l) => { this.eng.camOverride = { pos: p, look: l }; };
    try {
      if (!atLot && this.zone !== 'house'){ await this.enter('house', { quiet: true, instant: true }); }
      this.npcs.clear();
      this.minute = this.cliffAt(); this.applyLook(); this.paintHud();
      ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on');
      this._ownCam = true;
      // 1. 11:40 the radio, and your name, half a second late
      if (atLot) cam(V(-3.2, 1.6, 1.6), V(-5.65, 1.1, -1.05)); else cam(V(OX - 0.6, 1.55, 7.0), V(OX + 2.15, 0.85, 5.7));
      AU.radio();
      cap.innerHTML = '<b>1170 WGHC · NIGHT WATCH</b> ...and that\'s your Halloween notices. Last one. If you\'re out on the low road tonight, turn back, <span id="cliff-name" style="opacity:0">' + esc(name) + '.</span>';
      cap.classList.add('on'); await wait(1900);
      const nm = document.getElementById('cliff-name'); if (nm){ nm.style.transition = 'opacity .1s'; nm.style.opacity = '1'; }
      AU.tone(220, 0.5, 'sine', 0.05);
      await wait(3200); cap.classList.remove('on'); await wait(300);
      await say('', 'Your name. Said a half-second after the rest of the sentence, as if someone had to look it up.', 3000);
      // 2. 11:52 the pale light
      this.minute = 23 * 60 + 52; this.applyLook(); this.paintHud();
      if (atLot){
        await say('11:52', 'Out past the canopy, at the edge of the light, something pale holds still at eye height. ' + (a.flags.followedPlatEye ? 'It is standing where the ridge road meets the lot. Where you turn every night to walk home.' : 'It doesn\'t come closer. It doesn\'t have to.'), 4200);
      } else {
        const gate = !!a.flags.followedPlatEye;
        this.paleLight.position.set(OX + (gate ? 0.6 : 0.2), 1.55, gate ? 14.8 : 30); this.paleLight.visible = true;
        cam(V(OX + 0.2, 1.62, 5.4), V(OX + 0.3, 1.5, gate ? 15 : 30));
        await say('11:52', gate ? 'At the gate, at eye height, a pale light holds still. You followed it on Saturday. Now it knows the way to your gate.' : 'At the far end of the ridge road, at eye height, a pale light holds still. One light. One eye.', 4600);
      }
      // 3. 11:58 the phone (house): Bernie, from the station landline
      this.minute = 23 * 60 + 58; this.applyLook(); this.paintHud();
      const B = 'MISS BERNIE (ON THE LINE)';
      if (!atLot){
        cam(V(OX - 1.7, 1.55, 2.2), V(OX - 2.85, 0.95, 0.8));
        this.phoneRing(); await wait(1300); this.phoneRing(); await wait(1200);
        if (a.flags.ruthPushed){
          await say(B, 'Baby, you home?', 2400);
          await say('', '(Before you can answer, the line clicks. She hung up first. The dial tone sounds like it\'s coming from a long way down.)', 3800);
        } else {
          await say(B, 'Baby, you home?', 2200);
          await say('YOU', 'Yes ma\'am.', 1500);
          await say(B, 'Stay there. Don\'t open for my voice.', 2800);
          await say('', '(Over the line, the bell on the station door. Then, close to the receiver, in your voice: <i>"Evening, Miss Bernie."</i>)', 4200);
          await say('', '(She doesn\'t answer it.)', 2200);
          if (a.flags.arguedFigure) await say('', '(Your voice again, patient, the way you talk to regulars: <i>"Count the till twice."</i>)', 3400);
          await say(B, '(Away from the phone, to Dale.) Say morning, then. Go on. Say it like you mean it.', 3600);
          await say('DALE', '...Morning.', 2000);
          await say(B, '(Back on. Very quietly.) It took the plate.', 3600);
        }
      } else {
        frame.hidden = false; frame.innerHTML = '<span>CAM 2  REGISTER</span><span class="rec">● REC</span><i>MON 10/31/2005 23:58</i>';
        cam(V(-0.4, 2.7, 2.5), V(-5.2, 1.15, -0.6));
        await say('CAM 2', 'The clerk at the register, in your uniform, wearing your face. On the monitor it is facing the door. In the room it is facing you.', 4200);
        frame.innerHTML = '<span>CAM 4  LOW GROUND</span><span class="rec">● REC</span><i>MON 10/31/2005 23:59</i>';
        await say('CAM 4', 'And at the edge of the CAM 4 picture, a second figure in your uniform, walking up the ridge road toward your house. It doesn\'t hurry. It knows where the key isn\'t.', 4600);
        frame.hidden = true;
      }
      // 4. 12:00 AM Tue Nov 1: the time clock, the dead line, dead air, the straws
      this.minute = 24 * 60; this.applyLook(); this.paintHud();
      await say('12:00 AM · TUE NOV 1', atLot ? '(From the back hall, where you are not standing: <i>chunk-chunk</i>. The time clock.)' : '(Over the line, from the station\'s back hall: <i>chunk-chunk</i>. The time clock. Then the line goes dead.)', 3600);
      AU.tone(90, 0.12, 'square', 0.18); AU.tone(90, 0.12, 'square', 0.18, 0.22); AU.noise(0.08, 0.25, 600); AU.noise(0.08, 0.25, 600, null, 0.22);
      this.duck(0); try { Radio.glitch('bleed', 4); } catch (e) {}
      cap.innerHTML = '<b>DEAD AIR</b> &nbsp;'; cap.classList.add('on'); await wait(4000); cap.classList.remove('on'); this.unduck(); await wait(300);
      if (!atLot) cam(V(OX + 0.1, 1.45, 6.7), V(OX + 1.35, 0.55, 4.7));
      const ticks = w.broomUp ? 9 : 4;
      for (let i = 0; i < ticks && !skipped; i++){ AU.noise(0.05, 0.22, 1800); await wait(300); }
      await say('', a.flags.riderIn ? 'The sound of straws being counted. Not on the porch this time. In the room with you.' : 'Out on the porch, slow and careful, the sound of straws being counted.' + (w.broomUp ? ' It takes a long time. It is a long count.' : ' It doesn\'t take long.'), 4200);
      // 5. the second ring: Sheriff Boone
      const BO = 'SHERIFF BOONE (ON THE LINE)';
      if (!atLot){ cam(V(OX - 1.7, 1.55, 2.2), V(OX - 2.85, 0.95, 0.8)); this.phoneRing(); await wait(1300); }
      else { AU.ring(); await wait(1300); }
      await say(BO, neverLot && !atLot ? 'Route 9. This the night clerk? Good. Good, you\'re there.' : 'This the night clerk?', 2600);
      await say(BO, '...Tyler says he just bought coffee off you at the Route 9. Says you looked ' + (a.copyAccuracy >= 0.5 ? 'fine.' : 'off.'), 3600);
      await say(BO, '(A pause. The line hisses.) Where are you right now?', 3200);
      await say('YOU', atLot ? '(You tell him. You are standing at the counter. You are looking at the counter, and the clerk behind it, and it is looking back.)' : '(You tell him. Home. The ridge house. The broom, the porch light.)', 3800);
      await say(BO, '(He doesn\'t answer that.) Don\'t come down the low road tonight. I\'ll... I won\'t write it down.', 4200);
      // 6/7. three stills
      this.cliffCanvas(true);
      if (this.zone !== 'lot') await this.enter('lot', { quiet: true, instant: true });
      this.npcs.clear(); this.minute = 24 * 60 + 2; this.applyLook(); this.paintHud();
      cam(V(4.6, 1.55, 7.4), V(-2.5, 1.3, -0.4));
      await say('', 'The front door, unlocked. The canopy on. Someone is behind the counter, and the store is open.', 3600);
      cam(V(1.2, 1.55, -10.2), V(1.85, 1.35, -11.4));
      stamp.hidden = false; stamp.className = 'on';
      stamp.innerHTML = '<div class="tc"><b>' + esc(name.toUpperCase()) + '</b><span class="st in">IN 12:00 AM TUE</span></div>'
        + '<div class="tc"><b>SAT</b><span class="st in">IN 10:00 PM</span></div><div class="tc"><b>SUN</b><span class="st in">IN 10:00 PM</span></div>'
        + '<div class="tc old" style="opacity:.35"><b>&nbsp;</b><span class="st">(empty slot)</span></div>';
      AU.buzz();
      await say('THE RACK', 'Your card, stamped IN at midnight: a full shift early. Albright\'s card is gone from its slot. Not on the floor. Gone.', 4400);
      stamp.hidden = true;
      await this.enter('house', { quiet: true, instant: true });
      this.npcs.clear(); this.minute = 24 * 60 + 5; this.applyLook();
      const br = this.house.broom; br.rotation.z = 0.12; br.position.x += 0.12; br.position.y = 0;
      cam(V(OX + 0.1, 1.45, 6.7), V(OX + 1.35, 0.55, 4.7));
      await say('', w.broomUp ? 'The broom has been moved. Not knocked over: moved. Set back down a hand\'s width from where you left it, straws up, the way you put a thing back after you\'ve counted it.' : 'The broom you left lying down is standing by the door. Straws up. Somebody counted it, and set it right, and left it for you.', 4800);
      this.cliffCanvas(false);
      const fade = document.getElementById('open-fade'); if (fade){ fade.hidden = false; fade.classList.remove('clear'); }
      await wait(700);
      await say('THE RECORD BOOK', 'Under DEBT, a new line, in your handwriting: <i>SHIFTS KEPT — 7.</i> You worked five.', 4200);
    } finally {
      this.cliffCanvas(false);
      cap.classList.remove('on'); frame.hidden = true; stamp.hidden = true;
      ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on');
      skipBtn.hidden = true; this.eng.camOverride = null; this._ownCam = false;
      if (this.paleLight) this.paleLight.visible = false;
    }
    this.finishAct2({ atLot });
  },
  finishAct2(o = {}){
    const a = this.act(), w = this.w(), t = this.npcs.town();
    a.flags.act2Complete = true; a.flags.cliffSeen = true;
    w.done = true; w.minute = 24 * 60;
    a.sanity = this.game.G.sanity;
    // Act III handoff (ACT2 §11): Tuesday, Nov 1, 2005; the pattern is already occupied
    a.act3 = {
      start: '2005-11-01', day: 'tue', clerkCardIn: '12:00 AM TUE', albrightCard: 'gone', cliffAt: o.atLot ? 'lot' : 'house',
      debt: a.debt, copyAccuracy: a.copyAccuracy, notes: a.notes.slice(),
      flags: { riderIn: !!a.flags.riderIn, sawFigure: !!a.flags.sawFigure, sawRack: !!a.flags.sawRack, arguedFigure: !!a.flags.arguedFigure, followedPlatEye: !!a.flags.followedPlatEye,
        ruthPushed: !!a.flags.ruthPushed, triedDig: !!a.flags.triedDig, lukeCall: !!a.flags.lukeCall, readLetter: !!a.flags.readLetter },
      slept: Object.assign({}, a.slept), fed: Object.assign({}, a.fed), bernieMon: !!t.bernieMet, knockHeard: !!w.knock
    };
    this.game.log('END OF ACT II. Tuesday, you clock in anyway.', 'WEEKEND');
    Ledger.save();
    this.busy = false; this.active = false; this._cliff = false;
    this.game.G.phase = 'ending';
    this.eng.setControl(false);
    document.body.classList.remove('shift');
    this.eng.show('act2-end');
    const fade = document.getElementById('open-fade'); if (fade){ fade.classList.add('clear'); setTimeout(() => { fade.hidden = true; }, 400); }
    clearTimeout(this._endT);
    this._endT = setTimeout(() => { const el = document.getElementById('act2-end'); if (el && el.classList.contains('active')) this.eng.show('act3-soon'); }, this.eng.testMode ? 400 : 6500);
  }
};
const MX_ = 200, CX_ = 320;
