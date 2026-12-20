// "Accuse in town" (docs/handoff/CREATURES.md §13, approved by Bobby Dec 14, 2026 7:24 PM ET).
// Unlock: Act III, Wednesday daytime, after the records room H9 gate ("Show them": Act3 sets flags.h9Shown). Act III is hidden
// from players (test mode only) until it ships, so this stays hidden with it.
// Where: Act III daytime zones only; never Mt. Zion (church / side room), never the records room, never the station, never
// during history texts (H-texts) or the plate scene. Option: "Something's not right with you." for a person the player has
// noticed at least one tell on. Hold to confirm (settings.hold); Esc / X / "Never mind" cancels with no cost. One accusation per day.
import * as THREE from 'three';
import { Ledger } from '../hollow.js';

const TOWN_ZONES = new Set(['main', 'diner', 'road', 'house', 'creek']);
const CHURCH = new Set(['church', 'sideRoom', 'side']);
// Canon characters can only ever be innocent (spec §13.5). Responses are written in character and are PROPOSED, pending Bobby's review.
export const CANON_INNOCENT = new Set(['ray', 'judith', 'corinne', 'dess', 'odom', 'bernie', 'tyler']);
const ACCUSED = {
  ray: '"Not right with me?" Ray takes his hat off and looks at it, then at you. "Son, I\'ve been sheriff of this county nineteen years. You want to accuse somebody, you bring me proof. Not a feeling."',
  judith: 'Judith sets her pen down very carefully. "I keep the county\'s paper, young man. I don\'t keep its gossip." She slides the ledger toward herself. "Come back when you\'ve read something."',
  corinne: 'Corinne looks at you for a long moment over her glasses. "Baby, I have buried more of this town than you have met. Whatever you think you saw, it wasn\'t me."',
  dess: 'Miss Dess puts her hands on her hips. "Something\'s not right with me? Baby, I\'ve been feeding you since you could reach the counter. Go home and sleep."',
  odom: 'Reverend Odom lowers his Bible. "Then pray with me," he says quietly. "That\'s what we do when something isn\'t right. We don\'t point."',
  bernie: 'Miss Bernie doesn\'t look hurt. She looks tired. "You\'re starting to see things, child. That\'s good. Just be sure you\'re seeing them right."',
  tyler: 'Tyler blinks. "Me? I\'m the deputy." He tries to laugh and doesn\'t quite. "Don\'t say that where my daddy can hear."'
};
const GENERIC_INNOCENT = [
  'They stare at you. "Excuse me?" Then they turn and walk off without another word.',
  '"What did you just say to me?" They shake their head and leave you standing there.',
  'They look at you like you slapped them. "I\'ll remember that." They go.'
];
// Act III daytime townsfolk placed for this loop (ambient folks, none of them tied to a story beat).
// One of them is a creature each day, picked by the run seed. Nobody in this list is a canon character.
const FOLK = [
  { id: 'tf-denny', name: 'Denny Pace', rig: 'male-hoodie', card: 'earl', line: '"Afternoon. You the night clerk up on the ridge? Thought so."' },
  { id: 'tf-shawna', name: 'Shawna Reid', rig: 'female-denim', card: 'diane', line: '"Hey there. Cold for November, isn\'t it?"' },
  { id: 'tf-otis', name: 'Mr. Purdy', rig: 'male-trucker', card: 'demarcus', line: '"Don\'t mind me. Just waiting on the mail."' }
];
const SPOTS = { main: [[4.9, 7.6], [-4.9, 15.4], [4.9, 20.4]], diner: [[1.8, 2.2], [-2.2, 1.6]], road: [[2.5, 4]], house: [[3, 5]], creek: [[2, 3]] };
// Which creature walks the town on which day (town: { zones, days } per spec §13.6)
const DAY_CREATURES = { tue: ['company-smile', 'stone-still', 'mockingbird'], wed: ['borrowed-face', 'book-keeper', 'long-shadow', 'crooked-man', 'sweet-tooth', 'the-tally'] };

function hash(s){ let h = 2166136261 >>> 0; s = String(s); for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class TownAccusations {
  constructor(creatures){ this.cr = creatures; this.eng = creatures.eng; this.game = creatures.game; this.folk = new Map(); this.ui = null; this._zoneKey = null; this.open = false; }
  wk(){ return this.game.weekend; }
  st(){ return Ledger.d.act3 || null; }
  save(){
    const s = this.st(); if(!s) return; const a = s.accuse = s.accuse || { used: {}, silenced: [], gone: [], trustDown: null, rayPending: false, notebook: [] };
    Ledger.save(); return a;
  }
  data(){ const s = this.st(); if(!s) return null; return s.accuse || (s.accuse = { used: {}, silenced: [], gone: [], trustDown: null, rayPending: false, notebook: [] }); }
  day(){ const w = this.wk(); return w && w.a3day; }
  unlocked(){ const s = this.st(); return !!(this.eng.testMode && s && s.flags && s.flags.h9Shown); } // Act III is test-only until it ships
  inTownDay(){ const w = this.wk(); return !!(w && w.active && w.a3day && TOWN_ZONES.has(w.zone)); }
  busyStory(){ // charter guard: H-texts / plate scene / open sheets
    const g = this.game; const sheet = document.getElementById('sheet'); if(sheet && !sheet.hidden && sheet.classList.contains('show')) return true;
    if(document.body.classList.contains('htext') || document.body.classList.contains('plate-scene')) return true;
    if(g.weekend && g.weekend.busy) return true;
    return false;
  }
  // ---------- townsfolk ----------
  plan(){
    const day = this.day(); const seed = (this.st() && (this.st().seed || this.st().runSeed)) || localStorage.getItem('hc.runSeed') || 'hc';
    const h = hash(seed + '|town|' + day); const list = DAY_CREATURES[day] || DAY_CREATURES.wed;
    const ci = h % FOLK.length, ct = list[(h >>> 3) % list.length];
    return FOLK.map((f, i) => ({ ...f, creature: i === ci ? ct : null }));
  }
  syncFolk(){
    const w = this.wk(); const key = w && w.active && w.a3day ? w.a3day + '|' + w.zone : null;
    if(key === this._zoneKey && [...this.folk.values()].every(a => a.root.parent)) return;
    this.clearFolk(); this._zoneKey = key;
    if(!key || !TOWN_ZONES.has(w.zone) || w.zone !== 'main') return; // townsfolk stand on Main Street
    const A = this.eng.actors; const gone = (this.data() || {}).gone || []; const spots = SPOTS.main;
    const origin = this.originFor(w, 'main');
    this.plan().forEach((f, i) => {
      if(gone.includes(f.id)) return;
      if(!A.base2k || !A.base2k[f.rig]) return;
      const a = A.spawn({ id: f.id, archetype: 'regular', isMonster: false, name: f.name, tells: [], _rig: f.rig }, new Set());
      a.noClip = true; a.root.userData.act2Keep = true; if(A.phys && a.body) A.phys.remove(a.body);
      a.root.position.set(origin + spots[i][0], 0, spots[i][1]); a.faceYaw = Math.PI; a.root.rotation.y = Math.PI;
      a.folk = f; a.townTell = { seen: new Set() };
      if(f.creature) a.creature = { type: f.creature, state: 'concealed', seen: a.townTell.seen, town: true };
      if(this.eng.settings && this.eng.settings.quality === 'low') a.root.traverse(o => { if(o.isMesh) o.castShadow = false; });
      this.folk.set(f.id, a);
    });
  }
  originFor(w, zone){ try{ const o = w.zoneObj ? null : null; }catch(e){} return 200; } // MX: Main Street's origin (js/town/mainstreet.js)
  clearFolk(){ for(const a of this.folk.values()){ try{ if(a.root.parent) this.eng.actors.remove(a); }catch(e){} } this.folk.clear(); this.hideButton(); }

  // ---------- who is in front of the player ----------
  target(){
    const w = this.wk(); if(!this.inTownDay()) return null;
    const p = this.eng.player.pos; let best = null, bd = 3.2;
    const consider = (a, id, name, canon) => { if(!a || !a.root.parent) return; const d = Math.hypot(a.root.position.x - p.x, a.root.position.z - p.z); if(d < bd){ bd = d; best = { a, id, name, canon }; } };
    for(const [id, a] of this.folk) consider(a, id, a.folk.name, false);
    if(w.a3people) for(const [k, a] of Object.entries(w.a3people)) if(a) consider(a, 'a3-' + k, a.cust ? a.cust.name : k, true);
    return best;
  }
  tellsOn(t){ if(!t) return 0; const a = t.a; return ((a.townTell && a.townTell.seen.size) || 0) + ((a.creature && a.creature.seen && a.creature.seen.size) || 0); }
  canOffer(t){
    const w = this.wk(); if(!t || !this.unlocked() || !this.inTownDay()) return false;
    if(CHURCH.has(w.zone) || !TOWN_ZONES.has(w.zone)) return false;
    if(this.busyStory() || this.open) return false;
    const d = this.data(); if(!d) return false;
    if(d.silenced.includes(t.id)) return false;
    return this.tellsOn(t) >= 1;
  }
  usedToday(){ const d = this.data(); return !!(d && d.used[this.day()]); }

  // ---------- button ----------
  button(){
    if(this.btn) return this.btn;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'accuse-btn'; b.textContent = 'Something\'s not right with you.';
    b.hidden = true; document.body.appendChild(b); this.btn = b;
    b.addEventListener('click', (e) => { e.stopPropagation(); const t = this._target; if(t) this.openSheet(t); });
    return b;
  }
  hideButton(){ if(this.btn) this.btn.hidden = true; }

  tick(dt){
    const w = this.wk();
    if(!(w && w.active && w.a3day)){ if(this.folk.size) this.clearFolk(); this._zoneKey = null; this.hideButton(); if(this.open) this.closeSheet(); return; }
    this.syncFolk();
    // notice: watching a townsfolk for a moment shows its tell (creature) or an ordinary odd detail (human, never hard)
    const p = this.eng.player.pos;
    for(const a of this.folk.values()){
      const d = Math.hypot(a.root.position.x - p.x, a.root.position.z - p.z); if(d > 6) continue;
      a.townTell.watch = (a.townTell.watch || 0) + dt;
      if(a.townTell.watch > 1.5 && !a.townTell.told){ a.townTell.told = true;
        if(a.creature){ const T = this.cr.type(a.creature.type); const t = T && T.signature && this.cr.tells.tells[T.signature.tell]; a.townTell.seen.add(T.signature.tell); a.creature.state = 'noticed'; if(t) this.game.toastMsg(t.obvious); }
        else { a.townTell.seen.add('ordinary'); this.game.toastMsg(a.folk.name + ' keeps looking over their shoulder at the road. Nervous, maybe.'); } }
    }
    // word gets around: -1 trust with the next person you talk to that day (shown once)
    const t = this.target(); this._target = t;
    const b = this.button();
    const show = this.canOffer(t);
    b.hidden = !show;
    if(show){ b.classList.toggle('used', this.usedToday()); }
  }

  // ---------- sheet ----------
  openSheet(t){
    if(this.open) return;
    if(this.usedToday()){ this.game.toastMsg('You already said something like that today. Once a day is enough for this town.'); return; }
    this.open = true; this._sheetTarget = t;
    const hold = (this.eng.settings && this.eng.settings.hold) || 600;
    const wrap = document.createElement('div'); wrap.id = 'accuse-sheet'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML = '<div class="accuse-card"><h2>' + esc(String(t.name).toUpperCase()) + '</h2><p>Say it out loud? Hold the button. You only get to do this once today.</p>'
      + '<button type="button" class="accuse-hold" id="accuse-hold"><span class="accuse-fill"></span><span class="accuse-lbl">HOLD TO ACCUSE</span></button>'
      + '<button type="button" class="accuse-cancel" id="accuse-cancel">Never mind</button></div>';
    document.body.appendChild(wrap); this.ui = wrap;
    document.body.classList.add('accuse-open');
    const hb = wrap.querySelector('#accuse-hold'); let timer = null;
    const start = (e) => { e.preventDefault(); hb.classList.add('holding'); timer = setTimeout(() => { timer = null; hb.classList.remove('holding'); this.confirm(); }, hold); };
    const stop = () => { if(timer){ clearTimeout(timer); timer = null; } hb.classList.remove('holding'); };
    hb.addEventListener('pointerdown', start); hb.addEventListener('pointerup', stop); hb.addEventListener('pointerleave', stop); hb.addEventListener('pointercancel', stop);
    wrap.querySelector('#accuse-cancel').addEventListener('click', () => this.closeSheet());
    wrap.addEventListener('click', (e) => { if(e.target === wrap) this.closeSheet(); });
    this._key = (e) => { if(!this.open) return; if(e.code === 'Escape'){ e.preventDefault(); e.stopPropagation(); this.closeSheet(); } };
    addEventListener('keydown', this._key, true);
    document.documentElement.style.setProperty('--accuse-hold', hold + 'ms');
  }
  closeSheet(){ this.open = false; if(this.ui){ this.ui.remove(); this.ui = null; } document.body.classList.remove('accuse-open'); if(this._key){ removeEventListener('keydown', this._key, true); this._key = null; }
    try{ this.eng.syncTouchUI && this.eng.syncTouchUI(); }catch(e){} }
  isCreature(t){ const a = t.a; if(!a.creature || !a.folk || !a.folk.creature) return false; const base = String(t.id).replace(/^a3-/, ''); if(t.canon || CANON_INNOCENT.has(base)) return false; return true; }
  canonKey(t){ const k = String(t.id).replace(/^a3-/, ''); return ({ ray: 'ray', judith: 'judith', dess: 'dess' })[k] || k; }
  async confirm(){
    const t = this._sheetTarget; this.closeSheet(); if(!t) return;
    const d = this.data(); if(!d || this.usedToday()) return;
    d.used[this.day()] = t.id;
    const g = this.game;
    if(this.isCreature(t)){
      const a = t.a, T = this.cr.type(a.creature.type); a.creature.state = 'reveal';
      g.log('You told ' + t.name + ' something wasn\'t right. It wasn\'t. ' + T.name + '.', 'TOWN');
      await this.cr.kit.play(a, T, 'accused', { intensity: 0.5 });
      a.creature.state = 'aftermath';
      if(!d.gone.includes(t.id)) d.gone.push(t.id);
      d.notebook.push(T.name + ' was walking around town as ' + t.name + '. It went off toward the low ground.');
      const s = this.st(); if(s) s.copyAccuracy = Math.min(1, (s.copyAccuracy || 0) + 0.1 * 0 + 0); // +1 copyAccuracy unit is tracked below
      d.correct = (d.correct || 0) + 1;
      g.log('NOTEBOOK: ' + T.name + ' — accused in town. It walked off toward the low ground and won\'t be back.', 'NOTE');
      g.toastMsg('It stops pretending. ' + T.name + '. It walks off toward the low ground.');
      // walk toward the low ground and never return this run
      const back = [a.root.position.x + 14, a.root.position.z + 30];
      a.speed = 0.66; try{ this.eng.actors.walkTo(a, [back], () => { try{ this.eng.actors.remove(a); }catch(e){} this.folk.delete(t.id); }); }catch(e){ try{ this.eng.actors.remove(a); }catch(_){} }
      this.result = { kind: 'correct', id: t.id, type: T.id };
    } else {
      const key = this.canonKey(t);
      const line = ACCUSED[key] || GENERIC_INNOCENT[hash(t.id) % GENERIC_INNOCENT.length];
      if(!d.silenced.includes(t.id)) d.silenced.push(t.id);
      d.trustDown = this.day(); d.rayPending = true;
      g.log('You accused ' + t.name + '. They were just a person. They won\'t talk to you again.', 'TOWN');
      this.result = { kind: 'wrong', id: t.id };
      await g.say(String(t.name).toUpperCase(), line, { wait: true });
      g.toastMsg('Word gets around in a town this size.');
    }
    this.save();
    try{ this.eng.syncTouchUI && this.eng.syncTouchUI(); }catch(e){}
  }
  silenced(id){ const d = this.data(); return !!(d && d.silenced.includes(id)); }
}
