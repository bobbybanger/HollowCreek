// HOLLOW CREEK — Act III, "Below the Line" (Tue Nov 1 - Sat Nov 5, 2005). M1: the act shell.
// Reads the Act II handoff (Ledger.d.act2.act3), keeps Ledger.d.act3 (debt 0..10, copy accuracy, flags, notes 15-22),
// injects the Act III nights into the shift loop (nights 6-9; only 6 is built), puts Ray Boone in the station in person,
// and opens Tuesday with the payroll envelope. Hidden from players: only beginTest() in test mode enters Act III.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';
import { ACTS, ACT3_DAYS } from '../acts.js';
import { BEATS } from '../story.js';
import { ID } from '../identity.js';
import { installDays } from './days.js';
import { RX } from './records.js';

const hex = (v) => typeof v === 'string' && v[0] === '#' ? parseInt(v.slice(1), 16) : v;
const card = (c) => { const o = {}; for (const [k, v] of Object.entries(c || {})) o[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, hex(b)])) : hex(v); return o; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEBT_MAX = 10;
// Act III debt (ACT3 §11): +1 missed shift, +0.5 per broken routine, +2 digging, −0.25 per kept night. ≥6 face lag on CAM 2; ≥8 the Second Shift serves beside you.
export const DEBT = { missedShift: 1, brokenRoutine: 0.5, dig: 2, keptNight: -0.25, faceLag: 6, secondShiftServes: 8 };

export function blankAct3(h){
  return { v: 1, startedAt: Date.now(), night: 6, debt: clamp(+h.debt || 0, 0, DEBT_MAX), copyAccuracy: clamp(h.copyAccuracy ?? 0.7, 0, 1),
    sanity: h.sanity ?? null, notes: [], flags: Object.assign({ checkCashed: null, secondShiftAtRegister: false, act3Complete: false }, h.flags || {}),
    payroll: { decided: false, cashed: false, gross: 0, stubLines: 2 }, nights: {}, handoff: h };
}

export class Act3 {
  constructor(eng, game){ this.eng = eng; this.g = game; this.data = null; this.env = null; }

  async load(){
    if (this.data) return this.data;
    const r = await fetch('data/story3.json'); this.data = await r.json(); return this.data;
  }
  st(){ return Ledger.d.act3 || null; }

  // ---- the Act II -> Act III handoff (written by finishAct2 into Ledger.d.act2.act3) ----
  readHandoff(){
    const a2 = Ledger.d.act2; const h = a2 && a2.act3;
    if (!h || !a2.flags || !a2.flags.act2Complete) return null;
    const f = h.flags || {};
    return { start: h.start || '2005-11-01', day: 'tue', cliffAt: h.cliffAt || 'house', clerkCardIn: h.clerkCardIn || '12:00 AM TUE', albrightCard: h.albrightCard || 'gone',
      debt: clamp(+h.debt || 0, 0, 6), copyAccuracy: clamp(h.copyAccuracy ?? 0.7, 0, 1), notes: (h.notes || []).slice(), sanity: a2.sanity ?? null,
      flags: { riderIn: !!f.riderIn, sawFigure: !!f.sawFigure, sawRack: !!f.sawRack, arguedFigure: !!f.arguedFigure, followedPlatEye: !!f.followedPlatEye,
        ruthPushed: !!f.ruthPushed, triedDig: !!f.triedDig, lukeCall: !!f.lukeCall, readLetter: !!f.readLetter, bernieMon: !!h.bernieMon, knockHeard: !!h.knockHeard },
      slept: Object.assign({}, h.slept), fed: Object.assign({}, h.fed) };
  }
  // a stand-in handoff for tests only (an Act II save that was never played)
  testHandoff(o = {}){ return Object.assign({ start: '2005-11-01', day: 'tue', cliffAt: 'house', debt: 1, copyAccuracy: 0.7, notes: [7, 8, 9, 10, 11, 12, 13, 14], sanity: 80,
    flags: { riderIn: false, sawFigure: true, sawRack: true, arguedFigure: false, followedPlatEye: false, ruthPushed: false, triedDig: false, lukeCall: true, readLetter: true, bernieMon: true, knockHeard: true }, slept: {}, fed: {} }, o, { flags: Object.assign({ riderIn: false, sawFigure: true, arguedFigure: false, ruthPushed: false, triedDig: false, lukeCall: true }, o.flags || {}) }); }

  // ---- debt 0..10 and copy accuracy ----
  addDebt(amt, why){ const s = this.st(); if (!s) return 0; const was = s.debt; s.debt = clamp(Math.round((s.debt + amt) * 100) / 100, 0, DEBT_MAX); if (why) (s.debtLog = s.debtLog || []).push([s.night, amt, why]); Ledger.save(); return s.debt - was; }
  debt(){ const s = this.st(); return s ? s.debt : 0; }
  faceLag(){ return this.debt() >= DEBT.faceLag; }
  secondShiftServes(){ return this.debt() >= DEBT.secondShiftServes; }
  nudgeCopy(d){ const s = this.st(); if (s){ s.copyAccuracy = clamp(Math.round((s.copyAccuracy + d) * 1000) / 1000, 0, 1); Ledger.save(); } }
  found(n){ const s = this.st(); if (s && !s.notes.includes(n)){ s.notes.push(n); Ledger.save(); } }

  // ---- entering Act III (test mode only until the act ships) ----
  async beginTest(o = {}){ if (!this.eng.testMode) return false; return this.begin({ test: true, handoff: o.handoff, keep: o.keep, night: o.night, debt: o.debt, day: !!o.day, m2day: !!o.m2day }); }
  async begin({ test = false, handoff = null, keep = false, night = null, debt = null, day = !test, m2day = false } = {}){
    const data = await this.load();
    let h = this.readHandoff();
    if (!h){ if (!test) return false; h = this.testHandoff(handoff || {}); } else if (handoff) h = Object.assign(h, handoff, { flags: Object.assign({}, h.flags, handoff.flags || {}) });
    if (!keep || !Ledger.d.act3) Ledger.d.act3 = blankAct3(h);
    if (test && night) Ledger.d.act3.night = night;
    if (test && debt != null) Ledger.d.act3.debt = debt;
    Ledger.save();
    ACTS.cur = 3;
    await this.inject(data);
    const g = this.g, G = g.G;
    if (g.weekend && g.weekend.active) g.weekend.stop();
    g.mode = 'story';
    if (h.sanity != null) G.sanity = h.sanity;
    Object.assign(G, { served: 0, totalMistakes: G.totalMistakes || 0, completeNights: G.completeNights || 0, sleepless: false });
    if (day && m2day && (this.st().night || 6) === 6 && !this.st().tuesday) await this.tuesdayDay();   // the M2 sheet, kept for regression
    if (day && !m2day){ const n0 = this.st().night || 6; if ((n0 === 6 && !(this.st().days && this.st().days.tue && this.st().days.tue.done)) || (n0 === 7 && !(this.st().days && this.st().days.wed && this.st().days.wed.done))){ installDays(this); await this.g.weekend.beginA3Day(n0 === 6 ? 'tue' : 'wed'); return true; } }
    document.body.classList.add('shift');
    await g.startNight(this.st().night || 6);
    return true;
  }
  async inject(data){
    const g = this.g, D = g.D || g.authored;
    // identity cards: clones wear their Act I card; Ray wears the town Boone card
    let town = g.weekend && g.weekend.npcs && g.weekend.npcs.data;
    if (!town){ try { const r = await fetch('data/town-npcs.json'); town = await r.json(); } catch (e) { town = { npcs: [] }; } }
    for (const [id, c] of Object.entries(data.cards || {})){
      if (c.fromTown){ const n = (town.npcs || []).find(x => x.id === c.fromTown); if (n){ ID[id] = card(n.card); (this.rigs = this.rigs || {})[id] = n.rig; } }
      else ID[id] = card(c);
    }
    const src = g.authored.customers;
    const custs = data.customers.map(s => {
      let c;
      if (s.from){
        const o = src.find(x => x.id === s.from); if (!o) return null;
        c = JSON.parse(JSON.stringify(o)); delete c.lineage;
        c.tells = (c.tells || []).map(t => Object.assign({}, t, { id: String(t.id).replace(o.id, s.id) }));
        if (ID[o.id] && !ID[s.id]) ID[s.id] = ID[o.id];
        if (s.greeting) c.dialogue = Object.assign({}, c.dialogue, { greeting: s.greeting });
      } else { c = JSON.parse(JSON.stringify(s)); delete c.new; }
      Object.assign(c, { id: s.id, night: s.night || 6, order: s.order, arrivalTime: s.arrivalTime });
      if (s.name) c.name = s.name;
      if (s.a3) c.a3 = Object.assign({}, s.a3);
      if (s.from && s.dialogue) c.dialogue = Object.assign({}, c.dialogue, s.dialogue);
      if (this.rigs && this.rigs[s.id]) c._rig = this.rigs[s.id];
      if (s.id === 'a3-n1-c4-ray-boone'){
        const nm = g.PLAYER || 'clerk', late = this.debt() >= 3;
        c.dialogue = Object.assign({}, c.dialogue, { greeting: 'Evening, ' + (late ? '... (a half-second late) ...' : '') + nm + '. Coffee, black. ...Anything worth writing down?' });
      }
      return c;
    }).filter(Boolean);
    g.D = Object.assign({}, D, {
      nights: (D.nights || []).filter(n => n.night < 6).concat(data.nights),
      customers: (D.customers || []).filter(c => c.night < 6).concat(custs),
      events: (D.events || []).filter(e => e.night < 6)
    });
    for (const b of data.beats) if (!BEATS.some(x => x.a3 && x.n === b.n && x.at === b.at)) BEATS.push(Object.assign({ a3: true }, b));
  }

  // ---- the shift hooks (called from Game) ----
  startNight(n){
    const s = this.st(), d = this.data; if (!s || !d) return;
    s.night = n; Ledger.save();
    this.m2 = { n, qaDone: false, ssServed: false, platEye: null, tyler: null };
    this.clearSecond();
    if (this.salt) this.salt.visible = false;
    if (n >= 7){
      const w = d.wed || {}; s.saltPackets = (s.saltPackets || 0) + 1; s.nights[n] = Object.assign({}, s.nights[n], { salt: false });
      if (this.secondShiftServes()) this.spawnSecond('register');
      else if (s.flags.secondShiftAtRegister) this.spawnSecond('hall');
      if (w.intro) this.g.log(w.intro, 'WEDNESDAY');
    }
    if (n === 6){
      this.found(15);
      this.g.log(d.rack.yourCard, 'RACK'); this.g.log('NOTE 15 — ' + d.rack.note15, 'NOTE');
      if (s.handoff.flags.arguedFigure){ s.flags.secondShiftAtRegister = true; this.g.log(d.rack.secondShift, 'SHIFT'); }
      if (this.env) this.env.visible = !s.payroll.decided;
    }
  }
  endNight(n){
    const s = this.st(), d = this.data, g = this.g, G = g.G; if (!s) return '';
    const story = g.story, ate = !!(story && story.plateEaten), clean = G.served === 0;
    if (ate && clean) this.addDebt(DEBT.keptNight, 'kept night');
    else if (!ate) this.addDebt(DEBT.brokenRoutine, 'plate not eaten');
    if (n === 6 && !s.payroll.decided) g.log(d.payroll.unopened, 'PAYROLL');
    const extra = n >= 7 ? this.endWed(n) : '';
    s.nights[n] = Object.assign({}, s.nights[n], { done: true, ate, served: G.served, debt: s.debt });
    this.clearSecond(); if (this.m2) this.m2.platEye = null;
    if (this.env) this.env.visible = false;
    Ledger.save();
    const pay = n === 6 ? (s.payroll.decided ? (s.payroll.cashed ? d.payroll.reportCashed : d.payroll.reportKept) : d.payroll.reportOpen) : '';
    return '<p class="hc-note">' + (pay ? pay + '<br>' : '') + extra + 'DEBT ' + s.debt.toFixed(2) + ' / ' + DEBT_MAX + '</p>';
  }
  shiftsKept(n){ const s = this.st(); return ACTS.act3.shiftsBefore + Object.keys((s && s.nights) || {}).length; }
  dawnLine(n){ return (this.data && this.data.dawn && this.data.dawn[n]) || null; }
  // after the report: Tuesday night -> Wednesday daytime -> Wednesday night -> Coming Soon
  async next(){
    const s = this.st(), g = this.g; if (!s) return this.endBuilt();
    if (s.night === 6 && ACTS.lastNight && true){
      s.night = 7; if (!s.days) s.days = {}; Ledger.save();
      g.closeAll(); installDays(this); await g.weekend.beginA3Day('wed'); return;
    }
    return this.endBuilt();
  }
  // ---- walkable days ----
  D(){ return (this.data && this.data.days) || {}; }
  R(){ return (this.data && this.data.records) || {}; }
  dayState(wk){ return wk.w(); }
  a3Zone(wk, zone, opt){
    const s = this.st() || { flags: {} };
    const W = wk.w(), d = this.D(), seen = W.seen = W.seen || {};
    if (zone === 'house' && !seen.house){ seen.house = true; if (wk.a3day === 'tue'){ wk.game.say('THE RIDGE HOUSE', W.moved ? d.broomMoved : d.broomKept); } }
    if (zone === 'road' && !seen.road){ seen.road = true; wk.game.say('THE RIDGE ROAD', wk.a3day === 'tue' ? d.roadTue : d.roadWed); }
    if (zone === 'main' && !seen.main){ seen.main = true; wk.game.say('MAIN STREET', wk.a3day === 'tue' ? d.mainTue : d.mainWed); }
    if (zone === 'records' && wk.records) wk.records.ledger.visible = !!s.flags.h9Shown;
    if (zone === 'records' && !seen.records){ seen.records = true; wk.game.say('THE RECORDS ROOM', this.R().enter); }
    this.syncPeople(wk);
    Ledger.save();
  }
  spawnPerson(wk, key, def){
    const A = wk.eng.actors; if (!A.base2k || !A.base2k[def.rig]) return null;
    if (!ID['a3-' + key]) ID['a3-' + key] = def.card;
    const a = A.spawn({ id: 'a3-' + key, archetype: 'regular', isMonster: false, name: def.name, tells: [], _rig: def.rig }, new Set());
    a.noClip = true; a.root.userData.act2Keep = true;
    if (A.phys && a.body) A.phys.remove(a.body);
    a.root.position.set(def.x, 0, def.z); a.faceYaw = def.yaw; a.root.rotation.y = def.yaw;
    try { A.play(a, 'idle'); } catch (e) {}
    wk.a3people = wk.a3people || {}; wk.a3people[key] = a; return a;
  }
  townCard(id, fallback){
    const t = this.g.weekend && this.g.weekend.npcs && this.g.weekend.npcs.data;
    const n = t && (t.npcs || []).find(x => x.id === id); return n ? Object.assign({}, n.card) : fallback;
  }
  syncPeople(wk){
    if (!wk.a3day) return;
    const P0 = wk.a3people = wk.a3people || {}, W = wk.w(), s = this.st();
    const drop = (k) => { if (P0[k]){ try { wk.eng.actors.remove(P0[k]); } catch (e) {} P0[k] = null; } };
    for (const k of Object.keys(P0)) drop(k);
    const hx = 120;
    if (wk.a3day === 'tue' && wk.zone === 'house' && wk.minute >= 13 * 60 && !(W.cake)){
      this.spawnPerson(wk, 'dess', { rig: 'female-clerk', name: 'Miss Dess', card: this.townCard('dess', {}), x: hx + 0.2, z: 3.6, yaw: Math.PI });
    }
    if (wk.a3day === 'wed' && wk.zone === 'records'){
      this.spawnPerson(wk, 'judith', { rig: 'female-clerk', name: 'Judith Boone Tate', card: this.J(), x: RX + 0.1, z: 4.35, yaw: Math.PI });
      if (!s.flags.rayNoShow) this.spawnPerson(wk, 'ray', { rig: 'male-clerk', name: 'Sheriff Ray Boone', card: this.townCard('boone', {}), x: RX + 2.0, z: 3.2, yaw: -Math.PI / 2 });
    }
  }
  J(){ return this._jc || (this._jc = { m: 'woman', h: 1.6, skin: 0x6a4630, hair: 0xb8b4ac, top: 0x3a3a4a, bottom: 0x2a2a30, shoes: 0x1a1612, brows: 0x8a867e, bun: true, cardigan: 0x4a4a5a }); }
  dayTick(wk, dt){
    if (!wk.a3day || wk.busy) return;
    const W = wk.w(); if (!W) return;
    if (wk.a3day === 'tue' && !W.dessCame && wk.minute >= 13 * 60){
      W.dessCame = true; this.syncPeople(wk);
      wk.game.toastMsg(this.D().dessArrives); Ledger.save();
    }
    if (wk.a3day === 'tue' && W.cake && wk.a3people && wk.a3people.dess && !W.dessLeft && wk.minute >= (W.cakeAt || 0) + 25){ W.dessLeft = true; try { wk.eng.actors.remove(wk.a3people.dess); } catch (e) {} wk.a3people.dess = null; }
  }
  async endDay(wk){
    if (wk._a3ending) return; wk._a3ending = true;
    const day = wk.a3day, s = this.st(), g = this.g, W = wk.w();
    if (day === 'tue' && W && !W.cake){ W.cake = 'missed'; g.log(this.D().cakeMissed, 'TUESDAY'); }
    s.sanity = g.G.sanity;
    wk.endA3Day(); wk._a3ending = false;
    document.body.classList.add('shift');
    await g.startNight(day === 'tue' ? 6 : 7);
  }
  // conversations as sheets with choices
  talk(title, html, opts){
    const g = this.g;
    return new Promise(res => {
      const btns = '<p class="a3-choices">' + opts.map((o, i) => '<button type="button" class="btn a3-opt" data-i="' + i + '">' + o + '</button>').join('') + '</p>';
      g.sheet(title, html + btns);
      document.querySelectorAll('#sheet-body .a3-opt').forEach(b => { b.onclick = () => { g.closeSheet(); res(+b.dataset.i); }; });
    });
  }
  async talkDess(){
    const wk = this.g.weekend, W = wk.w(), d = this.D(), s = this.st(); if (!W || W.cake) return;
    const i = await this.talk('MISS DESS', d.dess, d.cakeOpts);
    const ate = i === 0; W.cake = ate ? 'ate' : 'declined'; W.cakeAt = wk.minute; W.fed = ate; s.flags.dessCake = W.cake;
    this.g.change('sanity', ate ? 4 : -2); if (ate) (s.fed = s.fed || {}).tue = true;
    this.g.sheet('MISS DESS', ate ? d.ate : d.declined); this.g.log(ate ? d.ateLog : d.declinedLog, 'TUESDAY');
    Ledger.save();
  }
  readMap(){ const r = this.R(); this.found(16); this.g.sheet(r.mapTitle, r.map + r.note16); this.g.log('NOTE 16 — ' + r.note16log, 'NOTE'); }
  readForm(){ const r = this.R(); this.found(17); this.g.sheet(r.formTitle, r.form + r.note17); this.g.log('NOTE 17 — ' + r.note17log, 'NOTE'); }
  readLetters(){ const r = this.R(); this.found(18); this.g.sheet(r.lettersTitle, r.letters + r.note18); this.g.log('NOTE 18 — ' + r.note18log, 'NOTE'); }
  readLedger(){
    const r = this.R(), s = this.st(); if (!s.flags.h9Shown) return;
    const text = r.h9.reviewed === false ? r.h9.placeholder : r.h9.text;
    this.g.sheet(r.h9Title, '<p class="doc">' + text + '</p><p>' + r.judithH9 + '</p>');
  }
  async talkJudith(){
    const r = this.R(), s = this.st(), wk = this.g.weekend, W = wk.w();
    if (!W.judithMet){
      W.judithMet = true;
      await this.talk('JUDITH BOONE TATE', r.judithIntro, [r.judithNext]);
      this.readMap();
    }
    const opts = [r.askScratch, r.askLedger, r.leave];
    for (;;){
      const i = await this.talk('JUDITH BOONE TATE', W.judithAsked ? r.judithAgain : r.judithScratch, opts);
      if (i === 0){ W.judithAsked = true; this.readForm(); }
      else if (i === 1){
        if (s.flags.h9Shown) this.readLedger();
        else { await this.talk('JUDITH BOONE TATE', r.judithRefuses, [r.leave]); }
      } else break;
    }
    Ledger.save();
  }
  async talkRayRecords(){
    const r = this.R(), s = this.st(), wk = this.g.weekend, W = wk.w();
    if (!W.rayMet){ W.rayMet = true; await this.talk('SHERIFF RAY BOONE', r.rayIntro, [r.rayNext]); }
    const opts = [r.askShow, r.askFamily, r.leave];
    for (;;){
      const i = await this.talk('SHERIFF RAY BOONE', s.flags.rayShowed ? r.rayAfter : r.rayScene, opts);
      if (i === 0){
        if (!s.flags.rayShowed){
          s.flags.rayShowed = true;
          await this.talk('SHERIFF RAY BOONE', r.rayShow, [r.rayNext]);
          s.flags.h9Shown = true; if (wk.records) wk.records.ledger.visible = true;
          await this.talk('JUDITH BOONE TATE', r.judithShows, [r.readIt]);
          this.readLedger(); break;   // leave the ledger on screen; the loop would reopen Ray's menu over it
        } else { this.readLedger(); break; }
      } else if (i === 1){ await this.talk('SHERIFF RAY BOONE', r.rayFamily, [r.rayNext]); }
      else break;
    }
    Ledger.save();
  }

  endBuilt(){
    const g = this.g; g.G.phase = 'idle'; g.closeAll(); this.eng.setControl(false); document.body.classList.remove('shift');
    ACTS.cur = 1; Ledger.save(); this.eng.show('act3-soon');
  }


  // ---- M2: station systems (Quiet Accounting, the Second Shift, habit bonuses, the Toll Man, Tyler) ----
  setDebt(v){ if (!this.eng.testMode) return false; const s = this.st(); if (!s) return false; s.debt = clamp(+v, 0, DEBT_MAX); Ledger.save(); return s.debt; }
  w(){ return (this.data && this.data.wed) || {}; }
  spawnSecond(where){
    const A = this.g.e.actors; if (!A || this.second) return;
    try {
      // dressed as you: the station polo, dark slacks, no hat (the Second Shift wears your uniform)
      if (!ID['a3-second-shift']) ID['a3-second-shift'] = card({ m: 'man', h: 1.78, skin: '#7a4e34', hair: '#1a1410', top: '#7c2626', bottom: '#2c2c32', shoes: '#16120e', brows: '#1a1410' });
      const a = A.spawn({ id: 'a3-second-shift', archetype: 'suit', name: 'The clerk', purchase: {}, tells: [] }, new Set());
      const p = where === 'register' ? [-4.35, -0.75] : [-0.3, -7.3];
      a.root.position.set(p[0], 0, p[1]); a.faceYaw = where === 'register' ? Math.PI : 0; a.root.rotation.y = a.faceYaw; a.root.visible = true;
      try { A.play(a, 'idle'); } catch (e) {}
      // phone perf: the figure stands still behind the counter, so it skips its shadow twin (about -10 draw calls)
      if (a.shadowTwin){ A.S.remove(a.shadowTwin); a.shadowTwin = null; }
      this.second = a; this.second.where = where; this.second.until = where === 'hall' ? 40 : Infinity;
      this.g.log(where === 'register' ? this.w().ssBeside : this.w().ssHall, 'SHIFT');
    } catch (e) { console.warn('second shift', e); }
  }
  clearSecond(){ if (this.second){ try { this.g.e.actors.remove(this.second); } catch (e) {} this.second = null; } }
  tick(dt){
    const s = this.st(), g = this.g, G = g.G, m = this.m2; if (!s || !m || G.phase !== 'active' && G.phase !== 'resolving') return;
    const w = this.w(), clk = G.clock;
    if (this.second && clk >= this.second.until) this.clearSecond();
    if (m.n < 7) return;
    // Quiet Accounting: a chore you didn't do, checked off in your pen
    if (!m.qaDone && clk >= 200 && g.chores3d){
      m.qaDone = true;
      const c = [...g.chores3d.items.values()].find(x => x.state === 'open' || x.state === 'late');
      if (c){ c.pay = 0; g.chores3d.complete(c); g.log((w.qaChore || '').replace('{chore}', c.text), 'CLIPBOARD'); s.nights[m.n].qaChore = c.id; Ledger.save(); }
    }
    // debt >= 8: the clerk beside you serves the next customer before you can
    const c = G.cur;
    if (!m.ssServed && this.secondShiftServes() && clk >= 180 && G.phase === 'active' && c && c.state === 'counter' && !(c.a3 && (c.a3.toll || c.a3.tyler))){
      m.ssServed = true; c.greeted = true; g.log(w.ssServe, 'SHIFT'); g.toastMsg(w.ssServe); s.nights[m.n].ssServed = c.id; Ledger.save(); this._ssDecide = true; g.decide('serve').finally(() => { this._ssDecide = false; });
    }
    // refusal: the Plat-Eye waits at the edge of the light for you to follow
    if (m.platEye && !m.platEye.done){
      const p = g.e.player.pos;
      if (p.z > 4.3){ m.platEye.done = 'followed'; g.change('sanity', -8); g.say('THE LOT', w.followed); g.log(w.followed, 'CREATURE'); s.flags.followedPlatEye3 = true; Ledger.save(); }
      else if (clk >= m.platEye.until){ m.platEye.done = 'gone'; g.change('sanity', 3); g.log(w.platGone, 'ROUTINE'); g.toastMsg(w.platGone); s.flags.refusedPlatEye = true; Ledger.save(); }
    }
  }
  // returns true when Act III handled the decision itself
  async preDecide(c, dec){
    const s = this.st(), g = this.g, G = g.G, w = this.w(); if (!s || !c || !c.a3 || this._ssDecide) return false;
    if (c.a3.toll && (dec === 'serve' || dec === 'refuse')){
      G.phase = 'resolving'; g.closeAll(); c.result = dec; c.resolved = true;
      if (dec === 'serve'){ this.addDebt(0.5, 'took the Toll Man\'s ticket'); this.nudgeCopy(0.05); s.flags.tollPaid = true; g.log(w.tollServeLog, 'QUIET'); }
      else { this.nudgeCopy(-0.05); s.flags.tollPaid = false; g.log(w.tollRefuseLog, 'QUIET'); }
      G.results.push({ name: c.name, monster: false, dec, correct: dec === 'refuse', tells: [], outcome: dec === 'serve' ? 'Took the Toll Man\'s ticket' : 'Left the ticket on the counter' });
      s.nights[s.night] = Object.assign({}, s.nights[s.night], { toll: dec }); Ledger.save(); g.hud();
      await g.say('—', dec === 'serve' ? w.tollServe : w.tollRefuse, { wait: true });
      c.state = 'done'; G.phase = 'active'; g.leave(c); return true;
    }
    if (c.a3.tyler && !c.a3.decided && dec === 'serve'){
      const t = w.tyler; g.closeAll();
      const btns = '<p class="a3-choices">' + t.opts.map((o, i) => '<button type="button" class="btn a3-tyler" data-i="' + i + '">' + o + '</button>').join('') + '</p>';
      g.sheet(t.title, t.sheet + btns);
      document.querySelectorAll('#sheet-body .a3-tyler').forEach(b => { b.onclick = () => {
        const stop = +b.dataset.i === 0; c.a3.decided = true;
        s.flags.tylerStopped = stop; s.flags.tylerLoose = !stop; s.nights[s.night] = Object.assign({}, s.nights[s.night], { tyler: stop ? 'stopped' : 'loose' });
        if (!stop) this.addDebt(0.5, 'let Tyler go toward the low ground'); Ledger.save();
        g.closeSheet(); g.toastMsg(stop ? t.stopped : t.loose); g.log(stop ? t.stoppedLog : t.looseLog, 'TYLER');
        setTimeout(() => g.decide('serve'), 60);
      }; });
      return true;
    }
    if (c.a3.tyler && !c.a3.decided && dec === 'refuse'){ c.a3.decided = true; s.flags.tylerLoose = true; s.flags.tylerStopped = false; s.nights[s.night] = Object.assign({}, s.nights[s.night], { tyler: 'loose' }); Ledger.save(); g.log(w.tyler.refusedLog, 'TYLER'); }
    return false;
  }
  onArrive(c){
    const s = this.st(), w = this.w(); if (!s || !c || !c.a3) return;
    if (c.a3.platEye && s.nights[s.night] && s.nights[s.night].salt){ this.g.log(w.saltStops, 'CAM 3'); this.g.change('sanity', 2); s.nights[s.night].saltStopped = true; Ledger.save(); }
  }
  onDecide(c, dec){
    const s = this.st(), w = this.w(), g = this.g; if (!s || !c || !c.a3 || !this.m2) return;
    if (c.a3.platEye && dec === 'refuse'){ this.m2.platEye = { until: g.G.clock + 45 }; g.log(w.platWait, 'AWAY'); }
  }
  endWed(n){
    const s = this.st(), g = this.g, G = g.G, w = this.w(), night = s.nights[n] || {}, out = [];
    const story = g.story, broom = !story || story.broomOK !== false;
    if (broom){ s.riderDelay = (s.riderDelay || 0) + 1; g.log(w.broomKept, 'ROUTINE'); out.push(w.reportBroom); }
    else { this.addDebt(DEBT.brokenRoutine, 'broom down at dawn'); g.log(w.broomDown, 'ROUTINE'); out.push(w.reportBroomDown); }
    out.push(night.salt ? w.reportSalt : w.reportNoSalt);
    if (G.served > 0) out.push(w.ticket.replace('{n}', String(G.served - 1)).replace('{m}', String(G.served)));
    if (night.tyler) out.push(night.tyler === 'stopped' ? w.tyler.reportStopped : w.tyler.reportLoose);
    if (night.toll) out.push(night.toll === 'serve' ? w.reportTollPaid : w.reportTollLeft);
    s.nights[n] = Object.assign({}, night, { broom });
    return out.filter(Boolean).join('<br>') + '<br>';
  }
  laySalt(){
    const s = this.st(), w = this.w(); if (!s || !(s.saltPackets > 0)) return;
    s.saltPackets--; s.nights[s.night] = Object.assign({}, s.nights[s.night], { salt: true }); if (this.salt) this.salt.visible = true;
    this.g.toastMsg(w.saltLaid); this.g.log(w.saltLaid, 'ROUTINE'); Ledger.save();
  }


  // ---- Tuesday daytime, 1:00 PM at the ridge house: Miss Dess's cake (M2 day scene; the walkable Act III day model comes with M3) ----
  tuesdayDay(){
    const s = this.st(), d = this.data.tuesday, g = this.g, h = s.handoff || {};
    const moved = !!(h.flags && h.flags.riderIn) || s.debt >= 3;
    s.tuesday = { moved, cake: null }; Ledger.save();
    return new Promise(res => {
      let done = false; const finish = () => { if (done) return; done = true; clearInterval(iv); Ledger.save(); res(); };
      const go = '<p class="a3-choices"><button type="button" class="btn a3-tue-go">' + d.go + '</button></p>';
      const btns = '<p class="a3-choices">' + d.opts.map((o, i) => '<button type="button" class="btn a3-tue" data-i="' + i + '">' + o + '</button>').join('') + '</p>';
      g.sheet(d.title, d.town + (moved ? d.broomMoved : d.broomKept) + d.dess + btns);
      const wire = () => {
        document.querySelectorAll('#sheet-body .a3-tue').forEach(b => { b.onclick = () => {
          const ate = +b.dataset.i === 0; s.tuesday.cake = ate ? 'ate' : 'declined'; s.flags.dessCake = s.tuesday.cake;
          g.change('sanity', ate ? 4 : -2); if (ate) (s.fed = s.fed || {}).tue = true;
          g.log(ate ? d.ateLog : d.declinedLog, 'TUESDAY'); Ledger.save();
          document.getElementById('sheet-body').innerHTML = (ate ? d.ate : d.declined) + go; wire();
        }; });
        const gb = document.querySelector('#sheet-body .a3-tue-go'); if (gb) gb.onclick = () => { g.closeSheet(); finish(); };
      };
      wire();
      const iv = setInterval(() => { const el = document.getElementById('sheet'); if (el && el.hidden) finish(); }, 250);
    });
  }


  dayInteractions(V){
    const wk = () => this.g.weekend;
    const on = (day, zone) => { const w = wk(); return !!w && w.active && !w.busy && w.a3day === day && (!zone || w.zone === zone); };
    const person = (k) => () => { const w = wk(), a = w && w.a3people && w.a3people[k]; return a ? V(a.root.position.x, 1.3, a.root.position.z) : null; };
    const rec = (k) => () => { const w = wk(); return w && w.records ? w.records.spots[k] : null; };
    const item = (id, range, pos, ok, label, use) => ({ id, range, cone: 0.5, pos, ok, label: () => label, use });
    return [
      item('a3-dess', 2.6, person('dess'), () => on('tue', 'house') && !!(wk().a3people && wk().a3people.dess) && !wk().w().cake, 'Talk to Miss Dess', () => this.talkDess()),
      item('a3-records-door', 2.2, () => { const w = wk(); return w && w.main ? w.main.spots.sheriffDoor : null; }, () => on('wed', 'main'), 'The records room, behind the sheriff\'s office', () => wk().enter('records')),
      item('a3-sheriff-door', 2.0, () => { const w = wk(); return w && w.main ? w.main.spots.sheriffDoor : null; }, () => on('tue', 'main'), 'Sheriff\'s office', () => this.g.toastMsg(this.D().sheriffTue)),
      item('a3-rec-exit', 2.2, rec('exit'), () => on(wk() && wk().a3day, 'records'), 'Back out to Main Street', () => wk().enter('main', { from: 'records' })),
      item('a3-map', 2.6, rec('map'), () => on('wed', 'records'), 'The 1853 map', () => this.readMap()),
      item('a3-form', 2.4, rec('form'), () => on('wed', 'records'), 'The 1968 incident report', () => this.readForm()),
      item('a3-letters', 2.4, rec('letters'), () => on('wed', 'records'), 'The box of letters', () => this.readLetters()),
      item('a3-ledger', 2.6, rec('ledger'), () => on('wed', 'records') && !!(wk().records && wk().records.ledger.visible), 'The 1853 ledger', () => this.readLedger()),
      item('a3-judith', 3.2, person('judith'), () => on('wed', 'records') && !!(wk().a3people && wk().a3people.judith), 'Talk to Judith Boone Tate', () => this.talkJudith()),
      item('a3-ray-rec', 3.0, person('ray'), () => on('wed', 'records') && !!(wk().a3people && wk().a3people.ray), 'Talk to Sheriff Boone', () => this.talkRayRecords())
    ];
  }

  // ---- the payroll envelope (Tuesday) ----
  build(world){
    const g = new THREE.Group(); g.name = 'a3-payroll'; g.position.set(-3.55, 1.005, 0.25); g.rotation.y = 0.35;
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.11), new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 }));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.025), new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.8 }));
    win.rotation.x = -Math.PI / 2; win.position.set(-0.04, 0.0035, 0.015);
    g.add(env, win); g.visible = false; world.scene.add(g); this.env = g;
    const salt = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.012, 0.05), new THREE.MeshStandardMaterial({ color: 0xf4f2ea, roughness: 1 }));
    salt.position.set(-4.6, 0.008, -11.25); salt.visible = false; world.scene.add(salt); this.salt = salt;
  }
  interactions(V){
    return [{ id: 'a3-payroll', range: 2.2, cone: 0.6, pos: () => this.env && this.env.visible ? V(this.env.position.x, this.env.position.y + 0.05, this.env.position.z) : null,
      ok: () => ACTS.cur === 3 && this.g.G.phase === 'active' && !!this.st() && !this.st().payroll.decided,
      label: () => 'Pick up the pay envelope', use: () => this.openPayroll() },
      { id: 'a3-salt', range: 2.4, cone: 0.7, pos: () => V(-4.6, 0.4, -11.0),
      ok: () => ACTS.cur === 3 && this.g.G.phase === 'active' && !!this.st() && this.st().night >= 7 && this.st().saltPackets > 0 && this.g.G.clock >= 5 && !((this.st().nights[this.st().night] || {}).salt),
      label: () => 'Lay a line of salt across the back door', use: () => this.laySalt() },
      ...this.dayInteractions(V)];
  }
  openPayroll(){
    const d = this.data.payroll, g = this.g;
    const btns = '<p class="a3-choices">' + d.opts.map((o, i) => '<button type="button" class="btn a3-pay" data-i="' + i + '">' + o + '</button>').join('') + '</p>';
    g.sheet(d.title, d.sheet + btns);
    document.querySelectorAll('#sheet-body .a3-pay').forEach(b => { b.onclick = () => this.decidePayroll(+b.dataset.i); });
  }
  decidePayroll(i){
    const s = this.st(), d = this.data.payroll, g = this.g; if (!s || s.payroll.decided) return;
    s.payroll.decided = true; s.payroll.cashed = i === 0; s.flags.checkCashed = i === 0;
    if (i === 0){ s.payroll.gross = d.gross; g.G.pay += d.gross; this.addDebt(1, 'cashed the weekend check'); this.nudgeCopy(0.1); g.toastMsg(d.cashed); g.log(d.cashedLog, 'PAYROLL'); }
    else { this.addDebt(-0.5, 'left the check in the record book'); g.toastMsg(d.kept); g.log(d.keptLog, 'PAYROLL'); }
    if (this.env) this.env.visible = false;
    Ledger.save(); g.closeSheet();
  }
}
export { ACT3_DAYS };
