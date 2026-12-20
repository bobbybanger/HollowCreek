// HOLLOW CREEK: the shift calendar (Mon Oct 24 - Fri Oct 28, 2005), the sky/time-of-day curve, and the HollowLedger
// (habits the shift quietly notices: where you hide, who you refuse, what you eat, what you leave undone). Act II reads the ledger.
import { EV, on } from './gs2k/events.js';
import { ACTS, ACT3_DAYS } from './acts.js';

export const DAYS = [
  null,
  { n:1, dow:'MON', name:'Monday',    date:'Oct 24', gap:1.30, fog:0.92, moon:0.62, station:0, note:'Slow. The county has not noticed you yet.' },
  { n:2, dow:'TUE', name:'Tuesday',   date:'Oct 25', gap:1.20, fog:1.00, moon:0.64, station:2, note:'Trash night. The old soul station plays low.' },
  { n:3, dow:'WED', name:'Wednesday', date:'Oct 26', gap:1.00, fog:1.10, moon:0.58, station:1, note:'Prayer night at Mt. Zion. Church folks gas up late.' },
  { n:4, dow:'THU', name:'Thursday',  date:'Oct 27', gap:0.90, fog:1.25, moon:0.56, station:0, note:'Payday. Lottery line and paper checks.' },
  { n:5, dow:'FRI', name:'Friday',    date:'Oct 28', gap:0.70, fog:1.12, moon:0.54, station:0, note:'Friday-night football lets out. Horns on Route 9.' }
];
export const day = n => (ACTS.cur === 3 && ACT3_DAYS[n | 0]) ? ACT3_DAYS[n | 0] : DAYS[Math.max(1, Math.min(5, n | 0))];
// weekday events (minutes after 22:00). Light touches: a log line, a toast, and extra traffic. Nothing here changes who is a monster.
export const SCHEDULE = [
  null,
  [ { at:18,  text:'Monday call-in on WGHC: someone reads the prayer list.', fx:'radio' }, { at:200, text:'A county plow truck idles at the road and moves on.', fx:'through', n:1 } ],
  [ { at:25,  text:'Tuesday is trash night. A truck grinds past on Route 9.', fx:'through', n:1 }, { at:210, text:'A porch light goes off across the road.', fx:'none' } ],
  [ { at:40,  text:'Mt. Zion lets out Wednesday prayer night. Two cars pull toward the pumps.', fx:'pumps', n:2 }, { at:240, text:'Somebody hums a hymn out in the fog. The radio is off.', fx:'none' } ],
  [ { at:30,  text:'Payday Thursday. The lottery line is long.', fx:'pumps', n:2 }, { at:150, text:'A truck drags a chain down Route 9.', fx:'through', n:1 } ],
  [ { at:35,  text:'Friday football lets out. Horns on Route 9.', fx:'through', n:4 }, { at:90, text:'Two trucks race past the lot.', fx:'through', n:2 }, { at:300, text:'The last of the Friday crowd goes home. It gets very quiet.', fx:'none' } ]
];
// multiplier on the gap between through-traffic cars: busier at the top of the shift and near dawn, dead at 2-4 AM
export const trafficGap = (n, clock) => day(n).gap * (clock < 90 ? 0.8 : clock >= 300 && clock < 420 ? 1.9 : clock >= 420 ? 0.7 : 1.0);
export const DOW = n => day(n).dow;

/* ---------- sky ---------- */
const mixc = (a, b, t) => { const f = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (f(16) << 16) | (f(8) << 8) | f(0); };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// minutes after 22:00 -> { bg, fog, fogK, hemi, hemiI, envI, exp }
export function skyAt(clock, night){
  const d = day(night), dusk = 1 - sm(0, 100, clock), dawn = sm(380, 480, clock), early = sm(330, 400, clock) * 0.35;
  let bg = mixc(0x05080d, 0x1b2434, dusk * 0.75); bg = mixc(bg, 0x34485e, dawn);
  let fog = mixc(0x10151d, 0x303a48, dusk * 0.7); fog = mixc(fog, 0x56687a, dawn);   // FIX PASS: darker night fog
  const hemiCol = mixc(0x5a6b82, 0x8497ad, dawn);
  return { bg, fog, hemiCol, fogK: d.fog * (1 - 0.14 * dawn), hemiI: d.moon + 0.08 * dusk + 0.3 * dawn + early * 0.05, envI: 0.7 + 0.25 * dawn + 0.05 * dusk, exp: 1.15 + 0.06 * dawn };
}
export function applySky(world, renderer, clock, night){
  if(!world || !world.scene || !world.scene.fog) return; const key = Math.round(clock / 3) * 10 + (night | 0); if(world._skyKey === key) return; world._skyKey = key;
  const s = skyAt(clock, night), sc = world.scene;
  if(sc.background && sc.background.setHex) sc.background.setHex(s.bg); sc.fog.color.setHex(s.fog);
  if(world.fogBase === undefined) world.fogBase = sc.fog.density; sc.fog.density = world.fogBase * s.fogK;
  if(world.hemi){ world.hemi.color.setHex(s.hemiCol); world.hemi.intensity = s.hemiI; }
  sc.environmentIntensity = s.envI; if(renderer) renderer.toneMappingExposure = s.exp;
}
// weekday ambient beats; called every frame from the main loop while the shift is live
export function scheduleTick(G, fire){
  if(ACTS.cur === 3) return;   // the Act I weekday beats belong to Oct 24-28
  const list = SCHEDULE[Math.max(1, Math.min(5, G.night | 0))] || []; if(!G._schedFired || G._schedNight !== G.night){ G._schedFired = new Set(); G._schedNight = G.night; }
  list.forEach((e, i) => { if(G.clock >= e.at && !G._schedFired.has(i)){ G._schedFired.add(i); try{ fire(e); }catch(err){ console.warn('schedule', err); } } });
}

/* ---------- HollowLedger ---------- */
const KEY = 'gs3d.hollow.v1';
const blank = () => ({ v:1, shiftsKept:0, totals:{}, spots:{}, nights:{}, seenAt:{} });
// Story and the ledger share this key. Each used to write the whole object, so a story beat
// erased habit totals and a habit note erased which notes had been read. Merge the caller's fields only.
export function readHollow(){
  try{ const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if(r && typeof r === 'object' && !Array.isArray(r)) return r; }catch(e){}
  return {};
}
export function mergeHollow(patch){
  const next = Object.assign({}, readHollow(), patch, { v:1 });
  try{ localStorage.setItem(KEY, JSON.stringify(next)); }catch(e){}
  return next;
}
export const Ledger = {
  d:blank(),
  load(){ try{ const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if(r && r.v === 1) this.d = Object.assign(blank(), r); }catch(e){} return this; },
  save(){
    const d = this.d;
    const patch = { shiftsKept: d.shiftsKept || 0, totals: d.totals || {}, spots: d.spots || {}, nights: d.nights || {}, seenAt: d.seenAt || {} };
    if(d.act2) patch.act2 = d.act2;
    if(d.act3) patch.act3 = d.act3;
    mergeHollow(patch);
  },
  // note('refused'), note('hide', 'cooler'), note('plateEaten')
  note(kind, detail, night){
    const d = this.d, n = String(night || (window.GS3D && GS3D.game && GS3D.game.G && GS3D.game.G.night) || 1);
    d.totals[kind] = (d.totals[kind] || 0) + 1; const nt = (d.nights[n] = d.nights[n] || {}); nt[kind] = (nt[kind] || 0) + 1;
    if(detail){ const k = kind + ':' + detail; d.spots[k] = (d.spots[k] || 0) + 1; }
    this.save(); return d.totals[kind];
  },
  get(kind){ return this.d.totals[kind] || 0; },
  endNight(n){ this.d.shiftsKept = Math.max(this.d.shiftsKept || 0, n | 0); this.save(); },
  // what the shift noticed, in one tidy object (Act II consumes this)
  habits(){ const d = this.d, hides = Object.entries(d.spots).filter(([k]) => k.startsWith('hide:')).sort((a, b) => b[1] - a[1]);
    return { shiftsKept: d.shiftsKept, favoriteHide: hides[0] ? hides[0][0].slice(5) : null, refused: this.get('refused'), served: this.get('served'), sheriffCalls: this.get('sheriff'), plateEaten: this.get('plateEaten'), plateIgnored: this.get('plateIgnored'),
      blackouts: this.get('blackout'), breakerFlips: this.get('breakerFlip'), chases: this.get('chased'), hid: this.get('hide'), choresDone: this.get('choreDone'), choresLate: this.get('choreLate'), choresFailed: this.get('choreFailed'), broomKept: this.get('broomRestored') }; },
  wipe(){ this.d = blank(); try{ localStorage.removeItem(KEY); }catch(e){} },
  mount(){
    this.load();
    let hid = null;
    on(EV.HIDE, e => { if(e.spot && e.spot !== hid){ this.note('hide', e.spot); } hid = e.spot || null; });
    let chasing = false; on(EV.CHASE, e => { if(e.on && !chasing) this.note('chased'); chasing = !!e.on; });
    on(EV.FORGET, () => this.wipe());
    return this;
  }
};
