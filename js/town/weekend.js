// Act II Part One. Saturday, October 29, 2005: the ridge house, the ridge road, Main Street, Miss Dess's diner, the lot at night.
// Zones swap behind a fade. The station World stays built and is shown only for the lot.
import * as THREE from 'three';
import { Physics } from '../collision.js';
import { Ledger } from '../hollow.js';
import { Audio as AU } from '../audio.js';
import { EV, emit, on } from '../gs2k/events.js';
import { LAYER, SPOT } from '../config.js';
import { buildHouse, buildRoad, paintClock } from './zones.js';
import { buildMainStreet } from './mainstreet.js';
import { buildDiner, DX } from './diner.js';
import { TownNPCs } from './npcs.js';
import { buildChurch, CX } from './church.js';
import { buildCreek, CRX } from './creek.js';
import { installLate, MONDAY_LIVE } from './late.js';
import { Radio } from '../radio.js';
import { blankAct2, blankSunday, copyAccuracy, daySky, fmtMinute, choreRoute, tillLine, MIN_PER_SEC, WAIT_MUL } from './schedule.js';

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STOP = {
  register: [-5.2, -1.05],
  cooler: [6.74, 0.35],
  coffee: [-1.1, 1.45],
  aisle: [2.66, 0.4],
  till: [-4.7, -0.35]
};

export class Weekend {
  constructor(eng, game){
    this.eng = eng; this.game = game; this.world = eng.world;
    this.active = false; this.busy = false; this.booted = false;
    this.zone = null; this.minute = 8 * 60 + 10;
    this.double = null; this.eye = null; this.note9 = null;
    this._entering = false; this._path = null; this.ditchT = 0; this.loom = 0; this.saveT = 0;
    this.fogMul = 1; this.radioOn = false; this.forceCrt = false;
    this.route = ['register']; this.stopI = 0; this.dwell = 0; this.eyeZ = 0;
    this.beats = null;
  }
  get k(){ return this.eng.testMode ? 0.08 : 1; }
  act(){ return Ledger.d.act2; }
  // Saturday until Part One ends; then Sunday (act2.sunday, same shape) through Sunday night; then Halloween Monday (act2.monday)
  get day(){ const a = Ledger.d.act2; if (!(a && a.flags && a.flags.partOne && a.sunday)) return 'sat'; return a.sunday.done && a.monday ? 'mon' : 'sun'; }
  w(){ const a = this.act(), d = this.day; return d === 'mon' ? a.monday : d === 'sun' ? a.sunday : a.weekend; }
  get dayName(){ return ({ sat: 'Saturday', sun: 'Sunday', mon: 'Monday' })[this.day]; }

  mount(INTER, V, CINE){
    this.V = V; this.CINE = CINE;
    const me = this;
    const item = (id, zone, spot, range, label, use, ok) => ({
      id, range, cone: 0.4,
      pos: () => { const s = me.spot(zone, spot); return s ? s.clone() : null; },
      ok: () => me.active && !me.busy && me.zone === zone && (ok ? ok() : true),
      label: () => label(), use: () => use()
    });
    INTER.push(
      item('a2-note', 'house', 'note', 2.2, () => 'Read the note', () => this.readNote(7)),
      item('a2-plate', 'house', 'plate', 2.2, () => this.w().fed ? 'Eat Bernie\'s plate anyway' : 'Eat', () => this.eat(), () => !this.w().plateEaten),
      item('a2-broom', 'house', 'broom', 2.2, () => this.w().broomUp ? 'Lay the broom down' : 'Stand the broom up, straws up', () => this.toggleBroom()),
      item('a2-light', 'house', 'light', 2.2, () => this.w().porchOn ? 'Porch light is on' : 'Turn the porch light on', () => this.toggleLight()),
      item('a2-book', 'house', 'book', 2.2, () => 'The record book', () => this.book()),
      item('a2-salt', 'house', 'salt', 2.2, () => 'Salt', () => this.laySalt(), () => !(this.act() && this.act().routines && this.act().routines.saltLine)),
      item('a2-radio', 'house', 'radio', 2.2, () => 'Porch radio', () => this.porchRadio()),
      item('a2-bed', 'house', 'bed', 2.4, () => 'Sleep', () => this.sleep()),
      item('a2-wait', 'house', 'wait', 2.6, () => 'Wait', () => this.waitNext()),
      item('a2-road', 'house', 'road', 2.6, () => 'The ridge road', () => this.enter('road')),
      item('a2-home', 'road', 'home', 3, () => 'Back to the house', () => this.enter('house')),
      item('a2-lot', 'road', 'lot', 3.2, () => 'The station', () => this.enter('lot')),
      item('a2-town', 'road', 'town', 2.6, () => 'Main Street', () => this.enter('main')),
      item('ms-exit', 'main', 'exit', 2.8, () => 'Back up to the ridge road', () => this.enter('road', { from: 'main' })),
      item('ms-bench', 'main', 'bench', 2.2, () => 'Sit a while', () => this.waitNext()),
      item('ms-sheriff', 'main', 'sheriffDoor', 2.0, () => "Sheriff's office", () => { if (this.a3day) return; this.game.toastMsg(this.npcs.live.has('boone') ? 'Locked. Boone does his Saturdays out on the steps.' : 'Locked. A card in the glass: CALL 911 OR WAIT ON THE STEPS.'); }, () => !this.a3day),
      item('ms-post', 'main', 'postDoor', 2.0, () => 'Post office', () => this.game.toastMsg(this.npcs.live.has('loretta') ? 'Loretta is right there at the door.' : 'SATURDAY 9 TO 3. The lobby is dark.')),
      item('ms-grocery', 'main', 'groceryDoor', 2.0, () => "Pike's Grocery", () => this.game.toastMsg(this.npcs.live.has('junebug') ? 'June Bug runs it from the sidewalk on Saturdays. Ask him.' : 'Closed. A sign: BACK 7 A.M.')),
      item('ms-diner', 'main', 'dinerDoor', 2.0, () => "Miss Dess's", () => this.dinerDoor()),
      item('dn-exit', 'diner', 'exit', 2.2, () => 'Back out to Main Street', () => this.leaveDiner()),
      item('dn-booth', 'diner', 'eatBooth', 1.9, () => this.w().dinerFed ? 'Linger over coffee' : 'Sit and eat', () => this.w().dinerFed ? this.waitNext() : this.dinerEat('booth')),
      item('dn-stool', 'diner', 'eatStool', 1.5, () => 'Take the stool and eat', () => this.dinerEat('stool'), () => !this.w().dinerFed),
      item('dn-photo', 'diner', 'photo', 2.6, () => 'The photo behind the register', () => this.photo()),
      item('dn-menu', 'diner', 'menu', 3.2, () => 'The menu board', () => this.game.sheet("MISS DESS'S", '<ul><li><b>Fried fish plate</b> — 4.95</li><li><b>Smothered chops</b> — 5.75</li><li><b>Greens · yams · mac</b> — 1.50</li><li><b>Cornbread</b> — .75</li><li><b>Sweet tea · coffee</b> — .90</li><li><b>Peach cobbler</b> — 1.95</li></ul><p>OPEN 7-3 · THURSDAY THROUGH SUNDAY</p>')),
      item('dn-radio', 'diner', 'radio', 2.2, () => this.radioOn ? 'Diner radio (96.9)' : 'Turn the diner radio back on', () => { if (!this.radioOn){ this.radioOn = true; } this.npcs.radio('diner'); }),
      item('dn-juke', 'diner', 'jukebox', 1.8, () => 'Jukebox', () => this.game.toastMsg('OUT OF ORDER. A dime taped to the glass, and somebody\'s initials.')),
      item('dn-ticket', 'diner', 'ticket', 1.8, () => 'The ticket', () => this.readNote(8), () => !!(this.diner && this.diner.ticket.visible)),
      item('ms-feed', 'main', 'feedDoor', 2.0, () => 'Feed & Seed', () => this.game.toastMsg('CLOSED SATURDAY AFTERNOONS. Seed corn is in.')),
      item('ms-barber', 'main', 'barberDoor', 2.0, () => "Leon's Barber", () => this.game.toastMsg('BACK AT 1. The chair is empty.')),
      item('ms-church', 'main', 'churchSign', 2.4, () => this.day === 'sun' ? 'Walk up the hill to Mt. Zion' : 'The church sign', () => this.day === 'sun' ? this.enter('church') : this.game.sheet('MT. ZION A.M.E.', '<p>HOMECOMING SUNDAY · 11:00</p><p>Covered dish to follow. All welcome.</p>')),
      item('mz-exit', 'church', 'exit', 2.8, () => 'Back down the hill to Main Street', () => this.enter('main', { from: 'church' })),
      item('mz-sign', 'church', 'sign', 2.6, () => 'The church sign', () => this.game.sheet('MT. ZION A.M.E. CHURCH', '<p>EST. 1867</p><p>REV. SAMUEL ODOM, PASTOR</p><p>HOMECOMING SUNDAY · 11 AM<br>Covered dish to follow. All welcome.</p>')),
      item('mz-program', 'church', 'program', 1.9, () => 'A homecoming program', () => this.program()),
      item('mz-seat', 'church', 'seat', 1.7, () => this.minute < 660 ? 'Take a seat for the service' : 'Slip into the pew', () => this.service(), () => this.minute >= 630 && this.minute < 745 && !this.npcs.town().attendedService),
      item('mz-tables', 'church', 'tables', 1.8, () => this.npcs.live.has('earl_s') ? 'Sit down across from Earl' : 'Sit at the table a while', () => this.sitTables(), () => this.day === 'sun' && this.minute >= 760),
      item('mz-radio', 'church', 'carRadio', 2.4, () => 'Car radio', () => this.churchRadio(), () => !!(this.church && this.church.car)),
      item('a2-pie', 'house', 'pie', 2.4, () => "Andre's pie plate", () => this.game.sheet('PIE PLATE', '<p>Sweet potato, on a tin plate, at the foot of the cedar where the yard stops. One slice gone already. It isn\'t for you.</p><p class="dim">"Grandmama\'s rule." Andre didn\'t explain it, and didn\'t stay.</p>'), () => this.day === 'sun' && !!(this.house && this.house.pie && this.house.pie.visible)),

      item('a2-note9', 'lot', 'note9', 2.2, () => 'A note on the counter', () => this.readNote(9)),
      { id: 'a2-figure', range: 2.6, cone: 0.45,
        pos: () => this.double && this.zone === 'lot' ? this.double.root.position.clone().setY(1.4) : null,
        ok: () => this.active && !this.busy && this.zone === 'lot' && !!this.double,
        label: () => 'Speak to the clerk', use: () => this.speak() },
      { id: 'ms-radio-andre', range: 2.6, cone: 0.45, pos: () => this.zone === 'main' && this.main ? this.main.spots.andreRadio.clone() : null,
        ok: () => this.active && !this.busy && this.zone === 'main' && !this.npcs.talking,
        label: () => this.radioOn ? 'Porch radio (101.3)' : 'Turn up the porch radio', use: () => { this.radioOn = true; const r = this.main.spots.andreRadio; this.radioAt = [r.x, r.y, r.z]; this.radioIdx = 0; this.npcs.radio('andre'); } },
      { id: 'ms-radio-patrol', range: 2.4, cone: 0.45, pos: () => this.zone === 'main' && this.main && this.main.cars.patrol && this.main.cars.patrol.g.visible && !this.main.cars.patrol.driving ? this.main.spots.patrolRadio.clone() : null,
        ok: () => this.active && !this.busy && this.zone === 'main' && !this.npcs.talking,
        label: () => 'Car radio', use: () => this.npcs.radio('patrol') },
      ...[['boone', 'main'], ['tyler', 'main'], ['loretta', 'main'], ['junebug', 'main'], ['andre', 'main'], ['dess', 'diner'], ['earl', 'diner'], ['mabel', 'diner'], ['demarcus', 'diner'], ['diane', 'diner'],
        ['odom', 'church'], ['odom_s', 'church'], ['alvin', 'church'], ['tamika', 'church'], ['tamika_t', 'church'], ['ruth', 'church'], ['harold', 'church'], ['lashonda', 'church'], ['earl_s', 'church'],
        ['bernie_c', 'creek'], ['boone_m', 'main'], ['tyler_m', 'main'], ['loretta_m', 'main'], ['otis', 'church'], ['tamika_m', 'church'], ['bernie_h', 'house']].map(([id, zn]) => ({ id: ({ main: 'ms-npc-', diner: 'dn-npc-', church: 'mz-npc-', creek: 'cr-npc-', house: 'hs-npc-' })[zn] + id, range: zn === 'diner' ? 1.9 : id === 'odom' || id === 'tamika' ? 3.4 : 2.4, cone: 0.5,
        pos: () => { const a = this.zone === zn && this.npcs && this.npcs.live.get(id); return a && !a.leaving ? a.root.position.clone().setY((a.seated ? 1.05 : 1.45) + (a.seated ? 0 : (a.baseY || 0))) : null; },
        ok: () => this.active && !this.busy && this.zone === zn && !this.npcs.talking && !!this.npcs.pick(this.npcs.def(id) || {}),
        label: () => 'Talk to ' + this.npcLabel(id), use: () => this.npcs.talk(id) })),
      { id: 'a2-lot-road', range: 3, pos: () => this.zone === 'lot' ? V(4.6, 1.2, 24) : null,
        ok: () => this.active && !this.busy && this.zone === 'lot',
        label: () => 'The ridge road', use: () => this.enter('road') }
    );
    const wall = INTER.find(i => i.id === 'office-wall');
    if (wall){
      const use = wall.use, label = wall.label;
      wall.label = () => (me.active && me.zone === 'lot') ? 'Punch your card' : label();
      wall.use = () => (me.active && me.zone === 'lot') ? me.punchClock() : use();
    }
    this.mountLate(INTER, item);
    this.installCine(CINE);
    on(EV.FORGET, () => { const was = this.active || this.booted; this.stop(); if (was) this.eng.toTitle(); });
    const b1 = document.getElementById('btn-weekend');
    const goPart2 = () => { this.startSunday(); };
    const p1 = document.getElementById('btn-part1');
    if (p1) p1.onclick = goPart2;
    const back = document.getElementById('btn-part2-title');
    if (back) back.onclick = () => { this.stop(); this.eng.toTitle(); };
    const replay = document.getElementById('btn-part2-replay');
    if (replay) replay.onclick = () => this.replaySunday();
  }

  installCine(CINE){
    const snap = CINE.to.bind(CINE);
    CINE.to = (pos, look, frames) => {
      if (!frames){ snap(pos, look); return Promise.resolve(true); }
      return this.glide(pos, look, frames);
    };
    CINE.zone = (id, opt) => this.cineZone(id, opt || {});
    CINE.clock = (minute) => { this.minute = minute; this.applyLook(); return fmtMinute(minute); };
    CINE.fog = (density) => { if (this.world.scene.fog) this.world.scene.fog.density = density; this.fogMul = 0; return density; };
    CINE.rider = (opt) => this.cineRider(opt || {});
    CINE.platEye = () => this.cineEye();
    CINE.double = () => this.cineDouble();
    CINE.cam2 = () => this.cineCam2();
    CINE.alreadyIn = () => this.cineRack();
    CINE.fixedDt = 1 / 24;
  }

  npcLabel(id){ return ({ boone: 'Sheriff Boone', tyler: 'Tyler', loretta: 'Loretta', junebug: 'June Bug', andre: 'Andre', dess: 'Miss Dess', earl: 'Earl', mabel: 'Mabel', demarcus: 'DeMarcus', diane: 'Diane', odom: 'Rev. Odom', odom_s: 'Rev. Odom', alvin: 'Deacon Alvin', tamika: 'Tamika', tamika_t: 'Tamika', ruth: 'Mother Ruth', harold: 'Brother Harold', lashonda: 'LaShonda', earl_s: 'Earl', bernie_c: 'Miss Bernie', bernie_h: 'Miss Bernie', boone_m: 'Sheriff Boone', tyler_m: 'Tyler', loretta_m: 'Loretta', otis: 'Otis Lang', tamika_m: 'Tamika' })[id] || id; }
  dinerOpen(){ const m = this.minute; return this.day !== 'mon' && m >= 7 * 60 && m < 15 * 60; }   // Thu-Sun 7-3; Saturday is a Thursday-to-Sunday day
  dinerDoor(){
    if (!this.dinerOpen()){ this.game.toastMsg("Miss Dess's. OPEN 7-3, THURSDAY THROUGH SUNDAY. The chairs are up on the tables."); return; }
    this.enter('diner');
  }
  leaveDiner(){ return this.enter('main', { from: 'diner' }); }
  photo(){
    const w = this.w(); const t = this.npcs.town(); t.sawPhoto = true;
    this.game.sheet('BEHIND THE REGISTER', '<p>A staff photo, gone brown at the edges. 1967 in pencil on the mat.</p><p>An older waitress in a white apron, and beside her a young woman who stands the way Miss Dess stands. The older one\'s face is soft, like the camera moved just for her.</p><p>No names on the back. You checked.</p>');
    if (!t.photoLogged){ t.photoLogged = true; this.game.log('The 1967 photo behind Miss Dess\'s register: an older waitress beside a young Dess. No names.', 'TOWN'); }
    this.save();
  }
  async dinerEat(where){
    const w = this.w(); if (w.dinerFed || this.busy) return;
    if (this.minute >= 14 * 60 + 40){ this.game.say('Miss Dess', 'Grill\'s off, baby. Come back tomorrow. I open at seven.'); return; }
    let pick = 0;
    if (this.npcs.live.has('dess')){
      await this.game.say('Miss Dess', where === 'stool' ? 'Counter\'s fine. What you having?' : 'Window booth. What you having?', { wait: true });
      pick = await this.npcs.choose(['Fried fish plate', 'Smothered chops']);
    }
    const dish = pick ? 'smothered chops, greens and cornbread' : 'the fish plate, mac and greens, a square of cornbread';
    this.busy = true;
    try {
      await this.fade(() => {
        this.minute += 25;
        const first = !w.fed;
        w.dinerFed = true; w.fed = true; this.act().fed[this.day] = true;
        if (first) this.game.change('sanity', 6);
        const sp = where === 'stool' ? this.diner.spots.ticketStool : this.diner.spots.ticketBooth;
        this.diner.ticket.position.copy(sp); this.diner.ticket.rotation.y = where === 'stool' ? 0 : -0.4; this.diner.ticket.visible = true;
        w.ticketAt = where;
        this.applyLook();
        this.game.toastMsg('You eat ' + dish + '. Sweet tea, refilled twice.' + (first ? ' +6 Sanity.' : ''));
        this.game.log('You ate at Miss Dess\'s. ' + this.dayName + ' is fed.', 'ROUTINE');
      });
    } finally { this.busy = false; }
    this.game.say('Miss Dess', 'Ticket\'s on the table. Don\'t argue with it.');
    this.save();
  }

  spot(zone, name){
    if (name === 'note9') return new THREE.Vector3(-3.5, 1.05, 0.2);
    if (name === 'ticket') return this.diner && this.diner.ticket.visible ? this.diner.ticket.position.clone() : null;
    const L = this.lateSpot && this.lateSpot(zone, name); if (L !== undefined) return L;
    if (zone === 'house' && name === 'pie') return this.house && this.house.pie ? this.house.pie.position.clone().setY(0.6) : null;
    const z = this.zoneObj(zone);
    return z && z.spots[name];
  }

  boot(){
    if (this.booted) return;
    this.stationPhys = this.eng.player.phys;
    this.house = buildHouse(this.world);
    this.road = buildRoad(this.world);
    this.main = buildMainStreet(this.world, this.eng.traffic, { low: (this.eng.settings && this.eng.settings.quality) === 'low' });
    this.diner = buildDiner(this.world);
    const low = (this.eng.settings && this.eng.settings.quality) === 'low';
    this.church = buildChurch(this.world, this.eng.traffic, { low });
    // low preset: the choir stays, the pew congregation goes (spec: cut sitters first)
    this.church.cong.mesh.visible = false; this.church.choir.mesh.visible = false;
    // Andre's pie plate at the tree line (Sunday 9:00 on)
    { const pie = new THREE.Group(); pie.name = 'pie-plate';
      const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.035, 18), new THREE.MeshStandardMaterial({ color: 0xa8aab0, roughness: 0.45, metalness: 0.6 }));
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 18, 1, false, 0, Math.PI * 1.72), new THREE.MeshStandardMaterial({ color: 0xb8622a, roughness: 0.8 }));
      fill.position.y = 0.02; pie.add(tin, fill);
      pie.position.set(120 - 3.4, 0.02, 11.2); pie.visible = false;
      this.house.group.add(pie); this.house.pie = pie; }
    this.creek = buildCreek(this.world, { low });
    this.hymn = null;
    this.npcs = this.npcs || new TownNPCs(this);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 0);
    this.sun.position.set(28, 46, 14);
    this.sun.userData.act2Keep = true;
    this.world.scene.add(this.sun);
    if (this.world.fogBase == null && this.world.scene.fog) this.world.fogBase = this.world.scene.fog.density;
    paintClock(this.house.clockTex, '8:10');
    this.bootLate();
    this.booted = true;
  }

  async loadBeats(){
    if (!this.npcs) this.npcs = new TownNPCs(this);
    await this.npcs.load();
    if (this.beats) return;
    try {
      const r = await fetch('data/story2.json');
      if (r.ok) this.beats = await r.json();
    } catch (e) { /* the lines below still play */ }
  }
  line(id, fallback){
    const b = this.beats && (this.beats.beats || []).find(x => x.id === id);
    return (b && b.text) || fallback;
  }

  async begin({ fresh = true } = {}){
    this.boot();
    await this.loadBeats();
    const name = this.game.PLAYER || this.game._keptName || (Ledger.d.act2 && Ledger.d.act2.playerName) || 'CLERK';
    if (fresh || !Ledger.d.act2 || !Ledger.d.act2.weekend){
      const startSan = this.game.G.sanity || 100;
      const prev = Ledger.d.act2 && Ledger.d.act2.sanityStart;
      const acc = copyAccuracy(Ledger.habits());
      Ledger.d.act2 = blankAct2(acc, name);
      Ledger.d.act2.sanityStart = prev || startSan;
      Ledger.d.act2.bossServed = !!this.game.G.bossServed;
      this.game.G.sanity = Ledger.d.act2.sanityStart;
    } else {
      Ledger.d.act2.playerName = Ledger.d.act2.playerName || name;
      this.game.G.sanity = Ledger.d.act2.sanity ?? this.game.G.sanity;
    }
    this.minute = this.w().minute;
    { const dl = document.getElementById('dialogue'); if (dl && !this.npcs.talking) dl.hidden = true; }   // no Act I radio caption left on screen into Saturday
    { const w = this.w(); if (w.plateEaten === undefined) w.plateEaten = !!w.fed && !w.dinerFed; }   // M3 saves: fed meant the plate
    this.loom = 0; this.ditchT = 0;   // a replayed Saturday must be able to reach the 3:00 lot again
    this.active = true;
    this.game.G.phase = 'weekend';
    this.game.G.paused = false;
    document.body.classList.add('shift');
    this.eng.show('hud-layer');
    this.world.weather = 'clear';
    if (this.world.lights) this.world.lights = { sales: true, canopy: true, sign: true, back: true };
    this.world.power = true;
    const dest = this.w().zone || 'house';
    this.zone = null;
    await this.enter(dest, { instant: !!this.eng.testMode, quiet: true, yaw: dest === 'house' ? 0 : undefined });
    this.syncMesh();
    this.applyLook();
    this.prewarm();
    this.game.hud();
    this.paintHud();
    this.eng.setControl(true);
    if (!this.eng.testMode && !IS_TOUCH()){ try { this.eng.player.lock(); } catch (e) {} }
    if (this.day === 'mon') this.mondayHello();
    else if (this.day === 'sun'){
      this.game.toastMsg('Sunday, October 30. Frost on the ridge. Homecoming at Mt. Zion, eleven o\'clock.');
      this.game.log('Sunday. Frost on the ridge. Down in town, Mt. Zion has its doors open for homecoming.', 'WEEKEND');
    } else {
      this.game.toastMsg('Saturday, October 29. The ridge house.');
      this.game.log('You kept the week. The broom is already by the door.', 'WEEKEND');
    }
    this.save();
  }
  resume(){
    const a = Ledger.d.act2;
    if (!a || !a.weekend) return false;
    if (a.flags.partOne){
      if (a.flags.act2Complete) return false;
      if (a.sunday && a.sunday.done){ if (!MONDAY_LIVE) return false; return this.startMonday(); }
      return this.startSunday();
    }
    return this.begin({ fresh: false });
  }
  // Sunday, October 30: the house at 8:10, Mt. Zion homecoming at 11:00, the covered dish after. Ends before dark (M6 is Sunday night).
  startSunday(){
    const a = this.act(); if (!a || !a.flags.partOne) return false;
    if (!a.flags.sundayReached) a.flags.sundayReached = true;
    if (!a.sunday){
      a.sunday = blankSunday(a);
      a.sunday.debtStart = a.debt; a.sunday.sanityStart = a.sanity ?? this.game.G.sanity; a.sunday.notesStart = a.notes.slice();
    }
    Ledger.save();
    return this.begin({ fresh: false });
  }
  replaySunday(){
    const a = this.act(); if (!a || !a.flags.partOne) return this.replay();
    const was = a.sunday;
    this.stop();
    const next = blankSunday(a);
    if (was){ next.debtStart = was.debtStart; next.sanityStart = was.sanityStart; next.notesStart = was.notesStart; a.debt = was.debtStart ?? a.debt; a.notes = (was.notesStart || a.notes).slice(); a.sanity = was.sanityStart ?? a.sanity; }
    a.flags.ruthPushed = false; a.flags.triedDig = false; a.fed.sun = false; a.fed.mon = false;
    delete a.monday; a.slept.sun = false;
    a.sunday = next;
    Ledger.save();
    this.game.G.sanity = a.sanity ?? this.game.G.sanity;
    this.begin({ fresh: false });
  }
  replay(){
    const start = (Ledger.d.act2 && Ledger.d.act2.sanityStart) || this.game.G.sanity || 100;
    const name = (Ledger.d.act2 && Ledger.d.act2.playerName) || this.game.PLAYER || 'CLERK';
    this.stop();
    const next = blankAct2(copyAccuracy(Ledger.habits()), name);
    next.sanityStart = start; next.sanity = start; next.playerName = name;
    Ledger.d.act2 = next;
    Ledger.save();
    this.game.G.sanity = start;
    this.begin({ fresh: false });
  }

  stop(){
    this.active = false; this.busy = false; this.forceCrt = false;
    this.clearActors();
    if (this.note9) this.note9.visible = false;
    if (this.booted){
      this.house.group.visible = false;
      this.road.group.visible = false;
      if (this.main) this.main.group.visible = false;
      if (this.diner) this.diner.group.visible = false;
      if (this.church) this.church.group.visible = false;
      if (this.creek) this.creek.group.visible = false;
      this.stopLate();
      this.hymnStop();
      this.showStation(true);
      this.eng.player.phys = this.stationPhys;
      if (this.eng.guard) this.eng.guard.phys = this.stationPhys;
      if (this.sun) this.sun.intensity = 0;
      this.restoreCam();
    }
    const ov = document.getElementById('cliff');
    if (ov){ ov.classList.remove('on'); ov.hidden = true; }
    document.body.classList.remove('cliff-on');
    if (this.eng.camOverride && this._ownCam) this.eng.camOverride = null;
  }

  // compile every weekend zone once, under the weekend light set, while the card/fade covers it (no hitch on the first walk into town)
  prewarm(){
    const r = this.eng.renderer, cam = this.eng.camera; if (!r || !r.compile) return;
    const z = this.zone, G = { house: this.house && this.house.group, road: this.road && this.road.group, main: this.main && this.main.group, diner: this.diner && this.diner.group, church: this.church && this.church.group, creek: this.creek && this.creek.group };
    const show = (zone) => {
      for (const k in G) if (G[k]) G[k].visible = k === zone;
      if (zone === 'lot') this.showStation(true); else this.showStation(false);
    };
    const prevRT = r.getRenderTarget(), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    // each zone has its own visible light set, so each compiles under its own state
    const minute = this.minute, sun = this.sun ? this.sun.intensity : 0;
    // lotNight twice: once after the town zones (the road light state) and once after the house (the 3 AM pull to the lot)
    // Sunday adds Mt. Zion, compiled with the choir and the congregation showing (their sway material is one fixed program)
    // Sunday night and Monday add the creek (its flashlight changes the light set) and the night lot
    const order = this.day === 'mon' ? ['house', 'road', 'main', 'church', 'main', 'lotNight', 'house', 'lotNight']
      : this.day === 'sun' ? ['house', 'road', 'creek', 'road', 'main', 'diner', 'church', 'main', 'lotNight', 'house', 'lotNight'] : ['house', 'road', 'main', 'diner', 'lotNight', 'house', 'lotNight'];
    for (const zone of order){
      const zk = zone === 'lotNight' ? 'lot' : zone;
      if (zk !== 'lot' && !G[zk]) continue;
      show(zk);
      const temp = [];
      if (zk === 'church' && this.church){ this.church.choir.mesh.visible = true; this.church.cong.mesh.visible = true; }
      const undo = this.prewarmLate ? this.prewarmLate(zk) : null;
      if ((zk === 'main' || zk === 'diner' || zk === 'church' || zk === 'creek' || zk === 'house') && this.npcs && this.npcs.data){
        for (const n of this.npcs.data.npcs || []) if ((n.zone || 'main') === zk && !this.npcs.live.has(n.id)){ const a = this.npcs.spawn(n, false); if (a) temp.push(n.id); }
      }
      // the lot is only ever seen after dark: compile it under the night look with the clerk behind the glass (its own skin/top programs)
      let dbl = false;
      if (zone === 'lotNight'){
        this.minute = 22 * 60; this.applyLook();
        if (!this.double){ this.spawnDouble(); dbl = !!this.double; }
      }
      // the frame renders through the post chain into a linear, untonemapped target: compile against the same kind of target
      // compile() skips the shadow pass: draw one tiny frame with the shadow maps forced so caster depth programs (skinned NPCs, the clerk) exist too
      // three draws the shadow pass with the previous frame's light state, so the first frame in a zone uses the last zone's lights: draw it twice
      if (r.shadowMap && r.shadowMap.enabled){ try { const nu = r.shadowMap.needsUpdate; for (let i = 0; i < 2; i++){ r.shadowMap.needsUpdate = true; r.setRenderTarget(rt); r.render(this.world.scene, cam); } r.shadowMap.needsUpdate = nu; } catch (e) { /* first frame will build them instead */ } }
      try { r.setRenderTarget(rt); r.compile(this.world.scene, cam); } catch (e) { console.warn('prewarm', e && e.message); }
      // the lot also feeds the CCTV/DVR chain (forceCrt): render each camera once so its target and post shaders exist before the first night visit
      if (zone === 'lotNight' && this.eng.fx && this.world.cams) for (const c of this.world.cams){ try { this.eng.fx.renderCam(this.world.scene, c, 0.1); } catch (e) { /* the feed starts cold, no harm */ } }
      for (const id of temp) this.npcs.despawn(id);
      if (undo) undo();
      if (zk === 'church' && this.church) this.svcVis();
      if (dbl){ this.eng.actors.remove(this.double); this.double = null; }
      if (zone === 'lotNight'){ this.minute = minute; this.applyLook(); if (this.sun) this.sun.intensity = sun; }
    }
    r.setRenderTarget(prevRT); rt.dispose();
    show(z);
  }
  showStation(on){
    const scene = this.world.scene;
    if (!this._vis){
      this._vis = new Map();
      for (const c of scene.children) this._vis.set(c, c.visible);
    }
    for (const c of scene.children){
      if ((c.userData && c.userData.act2Keep) || c === this.world.hemi || c === this.sun) continue;
      if (on){ if (this._vis.has(c)) c.visible = this._vis.get(c); }
      else { if (!this._vis.has(c)) this._vis.set(c, c.visible); c.visible = false; }
    }
  }

  async enter(zone, opt = {}){
    if (this._entering) return;
    if (!opt.quiet && this.minute < 18 * 60 && zone === 'lot' && this.zone !== zone){
      if (!this._darkTold){ this._darkTold = true; this.game.toastMsg('The lot is Dale\'s until dark. You\'re off.'); }
      return;
    }
    if (!opt.quiet && zone === 'main' && this.zone !== zone && this.zone !== 'church'){
      const h = (this.minute / 60) % 24;
      if (this.minute >= 17 * 60 + 30 || h < 7){
        if (!this._darkTold){ this._darkTold = true; this.game.toastMsg('Main Street rolls up at five-thirty. Nobody down there now.'); }
        return;
      }
    }
    if (!opt.quiet && zone === 'creek' && this.zone !== zone && !this.creekOpen()){ this.game.toastMsg(this.creekNo()); return; }
    if (!opt.quiet && zone === 'church' && this.zone !== zone && this.day === 'mon'){
      if (this.minute < 14 * 60 + 30 || this.minute >= 17 * 60 + 30){ this.game.toastMsg(this.minute < 870 ? 'Mt. Zion\'s lot is roped off. A sign: TRUNK-OR-TREAT 3:00.' : 'The church is locked up. Candy wrappers on the grass.'); return; }
    }
    else if (!opt.quiet && zone === 'church' && this.zone !== zone){
      if (this.day !== 'sun'){ this.game.toastMsg('Mt. Zion. HOMECOMING SUNDAY · 11:00.'); return; }
      if (this.minute >= 17 * 60 + 30 || this.minute < 8 * 60){ this.game.toastMsg('The church is locked up. The lot is empty.'); return; }
    }
    if (!opt.quiet && zone === 'diner' && this.zone !== zone && !this.dinerOpen()){ this.game.toastMsg("Miss Dess's. OPEN 7-3, THURSDAY THROUGH SUNDAY."); return; }
    this._darkTold = false;
    this._entering = true;
    try {
      const go = () => this.switchTo(zone, opt);
      if (opt.instant) await go();
      else await this.fade(go);
    } finally { this._entering = false; }
  }

  async switchTo(zone, opt){
    const prev = this.zone;
    this.clearActors();
    this.boot();
    this.zone = zone;
    this.radioOn = false;
    const hop = prev && !opt.quiet;
    const doorHop = zone === 'diner' || prev === 'diner';   // the diner door is a step off the sidewalk
    this.radioAt = null; this.radioIdx = null;
    const churchHop = zone === 'church' || prev === 'church';
    const creekHop = zone === 'creek' || prev === 'creek';
    if (hop) this.minute += doorHop ? 1 : churchHop ? 8 : creekHop ? 7 : zone === 'lot' ? 8 : (zone === 'main' || prev === 'main') ? 10 : 6;
    if (zone !== 'church') this.hymnStop();
    if (zone !== 'lot'){
      this.showStation(false);
      this.house.group.visible = zone === 'house';
      this.road.group.visible = zone === 'road';
      this.main.group.visible = zone === 'main';
      this.diner.group.visible = zone === 'diner';
      this.church.group.visible = zone === 'church';
      this.creek.group.visible = zone === 'creek';
      const phys = this.physFor(zone);
      this.eng.player.phys = phys;
      if (this.eng.guard) this.eng.guard.phys = phys;
    } else {
      this.house.group.visible = false;
      this.road.group.visible = false;
      this.main.group.visible = false;
      this.diner.group.visible = false;
      this.church.group.visible = false;
      this.creek.group.visible = false;
      this.showStation(true);
      this.eng.player.phys = this.stationPhys;
      if (this.eng.guard) this.eng.guard.phys = this.stationPhys;
      this.world.power = true;
      this.world.weather = 'clear';
      this.world.lights = { sales: true, canopy: true, sign: true, back: true };
    }
    let yaw = opt.yaw != null ? opt.yaw : (zone === 'house' ? 0 : zone === 'road' ? Math.PI : zone === 'main' ? Math.PI : 0);
    let spawn = zone === 'house' ? this.house.spots.spawn : zone === 'road' ? this.road.spots.spawn : zone === 'main' ? this.main.spots.spawn : zone === 'diner' ? this.diner.spots.spawn : zone === 'church' ? this.church.spots.spawn : zone === 'creek' ? this.creek.spots.spawn : new THREE.Vector3(4.6, 0, 6.2);
    if (zone === 'church' && opt.yaw == null) yaw = Math.PI;
    if (zone === 'main' && (opt.from === 'church' || prev === 'church')){ const cs = this.main.spots.churchSign; spawn = new THREE.Vector3(cs.x + 1.5, 0, cs.z); if (opt.yaw == null) yaw = Math.PI; }
    if (zone === 'diner' && opt.yaw == null) yaw = Math.PI;
    if (zone === 'main' && (opt.from === 'diner' || prev === 'diner')){ spawn = this.main.spots.dinerDoor; if (opt.yaw == null) yaw = Math.PI / 2; }
    if (zone === 'road' && (opt.from === 'main' || prev === 'main')){ spawn = this.road.spots.fromTown; if (opt.yaw == null) yaw = Math.PI / 2; }
    if (zone === 'road' && prev === 'creek'){ spawn = this.trailSpot().clone().setY(0); spawn.x += 1.8; if (opt.yaw == null) yaw = Math.PI; }
    this.place(spawn, yaw);
    const a = this.act();
    if (a){
      a.visits[zone] = (a.visits[zone] || 0) + 1;
      const W = this.w(); W.zone = zone; W.minute = this.minute;
    }
    if (zone === 'road') this.onRoad(opt);
    if (zone === 'lot') this.onLot(opt);
    if (zone === 'house') this.syncMesh();
    if (zone === 'diner') this.onDiner(opt);
    if (zone === 'church') this.onChurch(opt);
    this.onZoneLate(zone, prev, opt);
    if (this.npcs){ this.npcs.lastMinute = null; this.npcs.sync(this.minute, true); }
    if (zone === 'main' && this.npcs) this.npcs.lastMinute = this.minute;
    this.applyLook();
    this.save();
    if (hop && !opt.quiet && zone === 'diner') this.game.toastMsg('The bell over the door. Grease, coffee, a radio low behind the counter.');
    else if (hop && !opt.quiet && prev === 'diner') this.game.toastMsg('Back out on the sidewalk. ' + fmtMinute(this.minute) + '.');
    else if (hop && !opt.quiet && (zone === 'creek' || prev === 'creek')) this.game.toastMsg(zone === 'creek' ? 'Down the trail through the trees. The frost gets thicker, then stops.' : 'Back up the trail to the ridge road. ' + fmtMinute(this.minute) + '.');
    else if (hop && !opt.quiet && zone === 'church' && this.day === 'mon') this.game.toastMsg('Up the hill to Mt. Zion. Trunks open in the lot, folding tables, a coffee urn.');
    else if (hop && !opt.quiet && zone === 'church') this.game.toastMsg(this.minute < 660 ? 'Up the hill to Mt. Zion. Cars on the grass, hats, an organ warming up.' : 'Up the hill to Mt. Zion. ' + fmtMinute(this.minute) + '.');
    else if (hop && !opt.quiet && prev === 'church') this.game.toastMsg('Back down the hill to Main Street. ' + fmtMinute(this.minute) + '.');
    else if (hop && !opt.quiet) this.game.toastMsg(zone === 'lot' ? 'Eight minutes, down to the lot.' : zone === 'main' ? 'Ten minutes down the hill into town.' : prev === 'main' ? 'Ten minutes back up the hill.' : 'A few minutes along the ridge.');
  }

  onDiner(opt){
    const w = this.w();
    this.radioOn = true; this.radioAt = [this.diner.spots.radio.x, this.diner.spots.radio.y, this.diner.spots.radio.z]; this.radioIdx = 2;
    const tk = this.diner.ticket;
    tk.visible = !!w.ticketAt && !this.act().notes.includes(8);
    if (tk.visible){ const sp = w.ticketAt === 'stool' ? this.diner.spots.ticketStool : this.diner.spots.ticketBooth; tk.position.copy(sp); tk.rotation.y = w.ticketAt === 'stool' ? 0 : -0.4; }
    if (!opt.quiet && !(this._said || {}).dess && this.npcs.live.has('dess')){
      (this._said = this._said || {}).dess = true;
      setTimeout(() => { if (this.zone === 'diner' && !this.npcs.talking) this.game.say('Miss Dess', 'Come on in, let the heat out. Sit anywhere that\'s empty.'); }, 700 * this.k);
    }
  }
  // the eye in the ditch: Saturday after 11:30; Halloween night from 7:00 (the thin one)
  eyeFrom(){ return this.day === 'mon' ? 19 * 60 : this.day === 'sat' ? 23 * 60 + 30 : Infinity; }
  onRoad(opt){
    const w = this.w();
    if (this.minute >= this.eyeFrom() && w && !w.roadDebt && !opt.quiet){
      w.roadDebt = true; this.addDebt(0.5);
      this.game.log('The low road, after dark. The book marks it.', 'DEBT');
    }
    if (this.minute >= this.eyeFrom()){
      this.spawnEye();
      if (!opt.quiet && !(this._said || {}).plat){
        (this._said = this._said || {}).plat = true;
        this.game.say('THE DITCH', this.line('plat', 'In the ditch, something on two legs keeps your pace. One pale eye.'));
      }
    }
  }
  onLot(opt){
    this.spawnDouble();
    this.ensureNote();
    this.forceCrt = true;
    if (!opt.quiet && !(this._said || {}).glass){
      (this._said = this._said || {}).glass = true;
      const acc = this.act().copyAccuracy;
      const tag = acc < 0.4 ? ' The name tag is on the wrong side.' : (acc < 0.66 ? ' One stop, a little late.' : ' The chores are in order.');
      this.game.say('THE GLASS', this.line('glass', 'Through the glass: a clerk in your uniform. It does not lunge.') + tag);
    }
  }

  physFor(zone){
    const z = this.zoneObj(zone) || this.road;
    if (!z.phys){ z.phys = new Physics(z.colliders); z.phys.build(); }
    return z.phys;
  }
  place(v, yaw){
    const p = this.eng.player;
    p.pos.set(v.x, 0, v.z); p.yaw = yaw; p.pitch = -0.04;
    if (p.body){ p.body.x = v.x; p.body.z = v.z; }
  }

  syncMesh(){
    if (!this.house) return;
    const up = this.w().broomUp;
    const b = this.house.broom;
    b.rotation.z = up ? 0 : 1.25; b.position.y = up ? 0 : 0.02;
    this.house.porch.intensity = this.w().porchOn ? 7 : 0;
    this.house.bulbMat.emissiveIntensity = this.w().porchOn ? 2.2 : 0;
    this.house.plate.visible = !this.w().plateEaten;
    this.house.saltLine.visible = !!(this.act() && this.act().routines && this.act().routines.saltLine);
    this.syncHouseLate();
  }
  toggleBroom(){
    const up = !this.w().broomUp;
    this.w().broomUp = up;
    if (this.act() && this.act().routines) this.act().routines.broomByDoor = up;
    this.syncMesh();
    this.game.toastMsg(up ? 'Straws up, by the door.' : 'You laid it down.');
    this.save();
  }
  toggleLight(){
    const on = !this.w().porchOn;
    this.w().porchOn = on;
    if (this.act() && this.act().routines) this.act().routines.porchLight = on;
    this.syncMesh();
    const h = (this.minute / 60) % 24;
    this.game.toastMsg(on ? (h >= 17.4 && h < 18.6 ? 'On by 5:30. The ridge can see the house.' : 'The porch light is on.') : 'You switched it off.');
    this.save();
  }
  eat(){
    const w = this.w(); if (w.plateEaten) return;
    const first = !w.fed;
    w.plateEaten = true; w.fed = true; this.act().fed[this.day] = true;
    this.house.plate.visible = false;
    if (first) this.game.change('sanity', 6);
    this.game.toastMsg((this.eatLine && this.eatLine(first)) || (first ? 'You eat. It is still warm. +6 Sanity.' : 'You were already full. You eat it anyway, cold, standing up. Bernie will ask.'));
    this.game.log('You ate. ' + this.dayName + ' is fed.', 'ROUTINE');
    this.save();
  }
  laySalt(){
    this.act().routines.saltLine = true;
    this.house.saltLine.visible = true;
    this.game.toastMsg('A line at the back door. One packet.');
    this.save();
  }
  porchRadio(){
    this.radioOn = !this.radioOn;
    const r = this.house.spots.radio; this.radioAt = r ? [r.x, r.y, r.z] : null; this.radioIdx = 0;
    if (this.day === 'sun' && this.minute >= 650 && this.minute < 760 && this.radioOn){ this.radioIdx = 1; this.homecomingRadio(); AU.radio(); return; }
    if (this.radioOn && this.porchRadioLate()){ AU.radio(); return; }
    this.game.say('101.3', this.line('radio815', 'The Hornets won. Under the bed, barely there: still on the clock.'));
    AU.radio();
  }
  readNote(n){
    if (n >= 11) return this.readNoteLate(n);
    const text = n === 7
      ? this.line('note7', 'Broom stays straws-up here too. Eat something. Don\'t walk the low road after dark unless you have to. — B.')
      : n === 8 ? this.line('note8', 'Paid. You look tired, baby. Come by before I close.')
      : n === 10 ? this.line('note10', 'I told you not to argue with it. I didn\'t say don\'t look. Looking is how you know to go home.')
      : this.line('note9', 'SHIFTS KEPT. WEEKEND COVERED.');
    if (n === 8 && !this.act().notes.includes(8)) this.game.log('Miss Dess\'s ticket: "Paid." In her hand, not yours.', 'NOTE');
    this.found(n);
    if (n === 10){ this.found(10); this.game.sheet('NOTE — EARL', `<p><i>${esc(text)}</i></p><p class="dim">Carpenter\'s pencil, on the back of a homecoming program. He pushed it across the table and went back to his plate.</p>`); this.save(); return; }
    this.game.sheet(n === 7 ? 'NOTE — B.' : n === 8 ? "TICKET — MISS DESS'S" : 'NOTE', n === 8 ? `<p><i>${esc(text)}</i></p><p class="dim">Green check pad, one line crossed out. No total.</p>` : `<p>${esc(text)}</p>`);
    this.save();
  }
  found(n){ const a = this.act(); if (a && !a.notes.includes(n)) a.notes.push(n); }
  book(){
    const a = this.act();
    const row = (k, v) => `<li><b>${k}</b> — ${v}</li>`;
    const near = a.copyAccuracy >= 0.66 ? 'close' : a.copyAccuracy < 0.4 ? 'off' : 'near';
    this.game.sheet('RECORD BOOK', `<ul>
      ${row('Broom by the door', a.routines.broomByDoor ? 'STRAWS UP' : 'DOWN')}
      ${row('Porch light', a.routines.porchLight ? 'ON' : 'OFF')}
      ${row('Salt line', a.routines.saltLine ? 'LAID' : '—')}
      ${row('Fed, Saturday', a.fed.sat ? 'YES' : 'NO')}
      ${row('Notes', a.notes.length ? a.notes.join(', ') : '—')}
      ${a.town && a.town.envelope ? row('Envelope (post office)', 'one spare name tag. You did not order it.') : ''}
      ${a.town && a.town.salt ? row('Salt (Pike\'s)', 'one box. Back door, not the front.') : ''}
      ${a.weekend && a.weekend.dinerFed ? row('Miss Dess\'s', a.notes.includes(8) ? 'ate. The ticket said Paid.' : 'ate.') : ''}
      ${a.town && a.town.sawPhoto ? row('The 1967 photo', a.town.askedPhoto ? '"Somebody who used to work here."' : 'no names.') : ''}
      ${a.sunday ? row('Fed, Sunday', a.fed.sun ? (a.sunday.town && a.sunday.town.tamikaPlate ? 'YES. Tamika\'s plate.' : 'YES') : 'NO') : ''}
      ${a.sunday && a.sunday.town && a.sunday.town.attendedService ? row('Mt. Zion, 11:00', 'sat through the service. The choir sang the verses everyone knows.') : ''}
      ${a.sunday && a.notes.includes(10) ? row('Earl', '"Looking is how you know to go home."') : ''}
      ${a.sunday && a.sunday.town && a.sunday.town.ruthAsked1 ? row('Mother Ruth\'s bag', a.flags.ruthPushed ? 'you pushed. She went inside.' : '"It isn\'t for today."') : ''}
      ${this.bookLate(row)}
      ${row('DEBT', a.debt.toFixed(2))}
    </ul><p>How close the week sits: ${near}.</p>`);
  }
  waitNext(){
    const m = this.minute;
    if (this.zone === 'diner'){
      const next = [600, 690, 780, 870].find(t => t > m + 1);
      if (next == null){ this.game.toastMsg('Miss Dess is wiping the counter around you. Closing time.'); return; }
      this.minute = next;
      this.applyLook();
      this.game.toastMsg('Coffee, refilled without asking. ' + fmtMinute(this.minute) + '.');
      this.save();
      return;
    }
    if (this.zone === 'main'){
      const next = [540, 600, 690, 780, 900, 1020, 1050].find(t => t > m + 1);
      if (next == null){ this.game.toastMsg('Six o\'clock. The street is rolling up.'); return; }
      this.minute = next;
      this.applyLook();
      this.game.toastMsg('You sit on the bench a while. ' + fmtMinute(this.minute) + '.');
      this.save();
      return;
    }
    if ((this.day === 'sun' || this.day === 'mon') && this.zone === 'house'){
      const steps = this.day === 'sun' ? [540, 630, 760, 870, 1050, 1080, 1200, 1260, 1350, 1440, 1530]
        : [540, 600, 720, 870, 1035, 1080, 1140, 1260, 1350, 1410];
      const next = steps.find(t => t > m + 1);
      if (next == null){ this.game.toastMsg(this.day === 'sun' ? 'Late. Sleep.' : 'It\'s almost midnight. Stay in.'); return; }
      this.minute = next; this.judge(); this.applyLook(); this.game.toastMsg(fmtMinute(this.minute) + '.'); this.save(); return;
    }
    if (m < 17 * 60 + 30) this.minute = 17 * 60 + 30;
    else if (m < 23 * 60) this.minute = 23 * 60;
    else if (m < 23 * 60 + 30) this.minute = 23 * 60 + 30;
    else this.minute = Math.min(1620, this.minute + 30);
    this.judge();
    this.applyLook();
    this.game.toastMsg(fmtMinute(this.minute) + '.');
    this.save();
  }
  async sleep(){
    if (this.busy) return;
    if (this.minute < 17 * 60 + 30){ this.game.toastMsg('It is still light.'); return; }
    if (this.day === 'sun'){
      if (this.minute < 21 * 60){ this.game.toastMsg('Not yet. Nine o\'clock, at least. The house still ticks.'); return; }
      return this.endSunday();
    }
    if (this.day === 'mon') return this.sleepMonday();
    this.judge();
    await this.playRider();
  }

  judge(){
    const w = this.w(); if (!w) return;
    if (!w.fedJudged && this.minute >= 18 * 60){
      w.fedJudged = true;
      if (!w.fed){ this.addDebt(0.5); this.breakRoutine(); this.game.toastMsg('You did not eat. The day marks it.'); }
    }
    if (!w.porchJudged && this.minute >= 18 * 60 + 30){
      w.porchJudged = true;
      if (!w.porchOn){ this.addDebt(0.5); this.breakRoutine(); this.game.toastMsg('The porch light stayed dark past 5:30.'); }
    }
    if (!w.dayJudged && this.minute >= 18 * 60 + 30){
      w.dayJudged = true;
      if (w.fed && w.porchOn && w.broomUp){ this.addDebt(-0.25); this.game.log('The day was kept.', 'ROUTINE'); }
    }
  }
  addDebt(n){
    const a = this.act();
    a.debt = Math.max(0, Math.min(6, Math.round((a.debt + n) * 100) / 100));
  }
  breakRoutine(){
    const a = this.act();
    a.copyAccuracy = Math.max(0, Math.round((a.copyAccuracy - 0.1) * 1000) / 1000);
  }

  async playRider(){
    this.busy = true;
    const up = this.w().broomUp;
    const fed = this.w().fed;
    this.act().slept.sat = true;
    this.w().riderDone = true;
    this.minute = 26 * 60 + 10;
    this.applyLook();
    paintClock(this.house.clockTex, '2:10');
    const ov = document.getElementById('cliff');
    const cap = document.getElementById('cliff-cap');
    const skipBtn = document.getElementById('cliff-skip');
    this.eng.setControl(false);
    ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on');
    let skipped = false;
    skipBtn.hidden = !(this.act().flags.riderSeen || this.eng.testMode);
    skipBtn.onclick = () => { skipped = true; };
    const wait = async (ms) => { const end = performance.now() + ms * this.k; while (performance.now() < end && !skipped) await sleep(30); };
    const say = async (who, txt, ms) => { cap.innerHTML = `<b>${esc(who)}</b> ${esc(txt)}`; cap.classList.add('on'); await wait(ms); cap.classList.remove('on'); };
    const pillow = this.house.spots.pillow, look = this.house.spots.pillowLook;
    this._ownCam = true;
    this.eng.camOverride = { pos: new THREE.Vector3(...pillow), look: new THREE.Vector3(...look) };
    try {
      await say('', this.line('sleep', 'Weight on the chest. A short breath. On the porch, the straws.'), 2800);
      const q = this.house.quilt;
      const y0 = q.position.y, z0 = q.position.z;
      this._quiltHome = { y: y0, z: z0 };
      const t0 = performance.now();
      while (performance.now() - t0 < 2200 * this.k && !skipped){
        const u = Math.min(1, (performance.now() - t0) / (2200 * this.k));
        q.position.y = y0 - 0.06 * u; q.position.z = z0 - 0.35 * u;
        await sleep(30);
      }
      const ticks = up ? 8 : 3;
      for (let i = 0; i < ticks && !skipped; i++){ AU.noise(0.05, 0.2, 1800); await wait(380); }
      AU.tone(46, 1.4, 'sine', 0.12, 0);
      const extra = fed ? 0 : -2;
      if (up){
        this.game.change('sanity', -4 + extra);
        this.minute = 26 * 60 + 40;
        await say('', this.line('sleepUp', 'The count runs long. You wake at 2:40, grey but whole.') + ` (${-4 + extra} Sanity)`, 3200);
        this.act().flags.riderSeen = true;
      } else {
        this.act().flags.riderIn = true;
        this.addDebt(0.5); this.breakRoutine();
        this.game.change('sanity', -12 + extra);
        await say('', this.line('sleepDown', 'The count is short. It gets in. You come to under the canopy.') + ` (${-12 + extra} Sanity)`, 3400);
        this.act().flags.riderSeen = true;
        this.minute = 27 * 60;
      }
    } finally {
      if (this._quiltHome){ this.house.quilt.position.y = this._quiltHome.y; this.house.quilt.position.z = this._quiltHome.z; }
      cap.classList.remove('on'); ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on');
      skipBtn.hidden = true; this.eng.camOverride = null; this._ownCam = false;
      this.busy = false;
    }
    this.save();
    if (!up){
      await this.enter('lot', { quiet: true, instant: !!this.eng.testMode });
      this.eng.setControl(true);
    } else {
      this.applyLook();
      this.eng.setControl(true);
      this.game.toastMsg('2:40. The lot is still lit.');
    }
  }

  speak(){
    const a = this.act();
    const text = tillLine(a.copyAccuracy);
    if (!a.flags.arguedFigure){
      a.flags.arguedFigure = true;
      this.addDebt(0.5);
      this.game.change('sanity', -8);
      this.game.log('You spoke to it. (−8 Sanity)', 'FIGURE');
      this.save();
    }
    const tag = a.copyAccuracy < 0.4 ? ' The name tag is on the wrong side.' : '';
    this.game.say('THE CLERK', text + tag);
  }

  async punchClock(){
    if (this.busy) return;
    if (this.act() && this.act().flags.partOne){ AU.buzz(); this.game.toastMsg(this.day === 'mon' ? 'The clock takes the card and gives it back: ALREADY IN. There is no living clerk on the schedule tonight. There is a clerk on the schedule.' : 'The clock takes the card and gives it back: ALREADY IN.'); return; }
    this.w().punched = true;
    this.act().flags.sawRack = true;
    this.found(9);
    this.save();
    await this.cliff();
  }

  async cliff(){
    if (this.busy || (this.act() && this.act().flags.partOne)) return;
    this.busy = true;
    if (this.w()) this.w().punched = true;
    if (this.zone !== 'lot') await this.enter('lot', { quiet: true, instant: true });
    this.spawnDouble();
    this.ensureNote();
    const a = this.act();
    a.flags.sawRack = true; a.flags.sawFigure = true; this.found(9);
    const name = (a.playerName || this.game.PLAYER || 'CLERK').toUpperCase();
    const ov = document.getElementById('cliff');
    const cap = document.getElementById('cliff-cap');
    const frame = document.getElementById('cliff-cam');
    const stamp = document.getElementById('cliff-card');
    const skipBtn = document.getElementById('cliff-skip');
    this.eng.setControl(false);
    ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on');
    let skipped = false;
    skipBtn.hidden = !this.eng.testMode;
    skipBtn.onclick = () => { skipped = true; };
    const wait = async (ms) => { const end = performance.now() + ms * this.k; while (performance.now() < end && !skipped) await sleep(30); };
    const say = async (who, txt, ms) => { cap.innerHTML = `<b>${esc(who)}</b> ${txt}`; cap.classList.add('on'); await wait(ms); cap.classList.remove('on'); };
    this._ownCam = true;
    try {
      this.eng.camOverride = { pos: new THREE.Vector3(4.6, 1.55, 6.4), look: new THREE.Vector3(-5.2, 1.2, -0.4) };
      await say('THE GLASS', esc(this.line('glass', 'A clerk in your uniform. The till, counted twice.')), 2600);
      this.holdCam(true);
      frame.hidden = false;
      frame.innerHTML = `<span>CAM 2  REGISTER</span><span class="rec">● REC</span><i>SAT 10/29/2005</i>`;
      this.eng.camOverride = { pos: new THREE.Vector3(-0.4, 2.7, 2.5), look: new THREE.Vector3(-5.2, 1.15, -0.6) };
      await say('CAM 2', esc(this.line('cam2', 'The face on the tape is yours. The picture is late.')), 2800);
      frame.hidden = true;
      this.eng.camOverride = { pos: new THREE.Vector3(1.2, 1.55, -10.2), look: new THREE.Vector3(1.85, 1.35, -11.4) };
      stamp.hidden = false; stamp.className = 'on';
      stamp.innerHTML = `<div class="tc"><b>${esc(name)}</b><span class="st in">ALREADY IN</span></div>`
        + `<div class="tc"><b>SAT</b><span class="st in">IN 10:00 PM</span></div>`
        + `<div class="tc"><b>SUN</b><span class="st in">IN 10:00 PM</span></div>`
        + `<div class="tc old"><b>D. ALBRIGHT</b><span class="st out">OUT</span></div>`;
      AU.buzz();
      await say('TIME CLOCK', 'ALREADY IN', 2400);
      await say('NOTE', esc(this.line('note9', 'SHIFTS KEPT. WEEKEND COVERED.')), 2200);
      await say('THE CLERK', esc(tillLine(a.copyAccuracy)), 2200);
      const fade = document.getElementById('open-fade');
      if (fade){ fade.hidden = false; fade.classList.remove('clear'); }
      await wait(500);
    } finally {
      cap.classList.remove('on'); frame.hidden = true; stamp.hidden = true;
      ov.classList.remove('on'); ov.hidden = true; document.body.classList.remove('cliff-on');
      skipBtn.hidden = true; this.eng.camOverride = null; this._ownCam = false;
    }
    a.flags.partOne = true;
    a.weekend.minute = this.minute;
    this.save();
    this.game.G.phase = 'ending';
    this.busy = false;
    this.active = false;
    this.eng.setControl(false);
    document.body.classList.remove('shift');
    this.eng.show('part1-card');
    const fade = document.getElementById('open-fade');
    if (fade){ fade.classList.add('clear'); setTimeout(() => { fade.hidden = true; }, 400); }
  }
  // kept for old callers: the card after Sunday day
  showPart2(){ this.eng.show('part2-card'); }

  // ---------- Sunday, October 30 (M5) ----------
  sundayTick(dt){
    const w = this.w(), m = this.minute;
    // 9:00 Andre's pie plate at the tree line
    if (this.house && this.house.pie){
      if (m >= 540 && !w.pieSet){
        w.pieSet = true;
        if (this.zone === 'house' || this.zone === 'road'){
          this.game.toastMsg('Andre comes up the ridge road with a tin plate and sets it at the foot of the cedar where your yard stops.');
          setTimeout(() => { if (this.active && !this.npcs.talking) this.game.say('Andre', this.line('pie', "Grandmama's rule."), {}); }, 1400 * this.k);
        }
        this.game.log('Andre left a pie plate at the tree line. "Grandmama\'s rule."', 'TOWN');
        this.save();
      }
      this.house.pie.visible = m >= 540;
    }
    this.sundayNight(dt);
    if (!w.done && m >= 26 * 60 && !this._entering && !this.busy && !(this.npcs && this.npcs.talking)) this.endSunday({ lost: true });
  }
  svcOn(){ return this.day === 'sun' && ((this.minute >= 640 && this.minute < 755) || !!this._inService); }
  svcVis(){
    const c = this.church; if (!c) return;
    const on = this.svcOn();
    c.choir.mesh.visible = on;
    c.cong.mesh.visible = on && (this.eng.settings && this.eng.settings.quality) !== 'low';
  }
  svcTick(dt){
    const c = this.church; if (!c) return;
    this.svcVis();
    if (c.bag) c.bag.visible = !!(this.npcs && this.npcs.live.has('ruth'));
    const singing = this._inService || (this.day === 'sun' && this.minute >= 660 && this.minute < 750);
    if (singing && AU.started && !this.game.G.paused){
      if (!this.hymn){ this.hymn = new Audio('assets/audio/mtzion-hymn.mp3'); this.hymn.loop = true; this.hymn.preload = 'auto'; }
      if (this.hymn.paused){ const pr = this.hymn.play(); if (pr && pr.catch) pr.catch(() => {}); }
      // loud in the sanctuary, softer in the vestibule, through the open doors outside
      const p = this.eng.player.pos, inX = Math.abs(p.x - CX) < 6;
      let v = this._inService ? 0.8 : inX && p.z > 3 && p.z < 22 ? 0.8 : inX && p.z > 0 && p.z <= 3 ? 0.5 : Math.max(0.06, 0.25 - Math.hypot(p.x - CX, Math.min(0, p.z)) * 0.01);
      if (this.npcs && this.npcs.talking) v *= 0.55;
      this.hymn.volume = AU.muted ? 0 : v;
    } else if (this.hymn && !this.hymn.paused) this.hymn.pause();
    // the choir sways on the hymn's own clock (bars line up with the bed); idle shuffle otherwise
    const t = this.hymn && !this.hymn.paused ? this.hymn.currentTime : performance.now() / 1000;
    const amp = singing ? 1 : 0.25;
    c.choir.mat.userData.U.uTime.value = t; c.choir.mat.userData.U.uAmp.value = amp;
    c.cong.mat.userData.U.uTime.value = t; c.cong.mat.userData.U.uAmp.value = amp * 0.35;
  }
  hymnStop(){ if (this.hymn){ try { this.hymn.pause(); this.hymn.currentTime = 0; } catch (e) {} } }
  onChurch(opt){
    this.svcVis();
    if (opt.quiet || (this._said || {}).mz || this.day === 'mon') return;
    (this._said = this._said || {}).mz = true;
    const m = this.minute;
    const text = m < 640 ? 'White clapboard, a steeple, cars nosed onto the grass. Hats. Somebody\'s foil pan going in the side door.'
      : m < 755 ? 'Through the open doors: the organ, a choir in robes, a whole church on its feet.'
      : 'Folding tables on the east lawn, everything under foil. Somebody is already arguing about whose greens.';
    setTimeout(() => { if (this.zone === 'church' && !this.npcs.talking) this.game.say('MT. ZION', text); }, 700 * this.k);
  }
  hist(id){ const h = this.npcs && this.npcs.data && this.npcs.data.history && this.npcs.data.history[id]; return h && h.reviewed === true ? h.text : null; }
  program(){
    const h5 = this.hist('h5');
    const page = h5 ? '<p><b>OUR HISTORY</b></p><p>' + esc(h5) + '</p>'
      : '<p><b>OUR HISTORY</b></p><p class="dim">The history page is folded back on itself and stapled. A typed slip: <i>Corrected page to follow.</i></p>';
    this.game.sheet('HOMECOMING PROGRAM', '<p><b>MT. ZION A.M.E. CHURCH</b><br>Homecoming Sunday · October 30, 2005 · 11:00 A.M.<br>Rev. Samuel Odom, Pastor</p>'
      + '<ul><li>Prelude · organ</li><li>Call to worship · Deacon Alvin Mayfield</li><li>Hymn · "Cool Water" · Mt. Zion Choir, Sis. Tamika Mayfield-Greer directing</li><li>Welcome home · visitors, please stand</li><li>Sermon · Rev. Odom</li><li>Benediction</li><li>Covered dish on the east lawn to follow</li></ul>' + page);
    const t = this.npcs.town(); if (!t.program){ t.program = true; this.game.log('A homecoming program from the vestibule table.', 'TOWN'); this.save(); }
  }
  async service(){
    if (this.busy) return;
    const t = this.npcs.town(); if (t.attendedService) return;
    const c = this.church, V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
    const say = (who, txt) => this.game.say(who, txt, { wait: true });
    this.busy = true;
    try {
      await this.fade(() => {
        if (this.minute < 660) this.minute = 660;
        this._inService = true;
        this.svcVis(); this.applyLook(); this.paintHud();
        const toast = document.getElementById('toast'); if (toast) toast.hidden = true;
        this._ownCam = true;
        this.eng.camOverride = { pos: V3(c.spots.seatEye), look: V3(c.spots.pulpitLook) };
        this.eng.setControl(false);
      });
      const sermon = (this.npcs.data && this.npcs.data.sermon) || ['Good morning, Mt. Zion. Welcome home.'];
      for (const l of sermon) await say('REV. ODOM', l);
      this.eng.camOverride = { pos: V3(c.spots.seatEye), look: V3(c.spots.choirAt) };
      await say('THE CHOIR', this.line('choir', 'Tamika lifts both hands and the choir comes up off the risers, and the church comes up with it. "Cool Water": the verses everyone knows, and they stop where everyone stops.'));
      await this.fade(() => {
        this.minute = Math.max(this.minute, 755);
        t.attendedService = true;
        this.game.change('sanity', 3);
        this._inService = false;
        this.eng.camOverride = null; this._ownCam = false;
        const s = c.spots.seat; this.place(new THREE.Vector3(CX + 0.45, 0, s.z), Math.PI);
        this.svcVis(); this.applyLook(); this.paintHud();
      });
      this.game.toastMsg('Benediction. ' + fmtMinute(this.minute) + '. Everybody out to the lawn. +3 Sanity.');
      this.game.log('You sat through homecoming at Mt. Zion. The choir sang "Cool Water," the verses everyone knows.', 'TOWN');
    } finally {
      this._inService = false;
      if (this._ownCam){ this.eng.camOverride = null; this._ownCam = false; }
      this.busy = false;
      this.eng.setControl(true);
      this.save();
    }
  }
  sitTables(){
    if (this.busy || this.npcs.talking) return;
    const t = this.npcs.town();
    if (!this.npcs.live.has('earl_s')){
      this.minute += 15; this.applyLook();
      this.game.toastMsg('You sit a while with a paper plate. Somebody\'s uncle tells you about the winter of 1977. ' + fmtMinute(this.minute) + '.');
      this.save(); return;
    }
    if (!t.satTables){ t.satTables = true; this.game.toastMsg('You sit down across from Earl. He waits until you\'re settled.'); this.save(); }
    this.npcs.talk('earl_s');
  }
  churchRadio(){
    const live = this.minute >= 650 && this.minute < 760;
    this.game.say('1170 WGHC', live ? 'The car radio carries the same service you can hear through the doors, a half-second behind it.' : 'Gospel on 1170, low, with the windows cracked.', { radio: true });
  }
  homecomingRadio(){
    const drop = this.act().debt >= 2;
    const r = (this.npcs.data && this.npcs.data.radios) || {};
    const R = r[drop ? 'homecomingDrop' : 'homecoming'] || { label: '1170 WGHC', text: 'Live from Mt. Zion, homecoming Sunday.' };
    this.game.say(R.label, R.text, { radio: true });
    if (drop) setTimeout(() => { try { Radio.glitch('bleed', 4.5); } catch (e) { /* radio may be warming */ } }, 400);
  }
  // items handed over in conversation (npcs.give falls through to here)
  giveItem(item){
    if (this.giveLate && this.giveLate(item)){ this.save(); return; }
    const a = this.act(), w = this.w(), t = this.npcs.town();
    if (item === 'plate'){
      if (t.tamikaPlate) return;
      t.tamikaPlate = true;
      const first = !w.fed; w.fed = true; a.fed.sun = true;
      if (first) this.game.change('sanity', 6);
      this.game.toastMsg(first ? 'A paper plate under foil: macaroni, greens, a slab of pound cake. You eat half of it standing up. +6 Sanity.' : 'A plate under foil, for later. Tamika will not take no.');
      this.game.log('Tamika sent a plate home with you. Sunday is fed.', 'ROUTINE');
    } else if (item === 'note10'){
      if (!a.notes.includes(10)) this.game.log('Earl\'s note, on the back of a homecoming program: "Looking is how you know to go home."', 'NOTE');
      setTimeout(() => this.readNote(10), 60);
    } else if (item === 'leave-ruth'){
      const n = this.npcs.def('ruth'); if (n) this.npcs.despawn('ruth');
      if (this.church && this.church.bag) this.church.bag.visible = false;
      this.game.toastMsg('Mother Ruth folds her chair, takes the bag, and goes inside without looking back.');
      this.game.log('You pushed Mother Ruth about the bag. She went inside. That path is closed.', 'TOWN');
    }
    this.save();
  }
  // Sunday ends at bed (from 9:00 PM) or at 2:00 AM wherever you are ("you don't remember walking home")
  endSunday(opt = {}){
    if (this._ending || this.day !== 'sun') return;
    this._ending = true;
    try {
      const a = this.act(), w = this.w();
      this.hymnStop();
      this.clearActors();
      this.minute = Math.max(this.minute, 18 * 60 + 30); this.judge();
      w.done = true; w.minute = this.minute; w.zone = 'house'; a.slept.sun = !opt.lost && this.zone === 'house';
      if (opt.lost){ this.game.change('sanity', -5); this.game.log('Sunday night ran past two. You don\'t remember walking home. (−5 Sanity)', 'WEEKEND'); }
      a.sanity = this.game.G.sanity;
      Ledger.save();
      if (MONDAY_LIVE){ this.active = false; this.busy = false; this._ending = false; this.toMonday(opt); return; }
      this.game.G.phase = 'ending';
      this.active = false; this.busy = false;
      this.eng.setControl(false);
      if (this._ownCam){ this.eng.camOverride = null; this._ownCam = false; }
      document.body.classList.remove('shift');
      const sum = document.getElementById('sun-summary');
      if (sum) sum.textContent = 'Fed: ' + (a.fed.sun ? 'yes' : 'no') + ' · Porch light: ' + (w.porchOn ? 'on' : 'off') + ' · Broom: ' + (w.broomUp ? 'up' : 'down') + (a.flags.triedDig ? ' · You picked up the shovel' : '') + ' · Debt: ' + a.debt.toFixed(2);
      const q = document.getElementById('sun-quote');
      if (q) q.innerHTML = opt.lost ? 'Two o\'clock. You don\'t remember the walk home, only that the broom was up when you got there. <br>Tomorrow is Halloween.' : 'The house ticks. Down the hill the creek keeps talking to itself. <br>Tomorrow is Halloween.';
      this.eng.show('part2-card');
    } finally { this._ending = false; }
  }

  spawnDouble(){
    if (this.double) return;
    const A = this.eng.actors;
    if (!A.base2k || !A.base2k['male-clerk']) return;
    const name = (this.act() && this.act().playerName) || this.game.PLAYER || 'Clerk';
    const a = A.spawn({ id: 'second-shift', archetype: 'the-gentleman', isMonster: false, name, tells: [], _rig: 'male-clerk' }, new Set());
    a.noClip = true; a.root.userData.act2Keep = true; a.path = []; a.legs = null;
    a.root.position.set(-5.2, 0, -1.05);
    if (a.body){ a.body.x = -5.2; a.body.z = -1.05; }
    this.faceOn(a, name);
    this.double = a;
    this.route = choreRoute(this.act().copyAccuracy);
    this.stopI = 0; this.dwell = 1.2;
    if (this.act()) this.act().flags.sawFigure = true;
    this.holdCam(true);
  }
  faceOn(a, name){
    const head = this.eng.actors.findBone(a.model, /Head/i);
    const c = document.createElement('canvas'); c.width = 256; c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#c9b59a'; g.fillRect(0, 0, 256, 320);
    g.fillStyle = '#f3ece2'; g.beginPath(); g.ellipse(128, 156, 78, 96, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2c241c'; g.beginPath(); g.ellipse(96, 148, 7, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#e9f6f1'; g.beginPath(); g.ellipse(160, 146, 12, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1c1814'; g.beginPath(); g.ellipse(160, 146, 4, 4, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6a4038'; g.fillRect(110, 196, 36, 5);
    g.fillStyle = '#1a120c'; g.font = 'bold 26px monospace'; g.textAlign = 'center';
    g.fillText(String(name).toUpperCase().slice(0, 12), 128, 292);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.24), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    plane.position.set(0, 0.04, 0.13);
    plane.layers.enable(LAYER.MAIN); plane.layers.enable(LAYER.CCTV);
    if (head) head.add(plane);
    else { plane.position.set(0, 1.55, 0.2); a.root.add(plane); }
    a.facePlane = plane;
  }
  spawnEye(){
    if (this.eye) return;
    const A = this.eng.actors;
    if (!A.base2k || !A.base2k['male-hoodie']) return;
    const a = A.spawn({ id: 'plat-eye', archetype: 'worker', isMonster: false, name: '', tells: [], _rig: 'male-hoodie' }, new Set());
    a.noClip = true; a.root.userData.act2Keep = true; a.path = []; a.legs = null;
    a.root.scale.setScalar(0.84);
    const head = A.findBone(a.model, /Head/i);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdff8f2, toneMapped: false }));
    eye.position.set(0.07, 0.04, 0.12);
    eye.layers.enable(LAYER.MAIN); eye.layers.enable(LAYER.CCTV);
    (head || a.root).add(eye);
    a.paleEye = eye;
    this.eye = a;
    this.eyeZ = this.eng.player.pos.z;
    a.root.position.set(this.road.ditchX, 0.15, this.eyeZ);
  }
  clearActors(){
    const A = this.eng.actors;
    if (this.npcs) this.npcs.clear();
    if (this.double){ A.remove(this.double); this.double = null; }
    if (this.eye){ A.remove(this.eye); this.eye = null; }
    this.holdCam(false);
  }
  ensureNote(){
    if (this.note9){ this.note9.visible = true; return; }
    const tex = this.world.sign('SHIFTS KEPT', 512, 160, '#efe6d2', '#2a2418', 'bold 42px Georgia');
    this.note9 = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    this.note9.rotation.x = -Math.PI / 2;
    this.note9.position.set(-3.5, 1.08, 0.22);
    this.note9.userData.act2Keep = true;
    this.world.scene.add(this.note9);
  }
  holdCam(on){
    this.locksCam2 = !!on;
    this.forceCrt = !!on;
    if (!on) this.restoreCam();
  }
  restoreCam(){
    if (this._storeCam) this._storeCam.cam.lookAt(...this._storeCam.look);
  }
  cam2Line(){
    const acc = this.act() ? this.act().copyAccuracy : 1;
    const tag = acc < 0.4 ? ' The name tag is on the wrong side.' : '';
    return 'CAM 2 holds. The face on the tape is yours.' + tag + ' The picture is a half-second late.';
  }

  update(dt){
    if (!this.active || this.busy || this._entering) return;
    if (this.game.camsOpen || !document.getElementById('sheet').hidden || (this.npcs && this.npcs.talking)) { /* time holds in a menu or a conversation */ }
    else if (this.day === 'sun' ? !this.w().done && this.minute < 26 * 60 : this.day === 'mon' ? !this.w().done && this.minute < this.cliffAt() : !(this.act() && this.act().flags.partOne) && this.minute < (this.a3day ? 1290 : 1625)){
      const mul = this.game.waiting ? WAIT_MUL : 1;
      this.minute += dt * MIN_PER_SEC * mul;
    }
    if (this.day === 'sun'){ this.sundayTick(dt); if (!this.active || this.busy) return; }
    else if (this.day === 'mon'){ this.mondayTick(dt); if (!this.active || this.busy) return; }
    this.judge();
    this.applyLook();
    this.paintHud();
    const p = this.eng.player.pos;
    if (this.zone === 'house' && p.z > 14.55 && Math.abs(p.x - 120) < 2.2) this.enter('road');
    else if (this.zone === 'road' && p.x > this.road.townX && p.z > this.road.townZ0 && p.z < this.road.townZ1){
      const before = this.zone;
      this.enter('main').then(() => { if (this.zone === before){ p.x = this.road.townX - 0.4; if (this.eng.player.body) this.eng.player.body.x = p.x; } });
    }
    else if (this.zone === 'main' && p.z < this.main.exitZ) this.enter('road', { from: 'main' });
    else if (this.zone === 'church' && p.z < -16.1 && Math.abs(p.x - CX) < 1.7) this.enter('main', { from: 'church' });
    else if (this.zone === 'creek' && p.z < -14.1) this.enter('road');
    else if (this.zone === 'church' && this.minute >= 17 * 60 + 30 && !this._entering && !this.busy && !(this.npcs && this.npcs.talking)){
      this.game.toastMsg('Five-thirty. The last foil pans go into the last cars. Home before the porch light is late.');
      this.enter('main', { from: 'church' });
    }
    else if (this.zone === 'diner' && p.z < 0.3 && Math.abs(p.x - DX) < 0.75) this.leaveDiner();
    else if (this.zone === 'diner' && this.minute >= 15 * 60 && !this._entering && !this.busy && !(this.npcs && this.npcs.talking)){
      this.game.toastMsg('Three o\'clock. Miss Dess flips the sign and holds the door for you. "Check your door."');
      this.leaveDiner();
    }
    else if (this.zone === 'main' && this.minute >= 17 * 60 + 30 && !this._entering && !this.busy && !(this.npcs && this.npcs.talking)){
      this.game.toastMsg('Five-thirty. Main Street pulls its shades. Home, before the porch light is late.');
      this.enter('road', { from: 'main' });
    }
    if (this.zone === 'road' && p.z < this.road.homeZ) this.enter('house');
    else if (this.zone === 'road' && p.z > this.road.lotZ){ this.enter('lot').then(() => { if (this.zone === 'road'){ p.z = this.road.lotZ - 0.4; if (this.eng.player.body) this.eng.player.body.z = p.z; } }); }
    else if (this.zone === 'lot' && p.z > 26 && Math.abs(p.x) < 16) this.enter('road');
    if (this.zone === 'road' && this.eye && !this.act().flags.followedPlatEye){
      if (p.x < this.road.ditchX + 1.7) this.ditchT += dt; else this.ditchT = Math.max(0, this.ditchT - dt);
      if (this.ditchT > 2){
        this.act().flags.followedPlatEye = true;
        this.game.change('sanity', this.w().fed ? -4 : -6);
        this.game.toastMsg('You followed it. It does not stop.');
        this.save();
      }
    }
    const late = !this.a3day && this.minute >= 27 * 60 && !this.w().punched && !(this.act() && this.act().flags.partOne);
    if (late){
      this.loom += dt;
      const need = this.eng.testMode ? 0.45 : (this.zone === 'lot' ? 14 : 5);
      if (this.loom > need){
        this.loom = -999;
        if (this.zone !== 'lot') this.enter('lot', { quiet: true }).then(() => this.cliff());
        else this.cliff();
      }
    }
    if (this.npcs) this.npcs.sync(this.minute, false);
    this.saveT += dt;
    if (this.saveT > 6){ this.saveT = 0; this.syncProgress(); this.save(); }
  }

  late(dt){
    if (!this.active) return;
    if (this.double && this.zone === 'lot') this.stepDouble(dt);
    if (this.eye && this.zone === 'road') this.stepEye(dt);
    if (this.npcs && (this.zone === 'main' || this.zone === 'diner' || this.zone === 'church' || this.zone === 'creek' || this.zone === 'house')) this.npcs.update(dt);
    this.lateTick(dt);
    if (this.zone === 'church') this.svcTick(dt);
    if (this.locksCam2 && this.double && this.world.cams){
      const cam = this.world.cams.find(c => c.id === 'store');
      if (cam){
        this._storeCam = cam;
        const p = this.double.root.position;
        cam.cam.lookAt(p.x, 1.2, p.z);
      }
    }
  }
  stepDouble(dt){
    const a = this.double;
    const outside = this.eng.player.pos.z > 3.15;
    const goal = outside ? STOP.register : STOP[this.route[this.stopI % this.route.length]];
    const p = a.root.position;
    const dx = goal[0] - p.x, dz = goal[1] - p.z;
    const dist = Math.hypot(dx, dz);
    let moving = false;
    if (dist > 0.18){
      moving = true;
      const step = Math.min(dist, 1.35 * dt);
      p.x += dx / dist * step; p.z += dz / dist * step;
      a.faceYaw = Math.atan2(dx, dz);
    } else if (!outside){
      this.dwell -= dt;
      a.faceYaw = 0;
      if (this.dwell <= 0){ this.stopI = (this.stopI + 1) % this.route.length; this.dwell = 1.5; }
    } else a.faceYaw = 0;
    p.y = 0;
    a.root.rotation.y = a.faceYaw || 0;
    if (a.body){ a.body.x = p.x; a.body.z = p.z; }
    if (a.walk && a.idle){ a.walk.weight = moving ? 1 : 0; a.idle.weight = moving ? 0 : 1; a.mv = moving ? 1 : 0; a.vel = moving ? 1.2 : 0; }
  }
  stepEye(dt){
    const a = this.eye, p = this.eng.player;
    const follow = p.moving ? 1 : 0;
    const lag = 1 - Math.exp(-dt / 0.5);
    if (follow) this.eyeZ += (p.pos.z - this.eyeZ) * lag;
    const side = this.w().fed ? 0 : -0.6;
    a.root.position.set(this.road.ditchX + side, 0.42, this.eyeZ);
    a.faceYaw = p.pos.z >= this.eyeZ ? 0 : Math.PI;
    a.root.rotation.x = -0.55;
    a.root.position.y = 0.42;
    a.root.rotation.y = a.faceYaw;
    if (a.walk && a.idle){ a.walk.weight = follow; a.idle.weight = 1 - follow; a.mv = follow; a.vel = follow ? 1.1 : 0; }
    if (follow && Math.random() < dt * 0.8) AU.noise(0.08, 0.05, 900);
  }

  applyLook(){
    if (!this.booted || !this.world.scene.fog) return;
    const s = daySky(this.minute);
    const sc = this.world.scene;
    if (sc.background && sc.background.setHex) sc.background.setHex(s.bg);
    sc.fog.color.setHex(s.fog);
    const base = this.world.fogBase || sc.fog.density;
    if (this.fogMul) sc.fog.density = base * s.fogK * (this.fogMul === 0 ? 1 : this.fogMul);
    if (this.world.hemi){ this.world.hemi.color.setHex(s.hemiCol); this.world.hemi.intensity = s.hemiI; }
    sc.environmentIntensity = s.envI;
    if (this.eng.renderer) this.eng.renderer.toneMappingExposure = s.exp;
    if (this.sun){ this.sun.intensity = s.sunI; this.sun.position.set(s.sun[0], s.sun[1], s.sun[2]); }
    if (this.house) this.house.indoor.intensity = s.sunI < 0.25 ? 4.2 : 1.5;
    if (this.zone === 'house') paintClock(this.house.clockTex, fmtMinute(this.minute));
    this.world._skyKey = -1;
  }
  paintHud(){
    const el = document.getElementById('hud-clock');
    if (!el || !this.act()) return;
    el.textContent = fmtMinute(this.minute);
    el.dataset.day = this.day.toUpperCase();
    el.classList.remove('late');
    const mm = ((Math.floor(this.minute) % 1440) + 1440) % 1440;
    emit(EV.CLOCK, { h: Math.floor(mm / 60), m: mm % 60, s: 0, date: ({ sat: '10/29/2005', sun: '10/30/2005', mon: '10/31/2005' })[this.day], running: false });
    const pay = document.getElementById('hud-pay');
    if (pay && pay.childNodes[0]) pay.childNodes[0].nodeValue = this.w().fed ? 'FED' : 'OFF';
  }
  syncProgress(){
    const a = this.act(); if (!a || !a.weekend) return;
    const W = this.w(); if (!W) return;
    if (!(this.day !== 'sat' && W.done)){ W.minute = this.minute; W.zone = this.zone; }
    a.sanity = this.game.G.sanity;
    a.playerName = a.playerName || this.game.PLAYER || '';
  }
  save(){ this.syncProgress(); if (this.act()) Ledger.save(); }
  zoneObj(zone){ return ({ house: this.house, road: this.road, main: this.main, diner: this.diner, church: this.church, creek: this.creek })[zone] || null; }

  fade(fn){
    const f = document.getElementById('open-fade');
    f.hidden = false; f.classList.remove('clear');
    return sleep(260 * this.k).then(() => fn()).then(() => {
      f.classList.add('clear');
      return sleep(280 * this.k);
    }).then(() => { f.hidden = true; });
  }

  cineTick(){
    const p = this._path; if (!p) return;
    p.i++;
    const u = Math.min(1, p.i / p.frames);
    this.eng.camOverride = { pos: p.fromP.clone().lerp(p.toP, u), look: p.fromL.clone().lerp(p.toL, u) };
    window.__cineFrame = p.i;
    if (p.i >= p.frames){ this._path = null; window.__cineDt = null; const res = p.res; p.res = null; res && res(true); }
  }
  glide(pos, look, frames){
    const eng = this.eng;
    const fromP = eng.camOverride ? eng.camOverride.pos.clone() : eng.camera.position.clone();
    let fromL;
    if (eng.camOverride) fromL = eng.camOverride.look.clone();
    else { const d = new THREE.Vector3(); eng.camera.getWorldDirection(d); fromL = eng.camera.position.clone().add(d); }
    return new Promise(res => {
      this._path = { fromP, fromL, toP: new THREE.Vector3(...pos), toL: new THREE.Vector3(...look), frames: Math.max(1, frames | 0), i: 0, res };
      window.__cineDt = 1 / 24;
      window.__cineFrame = 0;
    });
  }

  async cineZone(id, opt){
    this.boot();
    await this.loadBeats();
    if (!Ledger.d.act2) Ledger.d.act2 = blankAct2(opt.accuracy != null ? opt.accuracy : 1, this.game.PLAYER || 'CLERK');
    if (opt.accuracy != null) Ledger.d.act2.copyAccuracy = opt.accuracy;
    this.active = true;
    this.game.G.phase = 'weekend';
    this.world.weather = 'clear';
    this.world.power = true;
    if (opt.minute != null) this.minute = opt.minute;
    this.zone = null;
    await this.enter(id === 'ridgehouse' ? 'house' : id === 'ridgeroad' ? 'road' : id === 'mainstreet' ? 'main' : id === 'lot' ? 'lot' : id, { instant: true, quiet: true });
    if (opt.fog != null){ this.world.scene.fog.density = opt.fog; this.fogMul = 0; }
    this.applyLook();
    this.eng.show('hud-layer');
    document.body.classList.add('shift');
    return this.zone;
  }
  async cineRider(){
    await this.cineZone('house', { minute: 26 * 60 + 10 });
    paintClock(this.house.clockTex, '2:10');
    this.house.quilt.position.z -= 0.28; this.house.quilt.position.y -= 0.05;
    const pillow = this.house.spots.pillow, look = this.house.spots.pillowLook;
    this._ownCam = true;
    this.eng.camOverride = { pos: new THREE.Vector3(...pillow), look: new THREE.Vector3(...look) };
    this.eng.setControl(false);
    return true;
  }
  async cineEye(){
    await this.cineZone('road', { minute: 23 * 60 + 45 });
    this.spawnEye();
    if (this.eye){
      this.eyeZ = this.road.spots.spawn.z + 2;
      this.eye.root.position.set(this.road.ditchX, 0.42, this.eyeZ);
      this.eye.root.rotation.x = -0.55;
    }
    const s = this.road.spots.spawn;
    this._ownCam = true;
    this.eng.camOverride = { pos: new THREE.Vector3(s.x - 0.6, 1.2, s.z + 0.4), look: new THREE.Vector3(this.road.ditchX, 0.95, s.z + 2.4) };
    this.eng.setControl(false);
    return true;
  }
  async cineDouble(){
    await this.cineZone('lot', { minute: 22 * 60 + 10 });
    this.spawnDouble();
    if (this.double){
      this.double.root.position.set(-5.2, 0, -0.4);
      this.double.faceYaw = 0; this.double.root.rotation.y = 0;
    }
    this._ownCam = true;
    this.eng.camOverride = { pos: new THREE.Vector3(-1.2, 1.6, 4.6), look: new THREE.Vector3(-5.2, 1.25, -0.8) };
    this.eng.setControl(false);
    return true;
  }
  async cineCam2(){
    await this.cineDouble();
    this.holdCam(true);
    this.forceCrt = true;
    if (this.world.cams){
      const cam = this.world.cams.find(c => c.id === 'store');
      if (cam && this.double) cam.cam.lookAt(this.double.root.position.x, 1.2, this.double.root.position.z);
      if (this.eng.fx) this.eng.fx.renderCam(this.world.scene, cam, 0.2);
    }
    this.eng.camOverride = { pos: new THREE.Vector3(-8.15, 1.55, -1.15), look: new THREE.Vector3(-9.15, 1.48, -1.8) };
    if (this.eng.fx) this.eng.fx.dvrGlitch = Math.max(this.eng.fx.dvrGlitch || 0, 0.62);
    return true;
  }
  async cineRack(){
    await this.cineZone('lot', { minute: 22 * 60 + 40 });
    const name = ((this.act() && this.act().playerName) || 'CLERK').toUpperCase();
    const stamp = document.getElementById('cliff-card');
    const ov = document.getElementById('cliff');
    ov.hidden = false; ov.classList.add('on'); document.body.classList.add('cliff-on');
    stamp.hidden = false; stamp.className = 'on';
    stamp.innerHTML = `<div class="tc"><b>${esc(name)}</b><span class="st in">ALREADY IN</span></div>`
      + `<div class="tc"><b>SAT</b><span class="st in">IN 10:00 PM</span></div>`
      + `<div class="tc"><b>SUN</b><span class="st in">IN 10:00 PM</span></div>`
      + `<div class="tc old"><b>D. ALBRIGHT</b><span class="st out">OUT</span></div>`;
    this._ownCam = true;
    this.eng.camOverride = { pos: new THREE.Vector3(1.15, 1.55, -10.15), look: new THREE.Vector3(1.85, 1.35, -11.43) };
    this.eng.setControl(false);
    return true;
  }

  // Framed stills for screenshots. Does not end the weekend.
  async pose(id){
    const map = {
      house: async () => { await this.cineZone('house', { minute: 8 * 60 + 10 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(120, 1.55, 2.55), look: new THREE.Vector3(120, 0.85, 0.95) }; },
      porch: async () => { await this.cineZone('house', { minute: 17 * 60 + 35 }); this.w().porchOn = true; this.syncMesh(); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(119.3, 1.45, 6.15), look: new THREE.Vector3(121.35, 1.35, 4.75) }; },
      bed: () => this.cineRider(),
      main: async () => { await this.cineZone('main', { minute: 9 * 60 + 5 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(200.6, 1.6, 4.5), look: new THREE.Vector3(198.0, 1.6, 20) }; },
      boone: async () => { await this.cineZone('main', { minute: 9 * 60 + 5 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(197.1, 1.55, 11.9), look: new THREE.Vector3(194.1, 1.75, 11.0) }; },
      post: async () => { await this.cineZone('main', { minute: 11 * 60 + 35 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(196.6, 1.55, 23.6), look: new THREE.Vector3(194.25, 1.5, 22.5) }; },
      andre: async () => { await this.cineZone('main', { minute: 13 * 60 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(205.4, 1.6, 53.0), look: new THREE.Vector3(208.0, 1.5, 54.4) }; },
      diner: async () => { await this.cineZone('diner', { minute: 10 * 60 + 30 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(DX - 0.3, 1.6, 0.7), look: new THREE.Vector3(DX + 0.4, 1.3, 6.5) }; },
      booth: async () => { await this.cineZone('diner', { minute: 10 * 60 + 30 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(DX + 1.6, 1.45, 3.75), look: new THREE.Vector3(DX + 3.75, 0.9, 3.75) }; },
      counter: async () => { await this.cineZone('diner', { minute: 10 * 60 + 30 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(DX - 1.9, 1.5, 2.4), look: new THREE.Vector3(DX - 1.9, 1.0, 5.2) }; },
      diane: async () => { await this.cineZone('diner', { minute: 10 * 60 + 30 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(DX - 1.5, 1.45, 1.6), look: new THREE.Vector3(DX - 3.75, 0.9, 2.0) }; },
      photo: async () => { await this.cineZone('diner', { minute: 10 * 60 + 30 }); this._ownCam = true; this.eng.camOverride = { pos: new THREE.Vector3(DX + 0.9, 1.7, 4.9), look: new THREE.Vector3(DX + 0.9, 2.45, 7) }; },
      road: () => this.cineEye(),
      lot: () => this.cineDouble(),
      cam2: () => this.cineCam2(),
      rack: () => this.cineRack()
    };
    const fn = map[id]; if (!fn) return false;
    await fn();
    this._ownCam = true;
    const toast = document.getElementById('toast'); if (toast) toast.hidden = true;
    return true;
  }
}

function IS_TOUCH(){ return document.body.classList.contains('touch'); }
installLate(Weekend);
