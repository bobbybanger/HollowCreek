// HOLLOW CREEK: chore completion. Every clipboard chore (data/chores.json) can now be finished at its station(s) by holding USE, with a
// slip, sound, pay (full on time, half if LATE, none if failed), Rep cost when late / failed, and a Ledger entry for Act II.
// Restock-shelf chores spawn when the inventory reports a LOW/OUT shelf and finish when that shelf is back above its low line.
import * as THREE from 'three';
import { EV, emit } from './gs2k/events.js';
import { Audio as AU } from './audio.js';
import { Ledger } from './hollow.js';

const MAX_RESTOCK = 3;                         // open restock slips at once (the rest queue so the clipboard never floods)
const hhmm = (m) => { const h = (22 + Math.floor(m / 60)) % 24, mm = String(Math.floor(m % 60)).padStart(2, '0'); return `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h >= 12 ? 'PM' : 'AM'}`; };
const fromHM = (s) => { const [h, m] = s.split(':').map(Number); return ((h < 22 ? h + 24 : h) - 22) * 60 + m; };
const VERB = { 'mop-floor':['Mop the floor', 'MOP'], 'mop-spill':['Mop up the spill', 'MOP'], 'take-out-trash':['Take out the trash', 'TRASH'], 'clean-restroom':['Clean the restroom', 'SCRUB'], 'clean-windows':['Clean the door glass', 'WIPE'],
  'refill-coffee':['Refill the coffee', 'POUR'], 'change-receipt-roll':['Change the receipt roll', 'LOAD'], 'check-pumps':['Check the pumps', 'CHECK'], 'unload-delivery':['Unload the delivery', 'UNLOAD'] };
const HINT = { 'mop-floor':'back by the mop bucket', 'take-out-trash':'bin, then the dumpster out back', 'clean-restroom':'restroom door, then the sink', 'unload-delivery':'receiving door', 'check-pumps':'walk the pumps', 'refill-coffee':'the coffee station', 'change-receipt-roll':'the register', 'clean-windows':'the front door glass' };

export class Chores3D {
  constructor(game){ this.g = game; this.items = new Map(); this.night = 0; this.queue = []; this.sign = null; this.hooked = false; this.signT = 0; }
  get inv(){ return this.g.e.inv; } get G(){ return this.g.G; }
  def(id){ return ((this.inv && this.inv.chores && this.inv.chores.chores) || []).find(x => x.id === id); }
  hook(){ const inv = this.inv; if(this.hooked || !inv || !inv.listeners) return; this.hooked = true; inv.listeners.push((type, d) => { try{ if(type === 'stock') this.onStock(d); }catch(e){ console.warn('chores3d', e); } }); }

  // ---- night start (called from game.emitChores) ----
  startNight(n, ids){
    this.hook(); this.night = n; this.items.clear(); this.queue.length = 0; this.autoDone = new Set(); this.served = 0;
    const list = ids.map(id => this.make(id, 0)).filter(Boolean);
    emit(EV.CHORE, { list: list.map(c => ({ id:c.id, text:c.text, where:c.where, when:c.whenTxt, state:'new' })), night: n, reset: true });
    this._truck = false; if(this.inv && this.inv.items) for(const it of this.inv.items.values()) if(it.sku !== 'coffee' && this.inv.status(it.sku) !== 'ok') this.onStock({ sku:it.sku, status:this.inv.status(it.sku), start:true });
  }
  make(id, spawnClock, extra = {}){
    const d = this.def(id) || {}, v = VERB[id] || [d.name || id, 'DO'];
    const dl = d.deadline || {}, due = dl.kind === 'fixed' ? fromHM(dl.by) : dl.kind === 'relative' ? spawnClock + dl.minutes : null;
    const spots = (d.spots || []).map(s => s.pos).filter(Boolean);
    const holds = Math.max(1, Math.min(4, Math.ceil((d.durationGameMin || 2) / 2)));
    const c = Object.assign({ id, text: v[0], verb: v[1], where: HINT[id] || d.zone || '', due, pay: d.pay || 0, lateRep: (d.lateCost && d.lateCost.rep) || 0, failRep: (d.failCost && d.failCost.rep) || 0, min: d.durationGameMin || 2,
      spots: spots.length ? spots : [[-3.1, -0.15]], holds, h: 0, state: 'open', spawnAt: spawnClock, whenTxt: due != null ? 'BY ' + hhmm(due) : '', availAt: id === 'unload-delivery' ? 180 : 0 }, extra);
    if(id === 'unload-delivery' && !(d.nights || [2,3,4,5]).includes(this.night)) return null;
    this.items.set(c.id, c); return c;
  }
  spawn(id, extra){ if(this.items.has(id) || (this.autoDone.has(id) && !extra)) return null; const c = this.make(id, this.G.clock, extra); if(!c) return null;
    emit(EV.CHORE, { id:c.id, text:c.text, where:c.where, when:c.whenTxt, state:'new' }); return c; }

  // ---- shelf restocks ----
  onStock(d){
    if(!d || !d.sku) return; const it = this.inv.items.get(d.sku); if(!it || it.sku === 'coffee') return; const id = 'restock-shelf:' + d.sku, c = this.items.get(id);
    if(d.restock){ if(c && it.qty > it.lowAt) this.complete(c, { silent:false }); this.pumpQueue(); return; }
    if((d.status === 'low' || d.status === 'out') && !c && !this.autoDone.has(id)){
      if(this.G.phase !== 'active' && !d.start) return;
      const open = [...this.items.values()].filter(x => x.id.startsWith('restock-shelf') && x.state !== 'done' && x.state !== 'failed').length;
      const nm = (it.name || it.sku).replace(/\s*\(.*\)/, ''), extra = { text:'Restock ' + nm, sku:d.sku, verb:'STOCK', where:'from the back-room rack', stockChore:true, holds:0 };
      if(open >= MAX_RESTOCK){ if(!this.queue.some(q => q.id === id)) this.queue.push({ id, extra }); return; }
      const cc = this.make('restock-shelf', this.G.clock, Object.assign({ id }, extra)); if(cc) emit(EV.CHORE, { id:cc.id, text:cc.text, where:cc.where, when:cc.whenTxt, state:'new' });
    }
  }
  pumpQueue(){ const nxt = this.queue.shift(); if(nxt){ const it = this.inv.items.get(nxt.extra.sku); if(it && it.qty <= it.lowAt){ const cc = this.make('restock-shelf', this.G.clock, Object.assign({ id: nxt.id }, nxt.extra)); if(cc) emit(EV.CHORE, { id:cc.id, text:cc.text, where:cc.where, when:cc.whenTxt, state:'new' }); } } }

  // ---- per game minute ----
  tick(){
    const G = this.G; if(G.phase !== 'active' && G.phase !== 'resolving') return;
    // auto-spawned chores keyed off the shift itself
    const done = (G.results || []).length;
    if(done >= 3 && !this.autoDone.has('refill-coffee') && !this.items.has('refill-coffee')) this.spawn('refill-coffee');
    if(done >= 4 && !this.items.has('take-out-trash') && !this.autoDone.has('take-out-trash')) this.spawn('take-out-trash');
    if(G.clock >= 200 && !this.items.has('change-receipt-roll') && !this.autoDone.has('change-receipt-roll')) this.spawn('change-receipt-roll');
    if(G.clock >= 180 && this.items.has('unload-delivery') && !this._truck){ this._truck = true; this.g.toastMsg('🚚 A truck idles at the back door. Unload the delivery.'); AU.car && AU.car(-4.6, -16); }
    for(const c of this.items.values()){
      if(c.state !== 'open' || c.due == null || G.clock <= c.due) continue;
      c.state = 'late'; if(c.lateRep) this.g.change('rep', c.lateRep); this.g.log(`${c.text} is LATE.${c.lateRep ? ' (' + c.lateRep + ' Rep)' : ''}`, 'CHORE'); Ledger.note('choreLate', c.id);
      emit(EV.CHORE, { id:c.id, state:'late', when:'LATE' });
    }
    if(this.sign && G.clock >= this.signT){ this.sign.visible = false; }
  }

  // ---- interaction: the nearest live chore station ----
  live(){ const G = this.G; if(G.phase !== 'active') return []; return [...this.items.values()].filter(c => (c.state === 'open' || c.state === 'late') && !c.stockChore && G.clock >= c.availAt); }
  stationOf(c){ const k = c.spots.length, i = Math.min(k - 1, Math.floor(c.h * k / c.holds)); return c.spots[i]; }
  nearest(px, pz){ let best = null, bd = 1e9; for(const c of this.live()){ const s = this.stationOf(c), d = Math.hypot(px - s[0], pz - s[1]); if(d < bd){ bd = d; best = c; } } return best ? { c:best, d:bd, s:this.stationOf(best) } : null; }
  inter(V, player){
    return { id:'chore', hold:true, range:2.6, cone:0.7, btn:'DO IT / HOLD',
      pos:()=>{ const n = this.nearest(player.pos.x, player.pos.z); return n && n.d < 2.2 ? V(n.s[0], 0.9, n.s[1]) : null; },
      ok:()=>{ const n = this.nearest(player.pos.x, player.pos.z); return !!n && n.d < 2.2 && !this.g.carry; },
      label:()=>{ const n = this.nearest(player.pos.x, player.pos.z); if(!n) return ''; const c = n.c; return `${c.verb}: ${c.text}${c.holds > 1 ? ` (${c.h + 1}/${c.holds})` : ''} / HOLD`; },
      use:()=>{ const n = this.nearest(player.pos.x, player.pos.z); if(n) this.work(n.c); } };
  }
  work(c){
    const g = this.g; this.sfx(c); c.h++; g.choreBusyUntil = performance.now() + 4000; g.advance(Math.max(1, Math.round(c.min / c.holds)));
    if(c.h >= c.holds) this.complete(c); else g.toastMsg(`${c.verb}... ${c.h}/${c.holds}: ${c.where ? c.where : c.text}`);
  }
  sfx(c){ const p = this.g.e.player.pos, at = [p.x, 1, p.z, 1, 12];
    if(/mop|scrub/i.test(c.verb)){ AU.noise(0.5, 0.22, 700, at); AU.noise(0.4, 0.12, 1500, at, 0.25); } else if(c.verb === 'WIPE'){ for(let i = 0; i < 3; i++) AU.noise(0.12, 0.2, 3200, at, i * 0.14); }
    else if(c.verb === 'POUR'){ AU.noise(0.7, 0.18, 1000, at); AU.tone(300, 0.6, 'sine', 0.05, 0.05, at); } else if(c.verb === 'LOAD'){ for(let i = 0; i < 4; i++) AU.tone(1400 + i * 120, 0.03, 'square', 0.04, i * 0.07, at); AU.noise(0.25, 0.16, 2600, at, 0.3); }
    else AU.noise(0.2, 0.2, 400, at); }
  complete(c, o = {}){
    if(c.state === 'done' || c.state === 'failed') return; const late = c.state === 'late', pay = late ? c.pay / 2 : c.pay, G = this.G;
    c.state = 'done'; this.autoDone.add(c.id); if(pay){ G.pay += pay; G.nightPay += pay; }
    this.g.log(`${c.text} done${late ? ' (late, half pay)' : ''}${pay ? ' +$' + pay.toFixed(2) : ''}`, 'CHORE'); Ledger.note('choreDone', c.id);
    emit(EV.CHORE, { id:c.id, state:'done', when: pay ? '+$' + pay.toFixed(2) : '' }); AU.register && AU.register(); this.g.hud && this.g.hud();
    if(c.id === 'mop-floor' || c.id === 'mop-spill') this.wetSign();
    if(c.id === 'clean-windows') G.windowsClean = true;
    this.g.toastMsg(`✔ ${c.text}${pay ? '  +$' + pay.toFixed(2) : ''}`);
  }
  wetSign(){ const S = this.g.e.world.scene, p = this.g.e.player.pos; if(!this.sign){ const m = new THREE.MeshStandardMaterial({ color:0xe8c520, roughness:0.6, side:THREE.DoubleSide }), g = new THREE.Group();
      [-1, 1].forEach(s => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.58), m); pl.position.set(0, 0.29, s * 0.1); pl.rotation.x = -s * 0.2; g.add(pl); }); this.sign = g; S.add(g); }
    this.sign.position.set(p.x - Math.sin(this.g.e.player.yaw) * 0.9, 0, p.z - Math.cos(this.g.e.player.yaw) * 0.9); this.sign.visible = true; this.signT = this.G.clock + 3; }

  // ---- end of shift: everything left open fails ----
  finish(){
    const G = this.G; let done = 0, late = 0, failed = 0, pay = 0; const rows = [];
    for(const c of this.items.values()){
      if(c.state === 'done'){ done++; continue; }
      if(c.state === 'late') late++;
      if(c.state === 'open' || c.state === 'late'){ if(c.id === 'change-receipt-roll') continue; failed++; c.state = 'failed'; if(c.failRep) this.g.change('rep', c.failRep); Ledger.note('choreFailed', c.id); emit(EV.CHORE, { id:c.id, state:'failed' }); rows.push(c.text + (c.failRep ? ` (${c.failRep} Rep)` : '')); }
    }
    const total = [...this.items.values()].filter(c => c.state === 'done' || c.state === 'failed').length;
    return { done, failed, total, html: total ? `<span>Chores: ${done}/${total} done${failed ? `, ${failed} left undone` : ''}</span>` : '' };
  }
}
