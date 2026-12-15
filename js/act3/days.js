// Act III M3: the walkable Act III day. The Act II town engine (Weekend) runs Tuesday and Wednesday daytime:
// the ridge house, the ridge road and Main Street by day, and on Wednesday the county clerk's records room
// behind the sheriff's office. Hidden from players: only Act3 (test mode until the act ships) starts a day.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';
import { Weekend } from '../town/weekend.js';
import { fmtMinute } from '../town/schedule.js';
import { EV, emit } from '../gs2k/events.js';
import { buildRecords, RX } from './records.js';

const P = Weekend.prototype;
const A3 = (wk) => !!wk.a3day;
const DATE = { tue: '11/01/2005', wed: '11/02/2005' };
const DOW = { tue: 'TUE', wed: 'WED' };

export function blankDay(day, s){
  const h = (s && s.handoff) || {};
  const moved = !!(h.flags && h.flags.riderIn) || (s && s.debt >= 3);
  return { minute: day === 'tue' ? 11 * 60 + 40 : 10 * 60 + 30, zone: 'house', broomUp: !moved, moved, porchOn: true, fed: false, plateEaten: true,
    fedJudged: true, porchJudged: true, dayJudged: true, done: false, cake: null, seen: {} };
}

// long captions on touch: page down on tap instead of clipping (the touch caption box ignores pointer events, so it can't scroll by hand)
function pageCaptions(){
  if (P.__a3page) return; P.__a3page = true;
  const box = document.getElementById('dialogue'); if (!box) return;
  const mark = () => { if (!document.body.classList.contains('a3-day')) return; const more = box.scrollHeight > box.clientHeight + 4 && box.scrollTop + box.clientHeight < box.scrollHeight - 4; box.classList.toggle('a3-paged', more && !box.hidden); };
  new MutationObserver(() => { box.scrollTop = 0; setTimeout(mark, 30); setTimeout(mark, 400); }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  box.addEventListener('scroll', mark);
  document.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('a3-day') || box.hidden) return;
    if (box.scrollHeight <= box.clientHeight + 4) return;
    const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.stopPropagation(); e.preventDefault();
    if (box.scrollTop + box.clientHeight < box.scrollHeight - 4) box.scrollTop += box.clientHeight * 0.8; else box.scrollTop = 0;
    mark();
  }, true);
}
export function installDays(A3C){
  if (P.__a3days) return; P.__a3days = true;
  const day0 = Object.getOwnPropertyDescriptor(P, 'day'), w0 = P.w, name0 = Object.getOwnPropertyDescriptor(P, 'dayName');
  Object.defineProperty(P, 'day', { configurable: true, get(){ return this.a3day ? this.a3day : day0.get.call(this); } });
  Object.defineProperty(P, 'dayName', { configurable: true, get(){ return this.a3day ? ({ tue: 'Tuesday', wed: 'Wednesday' })[this.a3day] : name0.get.call(this); } });
  P.w = function(){ if (this.a3day){ const s = Ledger.d.act3; return s && s.days ? s.days[this.a3day] : null; } return w0.call(this); };

  // zone bookkeeping
  const zo0 = P.zoneObj; P.zoneObj = function(z){ return z === 'records' ? this.records : zo0.call(this, z); };
  const boot0 = P.boot; P.boot = function(){
    const was = this.booted; boot0.call(this);
    if (!was && this.booted && !this.records){
      const h9 = A3C.data && A3C.data.records && A3C.data.records.h9;
      this.records = buildRecords(this.world, h9 && h9.reviewed !== false ? h9.text : null);
    }
  };
  const stop0 = P.stop; P.stop = function(){ stop0.call(this); if (this.records) this.records.group.visible = false; if (this.a3people) for (const a of Object.values(this.a3people)) if (a){ try { this.eng.actors.remove(a); } catch (e) {} } this.a3people = null; };

  const sw0 = P.switchTo; P.switchTo = async function(zone, opt){
    const prev = this.zone; await sw0.call(this, zone, opt);
    if (!this.records) return;
    this.records.group.visible = zone === 'records';
    if (zone === 'records'){
      for (const z of [this.house, this.road, this.main, this.diner, this.church, this.creek]) if (z) z.group.visible = false;
      this.eng.player.phys = this.physFor('records'); if (this.eng.guard) this.eng.guard.phys = this.eng.player.phys;
      this.place(this.records.spots.spawn, Math.PI);   // facing the table
      this.w().zone = 'records';
    }
    if (A3(this) && zone === 'main' && (opt.from === 'records' || prev === 'records')){ const sd = this.main.spots.sheriffDoor; this.place(new THREE.Vector3(sd.x + (sd.x > 0 ? -1.4 : 1.4), 0, sd.z), sd.x > 0 ? -Math.PI / 2 : Math.PI / 2); }
    if (A3(this)) A3C.a3Zone(this, zone, opt);
  };
  const en0 = P.enter; P.enter = async function(zone, opt = {}){
    if (A3(this) && zone === 'records'){ /* always open on Wednesday daytime; the door is the sheriff's */ }
    if (A3(this) && zone === 'lot'){ this.game.toastMsg('Not yet. Your shift starts at ten tonight.'); return; }
    return en0.call(this, zone, opt);
  };

  // Act II routines don't judge Act III days
  const j0 = P.judge; P.judge = function(){ if (A3(this)) return; return j0.call(this); };
  const sp0 = P.syncProgress; P.syncProgress = function(){
    if (!A3(this)) return sp0.call(this);
    const W = this.w(); if (W && !W.done){ W.minute = this.minute; W.zone = this.zone; }
    const s = Ledger.d.act3; if (s) s.sanity = this.game.G.sanity;
  };
  const ph0 = P.paintHud; P.paintHud = function(){
    if (!A3(this)) return ph0.call(this);
    const el = document.getElementById('hud-clock'); if (!el) return;
    el.textContent = fmtMinute(this.minute); el.dataset.day = DOW[this.a3day]; el.classList.remove('late');
    const mm = ((Math.floor(this.minute) % 1440) + 1440) % 1440;
    
    if (emit) emit(EV.CLOCK, { h: Math.floor(mm / 60), m: mm % 60, s: 0, date: DATE[this.a3day], running: false });
    const pay = document.getElementById('hud-pay'); if (pay && pay.childNodes[0]) pay.childNodes[0].nodeValue = this.w() && this.w().fed ? 'FED' : 'OFF';
  };
  const pr0 = P.porchRadio; P.porchRadio = function(){
    if (!A3(this)) return pr0.call(this);
    const d = A3C.data.days || {};
    this.radioOn = !this.radioOn; const r = this.house.spots.radio; this.radioAt = r ? [r.x, r.y, r.z] : null; this.radioIdx = 0;
    this.game.say('101.3', this.a3day === 'tue' ? d.radioTue : d.radioWed, { radio: true });
  };
  const wn0 = P.waitNext; P.waitNext = function(){
    if (!A3(this)) return wn0.call(this);
    const steps = this.a3day === 'tue' ? [12 * 60, 13 * 60, 14 * 60, 15 * 60 + 30, 17 * 60, 18 * 60 + 30, 20 * 60] : [12 * 60, 13 * 60, 14 * 60, 15 * 60, 16 * 60 + 30, 18 * 60, 20 * 60];
    const next = steps.find(t => t > this.minute + 1);
    if (next == null){ this.game.toastMsg('It\'s getting on. Time to think about tonight.'); return; }
    this.minute = next; this.applyLook(); this.game.toastMsg(fmtMinute(this.minute) + '.'); this.save();
  };

  const up0 = P.update; P.update = function(dt){
    up0.call(this, dt);
    if (!A3(this) || !this.active) return;
    const p = this.eng.player.pos;
    if (this.zone === 'records' && p.z < 0.3 && Math.abs(p.x - RX) < 0.75 && !this._entering) this.enter('main', { from: 'records' });
    A3C.dayTick && A3C.dayTick(this, dt);
    if (this.minute >= 21 * 60 + 30 && !this._entering && !this.busy) A3C.endDay(this);
  };

  // start / resume a walkable Act III day
  P.beginA3Day = async function(day){
    this.boot(); await this.loadBeats();
    const s = Ledger.d.act3; s.days = s.days || {};
    if (!s.days[day]) s.days[day] = blankDay(day, s);
    this.a3day = day; this.a3people = {};
    const W = s.days[day];
    this.minute = W.minute; this.loom = 0; this.ditchT = 0;
    this.active = true; this.game.G.phase = 'weekend'; this.game.G.paused = false;
    if (s.sanity != null) this.game.G.sanity = s.sanity;
    document.body.classList.add('shift'); this.eng.show('hud-layer');
    this.world.weather = 'clear'; this.world.power = true;
    this.zone = null;
    const dest = W.zone && W.zone !== 'lot' ? W.zone : 'house';
    await this.enter(dest, { instant: !!this.eng.testMode, quiet: true, yaw: dest === 'house' ? 0 : undefined });
    this.syncMesh(); this.applyLook(); this.paintHud(); this.eng.setControl(true);
    const d = A3C.data.days || {};
    this.game.toastMsg(day === 'tue' ? d.helloTue : d.helloWed);
    this.game.log(day === 'tue' ? d.logTue : d.logWed, 'DAY');
    document.body.classList.add('a3-day'); pageCaptions();
    this.save();
  };
  P.endA3Day = function(){
    const W = this.w(); if (W) W.done = true;
    this.stop(); this.a3day = null; document.body.classList.remove('a3-day'); Ledger.save();
  };
}
export { RX };
