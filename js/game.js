// GRAVE SHIFT 3D — game logic + 2D overlays. Data: data/customers3d.json (Imani). v1 balance with Imani's playtest fixes.
import { TEXT_SPEEDS } from './input.js';
import { Ledger, DOW, day as dayInfo } from './hollow.js';
import { Chores3D } from './chores3d.js';
import { Audio as AU } from './audio.js';
import { SPOT, saveSettings, IS_TOUCH } from './config.js';
import { EV, emit, dateForNight } from './gs2k/index.js';
import { attachLifeToQueue, resolveSpot, ptsFromIds, ARCH_OCC, occupationOf } from './npclife.js';
// npc-life loiter kinds -> assets-p2 clips (props shown per clip)
const LOITER_CLIP = { smoking:'smoke', phoneCall:'phone', lotAmbience:'loiter_lean' };
import { newSeed, seedAll, hashStr } from './rng.js';
import { ACTS } from './acts.js';
import { drawCasualOptions, casualAnswer, markAsked, AUTHORED_IDS } from './dialogue/casual.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r=>setTimeout(r, ms));
const clamp = v => Math.max(0, Math.min(100, v));
const SHIFT = 480;                       // 22:00 -> 06:00, minutes
const RATE = 1.0;                        // game minutes per real second
const FAST = 12;                         // WAIT multiplier
const WAGE = 6.00;                     // 2005 clerk wage; override from chores.economy.shiftPayBase when loaded
const vib = p => { try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} };
export const fmtClock = m => { let h = (22 + Math.floor(m/60)) % 24; const mm = String(Math.floor(m%60)).padStart(2,'0'); const ap = h>=12 && h<24 ? 'PM':'AM'; const hh = h%12===0?12:h%12; return `${hh}:${mm} ${ap}`; };
// hold-to-confirm length comes from the CSS var so the fill bar and the trigger always agree
export const holdMs = (fallback=600) => { const v = getComputedStyle(document.documentElement).getPropertyValue('--hold-duration').trim();
  const n = parseFloat(v); if(!isFinite(n) || n <= 0) return fallback; return /ms$/.test(v) ? n : /s$/.test(v) ? n*1000 : n; };
// swipe down to close (sheet + cams); ignores drags that start while the content is scrolled
function swipeToClose(el, close, canStart=()=>true){
  let y0 = null, x0 = 0, dy = 0, swiped = false;
  el.addEventListener('touchstart', e=>{ if(e.touches.length !== 1 || !canStart(e)) { y0 = null; return; } y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; swiped = false; el.classList.remove('snap'); el.classList.add('dragging'); }, {passive:true});
  el.addEventListener('touchmove', e=>{ if(y0 === null) return; const t = e.touches[0]; dy = t.clientY - y0;
    if(dy > 0 && dy > Math.abs(t.clientX - x0)) el.style.transform = `translateY(${dy}px)`; }, {passive:true});
  const end = ()=>{ if(y0 === null) return; y0 = null; el.classList.remove('dragging'); el.classList.add('snap'); el.style.transform = '';
    if(dy > 80){ swiped = true; close(); } dy = 0; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', ()=>{ dy = 0; end(); });
  // a swipe that ends on a button must not also click it
  el.addEventListener('click', e=>{ if(swiped){ swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
}
const toMin = hhmm => { const [h,m] = hhmm.split(':').map(Number); return ((h - 22 + 24) % 24)*60 + m; };

export class Game {
  constructor(eng){
    this.e = eng; this.D = null; this.settings = eng.settings;
    this.G = { phase:'idle', night:1, clock:0, sanity:100, rep:60, trust:70, pay:0, served:0, totalMistakes:0, sleepless:false, log:[], refused:{} };
    this.dlg = {typing:false, waiting:false, res:null, timer:null};
    this.carry = null;
    this.ui();
  }
  async load(){
    const [D, monsters, life, wp] = await Promise.all([
      fetch('data/customers3d.json').then(r=>r.json()),
      fetch('data/monsters.json').then(r=>r.json()),
      fetch('data/npc-life.json').then(r=>r.json()),
      fetch('data/waypoints-2000s.json').then(r=>r.json()).catch(()=>null)
    ]);
    this.authored = D; this.D = D; this.monsters = monsters; this.lifeData = life;
    // Jamal's waypoints-2000s.json only adds ids (pump bays, parks, queue, loiter, grab points); never overrides art/spots
    if(wp && wp.SPOT){ for(const [k, v] of Object.entries(wp.SPOT)) if(!(k in SPOT)) SPOT[k] = v; this.spotMeta = wp.spotMeta || {}; }
    this.YEAR = (D.meta && D.meta.year) || 2005;
    this.mode = 'story';
  }
  attachSession(gs){ this.gs = gs; }
  get PLAYER(){ return (this.gs && this.gs.playerName) || null; }  // never defaulted, never read from data
  dlgEng(){ return this.gs && this.gs.dialogue; }
  year(){ return this.YEAR || 2005; }
  shiftPay(){ const e = this.e.inv && this.e.inv.econ; return (e && e.shiftPayBase != null) ? +e.shiftPayBase : +(8 * WAGE).toFixed(2); }
  isoDate(cfgDate, year = this.year()){
    if(/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cfgDate||'')) return cfgDate;
    const mon = {Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
    const m = /([A-Za-z]{3}) (\d+)/.exec(cfgDate||'');
    if(!m || !mon[m[1]]) return `10/24/${year}`;
    return `${String(mon[m[1]]).padStart(2,'0')}/${String(+m[2]).padStart(2,'0')}/${year}`;
  }
  clockParts(){ const total = 22*60 + (this.G.clock||0); return { h: Math.floor(total/60)%24, m: Math.floor(total%60), s: 0 }; }
  dvrDate(){
    if(this.mode === 'story' && this.G.night >= 1 && this.G.night <= 5) return dateForNight(this.G.night).date;
    return this.isoDate(this.G.cfg && this.G.cfg.date);
  }
  syncClock(){ const p = this.clockParts(); emit(EV.CLOCK, { ...p, date: this.dvrDate(), night: this.G.night, running: false }); }
  dailySeed(){ const d = new Date(); return hashStr(`graveyard-${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`); }
  dateForEndless(n, year = this.year()){
    const dt = new Date(Date.UTC(year, 9, 23 + n)); // night 1 = Mon Oct 24 (HOLLOW CREEK re-date)
    const w = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getUTCDay()];
    const mon = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getUTCMonth()];
    return `${w} ${mon} ${dt.getUTCDate()}`;
  }
  applyRun(run){
    const year = this.year();
    const customers = [];
    const nights = run.nights.map(n => {
      customers.push(...n.customers);
      const tmpl = this.authored.nights[(n.night - 1) % 5] || this.authored.nights[0];
      return {
        night: n.night, date: this.dateForEndless(n.night, year), weather: tmpl.weather, subtle: n.subtle,
        actionCostMinutes: n.night >= 3 ? 15 : 0, sheriffCallMinutes: n.sheriffCallMinutes,
        sheriffSlow: n.sheriffSlow, callsAllowed: tmpl.callsAllowed,
        intro: n.night === 1 ? tmpl.intro : `Night ${n.night}. The DVR keeps rolling.`,
        powerFlicker: n.powerFlicker, delivery: n.delivery
      };
    });
    const evSrc = this.authored.events || [];
    const events = evSrc.map(e => ({ ...e, night: e.night })); // first week only; later nights get no authored events
    this.D = { ...this.authored, meta: { ...this.authored.meta, playerName: this.PLAYER, year }, customers, nights, events, seed: run.seed, regulars: run.regulars };
    this.run = run;
  }
  emitChores(n){
    const ch = this.e.inv && this.e.inv.chores; if(!ch) return;
    const ids = [...((ch.clipboardByNight && ch.clipboardByNight[String(n)]) || [])];
    if(this.G.cfg && this.G.cfg.weather === 'rain' && !ids.includes('clean-windows')) ids.push('clean-windows');
    const list = ids.map(id => {
      const c = (ch.chores || []).find(x => x.id === id) || {};
      return { id, text: c.name || id, where: c.zone || '', when: c.when || '', state: 'new' };
    });
    if(!this.chores3d) this.chores3d = new Chores3D(this);
    this.chores3d.startNight(n, ids);
  }

  /* ================= night flow ================= */
  // Called after gs.newGame (attachUi or code). Session already has the name, seed, and generated run.
  newGame(){ if(!this.gs || !this.gs.playerName){ emit(EV.MENU, { screen: 'newgame' }); return; } this.beginShift(); }
  beginShift(){
    if (this.weekend && this.weekend.active) this.weekend.stop();
    const run = this.gs.run;
    this.mode = run.mode; this.YEAR = run.year || this.YEAR || 2005;
    if(this.gs.generatedRun) this.applyRun(this.gs.generatedRun); else this.D = this.authored;
    Object.assign(this.G, {night:1, sanity:100, rep:60, trust:70, pay:0, served:0, totalMistakes:0, sleepless:false, log:[], refused:{}, completeNights:0, seed: run.seed, mode: run.mode, playerName: run.name});
    document.body.classList.add('shift');
    this.startNight(1);
  }
  continueGame(mode){
    if(!this.gs){ emit(EV.MENU, { screen: 'newgame' }); return; }
    const r = this.gs.continueGame(mode); if(!r){ emit(EV.MENU, { screen: 'newgame' }); return; }
    this.resumeShift(r);
  }
  resumeShift(r){
    this.mode = r.run.mode; this.YEAR = r.run.year || this.YEAR || 2005;
    if(r.generatedRun) this.applyRun(r.generatedRun); else this.D = this.authored;
    Object.assign(this.G, r.state || {}, {log:[], seed: r.run.seed, mode: r.run.mode, playerName: r.run.name});
    document.body.classList.add('shift');
    this.startNight(r.night, { resumed: true });
  }
  snapshot(){ const G = this.G; return { night:G.night, sanity:G.sanity, rep:G.rep, trust:G.trust, pay:G.pay, served:G.served, totalMistakes:G.totalMistakes, sleepless:G.sleepless, refused:G.refused, completeNights:G.completeNights||0 }; }

  buildQueue(n){
    const D = this.D, G = this.G;
    let list = D.customers.filter(c=>c.night===n).map(c=>JSON.parse(JSON.stringify(c))).sort((a,b)=>a.order-b.order);
    list.forEach(c=>{
      c.arrive = toMin(c.arrivalTime); c.found = new Set(); c.asked = {}; c.state = 'pending';
      c.kinds = new Set(c.tells.filter(t=>!t.redHerring || true).map(t=>t.id.replace(c.id+'-','')));
      if(c.lineage && c.lineage.role==='disguise-return'){ c.returnOf = c.lineage.sourceId; c.wasRefused = !!G.refused[c.lineage.sourceId]; }
    });
    return list;
  }
  async startNight(n, { resumed = false } = {}){
    const G = this.G, D = this.D;
    G.night = n; G.cfg = D.nights.find(x=>x.night===n); if(!G.cfg) throw new Error('No night cfg for '+n);
    G.queue = this.buildQueue(n);
    for(const c of G.queue){
      c.occupation = occupationOf(c);
      if(c.archetype==='the-gentleman' || c.archetype==='kid-in-mask') c.noVehicle = true;
    }
    attachLifeToQueue(G.queue, { seed: G.seed || 'story-2005', nightNo: n, data: this.lifeData });
    if(this.p2){ this.p2.prepareQueue(G.queue, { seed: G.seed || 'story-2005', nightNo: n }); this.p2.startNight(n); }
    if(this.creatures && ACTS.cur !== 3){ try{ this.creatures.prepareNight(G.queue, n, { resumed, endless: this.mode !== 'story' }); }catch(e){ console.warn('creatures', e && e.message); } } // batch 2: Endless / Graveyard draw creature types too
    const evNight = (this.mode==='story') ? n : ((n-1)%5+1);
    G.events = (D.events||[]).filter(e=>e.night===evNight && this.mode==='story').map(e=>Object.assign({}, e, {at:toMin(e.triggerTime), state:'pending'}));
    if(G.seed) seedAll(G.seed, n);
    G.clock = 0; G.calls = G.cfg.callsAllowed; G.results = []; G.nightPay = 0; G.mistakes = 0; G.cur = null; G.lingering = false; G.flickerT = 0; G.humSilence = 0;
    G.startMeters = {sanity:G.sanity, rep:G.rep, trust:G.trust}; G.bossDone = !G.queue.some(c=>c.boss); G.overtime = 0; G.unattended = 0;
    if(G.sleepless){ this.change('sanity', -5); this.log('You barely slept. Something followed you home. (-5 Sanity)', 'SHIFT'); G.sleepless = false; }
    if(this.gs && ACTS.cur !== 3) this.gs.startNight(n, { meters: G.startMeters, state: this.snapshot(), resumed });   // Act III saves to Ledger.d.act3, not the Act I run
    const W = this.e.world; W.power = true; W.weather = G.cfg.weather; W._skyKey = null; G._schedFired = null; this.e.actors.clearPrints(); this.e.resetPlayer();
    [...this.e.actors.list].forEach(a=>this.e.actors.remove(a)); if(this.e.traffic) this.e.traffic.setupNight(); else [...this.e.actors.cars].forEach(c=>this.e.actors.removeCar(c));
    if(this.e.inv) this.e.inv.startNight(n); this.dropCarry(true);
    this.e.show('hud-layer'); this.closeAll(); this.hud();
    const b = $('night-banner');
    b.innerHTML = `NIGHT ${n}<small>${G.cfg.date}, ${this.year()} &bull; ${G.cfg.weather==='rain'?'Heavy rain':'Clear and cold'}</small><small>${G.cfg.intro}</small><small class="tapcue">tap or press E to clock in</small>`;
    b.classList.add('show'); G.phase = 'intro';
    this.syncClock(); this.emitChores(ACTS.choreNight(n));
    this.log(`NIGHT ${n} begins. ${G.cfg.intro}`, 'SHIFT');
    if(this.story && this.mode==='story') this.story.startNight(n);
    if(ACTS.cur === 3 && this.act3) this.act3.startNight(n);
    // Hollow Creek: Miss Bernie's opening cutscene (fresh Night 1 of a Story run), before the clock-in banner and before control
    if(this.story && this.mode==='story' && n === 1 && !resumed && !this.noCutscene){ b.classList.remove('show'); await this.story.openingCutscene(); b.classList.add('show'); }
    await Promise.race([sleep(this.e.testMode ? 300 : 6000), new Promise(r=>{ b.onclick = r; this._bannerRes = r; })]);
    b.classList.remove('show'); this._bannerRes = null;
    G.phase = 'active'; this.e.setControl(true);
    this.radio(true);
  }
  endNight(){
    const G = this.G; if(G.phase==='report'||G.phase==='ending') return;
    G.phase = 'report'; if(this.p2) this.p2.endNight(); this.closeAll(); this.e.setControl(false);
    const wage = this.shiftPay(); G.pay += wage; G.nightPay += wage;
    // Imani fix: unserved customers count as mistakes (-8 Rep each)
    const unserved = G.queue.filter(c=>!c.boss && !c.resolved);
    unserved.forEach(c=>{ G.mistakes++; G.totalMistakes++; this.change('rep', -8); G.results.push({name:c.name, monster:c.isMonster, dec:'none', correct:false, tells:this.tellNames(c), outcome:'Never dealt with'}); });
    const choreRep = this.chores3d ? this.chores3d.finish() : null;
    G.completeNights = (G.completeNights||0) + 1; Ledger.endNight(G.night); if(this.story && this.mode==='story' && this.story.plateReady && !this.story.plateEaten) Ledger.note('plateIgnored');
    const hn = (name)=>{ const c = G.queue.find(x=>x.name===name); const a = c && c.p2Arch && this.monsters && this.monsters.archetypes.find(m=>m.id===c.p2Arch); return a && a.hollowNote ? `<br><small class="hc-note">${a.hollowNote}</small>` : ''; };
    const rows = G.results.map(r=>`<tr><td>${r.name}<br><small>${r.tells.join('; ')||'no tells found'}</small>${r.monster?hn(r.name):''}</td><td>${r.monster?'<b class="bad">MONSTER</b>':'HUMAN'}</td>
      <td>${{serve:'Served',refuse:'Refused',call:'Sheriff',none:'—',left:'Walked out'}[r.dec]}</td><td class="${r.correct?'ok':'bad'}">${r.correct?'✔':'✖'}</td></tr>`).join('');
    const dm = k => { const d = Math.round(G[k]-G.startMeters[k]); return (d>=0?'+':'')+d; };
    const last = ACTS.lastNight(G.night);
    const a3html = (ACTS.cur === 3 && this.act3) ? this.act3.endNight(G.night) : '';
    const kept = (ACTS.cur === 3 && this.act3) ? `SHIFTS KEPT: ${this.act3.shiftsKept()}` : `SHIFTS KEPT: ${Math.min(5, Ledger.d.shiftsKept||G.night)}/5`;
    const evs = G.events.map(e=>`<li>${e.type.toUpperCase()}: ${e.state==='done'?'<span class="ok">checked</span>':'<span class="bad">ignored</span>'}</li>`).join('');
    $('report').innerHTML = `<div class="hc-logo report-logo-hc"><span class="hc-hollow">HOLLOW</span><span class="hc-creek">CREEK</span></div><h2>END OF SHIFT REPORT: NIGHT ${G.night}</h2>
      <p>${G.cfg.date}, ${this.year()} &bull; Route 9 Gas-N-Go &bull; Attendant: ${this.PLAYER}</p>
      <table class="report-table"><tr><th>Customer</th><th>Truth</th><th>You</th><th></th></tr>${rows}</table>
      ${unserved.length?`<p class="bad">${unserved.length} customer(s) never got dealt with. (-${8*unserved.length} Rep)</p>`:''}
      <div class="stat-grid"><span>◉ Sanity: ${Math.round(G.sanity)} (${dm('sanity')})</span><span>$ Rep: ${Math.round(G.rep)} (${dm('rep')})</span>
      <span>★ Sheriff trust: ${Math.round(G.trust)} (${dm('trust')})</span><span>Monsters served (total): ${G.served}/3</span>
      <span>Wages: $${wage.toFixed(2)}</span><span>Earned tonight: $${G.nightPay.toFixed(2)}</span><span>${kept}</span>${choreRep ? choreRep.html : ''}</div>
      ${a3html}<p><b>Away from the counter:</b></p><ul>${evs}</ul>${this.p2 ? this.p2.reportHtml() : ''}
      ${G.results.some(r=>!r.correct)?'':'<p class="ok">A clean night. Mgmt. is pleased.</p>'}
      ${G.sleepless?'<p class="bad">You let something in tonight. You won\'t sleep well.</p>':''}
      <button class="btn big" id="btn-next">${last?(this.mode==='story'?'CONTINUE':'SEE THE MORNING'):'NEXT NIGHT'}</button>`;
    this.e.show('report-screen');
    $('btn-next').onclick = ()=>{ AU.click();
      if(this.checkFail()) return;
      if(ACTS.cur === 3 && this.act3 && G.night === 6) return this.act3.next();
      if(last && ACTS.cur === 3 && this.act3) return this.act3.next();
      if(last){ const kind = G.served>=1 ? 'tainted' : (G.totalMistakes===0 && G.completeNights>=5 ? 'perfect' : 'survived'); return this.mode==='story' ? this.act1End(kind) : this.ending(kind); }
      this.startNight(G.night+1); };
    if(this.gs && ACTS.cur !== 3) this.gs.endNight({ meters: { sanity:G.sanity, rep:G.rep, trust:G.trust } });
  }
  checkFailPeek(){ const G = this.G; return G.sanity<=0 || G.served>=3 || G.rep<=0; }
  checkFail(){ const G = this.G;
    if(G.sanity<=0 || G.served>=3){ this.ending('dead'); return true; }
    if(G.rep<=0){ this.ending('fired'); return true; }
    return false; }
  // p2 chase catch: instant death (the session's gs:death goes out through gs.p2Emit from the runtime)
  caught(p){
    const G = this.G; if(G.phase === 'ending') return; G.phase = 'ending'; this.closeAll(); this.e.setControl(false); AU.sting(); this.e.shake && this.e.shake();
    $('ending').innerHTML = `<div class="hc-logo broken"><span class="hc-hollow">HOLLOW</span><span class="hc-creek">CREEK</span></div>
      <h1 class="">CAUGHT</h1><p>${String(p.text || '').replace(/[<>&]/g, ch => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[ch]))}</p>
      <p>Nights worked: ${G.night} &bull; Pay: $${G.pay.toFixed(2)} &bull; Monsters served: ${G.served} &bull; Bad calls: ${G.totalMistakes}</p>
      <button class="btn big" id="btn-again">CLOCK IN AGAIN</button><button class="btn ghost" id="btn-totitle">TITLE</button>`;
    this.e.show('ending-screen');
    $('btn-again').onclick = ()=>{ emit(EV.MENU, {screen:'newgame'}); }; $('btn-totitle').onclick = ()=>{ document.body.classList.remove('shift'); this.e.toTitle(); };
  }
  // HOLLOW CREEK Act I: END OF ACT I card, then the Coming Soon screen. The run is recorded as finished.
  async act1End(kind){
    const G = this.G; G.phase = 'ending'; this.closeAll(); this.e.setControl(false);
    this._keptName = this.PLAYER;
    if(this.gs) this.gs.endRun(kind);
    if(this.story){ this.story.act1Done = true; this.story.save({ act1Kind:kind, mistakes:G.totalMistakes, served:G.served }); }
    document.body.classList.remove('shift');
    this.e.show('act1-card'); AU.tone(46, 3.0, 'sine', 0.12, 0);
    await new Promise(r => setTimeout(r, this.e.testMode ? 80 : 4200));
    this.e.show('weekend-card');
    await new Promise(r => {
      const b = $('btn-weekend');
      if (b) b.onclick = () => r();
      else r();
    });
    if (this.weekend) await this.weekend.begin({ fresh: true });
  }
  ending(kind){
    const G = this.G; G.phase = 'ending'; this.closeAll(); this.e.setControl(false);
    if(this.gs){ if(kind==='dead') this.gs.die({ cause: G.sanity<=0 ? 'sanity' : 'served' }); else this.gs.endRun(kind); }
    const T = {dead:['', "DIDN'T MAKE IT TO 6AM"], fired:['', "YOU'RE FIRED"], survived:['good','SURVIVED'], tainted:['dim','SURVIVED… MOSTLY'], perfect:['gold','THE PERFECT SHIFT']}[kind];
    let body = '';
    if(kind==='dead'){ body = G.bossServed ? `You said it: "Come in." Dale found the register drawer open at six, the coffee still warm, and your name tag pinned to the corkboard, though you never wore one.`
      : G.served>=3 ? `Three of them are inside with you now. They wait in the aisles until the tubes buzz off, then they come for the counter. The Gas-N-Go is hiring again.`
      : `Your mind went somewhere the fluorescent light doesn't reach. Dale found you at six, still staring at CAM 2, smiling at something only you could see.`; AU.sting(); }
    else if(kind==='fired') body = `Too many complaints. The regional manager drives up in a brown Buick and takes your keys. "You turned away half the county, ${this.PLAYER}." You drive home at dawn. Something in your rear-view mirror waves.`;
    else if(kind==='tainted') body = `You made it to November. But you let ${G.served===1?'one of them':'some of them'} through, and the Gas-N-Go never quite smells like coffee again. Some nights the store tape shows a customer in aisle two that nobody rang up.`;
    else if(kind==='survived') body = `Halloween's over. The sun burns the fog off the pumps. You made $${G.pay.toFixed(2)}, you're still mostly you, and you made ${G.totalMistakes} bad call${G.totalMistakes===1?'':'s'}. Dale says they're looking for somebody for November.`;
    else body = `Five full nights without a single mistake. Sheriff Boone leaves donuts and a deputy's star on the counter: "For the only one who could see them." On CAM 3, at the far end of the lot, something tall tips its hat and walks into the woods for good.`;
    const bad = kind==='dead' || kind==='fired';
    $('ending').innerHTML = `<div class="hc-logo${bad?' broken':''}"><span class="hc-hollow">HOLLOW</span><span class="hc-creek">CREEK</span></div>
      <h1 class="${T[0]}">${T[1]}</h1><p>${body}</p>
      <p>Nights worked: ${G.night} &bull; Pay: $${G.pay.toFixed(2)} &bull; Monsters served: ${G.served} &bull; Bad calls: ${G.totalMistakes}</p>
      <button class="btn big" id="btn-again">CLOCK IN AGAIN</button><button class="btn ghost" id="btn-totitle">TITLE</button>`;
    this.e.show('ending-screen');
    $('btn-again').onclick = ()=>{ emit(EV.MENU, {screen:'newgame'}); }; $('btn-totitle').onclick = ()=>{ document.body.classList.remove('shift'); this.e.toTitle(); };
  }

  // Headless Act I regression (?test). Resolves the queue cleanly and rolls the clock to dawn.
  async skipNight(){
    if (!this.e.testMode) return false;
    const G = this.G;
    if (G.phase === 'intro' && this._bannerRes) this._bannerRes();
    const t0 = performance.now();
    while (G.phase !== 'active' && performance.now() - t0 < 20000) await new Promise(r => setTimeout(r, 40));
    if (G.phase !== 'active') return false;
    for (const c of G.queue){
      if (c.resolved) continue;
      c.state = 'done'; c.resolved = true; c.result = c.isMonster ? 'refuse' : 'serve';
      G.results.push({ name: c.name, monster: !!c.isMonster, dec: c.result, correct: true, tells: [], outcome: 'shift kept' });
    }
    G.cur = null; G.bossDone = true;
    if (this.e.actors) [...this.e.actors.list].forEach(a => { if (!a.trailer) this.e.actors.remove(a); });
    if (this.chores3d) for (const c of this.chores3d.items.values()) if (c.state === 'open' || c.state === 'late') c.state = 'done';
    G.clock = 479;
    this._autoSay = true;
    try { await this.timeUp(); }
    finally { this._autoSay = false; }
    return G.phase === 'report' || G.phase === 'ending' || G.phase === 'resolving';
  }

  /* ================= per-frame ================= */
  update(dt){
    const G = this.G; this.typeTick(dt); this.costLabels();
    if (G.phase === 'weekend'){ if (!G.paused && this.weekend) this.weekend.update(dt); return; }
    if(G.phase!=='active' && G.phase!=='resolving') return;
    if(G.paused) return;
    // Imani N3/N4 fix: the clock is frozen while a customer walks in (car, door, aisles) until they reach the counter.
    // WAIT still works during a walk-in: it fast-forwards the walk instead of the clock.
    const walkIn = this.walkingIn();
    const fast = this.waiting && (!G.cur || walkIn) ? FAST : 1;
    if(this.waiting && G.cur && !walkIn){ this.setWait(false); }
    this.walkFast = walkIn && this.waiting ? 6 : 1;
    if(G.phase==='active' && !walkIn) this.advance(dt*RATE*fast);
    if(ACTS.cur === 3 && this.act3) this.act3.tick(dt);
    if(G.flickerT > 0) G.flickerT -= dt; if(G.humSilence > 0) G.humSilence -= dt;
    // the customer at the counter notices if you're away
    const c = G.cur, area = this.e.player.area;
    $('away').hidden = !(c && c.state==='counter' && area!=='counter');
    if(c && c.state==='counter' && area!=='counter' && G.phase==='active'){ c.waitAlone = (c.waitAlone||0) + dt*RATE*fast;
      if(c.waitAlone > 45 && !c.boss) this.walkOut(c); }
    if(this.panelOpen && area!=='counter' && this.e.player.pos.distanceTo(this.e.counterPos) > 2.6) this.closePanel();
  }
  walkingIn(){ const c = this.G.cur; return !!(c && ['arriving','aisle','walking'].includes(c.state)); }
  advance(min){
    const G = this.G; if(min<=0) return;
    G.clock += min; this.hudClock(); if(this.chores3d) this.chores3d.tick();
    if(this.story && this.mode==='story') this.story.tick(G.clock);
    if(this.e.inv && min>0) this.e.inv.tick(min, (n,msg)=>{ this.change('rep', n); this.log(msg, 'STOCK'); });
    // events
    for(const ev of G.events){
      if(ev.state==='pending' && G.clock >= ev.at) this.fireEvent(ev);
      else if(ev.state==='active' && ev.restoreAt && G.clock >= ev.restoreAt){ this.autoRestore(ev); }
      else if(ev.state==='active' && G.clock >= ev.at + 60) this.ignoreEvent(ev);
    }
    // customers: next one spawns at its arrival time if the store is free
    if(!G.cur){
      const next = G.queue.find(c=>c.state==='pending');
      if(next){
        let due = next.arrive - 6;
        if(next.boss && G.clock >= 420) due = G.clock;      // the Gentleman always gets his turn before dawn
        if(G.clock >= due && !(this.p2 && this.p2.arrivalBlocked(next))) this.arrive(next);
      }
    }
    // shift end; the boss is always resolved first
    if(!G.bossDone && G.clock >= SHIFT - 1){
      G.clock = SHIFT - 1; this.hudClock(); const boss = G.queue.find(c=>c.boss); if(boss.state==='pending' && !G.cur) this.arrive(boss);
      // failsafe: the clock holds at 5:59 for at most 20 game minutes (~20 s) of overtime, then dawn auto-refuses him
      G.overtime = (G.overtime||0) + min; if(G.overtime >= 20) this.bossFailsafe(); return;
    }
    if(G.clock >= SHIFT) this.timeUp();
  }
  async bossFailsafe(){
    const G = this.G, c = G.queue.find(x=>x.boss); if(G.bossDone || G.phase!=='active') return;
    G.bossDone = true; G.phase = 'resolving'; this.closeAll();
    c.result = 'refuse'; c.resolved = true; G.refused[c.id] = true; this.change('sanity', -15);
    G.mistakes++; G.totalMistakes++;
    G.results.push({name:c.name, monster:true, dec:'refuse', correct:false, tells:this.tellNames(c), outcome:'Dawn answered for you (-15 Sanity)'});
    this.log(`${c.name} never got an answer. At dawn he stepped back out under the canopy. (-15 Sanity)`, 'DAWN');
    await this.say('—', `The sky goes gray at the edges. He tips his hat like you've already answered him. "Another night, ${this.PLAYER}." Then he's outside under the canopy, perfectly dry, facing the glass.`, {wait:true});
    if(c.actor && G.cur===c){ this.leave(c); } else if(c.state==='pending') c.state = 'done';
    if(this.checkFail()) return;
    G.phase = 'active'; G.overtime = 0; this.timeUp();
  }
  spend(min){ if(!min) return; this.advance(min); this.toastMsg(`⏱ ${min} minutes pass.`); }
  async timeUp(){
    const G = this.G; if(G.phase!=='active') return; G.phase = 'resolving'; G.clock = SHIFT; this.closeAll();
    const a3dawn = ACTS.cur === 3 && this.act3 ? this.act3.dawnLine(G.night) : null;
    if(a3dawn) await this.say('6:00 AM', a3dawn, {wait:true});
    else if(this.mode==='story' && G.night>=5 && ACTS.cur !== 3 && this.story && !this.checkFailPeek()){ G.phase = 'resolving'; await this.story.shiftChange(); }
    else await this.say('6:00 AM', 'Dale, the day man, comes in shaking off the weather. "Go home, you look like death."', {wait:true});
    this.endNight();
  }

  /* ================= customers ================= */
  arrive(c){
    const G = this.G, A = this.e.actors; G.cur = c; c.state = 'arriving'; if(this.dlgEng()) this.dlgEng().arrive(c);
    if(ACTS.cur === 3 && this.act3) this.act3.onArrive(c);
    if(c.isMonster || Math.random()<0.2){ G.humSilence = 25; }
    const a = c.actor = A.spawn(c, c.kinds);
    a.root.visible = false;
    const life = c.life || {};
    const inv = this.e.inv;
    const atCounter = ()=>{ c.state = 'counter'; a.faceYaw = Math.PI; c.atCounterAt = G.clock; A.handOnCounter(a, c.kinds.has('shortFinger') ? 4 : 5);
      // LIFELIKE: set what they're carrying down on the counter in front of them
      if(a.carryGrp && A.life){ const cp = a.root.position; A.life.place(a, new cp.constructor(cp.x, 1.0, 0.02), 1.2); }
      if(this.e.player.area==='counter') this.toastMsg(`${c.name.split(' ')[0]} is at the counter. Look at them and press USE.`); else this.toastMsg('🔔 Someone is waiting at the counter.'); };
    const pickupAt = (sku, then)=>{
      const sp = inv && inv.standPoint(sku);
      if(!sp || !inv.items.get(sku) || inv.items.get(sku).qty<=0) return then();
      A.walkTo(a, [[sp.x, sp.z]], ()=>{ a.faceYaw = sp.yaw || 0; const anim = A.play(a, 'grab', {once:true});
        // LIFELIKE: reach for the item on the shelf, take it off the shelf as the hand closes on it
        const dur = anim ? 1.0 : 0.7; let took = false;
        const grabIt = ()=>{ if(took) return; took = true; if(inv.take(sku, 1)) A.giveCarry(a, sku); };
        if(A.life){ const tp = inv.shelfPoint ? inv.shelfPoint(sku) : null; A.life.grab(a, tp, dur, grabIt); }
        A.wait(a, dur, ()=>{ grabIt(); then(); }); });
    };
    const shopThen = (done)=>{
      const wants = inv ? inv.wantedSkus((c.purchase && c.purchase.item) || '') : [];
      let shop = wants.filter(sku=>inv.isPublic(sku) && inv.items.get(sku).qty>0);
      const visit = (i)=>{ if(i>=shop.length) return done(); pickupAt(shop[i], ()=>visit(i+1)); };
      if(shop.length){ c.state = 'aisle'; visit(0); } else done();
    };
    const browseThenCounter = ()=>{
      const raw = (life.waypoints || []).filter(id => id && id !== 'door' && id !== 'doorIn' && id !== 'doorOut');
      const mid = [];
      for(const id of raw){
        if(id === 'customer' || id === 'hatch' || id === 'register') break;
        mid.push(id);
      }
      const pts = ptsFromIds(mid);
      const bath = life.bathroom && !life.bathroom.skipped;
      const goCounter = ()=> A.walkTo(a, [SPOT.hatch, SPOT.customer], atCounter);
      const afterBrowse = ()=>{
        shopThen(()=>{
          if(bath){
            const rp = resolveSpot('restroomDoor') || {x:SPOT.restroomDoor[0], z:SPOT.restroomDoor[1]};
            c.state = 'bathroom';
            A.walkTo(a, [[rp.x, rp.z]], ()=> A.wait(a, Math.max(1, life.bathroom.durationGameMin || 3), goCounter));
          } else goCounter();
        });
      };
      if(pts.length){
        c.state = 'aisle';
        const dwell = Math.max(0.3, (life.dwellGameMin || 1) / Math.max(1, pts.length));
        const step = (i)=>{
          if(i>=pts.length) return afterBrowse();
          A.walkTo(a, [[pts[i][0], pts[i][1]]], ()=>{ A.play(a, 'browse'); A.wait(a, dwell, ()=>step(i+1)); });
        };
        step(0);
      } else afterBrowse();
    };
    const enterStore = ()=>{
      a.root.visible = true;
      const p = c.car ? (c.car.door || SPOT.carDoor) : (life.walkFrom && resolveSpot(life.walkFrom) ? [resolveSpot(life.walkFrom).x, resolveSpot(life.walkFrom).z] : SPOT.footStart);
      a.root.position.set(p[0],0,p[1]);
      if(a.body){ a.body.x=p[0]; a.body.z=p[1]; }
      const toDoor = ()=>{
        const route = [[SPOT.door[0], 6.5], SPOT.doorOut, SPOT.doorIn];
        A.walkTo(a, route, ()=>{ AU.bell(); this.log(`${c.name} came in.`, 'DOOR'); c.sawEnter = this.e.player.area==='counter' || this.e.player.area==='store';
          browseThenCounter(); });
      };
      const afterCar = ()=>{
        const loiter = life.loiter;
        if(loiter && loiter.phase === 'arrival' && loiter.spot){
          const lp = resolveSpot(loiter.spot);
          if(lp){
            c.state = 'loiter';
            A.walkTo(a, [[lp.x, lp.z]], ()=>{ a.faceYaw = 0; A.play(a, LOITER_CLIP[loiter.kind] || 'loiter_lean'); A.wait(a, Math.max(0.5, loiter.durationGameMin || 1), toDoor); });
            return;
          }
        }
        toDoor();
      };
      // assets-p2: climb out of the car (driver door is open), then fuel up if parked at a pump
      if(c.car && !c._outOfCar && a.p2){
        c._outOfCar = true; const C = c.car;
        A.play(a, 'exit_car', {once:true});
        return A.wait(a, Math.min(1.6, A.clipLen(a, 'exit_car') || 1.2), ()=>{ A.traffic && A.traffic.closeDoors(C);
          if(C.bay && SPOT.pumps){ const pm = SPOT.pumps.reduce((b, q)=> Math.hypot(q[0]-C.x, q[1]-C.z) < Math.hypot(b[0]-C.x, b[1]-C.z) ? q : b);
            const st = [pm[0] + Math.sign(C.x - pm[0] || 1) * 0.75, pm[1]];
            A.walkTo(a, [st], ()=>{ a.faceYaw = C.x > pm[0] ? -Math.PI/2 : Math.PI/2; A.play(a, 'pump_fuel'); A.wait(a, 2.5, afterCar); }); }
          else afterCar(); });
      }
      afterCar();
    };
    if(c.archetype==='the-gentleman' || c.archetype==='kid-in-mask' || life.parkingKind === 'none'){ c.car = null; enterStore(); }
    else {
      const C = A.spawnCar(a, {dark: c.kinds.has('noHeadlights'), passenger: c.id==='n2-c6-hank-loomis'});
      if(!C){ c.car = null; enterStore(); }
      else { c.car = C; AU.car(C.car.position.x, C.car.position.z); C.onPark = ()=>{ AU.car(0,12.2); enterStore(); }; }
    }
  }
  leave(c, quick){
    const A = this.e.actors, a = c.actor; this.G.cur = null; this.closePanel(); if(a.hand){ A.S.remove(a.hand); a.hand = null; }
    const toCar = c.car && c.car.door ? c.car.door : SPOT.footStart;
    const life = c.life || {};
    const afterDoor = (done)=>{
      const loiter = life.loiter;
      if(loiter && loiter.phase === 'exit' && loiter.spot && !(c.boss && c.result==='refuse')){
        const lp = resolveSpot(loiter.spot);
        if(lp){ c.state = 'loiter'; A.walkTo(a, [[lp.x, lp.z]], ()=>{ a.faceYaw = 0; A.play(a, LOITER_CLIP[loiter.kind] || 'loiter_lean'); A.wait(a, Math.max(0.5, loiter.durationGameMin || 1), done); }); return; }
      }
      done();
    };
    const finish = ()=>{
      if(c.boss && c.result==='refuse'){ a.faceYaw = Math.PI; c.state = 'watching'; return; }
      if(c.car && a.p2 && A.traffic && !c._inCar){ c._inCar = true; A.traffic.openDoors(c.car); a.faceYaw = (c.car.yaw || 0) - Math.PI/2; A.play(a, 'enter_car', {once:true});
        return A.wait(a, Math.min(1.5, A.clipLen(a, 'enter_car') || 1.2), finish); }
      A.remove(a); if(c.car){ A.leaveCar(c.car); AU.car(0,12); } c.state = 'gone';
    };
    const out = c.boss && c.result==='refuse' ? [SPOT.hatch, SPOT.doorIn, SPOT.doorOut, [0,9.0]] : [SPOT.hatch, SPOT.doorIn, SPOT.doorOut, [SPOT.door[0], 6.5]];
    c.state = 'leaving';
    // LIFELIKE: pick the purchase back up off the counter before walking out
    const leaveOut = ()=> afterDoor(()=>{
      if(c.boss && c.result==='refuse') return finish();
      A.walkTo(a, [toCar], finish);
    });
    if(a.counterItem && A.life && A.life.take(a, 0.9)){ A.wait(a, 0.95, ()=> A.walkTo(a, out, leaveOut)); return; }
    A.walkTo(a, out, leaveOut);
  }
  walkOut(c){
    const G = this.G; c.resolved = true;
    G.mistakes++; G.totalMistakes++; this.change('rep', -8);
    if(c.isMonster){ this.change('sanity', -6); this.log(`${c.name} got tired of waiting and walked off into the dark. You never saw which way. (-8 Rep, -6 Sanity)`, 'AWAY'); }
    else this.log(`${c.name} waited at the counter with nobody there and left. (-8 Rep)`, 'COMPLAINT');
    G.results.push({name:c.name, monster:c.isMonster, dec:'left', correct:false, tells:this.tellNames(c), outcome:'Left unattended'});
    this.toastMsg('Nobody was at the counter. They left. (-8 Rep)'); AU.thud();
    this.leave(c);
  }

  /* ---- tells ---- */
  tellText(t){ return this.G.cfg.subtle ? t.subtle : t.obvious; }
  tellNames(c){ return c.tells.filter(t=>c.found.has(t.id)).map(t=>(t.redHerring?'(harmless) ':'')+t.id.replace(c.id+'-','')); }
  reveal(c, t, prefix){
    if(c.found.has(t.id)) return this.tellText(t);
    c.found.add(t.id); if(!t.redHerring) this.change('sanity', -2);      // Imani: every real tell found costs 2 Sanity
    this.log(`${c.name}: ${this.tellText(t)}`, (t.type||'').toUpperCase());
    return this.tellText(t);
  }
  observe(){
    const G = this.G, c = G.cur; if(!c || c.state!=='counter') return;
    if(!c.observed){ c.observed = true; this.spend(G.cfg.actionCostMinutes); }
    if(this.p2) this.p2.director('observe', c);
    const near = this.e.player.pos.distanceTo(c.actor.root.position) < 2.0;      // clerk-to-customer across the counter is ~1.88 m
    const lines = [c.appearance];
    c.tells.filter(t=>t.type==='observe').forEach(t=>lines.push('• '+this.reveal(c,t)));
    const prox = c.tells.filter(t=>t.type==='proximity');
    prox.forEach(t=>{ if(near || !t.requiresProximity) lines.push('• '+this.reveal(c,t)); else lines.push('• Something about them makes you want to step around the counter and get closer. It also makes you not want to.'); });
    if(c.kinds.has('shadow')) lines.push('• Look at the floor around them. Watch their shadow.');
    this.sheet('OBSERVE', lines.map(l=>`<p>${l}</p>`).join(''));
  }
  casualMem(){ if(!this._casual || this._casual.night !== this.G.night){ this._casual = { night: this.G.night, shift: new Set(), visits: new Map(), answers: new Map(), askedOnce: new Set() }; } return this._casual; }
  talk(){
    const G = this.G, c = G.cur; if(!c || c.state!=='counter') return;
    if(!c.talked){ c.talked = true; this.spend(G.cfg.actionCostMinutes); }
    if(this.p2) this.p2.director('talk', c);
    // randomized casual chat: a fresh set of small-talk options each time the sheet opens (js/dialogue/casual.js)
    const mem = this.casualMem();
    const opts = drawCasualOptions(c, mem, { night: G.night || 1, count: 4, seed: this.e.chatSeed ?? null });
    c.chatOpts = c.chatOpts || {};
    for(const o of opts) c.chatOpts[o.id] = o;
    const esc = t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
    const qs = opts.map(o=>`<button class="btn q" data-q="${esc(o.id)}">${c.asked[o.id]?'✓ ':''}"${esc(o.prompt)}"</button>`).join('')
      || `<p class="dim">You've talked about just about everything tonight.</p>`;
    this.sheet('TALK', `<p class="talk-lead">Make a little conversation with ${esc(c.name.split(' ')[0])}. Listen to how they answer.</p>${qs}`);
    $('sheet-body').querySelectorAll('[data-q]').forEach(b=>b.onclick = ()=>this.ask(b.dataset.q));
  }
  async ask(qid){
    const c = this.G.cur; if(!c) return; const q = (c.dialogue.talk || []).find(x=>x.id===qid) || (c.chatOpts && c.chatOpts[qid]); if(!q) return; c.asked[qid] = true; markAsked(c, this.casualMem(), qid); this.closeSheet();
    const dlg = this.dlgEng();
    if(dlg) dlg.recordTalk(c, qid, { first: Object.keys(c.asked).length <= 1 });
    const mem = this.casualMem(); const vk = `${c.id}|${qid}`; const firstAsk = !mem.askedOnce.has(vk); mem.askedOnce.add(vk);
    let ans;
    if(AUTHORED_IDS.has(qid) && (firstAsk || !c.dialogue.talk || !dlg)){   // authored prompts keep their authored first answer (story / tell lines)
      const line = dlg ? dlg.line(c, qid) : null;
      ans = (line && line.text) || q.answer;
    } else {
      const mins = Math.round(this.G.clock || 0); const hh = (22 + Math.floor(mins/60)) % 24, mm = mins % 60;
      ans = casualAnswer(c, q, { night: this.G.night || 1, time: `${((hh+11)%12)+1}:${String(mm).padStart(2,'0')}` }, mem).text;
    }
    if(!ans) ans = q.answer || 'They just look at you.';
    await this.say(c.name, `"${q.prompt}"\n\n${ans}`, {wait:true});
    // Imani fix: Talk reveals all of a monster's talk tells
    const tt = c.tells.filter(t=>t.type==='talk');
    for(const t of tt){ if(!c.found.has(t.id)){ await this.say('—', this.reveal(c,t), {wait:true}); } }
  }
  items(){
    const G = this.G, c = G.cur; if(!c || c.state!=='counter') return;
    if(!c.itemsSeen){ c.itemsSeen = true; this.spend(G.cfg.actionCostMinutes); this.log(`${c.name} buys ${c.purchase.item}; pays with ${c.purchase.money}.`, 'COUNTER'); }
    const lines = [`<div class="closeup"><b>ON THE COUNTER:</b> ${c.purchase.item}<br><b>PAYMENT:</b> ${c.purchase.money}<br><b>TOTAL:</b> $${(c.purchase.sale||0).toFixed(2)}</div>`];
    c.tells.filter(t=>t.type==='purchase').forEach(t=>lines.push(`<p>• ${this.reveal(c,t)}</p>`));
    const fingers = c.kinds.has('shortFinger') ? 'Four and a half fingers on the hand that pushes the money over. An old mill accident, by the scar.' : 'You count the fingers on the hand holding the money. Five.';
    lines.push(`<p>${fingers}</p>`);
    this.sheet('ITEMS & PAYMENT', lines.join(''));
  }
  // in-world checks (mirror, floor, door glass, bathroom)
  lookMirror(){ const c = this.G.cur; if(!c || !c.actor || c.state==='arriving') return this.toastMsg('The convex mirror shows the aisles, bent and empty.');
    const t = c.tells.find(t=>t.type==='reflection' && t.id.endsWith('noReflection'));
    if(t) return this.sheet('SHOPLIFT MIRROR', `<p>${this.reveal(c,t)}</p>`);
    this.sheet('SHOPLIFT MIRROR', `<p>The mirror shows ${c.name.split(' ')[0]} exactly where they're standing, bent into a fish-eye. Nothing odd.</p>`); }
  lookDoor(){ if(this.p2) this.p2.onLookDoor(); const c = this.G.cur; const t = c && c.tells.find(t=>t.type==='reflection' && (t.id.endsWith('windowReflection') || t.location==='door'));   // Ivy Quinn (N5)
    if(t) return this.sheet('DOOR GLASS', `<p>${this.reveal(c,t)}</p>`);
    this.sheet('DOOR GLASS', `<p>Your own reflection in the door glass, ${this.G.cfg.weather==='rain'?'rain running through it':'the dark lot behind it'}. You look tired.</p>`); }
  lookFloor(){ const c = this.G.cur; const lines = [];
    if(c && c.actor){ c.tells.filter(t=>t.type==='footprint' || t.type==='shadow').forEach(t=>lines.push(this.reveal(c,t))); }
    if(!lines.length) lines.push(this.G.cfg.weather==='rain' ? 'Wet shoe prints on the mat, the ordinary kind. They come in and they go back out.' : 'The linoleum is dry. Scuffs, a cigarette burn, a penny.');
    this.sheet('THE FLOOR', lines.map(l=>`<p>${l}</p>`).join('')); }
  bathroom(){
    const G = this.G; const c = G.queue.find(c=>c.kinds.has('delayedBathroom') && c.greeted && c.state!=='gone');
    if(c){ const t = c.tells.find(t=>t.type==='delayed-bathroom'); this.spend(G.cfg.actionCostMinutes); return this.sheet('RESTROOM', `<p>${this.reveal(c,t)}</p>`); }
    const ev = G.events.find(e=>e.type==='bathroom' && e.state==='active'); if(ev) return this.resolveEvent(ev);
    this.toastMsg('The restroom. A dripping tap, a mirror with the silver going.');
  }
  greet(){
    const G = this.G, c = G.cur; if(!c || c.state!=='counter') return;
    this.openPanel();
    if(!c.greeted){ c.greeted = true; const dlg = this.dlgEng();
      const greet = dlg ? dlg.line(c, 'greet').text : c.dialogue.greeting;
      this.say(c.name + (c.lineage && c.lineage.role==='mimic' ? '' : ''), greet, {cust:true});
      if(c.kinds.has('delayedBathroom')) setTimeout(()=>{ AU.bell(); this.toastMsg('You hear the restroom door bell. She is still standing right here.'); }, 2500); }
  }

  /* ---- decisions ---- */
  async decide(dec){
    const G = this.G, c = G.cur; if(G.phase!=='active' || !c || c.state!=='counter' || !c.greeted) return;
    const cfg = G.cfg, P = this.PLAYER;
    if(dec==='call'){
      if(G.calls<=0){ this.toastMsg('No more calls tonight.'); return; }
      const minTrust = cfg.sheriffSlow ? 40 : 25;
      // Imani fix: check trust before charging the call or the time
      if(G.trust < minTrust){ this.closeAll(); this.log('The sheriff refused to come out.', 'SHERIFF'); await this.say('DISPATCH', `"Sheriff Boone says he's done driving out for you tonight." Click. You're on your own with this one.`, {wait:true}); return; }
    }
    if(ACTS.cur === 3 && this.act3 && await this.act3.preDecide(c, dec)) return;
    if(dec==='call' && this.p2 && this.p2.interceptCall(c)) return;   // echo-trucker answers for dispatch
    G.phase = 'resolving'; this.closeAll(); let correct, text, outcome; c.result = dec; Ledger.note({serve:'served',refuse:'refused',call:'sheriff'}[dec] || dec, c.isMonster ? 'monster' : 'human');
    const crT = (this.creatures && c.creature) ? this.creatures.onDecide(c, dec) : null; // creature batch 1: serve = reveal (failed)
    if(dec==='serve'){
      if(c.isMonster){ correct = false; G.served++; this.change('sanity', c.boss ? -100 : -30); G.lingering = true; G.sleepless = true; if(c.boss) G.bossServed = true;
        if(!crT){ AU.sting(); this.e.sting(); } vib([80,40,160]);
        text = crT ? this.creatures.revealText(crT) : c.boss ? `You say it: "Come in." He steps around the counter, and every tube in the store goes out at once.` : `You ring them up. As they turn to go, their face slides a little to the left, like a bad tracking line. The tubes die. When they come back on, the customer is gone. You don't think they left.`;
        outcome = 'Served a MONSTER'; if(!crT){ this.e.world.power = false; setTimeout(()=>{ this.e.world.power = true; G.flickerT = 1.2; }, 1600); } }
      else { correct = true; this.money(c.purchase.sale||0); this.change('rep', 3); this.change('sanity', 2); AU.register(); vib(20);
        text = `You ring them up for $${(c.purchase.sale||0).toFixed(2)}. They nod and head back out into the ${cfg.weather==='rain'?'rain':'cold'}.`; outcome = 'Served a human'; }
    } else if(dec==='refuse'){
      if(c.isMonster){ correct = true; this.change('sanity', c.boss ? -6 : 3); G.refused[c.id] = true; vib(20);
        text = c.boss ? `He smiles. "Then I'll wait right outside, ${P}. Until dawn." He walks out under the canopy and stands there, perfectly dry, facing the glass.` : `They stare at you without moving for a long moment, then go. The door glass swings shut on nobody.`;
        outcome = 'Refused a monster'; }
      else { correct = false; const pen = 12; this.change('rep', -pen); AU.thud(); this.e.shake(); vib([60,30,60]);
        text = `"Unbelievable." The door slams behind them. You'll hear about this from the manager.`; outcome = 'Refused a human';
        this.log(`COMPLAINT: ${c.name} called the regional office about being refused service. (-${pen} Rep)`, 'COMPLAINT'); }
    } else {
      G.calls--; const mins = cfg.sheriffCallMinutes || 20; AU.ring(); if(this.p2) this.p2.onSheriffCall(c);
      this.advance(mins); this.toastMsg(`⏱ ${mins} minutes on the phone and waiting for Boone.`);
      AU.siren(); if(this.e.traffic && this.e.traffic.sheriffVisit) this.e.traffic.sheriffVisit(45);
      if(c.isMonster){ correct = true; this.change('sanity', 12); this.change('trust', 10); this.money(5);
        text = `${mins>=30?'Half an hour later, ':''}Sheriff Boone's cruiser slides into the lot with its lights spinning. By the time he's through the door, the customer is just gone. He stares at the empty spot a long time. "Good call, son. County pays a five-dollar bounty."`; outcome = 'Called sheriff on a monster'; }
      else { correct = false; this.change('trust', -25); this.change('rep', -6); AU.thud(); this.e.shake(); vib([60,30,60]);
        text = `Boone checks their license, runs the plate, and gives you a long, tired look. "That was a waste of my night, son." The customer leaves shaking.`; outcome = 'Called sheriff on a human'; }
    }
    if(!correct){ G.mistakes++; G.totalMistakes++; }
    c.resolved = true;
    if(this.dlgEng()) this.dlgEng().recordDecision(c, dec, { correct });
    G.results.push({name:c.name, monster:c.isMonster, dec, correct, tells:this.tellNames(c), outcome});
    if(ACTS.cur === 3 && this.act3) this.act3.onDecide(c, dec);
    if(c.boss) G.bossDone = true;
    this.hud();
    await this.say(dec==='call' ? 'SHERIFF' : '—', text, {wait:true});
    c.state = 'done';
    if(this.checkFail()) return;
    G.phase = 'active';
    if(dec==='call' && c.isMonster){ const A = this.e.actors; this.G.cur = null; if(c.actor.hand) A.S.remove(c.actor.hand); A.remove(c.actor); if(c.car) A.leaveCar(c.car); }
    else if(dec==='serve' && c.isMonster){ const A = this.e.actors; this.G.cur = null; if(c.actor.hand) A.S.remove(c.actor.hand); A.remove(c.actor); if(c.car) A.leaveCar(c.car); }
    else if(dec==='refuse' && c.isMonster && this.p2 && this.p2.onRefuse(c)){ this.G.cur = null; this.closePanel(); }
    else this.leave(c);
    c.state = 'done';
    if(this.e.syncTouchUI) this.e.syncTouchUI();   // TALK-CONTROLS: phone stick + look zone back the moment the customer is done
    if(Math.random() < 0.5) setTimeout(()=>this.radio(), 2500);
  }

  /* ================= away-from-counter events ================= */
  fireEvent(ev){
    const G = this.G; ev.state = 'active';
    const cue = { 'back-room':'A knock from the back room. Then a slow drip.', pumps:'Out at the pumps, a car\'s lights are doing something they shouldn\'t.', breaker:'The tubes stutter. Something in the back hall clacks.', bathroom:'The restroom tap turns on by itself.' }[ev.type];
    if(ev.type==='back-room'){ AU.knock(); this.dripT = 8; }
    if(ev.type==='breaker'){ AU.breaker(); if(ev.subtype==='power-flicker' || G.night>=4){ Ledger.note('blackout'); this.e.world.power = false; if(this.p2) this.p2.onBlackout('breaker'); if(ev.subtype==='power-flicker') ev.restoreAt = G.clock + 20; this.toastMsg('⚡ The power is out. The breaker box is in the back room.'); } else G.flickerT = 3; }
    if(ev.type==='bathroom') AU.noise(1.5, 0.15, 900, [2.6,1,-7,1,15]);
    if(ev.type==='pumps') AU.car(0,12);
    if(ev.type!=='breaker' || this.e.world.power) this.toastMsg('⚠ ' + cue);
    this.log(cue, 'AWAY');
  }
  resolveEvent(ev){
    const G = this.G; if(ev.state!=='active') return;
    ev.state = 'done'; this.spend(ev.timeCostMinutes);
    if(ev.type==='breaker'){ this.e.world.power = true; Ledger.note('breakerFlip'); AU.breaker(); G.flickerT = 0.6; }
    if(ev.type==='back-room') this.change('sanity', -2);
    this.log(`${ev.description} CLUE: ${ev.clue.text}`, 'CLUE');
    this.sheet({ 'back-room':'BACK ROOM', pumps:'THE PUMPS', breaker:'BREAKER BOX', bathroom:'RESTROOM' }[ev.type], `<p>${ev.description}</p><p class="closeup"><b>CLUE:</b> ${ev.clue.text}</p>`);
    if(ev.clue.customerId){ const c = G.queue.find(x=>x.id===ev.clue.customerId); if(c) c.clued = true; }
  }
  autoRestore(ev){       // N4 power flicker: the lights come back on their own ~20 game minutes later if nobody flips the breaker
    ev.state = 'ignored'; ev.restoreAt = 0; this.e.world.power = true; AU.breaker(); this.G.flickerT = 0.8;
    this.toastMsg('⚡ The tubes buzz back on by themselves.'); this.log(`The power came back on by itself. Ignored: ${ev.consequenceIfIgnored}`, 'AWAY');
    this.change('sanity', -2);
  }
  ignoreEvent(ev){
    ev.state = 'ignored'; this.log(`Ignored: ${ev.consequenceIfIgnored}`, 'AWAY');
    this.change('sanity', ev.type==='back-room' ? -4 : -2);
    if(ev.type==='breaker' && !this.e.world.power){ /* stays dark until someone flips it */ ev.state = 'active'; ev.at = this.G.clock + 999; }
  }
  eventAt(type){ return this.G.events && this.G.events.find(e=>e.type===type && e.state==='active'); }

  /* ================= radio / dialogue / HUD ================= */
  async radio(first){
    const G = this.G; if(G.phase!=='active') return;
    const lines = (window.GSData && window.GSData.RADIO[G.night]) || []; if(!lines.length) return;
    const l = first ? lines[0] : lines[Math.floor(Math.random()*lines.length)];
    AU.radio(); await this.say('WGHC 1170', l.replace('take an hour','take half an hour'), {radio:true});
  }
  say(speaker, text, opts={}){
    if (this._autoSay) return Promise.resolve();
    return new Promise(res=>{
      const d = this.dlg; clearInterval(d.timer);
      // CONTROLS.md stuck-after-choice fix: a passing line (radio, bark) used to overwrite a line the player still had to tap
      // (or the town choice box). The waiting conversation never resolved and the controls it had switched off never came back.
      // Now a passing line never takes the box from a blocking one; it shows as a toast instead.
      const blocking = (d.wait && d.res) || $('dialogue').classList.contains('choosing');
      if(blocking && !opts.wait){ this.toastMsg(speaker + ': ' + (text.length > 90 ? text.slice(0, 88) + '…' : text)); res(); return; }
      if(d.res){ const r = d.res; d.res = null; if(d.waiting){ d.waiting = false; this.e.setControl(true); } r(); }
      $('dialogue').hidden = false; $('dlg-speaker').textContent = speaker; $('dlg-speaker').className = 'dlg-speaker'+(opts.radio?' radio':'');
      $('dialogue').classList.remove('ticker','expanded'); d.radio = !!opts.radio && !opts.wait;
      d.full = text; d.n = 0; d.typing = true; d.waiting = false; d.wait = !!opts.wait; d.res = res; $('dialogue').classList.remove('waiting');
      const el = $('dlg-text'); el.textContent = '';
      if(this.e.testMode){ this.finishTyping(); return; }
      // typewriter runs in the main loop (typeTick): pauses with the game, no setInterval drift (PERFORMANCE §4, MECHANICS §2)
      d.cps = opts.radio ? 70 : (TEXT_SPEEDS[(this.e.settings && this.e.settings.textSpeed) || 'fast'] || 120); d.acc = 0; d.el = el;
      if(d.cps === Infinity){ this.finishTyping(); return; }
      clearTimeout(this.dlgHide); if(!opts.wait && !(d.radio && IS_TOUCH)) this.dlgHide = setTimeout(()=>{ if(!this.dlg.wait && !this.panelOpen && !$('dialogue').classList.contains('choosing')) $('dialogue').hidden = true; }, 9000 + text.length*25);
    });
  }
  typeTick(dt){ const d = this.dlg; if(!d || !d.typing || !d.el || this.G.paused) return; d.acc += dt * d.cps; const n = Math.min(d.full.length, Math.floor(d.acc)); if(n !== d.n){ d.n = n; d.el.textContent = d.full.slice(0, n); } if(d.n >= d.full.length) this.finishTyping(); }
  finishTyping(){ const d = this.dlg; clearInterval(d.timer); $('dlg-text').textContent = d.full; d.typing = false;
    if(d.radio && IS_TOUCH){ $('dialogue').classList.add('ticker'); this.tickerHide(); }
    if(d.wait){ d.waiting = true; $('dialogue').classList.add('waiting'); this.e.setControl(false, true); } else { const r = d.res; d.res = null; r && r(); } }
  // touch radio ticker: hide ~6 s after the line finishes (restarted when expanded)
  tickerHide(){ clearTimeout(this.dlgHide); this.dlgHide = setTimeout(()=>{ const el = $('dialogue'); if(!this.dlg.wait && !this.panelOpen && el.classList.contains('ticker')){ el.hidden = true; el.classList.remove('ticker','expanded'); } }, 6000); }
  tapDialogue(){ const d = this.dlg; if(d.typing) return this.finishTyping();
    if(d.waiting){ d.waiting = false; d.wait = false; $('dialogue').classList.remove('waiting'); if(!this.panelOpen) $('dialogue').hidden = true; const r = d.res; d.res = null; this.e.setControl(true); r && r(); return true; } return false; }
  hudClock(){ if(this.G.phase === 'weekend' && this.weekend && this.weekend.a3day){ this.weekend.paintHud(); return; } $('hud-clock').textContent = fmtClock(this.G.clock); $('hud-clock').dataset.day = DOW(this.G.night||1); $('hud-clock').classList.toggle('late', this.G.clock >= 420); this.syncClock(); }
  // visible time pressure (MECHANICS §8): show the minutes an action costs before you press it
  costLabels(){ const c = this.G && this.G.cur, m = (this.G && this.G.cfg && this.G.cfg.actionCostMinutes) || 0; if(!this.panelOpen) return;
    const key = (c ? c.id : '') + '|' + m + '|' + (c ? (+!!c.observed) + (+!!c.talked) + (+!!c.itemsSeen) : '');
    if(key === this._costKey) return; this._costKey = key;
    for(const [id, done] of [['act-observe', c && c.observed], ['act-talk', c && c.talked], ['act-items', c && c.itemsSeen]]){ const b = $(id); if(!b) continue; let t = b.querySelector('.cost'); if(!t){ t = document.createElement('small'); t.className = 'cost'; b.appendChild(t); } t.textContent = (m && c && !done) ? ' · ' + m + ' min' : ''; } }
  hud(){
    const G = this.G; this.hudClock();
    $('hud-pay').childNodes[0].nodeValue = '$'+G.pay.toFixed(2);
    for(const [id,v] of [['m-sanity',G.sanity],['m-rep',G.rep],['m-trust',G.trust]]){ const m = $(id); m.querySelector('i').style.transform = `scaleX(${v/100})`; m.classList.toggle('low', v<30); m.classList.toggle('crit', v<25); m.setAttribute('aria-label', `${m.title} ${Math.round(v)}`); }
    document.body.classList.toggle('sanity-low', G.sanity<30 && G.phase!=='idle'); $('calls-left').textContent = 'CALLS: '+G.calls;
    if (G.phase === 'weekend' && this.weekend) this.weekend.paintHud();
  }
  change(k, amt){ if(!amt) return; this.G[k] = clamp(this.G[k] + amt); this.hud(); }
  money(a){ if(!a) return; this.G.pay += a; this.G.nightPay += a; const d = document.createElement('span'); d.className = 'delta '+(a>0?'pos':'neg'); d.textContent = (a>0?'+':'-')+'$'+Math.abs(a).toFixed(2); $('hud-pay').appendChild(d); setTimeout(()=>d.remove(), 1400); this.hud(); }
  log(text, tag){ const rec = {t:fmtClock(this.G.clock), tag, text}; this.G.log.push(rec); emit(EV.LOG, { text: (tag?`[${tag}] `:'')+text, time: rec.t }); }
  toastMsg(t){ const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(this.toastT); this.toastT = setTimeout(()=>el.hidden = true, 4200); }

  /* ================= overlays ================= */
  sheet(title, html){ $('sheet-title').textContent = title; $('sheet-body').innerHTML = html; $('sheet').hidden = false; this.e.setControl(false, true); }
  closeSheet(){ if($('sheet').hidden) return; $('sheet').hidden = true; this.e.setControl(true); }
  openPanel(){ this.panelOpen = true; $('panel').hidden = false; document.body.classList.add('panel-open'); this.e.setControl(true, true); requestAnimationFrame(()=>document.documentElement.style.setProperty('--panel-h', $('panel').offsetHeight+'px')); this.hud(); }
  closePanel(){ if(!this.panelOpen) return; this.panelOpen = false; $('panel').hidden = true; document.body.classList.remove('panel-open'); document.documentElement.style.setProperty('--panel-h','0px'); this.e.setControl(true); }
  playerPlace(){
    const area = this.e.player && this.e.player.area;
    if(area === 'counter') return 'counter';
    if(area === 'forecourt' || area === 'rear-lot') return 'lot';
    // store / back rooms default to indoor signal; cooler is a dedicated 0-bar pocket if we add one later
    return area === 'store' ? 'register' : 'counter';
  }
  openPhone(){
    // Wall phone at the register: landline always has a line (Imani). Flip phone is the cell (signal by place).
    this.e.setControl(false, true);
    emit(EV.LOCATION, { place: this.playerPlace() });
    if(this.playerPlace() === 'counter' || this.e.player.area === 'counter') emit(EV.LANDLINE, { open: true });
    else emit(EV.PHONE, { open: true });
  }
  async onSheriffCall(d = {}){
    const G = this.G, c = G.cur;
    const source = d.source || 'landline';
    const isSheriff = (d.contact === 'SHERIFF') || d.number === '555-0147';
    if(!isSheriff){
      const ev = source === 'landline' ? EV.LANDLINE : EV.PHONE;
      emit(ev, { state: 'busy', text: 'No answer. Try the sheriff.' });
      return;
    }
    if(!(c && c.state==='counter' && c.greeted && G.calls>0)){
      const ev = source === 'landline' ? EV.LANDLINE : EV.PHONE;
      const text = c && c.state==='counter' && c.greeted ? 'No more calls tonight.' : 'Dial tone. Nobody at the counter to report.';
      emit(ev, { state: 'busy', text });
      this.e.setControl(true);
      return;
    }
    const ev = source === 'landline' ? EV.LANDLINE : EV.PHONE;
    emit(ev, { state: 'connected', text: 'County dispatch. Go ahead.' });
    await this.decide('call');
    emit(ev, { state: 'ended' });
  }
  openCams(){
    const G = this.G; this.camsOpen = true; this.camT0 = performance.now(); $('cams').hidden = false; document.body.classList.add('cams-open'); this.e.setControl(false, true); this.selectCam(this.camSel || 'store');
    const c = G.cur; if(c && c.state==='counter' && !c.camsChecked){ c.camsChecked = true; this.spend(G.cfg.actionCostMinutes); }
  }
  closeCams(){ if(!this.camsOpen) return; this.camsOpen = false; if(this.p2) this.p2.director('cams', null, (performance.now() - (this.camT0||0))/1000); $('cams').hidden = true; document.body.classList.remove('cams-open'); this.e.setControl(true); }
  selectCam(id){
    if (this.weekend && this.weekend.locksCam2 && id !== 'store'){
      this.toastMsg('CAM 2 will not leave the register.');
      id = 'store';
    }
    this.camSel = id; const cam = this.e.world.cams.find(c=>c.id===id); $('cam-main-label').textContent = cam.label;
    document.querySelectorAll('.cam-thumb').forEach(b=>b.classList.toggle('on', b.dataset.cam===id));
    $('cam-nosignal').hidden = this.e.world.power;
    const c = this.G.cur; let cap = '';
    if(c && c.actor && c.state!=='pending'){
      const want = id==='store' ? ['camMissing','camFacing'] : (id==='pumps'||id==='lot') ? ['noHeadlights'] : [];
      c.tells.filter(t=>t.type==='camera' && want.some(w=>t.id.endsWith(w))).forEach(t=>{ cap += this.reveal(c,t)+' '; });
      // Imani: every customer has cameraCaption {obvious, subtle}; on CAM 2 it replaces the tell text (it already describes any real camera tell)
      if(id==='store' && c.cameraCaption) cap = this.tellText(c.cameraCaption);
      if(!cap && id==='store') cap = `${c.name.split(' ')[0]} on the tape, grainy but there.`;
    } else cap = id==='back' ? 'The back room. Boxes, the rack, the breaker box.' : 'Nothing moving.';
    if(!this.e.world.power) cap = 'NO SIGNAL. The breaker in the back room tripped.';
    if (this.weekend && this.weekend.locksCam2 && id === 'store') cap = this.weekend.cam2Line();
    $('cam-caption').textContent = cap;
  }
  closeAll(){ this.closeSheet(); this.closeCams(); this.closePanel(); $('phone').hidden = true; $('pause').hidden = true; emit(EV.PHONE, {open:false}); emit(EV.LANDLINE, {open:false}); }
  setWait(on){ this.waiting = on; ['btn-wait','btn-wait-desk'].forEach(id=>$(id).classList.toggle('on', on)); }

  rules(){ this.sheet('RULEBOOK', `<p><b>Every customer is a human or a monster.</b> Monsters always have at least one real tell. Humans can have a harmless quirk.</p>
    <p><b>Where to look:</b> OBSERVE them, TALK, check ITEMS and how they pay, the <b>monitors</b> behind the counter, the <b>shoplift mirror</b>, the <b>floor</b> (shadows, prints), the <b>door glass</b>, and their <b>breath</b> in the cold.</p>
    <p><b>✔ SERVE:</b> human = pay and +Rep. Monster = <b>-30 Sanity</b> and you lose sleep. Serve 3 monsters and you don't make it.</p>
    <p><b>✖ REFUSE:</b> monster = safe. Human = -12 Rep and a complaint. Rep at 0 means you're fired.</p>
    <p><b>★ SHERIFF</b> (register landline, always a line; cell depends on signal): monster = +Sanity, +Trust, $5. Human = -25 Trust. The call takes time, and Boone won't come if he doesn't trust you.</p>
    <p><b>Away from the counter:</b> noises in the back room, cars at the pumps, the breaker, the restroom. Checking costs time and the counter is empty while you're gone. Anyone left waiting 45 minutes walks out (-8 Rep).</p>
    <p>From Night 3 every action costs 15 minutes. At 6 AM the shift ends.</p>`); }
  showLog(){ const html = this.G.log.slice().reverse().map(e=>`<div class="log-entry"><span class="t">${e.t}</span>${e.tag?`<b>[${e.tag}]</b> `:''}${e.text}</div>`).join('') || '<p>Nothing yet.</p>'; this.sheet('NIGHT LOGBOOK', html); }

  ui(){
    $('sheet-close').onclick = ()=>{ AU.click(); this.closeSheet(); };
    $('sheet').addEventListener('click', e=>{ if(e.target.id==='sheet') this.closeSheet(); });
    $('dialogue').addEventListener('click', ()=>{ const el = $('dialogue');
      if(el.classList.contains('ticker') && !this.dlg.typing && !this.dlg.waiting){ el.classList.toggle('expanded'); this.tickerHide(); return; }
      this.tapDialogue(); });
    $('act-observe').onclick = ()=>{ AU.click(); this.observe(); };
    $('act-talk').onclick = ()=>{ AU.click(); this.talk(); };
    $('act-items').onclick = ()=>{ AU.click(); this.items(); };
    $('act-phone').onclick = ()=>{ AU.click(); this.openPhone(); };   // same overlay as the wall phone
    swipeToClose(document.querySelector('#sheet .sheet-card'), ()=>this.closeSheet(), ()=>document.querySelector('#sheet .sheet-card').scrollTop <= 0);
    swipeToClose($('cams'), ()=>this.closeCams());
    $('btn-rules').onclick = ()=>this.rules();
    $('btn-panel-close').onclick = ()=>this.closePanel();
    // #btn-log is owned by mountChores (receipt + log tabs). Do not overwrite its click.
    $('cams-close').onclick = ()=>this.closeCams();
    $('phone-close').onclick = ()=>{ $('phone').hidden = true; this.e.setControl(true); };
    const th = $('cam-thumbs'); th.innerHTML = '';
    [['store','CAM 2 STORE'],['pumps','CAM 1 PUMPS'],['lot','CAM 3 LOT'],['back','CAM 4 BACK']].forEach(([id,l])=>{ const b = document.createElement('button'); b.className = 'cam-thumb'; b.dataset.cam = id; b.innerHTML = `<span>${l}</span>`; b.onclick = ()=>{ AU.click(); this.selectCam(id); }; th.appendChild(b); });
    ['dec-serve','dec-refuse','dec-call'].forEach(id=>this.wireHold($(id)));
    const wt = ()=>{ if(this.G.cur && !this.walkingIn()){ this.toastMsg('Someone is in the store. No waiting now.'); return; } this.setWait(!this.waiting); };
    $('btn-wait').onclick = wt; $('btn-wait-desk').onclick = wt; this.toggleWait = wt;
  }

  /* ================= carry / restock ================= */
  dropCarry(silent){
    const C = this.carry, inv = this.e.inv, p = this.e.player;
    if(!C){ this.updateCarryTag(); return; }
    if(C.mesh && C.mesh.parent) C.mesh.parent.remove(C.mesh);
    if(!silent && C.left>0 && inv){
      const yaw = p.yaw, x = p.pos.x - Math.sin(yaw)*0.7, z = p.pos.z - Math.cos(yaw)*0.7;
      const m = inv.caseMesh(C.sku); m.position.set(x, 0.16, z); m.rotation.y = yaw; inv.S.add(m);
      inv.loose = inv.loose || []; inv.loose.push({sku:C.sku, mesh:m, x, y:0.16, z, leftover:C.left});
    }
    this.carry = null; if(p) p.carrySlow = 1; document.body.classList.remove('carrying');
    this.updateCarryTag();
  }
  pickCase(node){
    if(this.carry || !node) return;
    const inv = this.e.inv; if(!inv) return;
    const loose = (inv.loose||[]).includes(node) || node.leftover!=null;
    let left;
    if(loose){
      left = node.leftover ?? (inv.items.get(node.sku)||{}).caseSize ?? 1;
      if(node.mesh && node.mesh.parent) node.mesh.parent.remove(node.mesh);
      inv.loose = (inv.loose||[]).filter(n=>n!==node);
    } else {
      if(!inv.takeCase(node.sku)) return;
      left = inv.items.get(node.sku).caseSize;
    }
    this.equipCase(node.sku, left);
  }
  equipCase(sku, left){
    const inv = this.e.inv, p = this.e.player, cam = this.e.camera;
    const m = inv.caseMesh(sku);
    m.position.set(0.28, -0.42, -0.62); m.rotation.set(0.15, 0.4, 0.05);
    cam.add(m);
    this.carry = {sku, left, mesh:m};
    if(p) p.carrySlow = 0.8;
    document.body.classList.add('carrying');
    this.updateCarryTag();
  }
  updateCarryTag(){
    const el = document.getElementById('carry-tag'), bd = document.getElementById('btn-drop');
    const C = this.carry;
    if(el){
      if(!C){ el.hidden = true; }
      else {
        const it = this.e.inv && this.e.inv.items.get(C.sku);
        const name = ((it && it.name) || C.sku).replace(/\s*\(.*\)/,'');
        el.hidden = false;
        el.innerHTML = `<span class="ct-k">CARRYING</span><span class="ct-n">${name.toUpperCase()} ×${C.left}</span><kbd>Q</kbd>`;
      }
    }
    if(bd) bd.hidden = !C;
  }
  aimStock(){
    const C = this.carry, inv = this.e.inv, p = this.e.player; if(!C || !inv || !p) return null;
    const sp = inv.standPoint(C.sku);
    if(sp && Math.hypot(p.pos.x-sp.x, p.pos.z-sp.z) < 1.8) return {ok:true, sku:C.sku, stand:sp, it:inv.items.get(C.sku)};
    let wrong = null, bd = 1.55;
    for(const it of inv.items.values()){
      if(it.sku===C.sku) continue;
      const s = inv.standPoint(it.sku); if(!s) continue;
      const d = Math.hypot(p.pos.x-s.x, p.pos.z-s.z);
      if(d < bd){ bd = d; wrong = {ok:false, sku:it.sku, stand:s, it}; }
    }
    return wrong;
  }
  stockRow(){
    const C = this.carry, inv = this.e.inv; if(!C || !inv) return false;
    const it = inv.items.get(C.sku); if(!it) return false;
    if(it.qty >= it.shelfMax){ this.toastMsg('The shelf is full.'); return false; }
    const n = Math.min(inv.rowSize(C.sku), C.left, it.shelfMax - it.qty);
    if(n<=0) return false;
    const got = inv.put(C.sku, n); C.left -= got;
    this.advance(1);
    this.updateCarryTag();
    if(C.left<=0){
      if(C.mesh && C.mesh.parent) C.mesh.parent.remove(C.mesh);
      this.carry = null; if(this.e.player) this.e.player.carrySlow = 1; document.body.classList.remove('carrying');
      this.updateCarryTag();
    }
    return got>0;
  }

  wireHold(btn){
    let timer = null;
    const start = e=>{ if(btn.disabled) return; e && e.preventDefault(); btn.classList.add('holding'); vib(10);
      timer = setTimeout(()=>{ btn.classList.remove('holding'); timer = null; this.decide(btn.dataset.dec); }, holdMs(this.settings.hold)); };
    const cancel = ()=>{ btn.classList.remove('holding'); if(timer){ clearTimeout(timer); timer = null; } };
    btn.addEventListener('pointerdown', start); ['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev, cancel));
    btn.addEventListener('keydown', e=>{ if((e.key===' '||e.key==='Enter') && !e.repeat) start(e); }); btn.addEventListener('keyup', e=>{ if(e.key===' '||e.key==='Enter') cancel(); });
    btn.addEventListener('contextmenu', e=>e.preventDefault());
    btn._hold = {start, cancel};
  }
}
