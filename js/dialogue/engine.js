// GRAVE SHIFT adaptive dialogue engine. Client-side, deterministic, no network.
import { Rng, seedFrom, hashString } from './prng.js';
import { Grammar, tidy } from './grammar.js';
import { BANKS, bankFor, buildRules, MOOD_NAMES } from './banks/index.js';
import { eraStrange } from './banks/era.js';
import { eraFor, nightsFor, fixDate, lintEra, STALE_ERA_RE, DEFAULT_ERA_YEAR } from './era.js';
import { DEATH_EXPLICIT, DEATH_IMPLIED, DEATH_NARRATION_EXPLICIT, DEATH_NARRATION_IMPLIED, AFTERMATH_EXPLICIT, AFTERMATH_IMPLIED,
  CHOIR_DEATH, CHOIR_NARRATION, CHOIR_AFTERMATH, lintChoir, lintCaught, isChoir, isMinor } from './banks/gore.js';
import { forgetMe } from './forget.js';
import { HUMAN_STRANGE, HUMAN_HABIT, HUMAN_MEMORY, HUMAN_GOSSIP } from './banks/escalation.js';
import { MONSTER_UNCANNY, MONSTER_KNOWING } from './banks/monster.js';
import { applyTells, lintHuman } from './tells.js';
import { NpcMemory, whenPhrase, dayNameFromDate } from './memory.js';
import { ProfileStore } from './save.js';
import { recordPlayerAction, getHabits, habitPressure, createHabitSource, DIRECTOR_KEY } from './director-bridge.js';

export const INTENTS = ['greet', 'order', 'small', 'where', 'date', 'idle', 'farewell', 'served', 'refused', 'called'];
const CHATTY_INTENTS = new Set(['greet', 'small', 'where', 'idle', 'farewell']);
const MONTHS = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const BRANDS = { winstons: 'Winstons', kools: 'Kools', 'tab cola': 'a Tab', tab: 'Tab', 'no-doz': 'No-Doz', slurpees: 'Slurpees', 'juicy fruit': 'Juicy Fruit', 'milky ways': 'Milky Ways', kentucky: 'Kentucky', rc: 'RC', morton: 'Morton' };
const clamp01 = v => Math.max(0, Math.min(1, v));
// Night calendar from customers3d.json; used when a night config (e.g. generator output) has no date/weather.
// The default era year is 2005 (Oct 27-31 2005 = Thu-Mon, matching the authored data's weekdays). See era.js; pass { year } to change it.
export const DEFAULT_NIGHTS = nightsFor(DEFAULT_ERA_YEAR);
const escRe = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const DIRECTOR_MODES = ['off', 'gentle', 'normal'];
// generator temperament (design/generator.js TEMPER) -> dialogue mood
const TEMPERAMENT_MOOD = { friendly: ['calm', 'chatty'], chatty: ['chatty'], tired: ['weary'], surly: ['irritable'], nervous: ['nervous'] };
const normKey = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** "WINSTONS + COFFEE" -> "Winstons and a coffee"-ish, plus a short form. */
export function formatItem(raw) {
  if (!raw) return { item: 'the usual', itemShort: 'the usual' };
  const parts = String(raw).split('+').map(p => p.replace(/\([^)]*\)/g, '').trim().toLowerCase()).filter(Boolean).map(p => {
    let s = p.replace(/\s+/g, ' ');
    for (const [k, v] of Object.entries(BRANDS)) s = s.replace(new RegExp(`\\b${k}\\b`, 'g'), v);
    if (/^(coffee|bag of ice|map of)/.test(s)) s = (s.startsWith('coffee') ? 'a ' : 'a ') + s;
    return s;
  });
  const item = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
  return { item, itemShort: parts[0] };
}

const ERA_OK = y => Number.isInteger(+y) && +y >= 2000 && +y <= 2009;   // data from the old 1970s setting is ignored
const mergeStrange = (base, extra) => Object.fromEntries([1, 2, 3].map(t => [t, [...base[t], ...(extra[t] || [])]]));

export class DialogueEngine {
  /**
   * @param {object} o
   * @param {string|number} [o.seed]        master seed (a run seed is derived from it per run)
   * @param {Storage} [o.storage]           localStorage-like adapter (default: localStorage or in-memory)
   * @param {ProfileStore} [o.store]        share ONE store with the director
   * @param {string} [o.playerName]        the name the player typed at New Game. No default: when missing, lines use `fallbackAddress`
   * @param {string} [o.fallbackAddress]    neutral address used when there is no player name (default 'friend')
   * @param {string[]} [o.scrubNames]       placeholder names baked into authored data (data.meta.playerName is always included); replaced by playerName or removed
   * @param {number|object} [o.year|o.era]  era year 2000-2009 (default 2005) or { year, president, presidentShort, gas }
   * @param {'off'|'gentle'|'normal'} [o.directorMode]  'off' disables escalation + habit references only; monster tells stay on in every mode
   * @param {object|false} [o.lateTells]    softer tells on late nights: { fromNight: 4, subtlety: 0.85, minTellEvery: 5 }; false = off
   * @param {'explicit'|'implied'} [o.gore] gore setting for adult death/aftermath lines (default: the live director's goreLevel, else explicit)
   * @param {object} [o.data]               the whole customers3d.json (roster, nights, meta)
   * @param {number|null} [o.subtlety]      0..1 monster tell subtlety; null = from nights[n].subtle
   * @param {'first'|'never'} [o.authored]  'first': first greet/talk per visit returns Imani's authored line
   * @param {boolean} [o.learn]             forward player actions to the default habit learner
   * @param {number} [o.minTellEvery]       a monster never goes this many lines without a tell
   * @param {() => number} [o.now]
   * @param {object} [o.director]           Imani's live director (GSDirector.create()); habits are read from it
   * @param {Array}  [o.regulars]           generator run.regulars (nickname, spouse) for procedural regulars
   * @param {string} [o.sheriffName]        default 'Boone' (customers3d / game.js); design/director.js flavor says 'Pruitt'
   */
  constructor(o = {}) {
    this.seed = o.seed ?? 'gs3d';
    this.now = o.now || (() => Date.now());
    this.store = o.store || new ProfileStore({ storage: o.storage, now: this.now });
    this.data = o.data || null;
    this.playerName = typeof o.playerName === 'string' && o.playerName.trim() ? o.playerName.trim() : null;   // never defaulted, never read from data
    this.fallbackAddress = o.fallbackAddress || 'friend';
    this.scrubNames = [...new Set([...(o.scrubNames || []), this.data && this.data.meta && this.data.meta.playerName].filter(n => typeof n === 'string' && n.trim()))];
    this.era = eraFor(o.era ?? (o.year != null ? { year: o.year } : (this.data && this.data.meta && ERA_OK(this.data.meta.year) ? { year: this.data.meta.year } : null)));
    this.directorMode = DIRECTOR_MODES.includes(o.directorMode) ? o.directorMode : 'normal';
    this.lateTells = o.lateTells === false ? null : { fromNight: 4, subtlety: 0.85, minTellEvery: 5, ...(o.lateTells || {}) };
    this.goreSetting = o.gore === 'implied' || o.gore === 'explicit' ? o.gore : null;
    this._strange = mergeStrange(HUMAN_STRANGE, eraStrange(this.era.year));
    this.nights = (this.data && this.data.nights) || o.nights || [];
    this.roster = new Map(((this.data && this.data.customers) || o.roster || []).map(c => [c.id, c]));
    this.director = o.director || null;
    this.sheriffName = o.sheriffName || 'Boone';
    this.regulars = new Map();
    if (o.regulars) this.setRegulars(o.regulars);
    this.subtlety = o.subtlety ?? null;
    this.authored = o.authored || 'first';
    this.learn = o.learn !== false;   // with a live director attached, only dialogue-only habits are learned here
    this._minTellPinned = typeof o.minTellEvery === 'number';
    this.minTellEvery = o.minTellEvery ?? 3;
    this.escalationBias = 0;
    this.maxAttempts = o.maxAttempts ?? 120;
    this._grammars = new Map();
    this._used = new Set();
    this._lineCounter = new Map(); // npcId|intent -> n
    this._sinceTell = new Map();   // npcId -> lines since last tell
    this._authoredUsed = new Set();
    this.night = 1; this.nightCfg = {};
    this.memory = new NpcMemory(this.store.profile, this.now);
  }

  get profile() { return this.store.profile; }
  get runId() { return this.profile.currentRunId; }
  get run() { return this.store.currentRun(); }

  // ------------------------------------------------------------------ run / night lifecycle
  /**
   * @param {object} [o]
   * @param {string|number} [o.seed]   the run seed (use the generator seed for procedural runs)
   * @param {object} [o.plan]          director plan used for this run ({dominant, pressure}) — stored for history
   * @param {'authored'|'procedural'} [o.contentSource]
   */
  startRun({ seed, runId, plan = null, contentSource = null } = {}) {
    const p = this.profile;
    const n = p.runs.length + 1;
    const id = runId || `run-${n}-${(hashString(String(seed ?? this.seed) + ':' + n) >>> 0).toString(36)}`;
    p.runs.push({ id, seed: seed ?? seedFrom(this.seed, n), contentSource, plan: plan ? { dominant: plan.dominant ?? null, pressure: plan.pressure ?? 0 } : null, startedAt: this.now(), endedAt: null, ending: null, nights: [] });
    p.currentRunId = id;
    this.memory.profile = p;
    this.store.save();
    return id;
  }

  /** Load a design/generator.js run (roster, regulars, night flags). Call before startRun/startNight. */
  useGeneratedRun(run) {
    this.roster = new Map(run.nights.flatMap(n => n.customers).map(c => [c.id, c]));
    this.nights = run.nights.map(n => ({ ...(nightsFor(this.era.year).find(d => d.night === n.night) || {}), ...n, customers: undefined }));
    if (run.regulars) this.setRegulars(run.regulars);
    return this;
  }
  setRegulars(regs) { for (const g of regs || []) this.regulars.set(g.regularId, g); }

  /** Resume the run stored in the profile (after a page reload). Starts a new one if none. */
  resumeRun() { return this.run ? this.runId : this.startRun(); }

  startNight(night, opts = {}) {
    if (!this.run) this.startRun();
    this.night = night;
    const cfg = this.nights.find(x => x.night === night) || {};
    const def = nightsFor(this.era.year).find(x => x.night === night) || {};
    this.nightCfg = { ...def, ...cfg, ...opts };
    this.nightCfg.date = fixDate(this.nightCfg.date, this.era.year);   // weekday always matches the era year
    this.nightDays = Object.fromEntries([...nightsFor(this.era.year), ...this.nights].map(n => [n.night, dayNameFromDate(fixDate(n.date, this.era.year))]).filter(([, d]) => d));
    const run = this.run;
    if (!run.nights.find(x => x.night === night)) run.nights.push({ night, startedAt: this.now(), endedAt: null, meters: null, decisions: [], events: [] });
    const key = `${this.runId}:${night}`;
    const saved = this.profile.dialogue.nightUsed;
    this._used = new Set(saved && saved.key === key ? saved.hashes : []);
    this.profile.dialogue.nightUsed = { key, hashes: [...this._used] };
    this._authoredUsed = new Set(saved && saved.key === key ? (saved.authored || []) : []);
    this._lineCounter = new Map(saved && saved.key === key ? Object.entries(saved.counters || {}) : []);
    this._sinceTell = new Map();
    this.store.save();
    return this.nightCfg;
  }

  endNight({ meters = null } = {}) {
    const rn = this.run && this.run.nights.find(x => x.night === this.night);
    if (rn) { rn.endedAt = this.now(); rn.meters = meters; }
    this.store.save();
  }

  endRun(ending = null) {
    const run = this.run; if (!run) return;
    run.endedAt = this.now(); run.ending = ending;
    this.profile.currentRunId = null;
    this.profile.dialogue.nightUsed = null;
    this.store.save();
  }

  save() { this._persistNight(); return this.store.save(); }

  // ------------------------------------------------------------------ recording (player + NPC)
  /** A customer stepped up to the counter. Call once per arrival; call again if they come back. */
  arrive(customer, { mood } = {}) {
    const npc = this.npc(customer);
    const where = { runId: this.runId, night: this.night };
    const mnpc = this._memNpc(npc);
    const existing = this.memory.current(mnpc.id, where.runId, where.night);
    const v = existing ? this.memory.revisit(mnpc, where) : this.memory.visit(mnpc, { ...where, item: npc.purchase && npc.purchase.item, mood: mood || this._pickMood(npc, new Rng(seedFrom(this.seed, this.runId, this.night, npc.id, 'mood'))) });
    if (!existing) this._learn({ type: 'customer' });
    return v;
  }

  /** Player asked a talk prompt (small|where|date). */
  recordTalk(customer, prompt, { first = false } = {}) {
    const npc = this.npc(customer);
    this._ensureVisit(npc);
    this.memory.recordAsked(this._mid(npc), this.runId, this.night, prompt);
    this._learn({ type: 'talk', prompt, first });
  }

  /** Player decision on a customer. decision: serve|refuse|call|none|left */
  recordDecision(customer, decision, { correct = null, seconds = null, at = null } = {}) {
    const npc = this.npc(customer);
    this._ensureVisit(npc);
    this.memory.recordDecision(this._mid(npc), this.runId, this.night, decision, correct);
    const rn = this.run && this.run.nights.find(x => x.night === this.night);
    if (rn) rn.decisions.push({ customerId: npc.id, memoryId: this._mid(npc), name: npc.name, archetype: npc.archetype, isMonster: !!npc.isMonster, decision, correct, public: decision === 'refuse' || decision === 'call', at });
    if (['serve', 'refuse', 'call'].includes(decision)) this._learn({ type: 'decision', decision, correct, seconds });
    this.store.save();
  }

  /** Any other player action: observe|cameras|mirrors|items|wait|event|tick (see director-bridge). */
  recordAction(action) {
    if (action.type === 'event') { const rn = this.run && this.run.nights.find(x => x.night === this.night); if (rn) rn.events.push({ id: action.id || null, type: action.eventType || null, handled: !!action.handled }); }
    this._learn(action);
  }

  setEscalationBias(v) { this.escalationBias = Math.max(-1, Math.min(1, v)); }
  attachDirector(director) { this.director = director; }

  // ------------------------------------------------------------------ queries
  npc(customer) {
    if (typeof customer === 'string') customer = this.roster.get(customer) || { id: customer, name: customer, archetype: 'generic' };
    return customer;
  }

  /** Where habits come from right now: 'director' | 'storage' | 'fallback'. */
  habitSource() { return createHabitSource({ director: this.director, storage: this.store.storage.raw, profile: this.profile }); }
  habits(opts) { return getHabits(this.habitSource(), opts); }

  /** Escalation for an NPC right now: level 0..1, tier 0..3. */
  escalation(customer) {
    const npc = this.npc(customer);
    // Director Off: no escalation at all (tier 0). Tells are NOT part of escalation and stay on.
    if (this.directorMode === 'off') return { level: 0, tier: 0, nightPart: 0, pressure: 0 };
    const nightPart = clamp01((this.night - 1) / 4);
    const pressure = habitPressure(this.habitSource());
    const known = this.memory.pastVisits(this._srcMid(npc), this.runId, this.night).length ? 0.05 : 0;
    const scale = this.directorMode === 'gentle' ? 0.5 : 1;   // Gentle: half-strength escalation
    const level = clamp01((0.65 * nightPart + 0.35 * pressure + known + this.escalationBias * 0.3) * scale);
    const tier = level < 0.2 ? 0 : level < 0.45 ? 1 : level < 0.7 ? 2 : 3;
    return { level: +level.toFixed(3), tier, nightPart, pressure: +pressure.toFixed(3) };
  }

  /** Late nights (4-5 by default) get softer tells unless subtlety/minTellEvery were pinned explicitly. */
  isSoftNight(night = this.night) { return !!this.lateTells && night >= this.lateTells.fromNight; }
  subtletyFor(opts = {}) {
    if (typeof opts.subtlety === 'number') return clamp01(opts.subtlety);
    if (typeof this.subtlety === 'number') return clamp01(this.subtlety);
    const base = this.nightCfg.subtle ? 0.7 : 0.35;
    return this.isSoftNight() ? Math.max(base, clamp01(this.lateTells.subtlety)) : base;
  }
  /** Longest a monster may go without a tell, right now. */
  tellGap() { return !this._minTellPinned && this.isSoftNight() ? Math.max(this.minTellEvery, this.lateTells.minTellEvery) : this.minTellEvery; }
  /** Director mode: 'off' | 'gentle' | 'normal'. Off turns off escalation + habit references only; tells stay on. */
  setDirectorMode(mode) { if (!DIRECTOR_MODES.includes(mode)) throw new Error('directorMode must be off, gentle or normal'); this.directorMode = mode; return mode; }

  // ------------------------------------------------------------------ the main call
  /**
   * Get one line for a customer. Never repeats a line within the current night.
   * @param {object|string} customer  a customers3d.json / generator customer (or its id when the roster is loaded)
   * @param {string} intent           greet|order|small|where|date|idle|farewell|served|refused|called
   * @param {object} [opts]           { subtlety, mood, authored:false, forceTell }
   */
  line(customer, intent = 'idle', opts = {}) {
    const npc = this.npc(customer);
    if (!this.run) this.startRun();
    const visit = this._ensureVisit(npc);
    const esc = this.escalation(npc);
    const subtlety = this.subtletyFor(opts);

    // 1) the authored / generator-written line first (it carries the tells gameplay depends on)
    const authored = opts.authored !== false && this.authored === 'first' ? this._authoredLine(npc, intent) : null;
    if (authored) {
      const k = normKey(authored);
      const aKey = `${npc.id}|${intent}`;
      if (!this._authoredUsed.has(aKey) && !this._used.has(hashString(k))) {
        this._authoredUsed.add(aKey); this._markUsed(k);
        this.memory.recordLine(this._mid(npc), this.runId, this.night, authored);
        this._persistNight();
        // a monster's deliberately wrong-decade authored line (1977, Carter, 70s slang) is kept and tagged as an era-slip tell
        const slip = npc.isMonster && (STALE_ERA_RE.test(authored) || lintEra(authored).length > 0);
        return { text: authored, npcId: npc.id, intent, source: 'authored', mood: visit.mood, tier: esc.tier, level: esc.level, tells: slip ? [{ kind: 'eraSlip', detail: 'authored wrong-decade line' }] : [], memoryRefs: [], attempts: 0 };
      }
    }

    // 2) generated
    const ckey = `${npc.id}|${intent}`;
    const counter = (+this._lineCounter.get(ckey) || 0) + 1;
    this._lineCounter.set(ckey, counter);
    const since = this._sinceTell.get(npc.id) || 0;
    const off = this.directorMode === 'off';   // Director Off: no habit references (neither human remarks nor the monster's habit-knowing)
    const habits = { all: off ? [] : this.habits({ min: 0.25 }), witnessed: off ? [] : this.habits({ witnessedOnly: true }) };
    const gap = this.tellGap();
    let best = null;
    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      const rng = new Rng(seedFrom(this.seed, this.run.seed, this.night, npc.id, intent, counter, attempt));
      const r = this._compose(npc, intent, rng, { esc, subtlety, attempt, visit, habits, mood: opts.mood, forceTell: opts.forceTell || (npc.isMonster && since + 1 >= gap) });
      if (!npc.isMonster && lintHuman(r.text, { playerName: this.playerName }).length) continue;
      if (lintCaught(r.text).length) continue;                    // getting caught is instant death: never imply survival
      if (isChoir(npc) && lintChoir(r.text).length) continue;     // the Choir is always implied
      const k = normKey(r.text);
      if (!k || this._used.has(hashString(k))) { best = best || r; continue; }
      r.attempts = attempt; best = r; best.unique = true; break;
    }
    if (!best.unique) best.repeated = true; // never observed with the shipped banks; surfaced for tests
    this._markUsed(normKey(best.text));
    if (npc.isMonster) this._sinceTell.set(npc.id, best.tells.length ? 0 : since + 1);
    this.memory.recordLine(this._mid(npc), this.runId, this.night, best.core);
    this._persistNight();
    return { text: best.text, npcId: npc.id, intent, source: 'generated', mood: best.mood, tier: esc.tier, level: esc.level, tells: best.tells, memoryRefs: best.memoryRefs, attempts: best.attempts ?? this.maxAttempts, repeated: !!best.repeated };
  }

  /** Convenience: several lines (e.g. a customer lingering in the aisle). */
  lines(customer, intent, n, opts) { return Array.from({ length: n }, () => this.line(customer, intent, opts)); }

  // ------------------------------------------------------------------ death + aftermath (gore rules)
  /** Current gore setting: constructor option > the live director's goreLevel > the director blob > 'explicit'. */
  goreLevel() {
    if (this.goreSetting) return this.goreSetting;
    try { if (this.director && typeof this.director.goreLevel === 'function') return this.director.goreLevel(); } catch (e) { /* fall through */ }
    try { const o = JSON.parse(this.store.storage.get(DIRECTOR_KEY) || 'null'); if (o && o.goreLevel === 'implied') return 'implied'; } catch (e) { /* ignore */ }
    return 'explicit';
  }
  setGoreLevel(level) { if (level !== 'explicit' && level !== 'implied') throw new Error('gore must be explicit or implied'); this.goreSetting = level; return level; }
  /** Explicit only for an adult killer/victim with the Explicit setting. The Choir and any minor are ALWAYS implied. */
  effectiveGore(npc, victim = null) { return isChoir(npc) || isChoir(victim) || isMinor(npc) || isMinor(victim) ? 'implied' : this.goreLevel(); }

  _pooled(key, pool, vars, rng0) {
    // no-repeat within the night, like line(): reroll until unused (pools are small, so a repeat is flagged, never silent)
    let text = null, repeated = true;
    for (let a = 0; a < 30; a++) {
      const rng = new Rng(seedFrom(this.seed, this.run ? this.run.seed : 0, this.night, key, a));
      text = tidy(new Grammar({}).flatten(rng.pick(pool), rng, vars));
      if (!this._used.has(hashString(normKey(text)))) { repeated = false; break; }
    }
    this._markUsed(normKey(text)); this._persistNight();
    return { text, repeated };
  }
  _goreVars(extra = {}) { return { playerName: this.playerName || this.fallbackAddress, sheriff: this.sheriffName, ...extra }; }

  /** What the monster says as it kills the player (intent 'death'). Instant death: there is never a survived-catch variant. */
  death(killer, opts = {}) {
    const npc = this.npc(killer); const gore = opts.gore || this.effectiveGore(npc);
    const pool = isChoir(npc) ? CHOIR_DEATH : gore === 'explicit' ? DEATH_EXPLICIT : DEATH_IMPLIED;
    return { intent: 'death', npcId: npc.id, gore: isChoir(npc) ? 'implied' : gore, source: 'generated', tells: [], memoryRefs: [], ...this._pooled(`${npc.id}|death|${this.night}`, pool, this._goreVars()) };
  }
  /** Death-screen / logbook narration for the player's death. */
  deathNarration(killer, opts = {}) {
    const npc = this.npc(killer); const gore = opts.gore || this.effectiveGore(npc);
    const pool = isChoir(npc) ? CHOIR_NARRATION : gore === 'explicit' ? DEATH_NARRATION_EXPLICIT : DEATH_NARRATION_IMPLIED;
    return { intent: 'deathNarration', npcId: npc.id, gore: isChoir(npc) ? 'implied' : gore, source: 'generated', ...this._pooled(`${npc.id}|dnarr|${this.night}`, pool, this._goreVars()) };
  }
  /**
   * A human tells the player about a customer who didn't make it (the next night). `victim` is the customer who died.
   * Pass { killer } when you know it was the Choir, or the victim is a child: those are always implied.
   */
  aftermath(victim, opts = {}) {
    const v = this.npc(victim); const killer = opts.killer ? this.npc(opts.killer) : null;
    const gore = opts.gore || this.effectiveGore(killer, v);
    const pool = isChoir(killer) ? CHOIR_AFTERMATH : gore === 'explicit' ? AFTERMATH_EXPLICIT : AFTERMATH_IMPLIED;
    return { intent: 'aftermath', npcId: v.id, gore: isChoir(killer) ? 'implied' : gore, source: 'generated', ...this._pooled(`${v.id}|aftermath|${this.night}`, pool, this._goreVars({ victim: v.name || 'somebody' })) };
  }

  /** Settings -> Forget me: wipes gs3d.dialogue.v1 and gs3d.director.v1 (see forget.js) and resets this engine's in-memory state. */
  forgetMe(opts = {}) {
    const res = forgetMe({ engine: this, director: opts.director || this.director, ...opts });
    this._used = new Set(); this._authoredUsed = new Set(); this._lineCounter = new Map(); this._sinceTell = new Map();
    this.escalationBias = 0;
    return res;
  }

  // ------------------------------------------------------------------ internals
  _learn(action) {
    if (!this.learn) return;
    if (this.directorMode === 'off') return;   // Director Off: the fallback learner stops LEARNING too (not just referencing habits)
    recordPlayerAction(this.profile, action, { runId: this.runId, night: this.night }, { onlyDialogueHabits: !!this.director });
  }

  /** Memory key: procedural regulars share one key across nights (lineage.regularId); else the customer id. */
  _mid(npc) { return (npc.lineage && npc.lineage.regularId) || npc.id; }
  /** Whose past the NPC draws on: a mimic borrows its source's memory. */
  _srcMid(npc) {
    const l = npc.lineage || {};
    if (l.role === 'mimic') return l.sourceRegularId || l.sourceId || npc.id;
    return this._mid(npc);
  }
  _memNpc(npc) { return { ...npc, id: this._mid(npc) }; }
  _regular(npc) {
    const l = npc.lineage || {};
    const rid = l.regularId || (l.role === 'mimic' ? l.sourceRegularId : null);
    return rid ? this.regulars.get(rid) || null : null;
  }
  _bankKey(npc) { return isChoir(npc) ? 'choir' : (npc.traits && npc.traits.occupation) || npc.archetype; }

  _ensureVisit(npc) { return this.memory.current(this._mid(npc), this.runId, this.night) || this.arrive(npc); }

  _markUsed(k) { this._used.add(hashString(k)); }
  _persistNight() {
    const key = `${this.runId}:${this.night}`;
    this.profile.dialogue.nightUsed = { key, hashes: [...this._used], authored: [...this._authoredUsed], counters: Object.fromEntries(this._lineCounter) };
  }

  _authoredLine(npc, intent) {
    const d = npc.dialogue; if (!d) return null;
    let t = null;
    if (intent === 'greet') t = d.greeting;
    else if (['small', 'where', 'date'].includes(intent)) { const x = (d.talk || []).find(a => a.id === intent); t = x && x.answer; }
    if (!t) return null;
    t = this._personalize(t);
    if (lintCaught(t).length) return null;                                   // never surface a survive-the-catch line
    if (!npc.isMonster && (STALE_ERA_RE.test(t) || lintEra(t).length)) return null;   // human line written for another era: generate an era-correct one instead
    return t;
  }

  /** Swap the placeholder name baked into authored data for the player's own name; with no name, drop it or use a neutral address. */
  _personalize(t) {
    for (const name of this.scrubNames) {
      if (name === this.playerName) continue;
      const n = escRe(name);
      if (this.playerName) { t = t.replace(new RegExp(`\\b${n}\\b`, 'gi'), m => m === m.toUpperCase() && m.length > 1 ? this.playerName.toUpperCase() : this.playerName); continue; }
      t = t.replace(new RegExp(`,\\s*${n}(?=[.!?,;:]|$)`, 'gi'), '')
        .replace(new RegExp(`^${n},\\s*`, 'i'), '')
        .replace(new RegExp(`\\b${n}\\b`, 'gi'), this.fallbackAddress);
    }
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /** Starting mood for a visit: explicit > generator temperament > bank default (+ fear at high tiers). */
  _pickMood(npc, rng) {
    if (typeof npc.mood === 'string' && MOOD_NAMES.includes(npc.mood)) return npc.mood;
    const t = npc.traits && TEMPERAMENT_MOOD[npc.traits.temperament];
    const bank = BANKS[bankFor(this._bankKey(npc))] || BANKS.generic;
    const opts = (t || bank.defaultMood || ['calm']).map(m => [m, 3]);
    const esc = this.escalation(npc);
    if (!npc.isMonster && esc.tier >= 2) opts.push(['nervous', 2 + esc.tier], ['somber', 1]);
    return rng.weighted(opts);
  }

  /** Mood for THIS line: generator mood.current (-3..3) can sour a human mid-visit. Monsters fake mood (ignore it). */
  _lineMood(npc, visit) {
    const cur = npc.mood && typeof npc.mood === 'object' ? npc.mood.current : null;
    if (!npc.isMonster && typeof cur === 'number' && cur <= -1) return 'irritable';
    return visit.mood || 'calm';
  }

  _grammar(bankName, mood, regular = false) {
    const k = bankName + '|' + mood + '|' + (regular ? 'r' : '');
    if (!this._grammars.has(k)) this._grammars.set(k, new Grammar(buildRules(bankName, mood, { regular, era: this.era.year })));
    return this._grammars.get(k);
  }

  _vars(npc) {
    const cfg = this.nightCfg;
    const g = this._grammar(bankFor(this._bankKey(npc)), 'calm');
    const w = cfg.weather === 'dry' ? 'weather_dry' : cfg.weather === 'storm' ? 'weather_storm' : 'weather_rain';
    const weatherLines = (g.rules[w] || []).concat(cfg.weather === 'storm' ? g.rules.weather_rain || [] : []);
    const [, mon, day] = String(cfg.date || '').split(' ');
    const { item, itemShort } = formatItem(npc.purchase && npc.purchase.item);
    const name = npc.name || 'stranger';
    const reg = this._regular(npc);
    return {
      playerName: this.playerName || this.fallbackAddress, npcName: name,
      year: String(this.era.year), yearShort: this.era.yearShort, yearWords: this.era.yearWords, president: this.era.president, presidentShort: this.era.presidentShort, gas: this.era.gas, npcFirst: name.split(' ')[0], sheriff: this.sheriffName,
      item, itemShort, night: String(this.night), nightDay: this.nightDays && this.nightDays[this.night] || 'tonight',
      dateStr: mon && day ? `${MONTHS[mon] || mon} ${ORD(+day)}` : 'late October',
      weather_line: weatherLines.length ? weatherLines : ['Cold one tonight.'],
      regNick: reg ? reg.nickname : null, spouse: reg ? reg.spouse : null,
      ...(reg && npc.lineage && npc.lineage.role === 'mimic' ? this._mimicSlips(npc, reg) : {}),
    };
  }

  /** A mimic wears the regular but gets the details almost right: wrong spouse name, wrong nickname. */
  _mimicSlips(npc, reg) {
    const h = hashString(npc.id);
    const nicks = MIMIC_NICKS.filter(n => n !== reg.nickname), spouses = MIMIC_SPOUSES.filter(n => n !== reg.spouse);
    return { regNick: nicks[h % nicks.length], spouse: spouses[(h >>> 8) % spouses.length] };
  }

  _compose(npc, intent, rng, { esc, subtlety, attempt, visit, habits, mood, forceTell }) {
    const bankName = bankFor(this._bankKey(npc));
    const regular = !!this._regular(npc);
    mood = mood || (attempt > 6 && rng.chance(0.3) ? rng.pick(MOOD_NAMES) : this._lineMood(npc, visit));
    const g = this._grammar(bankName, mood, regular);
    const vars = this._vars(npc);
    const origin = g.has(intent) ? intent : 'idle';
    let core = tidy(g.flatten(`#${origin}#`, rng, vars));
    if (attempt > 40) core = tidy(core + ' ' + g.flatten(`#${rng.pick(['idle', 'small', 'farewell'])}#`, rng, vars)); // long-night fallback
    const memoryRefs = []; const pre = []; const post = [];
    const chatty = CHATTY_INTENTS.has(intent);
    const boost = Math.min(0.5, attempt * 0.02); // later attempts lean on extras for variety
    // generator rule: humans in a sour mood (<= -1) give short answers
    const short = !npc.isMonster && npc.mood && typeof npc.mood === 'object' && npc.mood.current <= -1 && attempt < 10;

    const mem = this._memoryLine(npc, intent, rng, vars);
    if (mem && rng.chance((intent === 'greet' ? 0.55 : chatty ? 0.3 : 0.2) + boost)) { (intent === 'greet' ? post : pre).push(mem.text); memoryRefs.push(mem.ref); }

    if (chatty && !short) {
      if (!npc.isMonster) {
        if (esc.tier > 0 && rng.chance(esc.level * 0.55 + boost)) post.push(rng.pick(this._strange[1 + rng.int(esc.tier)]));
        if (habits.witnessed.length && rng.chance(esc.pressure * 0.5 + esc.tier * 0.06 + boost)) {
          const h = habits.witnessed[0].dominant && rng.chance(0.6) ? habits.witnessed[0] : rng.pick(habits.witnessed.slice(0, 3));
          const pool = HUMAN_HABIT[h.id];
          if (pool) { post.push(rng.pick(pool)); memoryRefs.push({ kind: 'habit', id: h.id }); }
        }
        const goss = this._gossip(npc, rng);
        if (goss && rng.chance(0.08 + esc.tier * 0.04 + boost)) { post.push(goss.text); memoryRefs.push(goss.ref); }
      } else if (esc.tier > 0 && rng.chance(esc.level * 0.45 * (1.2 - subtlety) + boost)) {
        post.push(rng.pick(MONSTER_UNCANNY[1 + rng.int(esc.tier)]));
      }
    }

    let text = tidy([...pre, core, ...post].map(s => g.flatten(s, rng, vars)).join(' '));
    let tells = [];
    if (npc.isMonster) {
      const r = applyTells(text, rng, { playerName: this.playerName, era: this.era, knowing: this._knowing(npc, rng, vars, g, habits.all) }, { subtlety, force: forceTell, probability: Math.min(0.97, 0.85 - 0.55 * subtlety + esc.level * 0.15) });
      text = tidy(r.text); tells = r.tells;
    }
    return { text, core, tells, memoryRefs, mood };
  }

  /** Memory reference line (or null). Humans: own visits this run only; mimics borrow the source's. */
  _memoryLine(npc, intent, rng, vars) {
    const runId = this.runId;
    const srcId = this._srcMid(npc);
    const cur = this.memory.current(this._mid(npc), runId, this.night);
    const past = this.memory.pastVisits(srcId, runId, this.night);
    const opts = [];
    if (cur && cur.count > 1 && intent === 'greet') opts.push(['sameNight', null]);
    if (past.length) {
      const v = past[0];
      const when = whenPhrase(v.night, this.night, this.nightDays);
      // a mimic "remembers" the source's visits but its own fumbled order (an almost-right detail)
      const memItem = srcId !== this._mid(npc) && npc.purchase ? npc.purchase.item : v.ordered;
      const mv = { mem_when: when, mem_item: formatItem(memItem).item, mem_said: v.said.length ? rng.pick(v.said) : null };
      if (intent === 'order' || intent === 'greet') opts.push(['item', mv]);
      if (intent === 'greet') opts.push(['returning', mv]);
      const dk = { call: 'call', serve: 'served', refuse: 'refused' }[v.decision];
      if (dk) opts.push([dk, mv]);
      if (mv.mem_said && ['idle', 'small', 'where'].includes(intent)) opts.push(['said', mv]);
      for (const a of v.asked || []) if (HUMAN_MEMORY.asked[a] && (intent === a || intent === 'idle')) opts.push([`asked.${a}`, mv]);
    }
    if (!opts.length) return null;
    const [kind, mv] = rng.pick(opts);
    const pool = kind.startsWith('asked.') ? HUMAN_MEMORY.asked[kind.slice(6)] : HUMAN_MEMORY[kind];
    const text = new Grammar({}).flatten(rng.pick(pool), rng, { ...vars, ...(mv || {}) });
    return { text, ref: { kind: 'memory', type: kind, sourceId: srcId, night: past[0] ? past[0].night : this.night } };
  }

  /** Public gossip (refusals, sheriff calls) about OTHER customers earlier this run. */
  _gossip(npc, rng) {
    const others = this.memory.othersThisRun(this._mid(npc), this.runId, { decisions: ['refuse', 'call'] });
    if (!others.length) return null;
    const o = rng.pick(others);
    const text = new Grammar({}).flatten(rng.pick(HUMAN_GOSSIP[o.visit.decision]), rng, { sheriff: this.sheriffName, other_name: o.name, other_when: whenPhrase(o.visit.night, this.night, this.nightDays) });
    return { text, ref: { kind: 'gossip', otherId: o.id, decision: o.visit.decision } };
  }

  /** Knowledge a monster shouldn't have, split into subtle and obvious pools. */
  _knowing(npc, rng, vars, g, habits) {
    const subtle = [], obvious = [];
    const flat = t => tidy(g.flatten(t, rng, vars));
    for (const h of habits.slice(0, 4)) for (const t of MONSTER_KNOWING.habit[h.id] || []) (HABIT_PRIVATE.has(h.id) ? obvious : subtle).push(flat(t));
    if (npc.lineage && npc.lineage.role === 'disguise-return') for (const t of MONSTER_KNOWING.disguise) subtle.push(flat(t));
    const others = this.memory.othersThisRun(this._mid(npc), this.runId).filter(o => o.id !== this._srcMid(npc) || npc.lineage?.role === 'mimic').filter(o => !(o.visit.night === this.night && !o.visit.decision));
    if (others.length) {
      const o = rng.pick(others);
      const ov = { ...vars, other_name: o.name, other_item: formatItem(o.visit.ordered).item, other_when: whenPhrase(o.visit.night, this.night, this.nightDays) };
      for (const t of MONSTER_KNOWING.other) obvious.push(tidy(g.flatten(t, rng, ov)));
    }
    if (this.memory.otherRunVisits(this._mid(npc), this.runId).length || this.profile.runs.length > 1) for (const t of MONSTER_KNOWING.pastRun) obvious.push(flat(t));
    for (const t of MONSTER_KNOWING.personal) obvious.push(flat(t));
    return { subtle, obvious };
  }
}

const MIMIC_NICKS = ['kid', 'son', 'hon', 'chief', 'partner'];
const MIMIC_SPOUSES = ['Mabel', 'Edna', 'Faye', 'Opal', 'Martha', 'Loretta', 'Nadine', 'Vivian', 'Irene'];
// habits a customer could never have witnessed: naming them is the blatant version of the tell
const HABIT_PRIVATE = new Set(['camCheck', 'hideBack']);

export function createDialogueEngine(opts) { return new DialogueEngine(opts); }
