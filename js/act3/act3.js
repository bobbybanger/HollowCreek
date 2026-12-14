// HOLLOW CREEK — Act III, "Below the Line" (Tue Nov 1 - Sat Nov 5, 2005). M1: the act shell.
// Reads the Act II handoff (Ledger.d.act2.act3), keeps Ledger.d.act3 (debt 0..10, copy accuracy, flags, notes 15-22),
// injects the Act III nights into the shift loop (nights 6-9; only 6 is built), puts Ray Boone in the station in person,
// and opens Tuesday with the payroll envelope. Hidden from players: only beginTest() in test mode enters Act III.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';
import { ACTS, ACT3_DAYS } from '../acts.js';
import { BEATS } from '../story.js';
import { ID } from '../identity.js';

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
  async beginTest(o = {}){ if (!this.eng.testMode) return false; return this.begin({ test: true, handoff: o.handoff, keep: o.keep }); }
  async begin({ test = false, handoff = null, keep = false } = {}){
    const data = await this.load();
    let h = this.readHandoff();
    if (!h){ if (!test) return false; h = this.testHandoff(handoff || {}); } else if (handoff) h = Object.assign(h, handoff, { flags: Object.assign({}, h.flags, handoff.flags || {}) });
    if (!keep || !Ledger.d.act3) Ledger.d.act3 = blankAct3(h);
    Ledger.save();
    ACTS.cur = 3;
    await this.inject(data);
    const g = this.g, G = g.G;
    if (g.weekend && g.weekend.active) g.weekend.stop();
    g.mode = 'story';
    if (h.sanity != null) G.sanity = h.sanity;
    Object.assign(G, { served: 0, totalMistakes: G.totalMistakes || 0, completeNights: G.completeNights || 0, sleepless: false });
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
      Object.assign(c, { id: s.id, night: 6, order: s.order, arrivalTime: s.arrivalTime });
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
    s.nights[n] = { done: true, ate, served: G.served, debt: s.debt };
    if (this.env) this.env.visible = false;
    Ledger.save();
    const pay = n === 6 ? (s.payroll.decided ? (s.payroll.cashed ? d.payroll.reportCashed : d.payroll.reportKept) : d.payroll.reportOpen) : '';
    return '<p class="hc-note">' + (pay ? pay + '<br>' : '') + 'DEBT ' + s.debt.toFixed(2) + ' / ' + DEBT_MAX + '</p>';
  }
  shiftsKept(n){ const s = this.st(); return ACTS.act3.shiftsBefore + Object.keys((s && s.nights) || {}).length; }
  dawnLine(n){ return (this.data && this.data.dawn && this.data.dawn[n]) || null; }
  endBuilt(){
    const g = this.g; g.G.phase = 'idle'; g.closeAll(); this.eng.setControl(false); document.body.classList.remove('shift');
    ACTS.cur = 1; Ledger.save(); this.eng.show('act3-soon');
  }

  // ---- the payroll envelope (Tuesday) ----
  build(world){
    const g = new THREE.Group(); g.name = 'a3-payroll'; g.position.set(-3.55, 1.005, 0.25); g.rotation.y = 0.35;
    const env = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.006, 0.11), new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 }));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.025), new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.8 }));
    win.rotation.x = -Math.PI / 2; win.position.set(-0.04, 0.0035, 0.015);
    g.add(env, win); g.visible = false; world.scene.add(g); this.env = g;
  }
  interactions(V){
    return [{ id: 'a3-payroll', range: 2.2, cone: 0.6, pos: () => this.env && this.env.visible ? V(this.env.position.x, this.env.position.y + 0.05, this.env.position.z) : null,
      ok: () => ACTS.cur === 3 && this.g.G.phase === 'active' && !!this.st() && !this.st().payroll.decided,
      label: () => 'Pick up the pay envelope', use: () => this.openPayroll() }];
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
