// GRAVE SHIFT integration: the game session. One object game.js talks to; it owns the shared storage, the bus, the save store,
// the director, the dialogue engine + adapter, and the generated run. The SAME playerName and era year go to GSGen.generateRun and to the engine.
import { createSharedStorage } from './storage.js';
import { createBus } from './bus.js';
import { EV, P2_EVENT_MAP } from './events.js';
import { requirePlayerName, NameError } from './name.js';
import { SaveStore, MODES } from './save.js';
import { dailySeed, localDateKey, parseSeedInput, describeSeed, seedToCode } from './seed.js';
import { createDialogueAdapter } from './dialogue-adapter.js';
import { forgetEverything } from './forget.js';
import { createDialogueEngine } from '../dialogue/index.js';
import { createDirector as p2CreateDirector } from '../p2/director.js';   // canonical director (design/director.js is reference-only fallback)

export const DEFAULT_YEAR = 2005;
const DIRECTOR_MODES = ['off', 'gentle', 'normal'];
const randomSeed = () => { try { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0]; } catch (e) { return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0; } };

/**
 * @param {object} o
 * @param {object} [o.storage]      raw localStorage-like adapter (default: localStorage, else memory). Wrapped ONCE and shared by everything.
 * @param {object} [o.bus]          an existing bus (default: a new one)
 * @param {Function} [o.createDirector]  director factory. Default: p2/director.js `createDirector` (canonical). Pass a function to use your own, or `false` to skip p2 and fall back to `GSDirector`.
 * @param {object} [o.GSDirector]   design/director.js (UMD, `GSDirector.create`) — reference-only fallback when p2 is opted out or unavailable.
 * @param {'p2'|'design'} [o.directorSource]  force 'design' to use GSDirector even though p2 is the default.
 * @param {object} [o.GSGen]        design/generator.js module (browser: window.GSGen). Required for endless and graveyard.
 * @param {object} [o.data]         data/customers3d.json (authored roster for Story)
 * @param {object} [o.monsters]     design/monsters.json (generator + director plan); {monsters, chores} are needed in the browser
 * @param {object} [o.chores]       design/chores.json
 * @param {number} [o.year=2005]    era year 2000-2009: passed to the generator AND the engine
 * @param {'off'|'gentle'|'normal'} [o.directorMode='normal']
 * @param {()=>number} [o.now]      ms clock (injectable)
 * @param {()=>number} [o.random]   uint32 source for fresh seeds (injectable)
 * @param {string} [o.shareBase]    page URL used in share links
 */
export function createGameSession(o = {}) {
  const now = o.now || (() => Date.now());
  const storage = createSharedStorage(o.storage);
  const bus = o.bus || createBus();
  const saves = new SaveStore({ storage, now });
  const useDesign = o.createDirector === false || o.directorSource === 'design';
  const directorFactory = typeof o.createDirector === 'function' ? o.createDirector
    : (!useDesign && p2CreateDirector) ? p2CreateDirector
    : null;
  const directorSource = directorFactory ? 'p2' : (o.GSDirector ? 'design' : null);
  const director = directorFactory ? directorFactory({ storage, now })
    : o.GSDirector ? o.GSDirector.create({ storage, now })
    : null;   // writes through the SAME adapter
  // p2 plan() takes the archetype array; design/director.js plan() takes the monsters object.
  const planInput = () => (directorSource === 'p2' ? (o.monsters && o.monsters.archetypes) : o.monsters);
  const random = o.random || randomSeed;
  const year = o.year || DEFAULT_YEAR;
  const S = { run: null, engine: null, adapter: null, genRun: null, directorMode: DIRECTOR_MODES.includes(o.directorMode) ? o.directorMode : 'normal', gore: o.gore || null, pendingSeed: null, deadKey: null, night: null, lastDeath: null, lastRun: null };

  const err = (code, message, extra = {}) => { bus.emit(EV.NEWGAME_ERROR, { code, message, ...extra }); return new NameError(code, message); };

  function planFor(mode) {
    if (!director || !o.monsters || S.directorMode === 'off') return null;
    try { const p = director.plan(planInput(), null); return { dominant: p.dominant, pressure: p.pressure, archetypeWeights: p.archetypeWeights || {}, flavor: p.flavor || null }; } catch (e) { return null; }
  }

  function build(run) {
    const engine = createDialogueEngine({
      seed: run.seed, data: o.data, storage, playerName: run.name, year: run.year,
      director, directorMode: run.directorMode, gore: S.gore || undefined, now, sheriffName: o.sheriffName,
    });
    let genRun = null;
    if (run.contentSource === 'procedural') {
      if (!o.GSGen) throw new Error('GSGen (design/generator.js) is required for endless and graveyard');
      genRun = o.GSGen.generateRun(run.seed, { monsters: o.monsters, chores: o.chores, director: run.plan || undefined, playerName: run.name, year: run.year });
      engine.useGeneratedRun(genRun);
    }
    S.run = run; S.engine = engine; S.genRun = genRun; S.directorMode = run.directorMode; S.deadKey = null;
    S.adapter = createDialogueAdapter({ engine, bus, director });
    snapshotLastRun(run);
    return S.adapter;
  }

  const announceSeed = (run) => { const d = describeSeed({ seed: run.seed, mode: run.mode, daily: run.daily, nights: run.completed.length || null, base: o.shareBase }); bus.emit(EV.SEED, d); return d; };
  const expiredPayload = (exp) => ({ mode: 'graveyard', daily: exp.run.daily, today: exp.today, night: exp.run.night, seed: exp.run.seed, code: exp.run.code, name: exp.run.name });
  const snapshotLastRun = (run, nights) => {
    if (!run) return null;
    S.lastRun = { seed: run.seed, code: run.code, mode: run.mode, daily: run.daily || null, name: run.name, nights: nights ?? (run.completed ? run.completed.length : 0) };
    return S.lastRun;
  };
  const lastPlayed = () => S.run ? snapshotLastRun(S.run) : S.lastRun;

  const session = {
    bus, storage, saves, director,
    get run() { return S.run; },
    get engine() { return S.engine; },
    /** The dialogue adapter for the current run (null before newGame/continueGame and after Forget me). */
    get dialogue() { return S.adapter; },
    /** The design/generator.js run for endless/graveyard (null for story). */
    get generatedRun() { return S.genRun; },
    get playerName() { return S.run ? S.run.name : null; },
    get directorMode() { return S.directorMode; },
    /** 'p2' (canonical, default), 'design' (reference fallback), or null (dialogue fallback learner only). */
    get directorSource() { return director ? directorSource : null; },

    // ---------------------------------------------------------------- New Game / Continue
    /**
     * @param {{name:string, mode?:string, seed?:string|number, date?:Date|string, gore?:string, directorMode?:string}} p
     * Throws NameError (code 'name-required' | 'name-invalid') for a bad name, after emitting gs:newgame:error. There is no default name.
     */
    newGame(p = {}) {
      let name;
      try { name = requirePlayerName(p.name); } catch (e) { throw err(e.code, e.message); }
      const mode = p.mode || 'story';
      if (!MODES.includes(mode)) throw err('bad-mode', `unknown mode: ${mode}`);
      if (DIRECTOR_MODES.includes(p.directorMode)) S.directorMode = p.directorMode;
      if (p.gore) session.setGore(p.gore);
      let seed, daily = null;
      if (mode === 'graveyard') { daily = typeof p.date === 'string' ? p.date : localDateKey(p.date ? new Date(p.date) : new Date(now())); seed = dailySeed(daily); }   // Graveyard is ALWAYS the daily seed; pending (replay) is left for a later Story/Endless New Game
      else {
        const given = p.seed != null ? p.seed : S.pendingSeed;
        if (given != null && given !== '') { const ps = typeof given === 'object' ? given : parseSeedInput(given, { date: p.date }); if (!ps.ok) throw err('bad-seed', 'That seed code is not valid.', { input: typeof given === 'object' ? given.input ?? given.code ?? null : given }); seed = ps.seed; }
        else seed = random() >>> 0;
        S.pendingSeed = null;   // consumed only when Story/Endless uses it
      }
      const run = saves.startRun({ mode, name, seed, daily, year, directorMode: S.directorMode, contentSource: mode === 'story' ? 'authored' : 'procedural', plan: planFor(mode) });
      const adapter = build(run);
      adapter.startRun({ seed, plan: run.plan, contentSource: run.contentSource });
      bus.emit(EV.RUN_NEW, { mode, seed, code: run.code, daily, name, year, runId: run.id, directorMode: S.directorMode, resumed: false });
      bus.emit(EV.SAVE, { kind: 'run', mode, night: 1, ok: true });
      announceSeed(run);
      return { run, generatedRun: S.genRun, dialogue: adapter };
    },

    /** Continue the saved run in `mode` at the START of its checkpoint night. Returns null (and emits gs:load found:false) when there is none.
     *  A Graveyard save from a previous local day is discarded (expired at midnight) and reported as `{ reason: 'expired' }`. */
    continueGame(mode = null) {
      const lr = saves.lastLoad;
      const expired = saves.expireStaleGraveyard();
      if (expired) bus.emit(EV.RUN_EXPIRED, expiredPayload(expired));
      const m = mode || (MODES.find(x => saves.hasSave(x)) || null);
      const r = m && saves.resume(m);
      const expiredHit = !r && !!saves.lastExpired && (mode === 'graveyard' || !m);
      bus.emit(EV.LOAD, { found: !!r, mode: m || (expiredHit ? 'graveyard' : null), night: r ? r.night : (expiredHit ? saves.lastExpired.run.night : null), recovered: !!lr.recovered, reason: expiredHit ? 'expired' : lr.reason });
      if (!r) return null;
      const adapter = build(r.run);
      adapter.resumeRun();
      bus.emit(EV.RUN_NEW, { mode: m, seed: r.run.seed, code: r.run.code, daily: r.run.daily, name: r.run.name, year: r.run.year, runId: r.run.id, directorMode: r.run.directorMode, resumed: true });
      announceSeed(r.run);
      return { run: r.run, night: r.night, meters: r.meters, state: r.state, generatedRun: S.genRun, dialogue: adapter };
    },

    /** Re-read storage (e.g. another tab saved) and report what Continue can offer. Expired Graveyard saves are discarded and listed on `expired`. */
    peekSaves() {
      const lr = saves.load();
      const expired = saves.expireStaleGraveyard();
      if (expired) bus.emit(EV.RUN_EXPIRED, expiredPayload(expired));
      return { ...lr, saves: saves.summary(), expired: expired ? expiredPayload(expired) : null };
    },

    // ---------------------------------------------------------------- nights
    /** Call when a night begins (also for a retry or a resume). Writes the per-night checkpoint. `state` = your own JSON snapshot (meters, items, flags). */
    startNight(n, { meters = null, state = null, opts = null, resumed = false } = {}) {
      if (!S.run) throw new Error('startNight before newGame/continueGame');
      const mode = S.run.mode;
      const ok = saves.checkpointNight(mode, n, { meters, state });
      const cfg = S.adapter.startNight(n, opts || undefined);
      S.night = n; S.deadKey = null;
      bus.emit(EV.SAVE, { kind: 'night', mode, night: n, ok });
      bus.emit(EV.NIGHT_START, { mode, night: n, resumed, date: cfg.date || null, weather: cfg.weather || null, state, seed: S.run.seed });
      return cfg;
    },
    /** The night finished alive. `last` = it was night 5. */
    endNight({ meters = null, runOver = false, lost = false } = {}) {
      if (!S.run) return;
      const mode = S.run.mode, n = S.night || S.run.night, last = n >= 5;
      S.adapter.endNight({ meters, runOver: runOver || last, lost });
      saves.completeNight(mode, n);
      bus.emit(EV.NIGHT_END, { mode, night: n, meters, last });
    },
    /** An ending was reached (survived|tainted|perfect|fired|dead...). The run's save is cleared. */
    endRun(ending) {
      if (!S.run) return;
      const { mode } = S.run, night = S.night || S.run.night;
      snapshotLastRun(S.run, S.run.completed ? S.run.completed.length : 0);
      S.adapter.endRun(ending); const cleared = saves.endRun(mode, ending);
      bus.emit(EV.RUN_END, { mode, ending, night, saveCleared: cleared });
      bus.emit(EV.SAVE, { kind: 'clear', mode, night, ok: cleared });
      S.run = null; S.adapter = null; S.engine = null;
    },

    // ---------------------------------------------------------------- death
    /**
     * Getting caught is instant death. Graveyard: the run's save is erased. Story/Endless: the checkpoint stays (retry the night).
     * Idempotent per night. `monster` (a customer object) is optional and gives the death line.
     * @returns the gs:death payload
     */
    die({ cause = 'caught', archetypeId = null, actorId = null, monster = null, stats = {} } = {}) {
      if (!S.run) return null;
      const run = S.run, night = S.night || run.night, key = `${run.id}:${night}`;
      if (S.deadKey === key) return S.lastDeath;
      S.deadKey = key;
      let line = null, narration = null;
      if (monster) { try { line = S.adapter.death(monster).text; narration = S.adapter.deathNarration(monster).text; } catch (e) { /* lines are optional */ } }
      const rec = saves.recordDeath(run.mode, { cause, night });
      snapshotLastRun(run, rec.nightsSurvived);
      try { S.adapter.endRun('dead'); } catch (e) { /* ignore */ }
      const attempt = stats.attempt ?? rec.attempt ?? 0;
      const payload = { mode: run.mode, cause, name: run.name, night, stats: { nights: rec.nightsSurvived, seed: run.code, daily: run.daily, ...stats, attempt }, attempt, instant: true, archetypeId, actorId, saveWiped: rec.wiped, retry: rec.retry, line, narration };
      S.lastDeath = payload;
      bus.emit(EV.DEATH, payload);
      bus.emit(EV.SAVE, { kind: 'death', mode: run.mode, night, ok: true });
      if (rec.wiped) { S.run = null; S.adapter = null; S.engine = null; }   // permadeath: nothing to continue or retry
      else { S.adapter = null; /* retry: call continueGame(mode) again, which rebuilds the engine from the checkpoint */ }
      return payload;
    },

    // ---------------------------------------------------------------- Imani's p2 events
    /** Feed one p2 adapter.emit(event, payload). `death` is enriched into gs:death; chase start/end become gs:chase; the rest are renamed (P2_EVENT_MAP). */
    handleP2Event(name, payload = {}) {
      if (name === 'death') return session.die({ cause: payload.cause || 'caught', archetypeId: payload.archetypeId || null, actorId: payload.actorId || null, monster: payload.monster || null });
      if (name === 'chaseStart') return bus.emit('gs:chase', { on: true, ...payload });
      if (name === 'chaseEnd') return bus.emit('gs:chase', { on: false, ...payload });
      return bus.emit(P2_EVENT_MAP[name] || `gs:p2:${name}`, payload);
    },
    /** Pass as the `emit` of Imani's p2 adapter: `emit: gs.p2Emit`. */
    p2Emit(name, payload) { return session.handleP2Event(name, payload); },

    // ---------------------------------------------------------------- settings, seed, forget
    setGore(level) {
      if (level !== 'explicit' && level !== 'implied') throw new RangeError('gore must be explicit or implied');
      S.gore = level;
      if (director) director.setGoreLevel(level);      // persisted in the director blob, which Forget me keeps
      if (S.engine) S.engine.setGoreLevel(level);
      bus.emit(EV.SETTINGS, { gore: level });
      return level;
    },
    setDirectorMode(mode) {
      if (!DIRECTOR_MODES.includes(mode)) throw new RangeError('directorMode must be off, gentle or normal');
      S.directorMode = mode;
      if (S.adapter) S.adapter.setDirectorMode(mode); else bus.emit(EV.SETTINGS, { directorMode: mode });
      return mode;
    },
    /** A ?seed= value from the URL (or a typed code) to use for the next Story/Endless New Game. Graveyard always uses the daily seed. */
    setPendingSeed(input) { const ps = parseSeedInput(input, { date: localDateKey(new Date(now())) }); if (!ps.ok) throw err('bad-seed', 'That seed code is not valid.', { input: input ?? null }); S.pendingSeed = ps; return ps; },
    /** {seed, code, label, shareText, shareUrl, ...} for the current run, or the just-played run after a death/ending. Null if none. */
    seedInfo({ nights = null } = {}) {
      const run = lastPlayed(); if (!run) return null;
      return describeSeed({ seed: run.seed, mode: run.mode, daily: run.daily, nights: nights ?? run.nights ?? null, base: o.shareBase });
    },
    /** The current or just-played run's seed identity (survives Graveyard permadeath so Share/Replay still work). */
    get lastRun() { return lastPlayed(); },
    /** Settings -> Forget me: wipes director + dialogue + integration data (keeps the gore setting unless keepGore:false). */
    forgetMe({ keepGore = true, wipeSettings = false } = {}) {
      const res = forgetEverything({ storage, engine: S.engine, director, saves, keepGore, wipeSettings, bus });
      S.run = null; S.adapter = null; S.engine = null; S.genRun = null; S.pendingSeed = null; S.deadKey = null; S.lastDeath = null; S.lastRun = null;
      return res;
    },

    // ---------------------------------------------------------------- Aaliyah's UI events
    /**
     * Handle `gs:ui-seed`. Actions:
     *   - `share`  (or `{action:'share'}`): emit `gs:seed` with shareText/shareUrl. Does NOT set the pending seed.
     *     Uses `input` if given, otherwise the current or just-played run (so Share still works after a Graveyard death).
     *   - `replay`: set the just-played run's seed as pending for the next Story/Endless New Game, and emit `gs:seed`.
     *     Graveyard's daily seed is fixed, so Replay does **not** start a same-day Graveyard retry. It carries that
     *     seed into Story/Endless (Endless will regenerate the same shift without permadeath). A later Graveyard
     *     New Game still uses today's daily seed and leaves the pending seed in place.
     *   - `set` / omitted: typed or pasted `input` becomes the pending seed (legacy). Invalid input emits `gs:newgame:error {code:'bad-seed', input}`.
     */
    handleUiSeed(d = {}) {
      const action = d.action || 'set';
      const emitSeed = (seed, extra = {}) => {
        const info = { ...describeSeed({ seed, mode: extra.mode || 'endless', daily: extra.daily ?? null, nights: extra.nights ?? null, base: o.shareBase }), ...extra };
        bus.emit(EV.SEED, info);
        return info;
      };
      if (action === 'share') {
        if (d.input != null && String(d.input).trim() !== '') {
          const ps = parseSeedInput(d.input, { date: localDateKey(new Date(now())) });
          if (!ps.ok) throw err('bad-seed', 'That seed code is not valid.', { input: d.input });
          return emitSeed(ps.seed, { mode: 'endless', daily: ps.daily, shared: true });
        }
        const run = lastPlayed();
        if (!run) throw err('bad-seed', 'No seed to share.', { input: d.input ?? null });
        return emitSeed(run.seed, { mode: run.mode, daily: run.daily, nights: run.nights, shared: true });
      }
      if (action === 'replay') {
        const run = lastPlayed();
        if (!run) throw err('bad-seed', 'No shift to replay.', { input: d.input ?? null });
        // Queue for Story/Endless only. Not a Graveyard retry (that mode always uses the daily seed).
        S.pendingSeed = { ok: true, kind: 'replay', seed: run.seed, code: run.code, input: run.code, daily: null };
        return emitSeed(run.seed, { mode: 'endless', daily: null, nights: run.nights, replay: true, from: run.mode });
      }
      const ps = session.setPendingSeed(d.input);
      return emitSeed(ps.seed, { mode: 'endless', daily: ps.daily });
    },
    /** Listen to gs:ui-newgame / gs:ui-settings / gs:ui-forget / gs:ui-seed on the bus (use bridgeWindow(bus) to bring window CustomEvents in). Returns detach(). */
    attachUi() {
      const offs = [];
      offs.push(bus.on('gs:ui-newgame', d => { try { session.newGame({ name: d.name, mode: d.mode, gore: d.gore, seed: d.seed }); } catch (e) { if (!(e instanceof NameError)) throw e; } }));
      offs.push(bus.on('gs:ui-settings', d => { if (d.gore) session.setGore(d.gore); if (d.directorMode) session.setDirectorMode(d.directorMode); }));
      offs.push(bus.on('gs:ui-forget', d => session.forgetMe({ keepGore: !(d && d.keepGore === false) })));
      offs.push(bus.on('gs:ui-seed', d => { try { session.handleUiSeed(d); } catch (e) { if (!(e instanceof NameError)) throw e; } }));
      return () => offs.forEach(f => f());
    },
  };
  return session;
}
