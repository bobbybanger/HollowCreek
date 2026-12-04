// GRAVE SHIFT integration: the save system (localStorage key `gs3d.integration.v1`), written through the ONE shared storage adapter.
//
// Per-night saves: a checkpoint is written when a night STARTS, so Continue resumes at the start of that night (never mid-night).
// Modes: story (authored 5 nights), endless (procedural Endless Week), graveyard (procedural, daily seed, PERMADEATH).
// Death: Graveyard erases that run's save for good. Story and Endless keep the checkpoint so the night can be retried.
// The player's name lives here (and nowhere else on disk) so Continue knows it; Forget me wipes it. It is never defaulted.
import { createSharedStorage, KEYS } from './storage.js';
import { requirePlayerName } from './name.js';
import { seedToCode, localDateKey, isDateKey } from './seed.js';

export const SAVE_KEY = KEYS.integration;
export const SAVE_SCHEMA = 'gs3d-integration';
export const SAVE_VERSION = 1;
export const MODES = Object.freeze(['story', 'endless', 'graveyard']);
export const LIMITS = Object.freeze({ history: 30, attemptDays: 14, stateBytes: 8192, nights: 5 });

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const num = (v, d = 0, lo = -Infinity, hi = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const str = (v, d = null) => (typeof v === 'string' ? v : d);

export function createEmptySave(now = 0) {
  return {
    schema: SAVE_SCHEMA, version: SAVE_VERSION, createdAt: now, updatedAt: now,
    runs: { story: null, endless: null, graveyard: null },
    graveyard: { deaths: 0, bestNight: 0, history: [], attempts: {} },
    stats: { runsStarted: 0, nightsCompleted: 0, deaths: 0 },
  };
}

/** Migrations: MIGRATIONS[v] upgrades a version-v blob to v+1. v0 = an unversioned blob. */
export const MIGRATIONS = {
  0: (b) => { b.schema = SAVE_SCHEMA; b.version = 1; return b; },
};

function repairState(s) {
  if (s == null) return null;
  try { const j = JSON.stringify(s); if (j.length > LIMITS.stateBytes) return null; return JSON.parse(j); } catch (e) { return null; }
}

function repairRun(mode, r) {
  if (!isObj(r)) return null;
  let name;
  try { name = requirePlayerName(r.name); } catch (e) { return null; }       // a run without a valid name is unusable (no default)
  if (!Number.isInteger(r.seed) || r.seed < 0 || r.seed > 0xffffffff) return null;
  const night = Math.round(num(r.night, 1, 1, LIMITS.nights));
  const cp = isObj(r.checkpoint) ? { night: Math.round(num(r.checkpoint.night, night, 1, LIMITS.nights)), startedAt: num(r.checkpoint.startedAt, 0), meters: isObj(r.checkpoint.meters) ? r.checkpoint.meters : null, state: repairState(r.checkpoint.state) } : null;
  return {
    id: str(r.id, `${mode}-${r.seed}`), mode, seed: r.seed, code: seedToCode(r.seed),
    daily: isDateKey(r.daily) ? r.daily : null, name, year: Math.round(num(r.year, 2005, 2000, 2009)),
    contentSource: r.contentSource === 'procedural' ? 'procedural' : 'authored',
    directorMode: ['off', 'gentle', 'normal'].includes(r.directorMode) ? r.directorMode : 'normal',
    plan: isObj(r.plan) ? repairState(r.plan) : null,
    startedAt: num(r.startedAt, 0), updatedAt: num(r.updatedAt, 0),
    night: cp ? cp.night : night, completed: Array.isArray(r.completed) ? [...new Set(r.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= LIMITS.nights))].sort() : [],
    checkpoint: cp, deaths: Math.round(num(r.deaths, 0, 0, 1e6)),
  };
}

/** Make any parsed value into a valid blob, keeping every valid piece. Returns {data, repaired} where repaired says something was dropped or fixed. */
export function repairSave(raw, now = 0) {
  const out = createEmptySave(now); let repaired = false;
  if (!isObj(raw)) return { data: out, repaired: true };
  out.createdAt = num(raw.createdAt, now); out.updatedAt = num(raw.updatedAt, now);
  const runs = isObj(raw.runs) ? raw.runs : {};
  if (!isObj(raw.runs)) repaired = true;
  for (const m of MODES) { const r = repairRun(m, runs[m]); if (runs[m] != null && !r) repaired = true; out.runs[m] = r; }
  const g = isObj(raw.graveyard) ? raw.graveyard : null; if (!g) repaired = true;
  if (g) {
    out.graveyard.deaths = Math.round(num(g.deaths, 0, 0, 1e6)); out.graveyard.bestNight = Math.round(num(g.bestNight, 0, 0, 1e6));
    out.graveyard.history = (Array.isArray(g.history) ? g.history : []).filter(h => isObj(h) && isDateKey(h.date)).slice(-LIMITS.history).map(h => ({ date: h.date, seed: num(h.seed, 0), code: str(h.code, ''), night: Math.round(num(h.night, 1, 1, 99)), cause: str(h.cause, 'unknown'), at: num(h.at, 0), attempt: Math.round(num(h.attempt, 0, 0, 9999)) || null }));
    if (isObj(g.attempts)) for (const [k, v] of Object.entries(g.attempts)) if (isDateKey(k)) out.graveyard.attempts[k] = Math.round(num(v, 1, 1, 9999));
  }
  const s = isObj(raw.stats) ? raw.stats : {};
  for (const k of Object.keys(out.stats)) out.stats[k] = Math.round(num(s[k], 0, 0, 1e9));
  return { data: out, repaired };
}

export class SaveStore {
  /** @param {{storage?:object, now?:()=>number, key?:string}} o  storage should be the shared adapter (a plain adapter is wrapped) */
  constructor({ storage, now = () => Date.now(), key = SAVE_KEY } = {}) {
    this.storage = createSharedStorage(storage);
    this.now = now; this.key = key;
    this.readOnly = false;          // true when the blob on disk came from a NEWER build: we read nothing, write nothing
    this.lastLoad = { found: false, recovered: false, reason: null };
    this.lastExpired = null;        // { run, today } last Graveyard save discarded at local midnight; cleared on a new Graveyard run
    this.data = createEmptySave(this.now());
    this.load();
  }

  /** (Re)read from storage. Never throws: corrupt JSON -> fresh save (recovered: true); partly bad -> repaired. */
  load() {
    const raw = this.storage.getItem(this.key);
    this.readOnly = false;
    if (raw == null || raw === '') { this.data = createEmptySave(this.now()); this.lastLoad = { found: false, recovered: false, reason: null }; return this.lastLoad; }
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) { this.data = createEmptySave(this.now()); this.lastLoad = { found: false, recovered: true, reason: 'corrupt-json' }; return this.lastLoad; }
    if (!isObj(parsed)) { this.data = createEmptySave(this.now()); this.lastLoad = { found: false, recovered: true, reason: 'not-an-object' }; return this.lastLoad; }
    let v = Number.isInteger(parsed.version) ? parsed.version : 0;
    if (v > SAVE_VERSION) { this.data = createEmptySave(this.now()); this.readOnly = true; this.lastLoad = { found: false, recovered: true, reason: 'newer-version' }; return this.lastLoad; }
    while (v < SAVE_VERSION && MIGRATIONS[v]) { parsed = MIGRATIONS[v](parsed); v = parsed.version; }
    const { data, repaired } = repairSave(parsed, this.now());
    this.data = data;
    this.lastLoad = { found: MODES.some(m => data.runs[m]), recovered: repaired, reason: repaired ? 'repaired' : null };
    return this.lastLoad;
  }

  /** @returns {boolean} false when storage refused the write (quota/private mode) or the blob is from a newer build */
  save() {
    if (this.readOnly) return false;
    this.data.updatedAt = this.now();
    return this.storage.setItem(this.key, JSON.stringify(this.data));
  }

  /** Drop everything in memory WITHOUT writing (Forget me removes the key itself). */
  reset() { this.data = createEmptySave(this.now()); this.readOnly = false; this.lastLoad = { found: false, recovered: false, reason: null }; this.lastExpired = null; }

  // ------------------------------------------------------------ runs
  getRun(mode) { return this.data.runs[mode] || null; }
  todayKey() { return localDateKey(new Date(this.now())); }
  /** A Graveyard save from a previous local day (expired at midnight). */
  isExpired(run = this.getRun('graveyard')) { return !!(run && run.mode === 'graveyard' && run.daily !== this.todayKey()); }
  /**
   * Discard a Graveyard save whose local day has rolled over. Idempotent (a second call returns null).
   * Other modes are left alone. Returns `{ run, today }` when something was discarded.
   */
  expireStaleGraveyard() {
    const run = this.getRun('graveyard');
    if (!this.isExpired(run)) return null;
    const today = this.todayKey();
    this.data.runs.graveyard = null;
    this.lastExpired = { run, today };
    this.save();
    return this.lastExpired;
  }
  hasSave(mode) { if (mode === 'graveyard') this.expireStaleGraveyard(); return !!this.getRun(mode); }
  /** What a Continue button needs: [{mode, night, name, code, daily}] for every mode with a live (non-expired) save. */
  summary() { this.expireStaleGraveyard(); return MODES.filter(m => this.getRun(m)).map(m => { const r = this.getRun(m); return { mode: m, night: r.night, name: r.name, code: r.code, daily: r.daily, startedAt: r.startedAt }; }); }

  /**
   * Begin a run in `mode`, replacing any earlier save in that mode. The name is required (NameError otherwise) and sanitized.
   * @param {{mode:string, name:string, seed:number, daily?:string|null, year?:number, contentSource?:string, directorMode?:string, plan?:object|null}} o
   */
  startRun(o) {
    if (!MODES.includes(o.mode)) throw new RangeError(`unknown mode: ${o.mode}`);
    const name = requirePlayerName(o.name);
    if (!Number.isInteger(o.seed) || o.seed < 0 || o.seed > 0xffffffff) throw new RangeError('seed must be a uint32');
    const t = this.now();
    const run = {
      id: `${o.mode}-${(t % 1e9).toString(36)}-${o.seed.toString(36)}`, mode: o.mode, seed: o.seed, code: seedToCode(o.seed),
      daily: o.mode === 'graveyard' ? (o.daily || localDateKey(new Date(t))) : null, name, year: o.year || 2005,
      contentSource: o.contentSource || (o.mode === 'story' ? 'authored' : 'procedural'), directorMode: o.directorMode || 'normal',
      plan: o.plan ? repairState(o.plan) : null, startedAt: t, updatedAt: t, night: 1, completed: [], checkpoint: null, deaths: 0,
    };
    this.data.runs[o.mode] = run; this.data.stats.runsStarted++;
    if (o.mode === 'graveyard') this.lastExpired = null;
    if (run.daily) this.data.graveyard.attempts[run.daily] = (this.data.graveyard.attempts[run.daily] || 0) + 1;
    this._pruneAttempts();
    this.save();
    return run;
  }

  /** Write the start-of-night checkpoint. `state` is the game's own JSON snapshot (meters, inventory, flags...), capped at 8 KB. */
  checkpointNight(mode, night, { meters = null, state = null } = {}) {
    const run = this.getRun(mode); if (!run) throw new Error(`no ${mode} run to checkpoint`);
    run.night = Math.round(num(night, 1, 1, LIMITS.nights)); run.updatedAt = this.now();
    run.checkpoint = { night: run.night, startedAt: this.now(), meters: isObj(meters) ? { ...meters } : null, state: repairState(state) };
    return this.save();
  }

  /** The night finished alive. The next startNight() writes the next checkpoint (until then Continue still resumes THIS night: no mid-night saves). */
  completeNight(mode, night) {
    const run = this.getRun(mode); if (!run) return false;
    if (!run.completed.includes(night)) { run.completed.push(night); run.completed.sort(); this.data.stats.nightsCompleted++; }
    if (mode === 'graveyard') this.data.graveyard.bestNight = Math.max(this.data.graveyard.bestNight, run.completed.length);
    return this.save();
  }

  /** Resume point for Continue: the start of the checkpoint night. Null if no save (or the Graveyard save expired at local midnight). */
  resume(mode) {
    if (mode === 'graveyard') this.expireStaleGraveyard();
    const run = this.getRun(mode); if (!run) return null;
    const cp = run.checkpoint;
    return { run, night: cp ? cp.night : run.night, meters: cp ? cp.meters : null, state: cp ? cp.state : null };
  }

  /**
   * The player died. Graveyard: permadeath, the run's save is ERASED and a history entry is kept (no name in it).
   * Story/Endless: the checkpoint stays so the night can be retried.
   * @returns {{wiped:boolean, retry:boolean, nightsSurvived:number, attempt:number}}
   * `attempt` is 1-based: for Graveyard, how many New Games were started that local day (this run included);
   * for Story/Endless, how many deaths this run has had (this one included).
   */
  recordDeath(mode, { cause = 'caught', night = null } = {}) {
    const run = this.getRun(mode);
    const nightsSurvived = run ? run.completed.length : 0;
    this.data.stats.deaths++;
    if (!run) { this.save(); return { wiped: false, retry: false, nightsSurvived: 0, attempt: 0 }; }
    if (mode === 'graveyard') {
      const g = this.data.graveyard; g.deaths++; g.bestNight = Math.max(g.bestNight, nightsSurvived);
      const attempt = g.attempts[run.daily] || 1;
      g.history.push({ date: run.daily || localDateKey(new Date(this.now())), seed: run.seed, code: run.code, night: night || run.night, cause: String(cause), at: this.now(), attempt });
      if (g.history.length > LIMITS.history) g.history.splice(0, g.history.length - LIMITS.history);
      this.data.runs.graveyard = null;
      this.save();
      return { wiped: true, retry: false, nightsSurvived, attempt };
    }
    run.deaths++; run.updatedAt = this.now(); this.save();
    return { wiped: false, retry: true, nightsSurvived, attempt: run.deaths };
  }

  /** An ending was reached (survived, fired, ...): the run's save is cleared (Phase 1 did the same with gs3d_save). */
  endRun(mode, ending = null) {
    const run = this.getRun(mode); if (!run) return false;
    if (mode === 'graveyard') this.data.graveyard.bestNight = Math.max(this.data.graveyard.bestNight, run.completed.length);
    this.data.runs[mode] = null; return this.save();
  }

  /** Graveyard facts for a day: how many runs started, and whether a run is live. */
  graveyardStatus(dateKey = localDateKey(new Date(this.now()))) {
    const g = this.data.graveyard, live = this.getRun('graveyard');
    return { date: dateKey, attempts: g.attempts[dateKey] || 0, active: !!(live && live.daily === dateKey), staleActive: !!(live && live.daily !== dateKey), expired: !!(live && live.daily !== dateKey), deaths: g.deaths, bestNight: g.bestNight, diedToday: g.history.some(h => h.date === dateKey) };
  }

  _pruneAttempts() {
    const keys = Object.keys(this.data.graveyard.attempts).sort();
    for (const k of keys.slice(0, Math.max(0, keys.length - LIMITS.attemptDays))) delete this.data.graveyard.attempts[k];
  }
}
