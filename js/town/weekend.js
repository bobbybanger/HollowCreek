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
import { blankAct2, copyAccuracy, daySky, fmtMinute, choreRoute, tillLine, MIN_PER_SEC, WAIT_MUL } from './schedule.js';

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
  w(){ return this.act().weekend; }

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
      item('a2-salt', 'house', 'salt', 2.2, () => 'Salt', () => this.laySalt(), () => !this.act().routines.saltLine),
      item('a2-radio', 'house', 'radio', 2.2, () => 'Porch radio', () => this.porchRadio()),
      item('a2-bed', 'house', 'bed', 2.4, () => 'Sleep', () => this.sleep()),
      item('a2-wait', 'house', 'wait', 2.6, () => 'Wait', () => this.waitNext()),
      item('a2-road', 'house', 'road', 2.6, () => 'The ridge road', () => this.enter('road')),
      item('a2-home', 'road', 'home', 3, () => 'Back to the house', () => this.enter('house')),
      item('a2-lot', 'road', 'lot', 3.2, () => 'The station', () => this.enter('lot')),
      item('a2-town', 'road', 'town', 2.6, () => 'Main Street', () => this.enter('main')),
      item('ms-exit', 'main', 'exit', 2.8, () => 'Back up to the ridge road', () => this.enter('road', { from: 'main' })),
      item('ms-bench', 'main', 'bench', 2.2, () => 'Sit a while', () => this.waitNext()),
      item('ms-sheriff', 'main', 'sheriffDoor', 2.0, () => "Sheriff's office", () => this.game.toastMsg(this.npcs.live.has('boone') ? 'Locked. Boone does his Saturdays out on the steps.' : 'Locked. A card in the glass: CALL 911 OR WAIT ON THE STEPS.')),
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
      item('ms-church', 'main', 'churchSign', 2.4, () => 'The church sign', () => this.game.sheet('MT. ZION A.M.E.', '<p>HOMECOMING SUNDAY · 11:00</p><p>Covered dish to follow. All welcome.</p>')),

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
      ...[['boone', 'main'], ['tyler', 'main'], ['loretta', 'main'], ['junebug', 'main'], ['andre', 'main'], ['dess', 'diner'], ['earl', 'diner'], ['mabel', 'diner'], ['demarcus', 'diner'], ['diane', 'diner']].map(([id, zn]) => ({ id: (zn === 'main' ? 'ms-npc-' : 'dn-npc-') + id, range: zn === 'diner' ? 1.9 : 2.4, cone: 0.5,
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
    this.installCine(CINE);
    on(EV.FORGET, () => { const was = this.active || this.booted; this.stop(); if (was) this.eng.toTitle(); });
    const b1 = document.getElementById('btn-weekend');
    const goPart2 = () => { this.showPart2(); };
    const p1 = document.getElementById('btn-part1');
    if (p1) p1.onclick = goPart2;
    const back = document.getElementById('btn-part2-title');
    if (back) back.onclick = () => { this.stop(); this.eng.toTitle(); };
    const replay = document.getElementById('btn-part2-replay');
    if (replay) replay.onclick = () => this.replay();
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

  npcLabel(id){ return ({ boone: 'Sheriff Boone', tyler: 'Tyler', loretta: 'Loretta', junebug: 'June Bug', andre: 'Andre', dess: 'Miss Dess', earl: 'Earl', mabel: 'Mabel', demarcus: 'DeMarcus', diane: 'Diane' })[id] || id; }
  dinerOpen(){ const m = this.minute; return m >= 7 * 60 && m < 15 * 60; }   // Thu-Sun 7-3; Saturday is a Thursday-to-Sunday day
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
        w.dinerFed = true; w.fed = true; this.act().fed.sat = true;
        if (first) this.game.change('sanity', 6);
        const sp = where === 'stool' ? this.diner.spots.ticketStool : this.diner.spots.ticketBooth;
        this.diner.ticket.position.copy(sp); this.diner.ticket.rotation.y = where === 'stool' ? 0 : -0.4; this.diner.ticket.visible = true;
        w.ticketAt = where;
        this.applyLook();
        this.game.toastMsg('You eat ' + dish + '. Sweet tea, refilled twice.' + (first ? ' +6 Sanity.' : ''));
        this.game.log('You ate at Miss Dess\'s. Saturday is fed.', 'ROUTINE');
      });
    } finally { this.busy = false; }
    this.game.say('Miss Dess', 'Ticket\'s on the table. Don\'t argue with it.');
    this.save();
  }

  spot(zone, name){
    if (name === 'note9') return new THREE.Vector3(-3.5, 1.05, 0.2);
    if (name === 'ticket') return this.diner && this.diner.ticket.visible ? this.diner.ticket.position.clone() : null;
    const z = zone === 'house' ? this.house : zone === 'road' ? this.road : zone === 'main' ? this.main : zone === 'diner' ? this.diner : null;
    return z && z.spots[name];
  }

  boot(){
    if (this.booted) return;
    this.stationPhys = this.eng.player.phys;
    this.house = buildHouse(this.world);
    this.road = buildRoad(this.world);
    this.main = buildMainStreet(this.world, this.eng.traffic, { low: (this.eng.settings && this.eng.settings.quality) === 'low' });
    this.diner = buildDiner(this.world);
    this.npcs = this.npcs || new TownNPCs(this);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 0);
    this.sun.position.set(28, 46, 14);
    this.sun.userData.act2Keep = true;
    this.world.scene.add(this.sun);
    if (this.world.fogBase == null && this.world.scene.fog) this.world.fogBase = this.world.scene.fog.density;
    paintClock(this.house.clockTex, '8:10');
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
    this.game.toastMsg('Saturday, October 29. The ridge house.');
    this.game.log('You kept the week. The broom is already by the door.', 'WEEKEND');
    this.save();
  }
  resume(){
    if (!Ledger.d.act2 || !Ledger.d.act2.weekend || Ledger.d.act2.flags.partOne) return false;
    return this.begin({ fresh: false });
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
    const z = this.zone, G = { house: this.house && this.house.group, road: this.road && this.road.group, main: this.main && this.main.group, diner: this.diner && this.diner.group };
    const show = (zone) => {
      for (const k in G) if (G[k]) G[k].visible = k === zone;
      if (zone === 'lot') this.showStation(true); else this.showStation(false);
    };
    const prevRT = r.getRenderTarget(), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    // each zone has its own visible light set, so each compiles under its own state
    const minute = this.minute, sun = this.sun ? this.sun.intensity : 0;
    // lotNight twice: once after the town zones (the road light state) and once after the house (the 3 AM pull to the lot)
    for (const zone of ['house', 'road', 'main', 'diner', 'lotNight', 'house', 'lotNight']){
      const zk = zone === 'lotNight' ? 'lot' : zone;
      if (zk !== 'lot' && !G[zk]) continue;
      show(zk);
      const temp = [];
      if ((zk === 'main' || zk === 'diner') && this.npcs && this.npcs.data){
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
    if (!opt.quiet && zone === 'main' && this.zone !== zone){
      const h = (this.minute / 60) % 24;
      if (this.minute >= 17 * 60 + 30 || h < 7){
        if (!this._darkTold){ this._darkTold = true; this.game.toastMsg('Main Street rolls up at five-thirty. Nobody down there now.'); }
        return;
      }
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
    if (hop) this.minute += doorHop ? 1 : zone === 'lot' ? 8 : (zone === 'main' || prev === 'main') ? 10 : 6;
    if (zone !== 'lot'){
      this.showStation(false);
      this.house.group.visible = zone === 'house';
      this.road.group.visible = zone === 'road';
      this.main.group.visible = zone === 'main';
      this.diner.group.visible = zone === 'diner';
      const phys = this.physFor(zone);
      this.eng.player.phys = phys;
      if (this.eng.guard) this.eng.guard.phys = phys;
    } else {
      this.house.group.visible = false;
      this.road.group.visible = false;
      this.main.group.visible = false;
      this.diner.group.visible = false;
      this.showStation(true);
      this.eng.player.phys = this.stationPhys;
      if (this.eng.guard) this.eng.guard.phys = this.stationPhys;
      this.world.power = true;
      this.world.weather = 'clear';
      this.world.lights = { sales: true, canopy: true, sign: true, back: true };
    }
    let yaw = opt.yaw != null ? opt.yaw : (zone === 'house' ? 0 : zone === 'road' ? Math.PI : zone === 'main' ? Math.PI : 0);
    let spawn = zone === 'house' ? this.house.spots.spawn : zone === 'road' ? this.road.spots.spawn : zone === 'main' ? this.main.spots.spawn : zone === 'diner' ? this.diner.spots.spawn : new THREE.Vector3(4.6, 0, 6.2);
    if (zone === 'diner' && opt.yaw == null) yaw = Math.PI;
    if (zone === 'main' && (opt.from === 'diner' || prev === 'diner')){ spawn = this.main.spots.dinerDoor; if (opt.yaw == null) yaw = Math.PI / 2; }
    if (zone === 'road' && (opt.from === 'main' || prev === 'main')){ spawn = this.road.spots.fromTown; if (opt.yaw == null) yaw = Math.PI / 2; }
    this.place(spawn, yaw);
    const a = this.act();
    if (a){
      a.visits[zone] = (a.visits[zone] || 0) + 1;
      a.weekend.zone = zone;
      a.weekend.minute = this.minute;
    }
    if (zone === 'road') this.onRoad(opt);
    if (zone === 'lot') this.onLot(opt);
    if (zone === 'house') this.syncMesh();
    if (zone === 'diner') this.onDiner(opt);
    if (this.npcs){ this.npcs.lastMinute = null; this.npcs.sync(this.minute, true); }
    if (zone === 'main' && this.npcs) this.npcs.lastMinute = this.minute;
    this.applyLook();
    this.save();
    if (hop && !opt.quiet && zone === 'diner') this.game.toastMsg('The bell over the door. Grease, coffee, a radio low behind the counter.');
    else if (hop && !opt.quiet && prev === 'diner') this.game.toastMsg('Back out on the sidewalk. ' + fmtMinute(this.minute) + '.');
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
  onRoad(opt){
    const w = this.w();
    if (this.minute >= 23 * 60 + 30 && w && !w.roadDebt && !opt.quiet){
      w.roadDebt = true; this.addDebt(0.5);
      this.game.log('The low road, after dark. The book marks it.', 'DEBT');
    }
    if (this.minute >= 23 * 60 + 30){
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
    const z = zone === 'house' ? this.house : zone === 'main' ? this.main : zone === 'diner' ? this.diner : this.road;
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
    this.house.saltLine.visible = !!this.act().routines.saltLine;
  }
  toggleBroom(){
    const up = !this.w().broomUp;
    this.w().broomUp = up;
    this.act().routines.broomByDoor = up;
    this.syncMesh();
    this.game.toastMsg(up ? 'Straws up, by the door.' : 'You laid it down.');
    this.save();
  }
  toggleLight(){
    const on = !this.w().porchOn;
    this.w().porchOn = on;
    this.act().routines.porchLight = on;
    this.syncMesh();
    const h = (this.minute / 60) % 24;
    this.game.toastMsg(on ? (h >= 17.4 && h < 18.6 ? 'On by 5:30. The ridge can see the house.' : 'The porch light is on.') : 'You switched it off.');
    this.save();
  }
  eat(){
    const w = this.w(); if (w.plateEaten) return;
    const first = !w.fed;
    w.plateEaten = true; w.fed = true; this.act().fed.sat = true;
    this.house.plate.visible = false;
    if (first) this.game.change('sanity', 6);
    this.game.toastMsg(first ? 'You eat. It is still warm. +6 Sanity.' : 'You were already full. You eat it anyway, cold, standing up. Bernie will ask.');
    this.game.log('You ate. Saturday is fed.', 'ROUTINE');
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
    this.game.say('101.3', this.line('radio815', 'The Hornets won. Under the bed, barely there: still on the clock.'));
    AU.radio();
  }
  readNote(n){
    const text = n === 7
      ? this.line('note7', 'Broom stays straws-up here too. Eat something. Don\'t walk the low road after dark unless you have to. — B.')
      : n === 8 ? this.line('note8', 'Paid. You look tired, baby. Come by before I close.')
      : this.line('note9', 'SHIFTS KEPT. WEEKEND COVERED.');
    if (n === 8 && !this.act().notes.includes(8)) this.game.log('Miss Dess\'s ticket: "Paid." In her hand, not yours.', 'NOTE');
    this.found(n);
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
    if (this.busy || (this.act() && this.act().flags.partOne)) return;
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
    if (!this.eng.testMode) setTimeout(() => { if (!document.getElementById('part2-card').classList.contains('active')) this.showPart2(); }, 5200);
  }
  // Sunday morning: placeholder card until M5 (Mt. Zion). Saturday is saved; reaching Sunday is recorded.
  showPart2(){
    const a = this.act();
    if (a && a.flags && !a.flags.sundayReached){ a.flags.sundayReached = true; Ledger.save(); }
    this.eng.show('part2-card');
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
    else if (!this.act().flags.partOne && this.minute < 1625){
      const mul = this.game.waiting ? WAIT_MUL : 1;
      this.minute += dt * MIN_PER_SEC * mul;
    }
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
    const late = this.minute >= 27 * 60 && !this.w().punched && !this.act().flags.partOne;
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
    if (this.npcs && (this.zone === 'main' || this.zone === 'diner')) this.npcs.update(dt);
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
    el.dataset.day = 'SAT';
    el.classList.remove('late');
    const mm = ((Math.floor(this.minute) % 1440) + 1440) % 1440;
    emit(EV.CLOCK, { h: Math.floor(mm / 60), m: mm % 60, s: 0, date: '10/29/2005', running: false });
    const pay = document.getElementById('hud-pay');
    if (pay && pay.childNodes[0]) pay.childNodes[0].nodeValue = this.w().fed ? 'FED' : 'OFF';
  }
  syncProgress(){
    const a = this.act(); if (!a || !a.weekend) return;
    a.weekend.minute = this.minute;
    a.weekend.zone = this.zone;
    a.sanity = this.game.G.sanity;
    a.playerName = a.playerName || this.game.PLAYER || '';
  }
  save(){ this.syncProgress(); if (this.act()) Ledger.save(); }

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
