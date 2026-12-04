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

export const DEFAULT_YEAR = 2005;
const DIRECTOR_MODES = ['off', 'gentle', 'normal'];
const randomSeed = () => { try { const a = new Uint32Array(1); globalThis.crypto.getRandomValues(a); return a[0]; } catch (e) { return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0; } };

/**
 * @param {object} o
 * @param {object} [o.storage]      raw localStorage-like adapter (default: localStorage, else memory). Wrapped ONCE and shared by everything.
 * @param {object} [o.bus]          an existing bus (default: a new one)
 * @param {object} [o.GSDirector]   design/director.js module (browser: window.GSDirector). Optional: without it the dialogue fallback learner is used.
 * @param {Function} [o.createDirector]  alternative: Imani's ESM director (p2/director.js `createDirector`), called as createDirector({storage, now}).
 *                                   Same interface; its plan() takes the archetype ARRAY while design/director.js takes the monsters object (handled here).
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
  const director = o.createDirector ? o.createDirector({ storage, now }) : o.GSDirector ? o.GSDirector.create({ storage, now }) : null;   // the director writes through the SAME adapter
  const planInput = () => (o.createDirector ? (o.monsters && o.monsters.archetypes) : o.monsters);
  const random = o.random || randomSeed;
  const year = o.year || DEFAULT_YEAR;
  const S = { run: null, engine: null, adapter: null, genRun: null, directorMode: DIRECTOR_MODES.includes(o.directorMode) ? o.directorMode : 'normal', gore: o.gore || null, pendingSeed: null, deadKey: null, night: null, lastDeath: null };

  const err = (code, message) => { bus.emit(EV.NEWGAME_ERROR, { code, message }); return new NameError(code, message); };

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
    return S.adapter;
  }

  const announceSeed = (run) => { const d = describeSeed({ seed: run.seed, mode: run.mode, daily: run.daily, nights: run.completed.length || null, base: o.shareBase }); bus.emit(EV.SEED, d); return d; };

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
      if (mode === 'graveyard') { daily = typeof p.date === 'string' ? p.date : localDateKey(p.date ? new Date(p.date) : new Date(now())); seed = dailySeed(daily); }   // Graveyard is ALWAYS the daily seed
      else {
        const given = p.seed != null ? p.seed : S.pendingSeed;
        if (given != null && given !== '') { const ps = typeof given === 'object' ? given : parseSeedInput(given, { date: p.date }); if (!ps.ok) throw err('bad-seed', 'That seed code is not valid.'); seed = ps.seed; }
        else seed = random() >>> 0;
      }
      S.pendingSeed = null;
      const run = saves.startRun({ mode, name, seed, daily, year, directorMode: S.directorMode, contentSource: mode === 'story' ? 'authored' : 'procedural', plan: planFor(mode) });
      const adapter = build(run);
      adapter.startRun({ seed, plan: run.plan, contentSource: run.contentSource });
      bus.emit(EV.RUN_NEW, { mode, seed, code: run.code, daily, name, year, runId: run.id, directorMode: S.directorMode, resumed: false });
      bus.emit(EV.SAVE, { kind: 'run', mode, night: 1, ok: true });
      announceSeed(run);
      return { run, generatedRun: S.genRun, dialogue: adapter };
    },

    /** Continue the saved run in `mode` at the START of its checkpoint night. Returns null (and emits gs:load found:false) when there is none. */
    continueGame(mode = null) {
      const lr = saves.lastLoad;
      const m = mode || (MODES.find(x => saves.hasSave(x)) || null);
      const r = m && saves.resume(m);
      bus.emit(EV.LOAD, { found: !!r, mode: m, night: r ? r.night : null, recovered: !!lr.recovered, reason: lr.reason });
      if (!r) return null;
      const adapter = build(r.run);
      adapter.resumeRun();
      bus.emit(EV.RUN_NEW, { mode: m, seed: r.run.seed, code: r.run.code, daily: r.run.daily, name: r.run.name, year: r.run.year, runId: r.run.id, directorMode: r.run.directorMode, resumed: true });
      announceSeed(r.run);
      return { run: r.run, night: r.night, meters: r.meters, state: r.state, generatedRun: S.genRun, dialogue: adapter };
    },

    /** Re-read storage (e.g. another tab saved) and report what Continue can offer. */
    peekSaves() { const lr = saves.load(); return { ...lr, saves: saves.summary() }; },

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
      try { S.adapter.endRun('dead'); } catch (e) { /* ignore */ }
      const payload = { mode: run.mode, cause, name: run.name, night, stats: { nights: rec.nightsSurvived, seed: run.code, daily: run.daily, ...stats }, instant: true, archetypeId, actorId, saveWiped: rec.wiped, retry: rec.retry, line, narration };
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
    setPendingSeed(input) { const ps = parseSeedInput(input, { date: localDateKey(new Date(now())) }); if (!ps.ok) throw err('bad-seed', 'That seed code is not valid.'); S.pendingSeed = ps; return ps; },
    /** {seed, code, label, shareText, shareUrl, ...} for the current run; null without one. */
    seedInfo({ nights = null } = {}) { return S.run ? describeSeed({ seed: S.run.seed, mode: S.run.mode, daily: S.run.daily, nights: nights ?? (S.run.completed.length || null), base: o.shareBase }) : null; },
    /** Settings -> Forget me: wipes director + dialogue + integration data (keeps the gore setting unless keepGore:false). */
    forgetMe({ keepGore = true, wipeSettings = false } = {}) {
      const res = forgetEverything({ storage, engine: S.engine, director, saves, keepGore, wipeSettings, bus });
      S.run = null; S.adapter = null; S.engine = null; S.genRun = null; S.pendingSeed = null; S.deadKey = null; S.lastDeath = null;
      return res;
    },

    // ---------------------------------------------------------------- Aaliyah's UI events
    /** Listen to gs:ui-newgame / gs:ui-settings / gs:ui-forget / gs:ui-seed on the bus (use bridgeWindow(bus) to bring window CustomEvents in). Returns detach(). */
    attachUi() {
      const offs = [];
      offs.push(bus.on('gs:ui-newgame', d => { try { session.newGame({ name: d.name, mode: d.mode, gore: d.gore, seed: d.seed }); } catch (e) { if (!(e instanceof NameError)) throw e; } }));
      offs.push(bus.on('gs:ui-settings', d => { if (d.gore) session.setGore(d.gore); if (d.directorMode) session.setDirectorMode(d.directorMode); }));
      offs.push(bus.on('gs:ui-forget', d => session.forgetMe({ keepGore: !(d && d.keepGore === false) })));
      offs.push(bus.on('gs:ui-seed', d => { try { const ps = session.setPendingSeed(d.input); bus.emit(EV.SEED, { ...describeSeed({ seed: ps.seed, mode: 'endless', daily: ps.daily, base: o.shareBase }) }); } catch (e) { if (!(e instanceof NameError)) throw e; } }));
      return () => offs.forEach(f => f());
    },
  };
  return session;
}
