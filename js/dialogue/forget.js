// Settings -> Forget me. Wipes BOTH learned-pattern stores: gs3d.dialogue.v1 (this engine) and gs3d.director.v1 (Imani's director).
// Everything else (saves, settings, seeds) is left alone. Decision #4 / director.md: Forget me keeps the gore setting, so by default
// a non-default gore level is carried over (see keepGore); pass keepGore:false to remove the director key outright.
import { PROFILE_KEY, LEGACY_KEYS, createEmptyProfile } from './save.js';
import { DIRECTOR_KEY } from './director-bridge.js';
import { safeStorage, detectStorage } from './storage.js';

/** The two keys Forget me wipes. */
export const FORGET_KEYS = [PROFILE_KEY, DIRECTOR_KEY];

/** Let another layer (Phase 2 integration: saves, daily-seed history, ...) add its own keys so a bare engine.forgetMe() wipes them too. Idempotent. */
export function registerForgetKeys(...keys) {
  for (const k of keys.flat()) if (typeof k === 'string' && k && !FORGET_KEYS.includes(k)) FORGET_KEYS.push(k);
  return FORGET_KEYS;
}

/**
 * @param {object} [o]
 * @param {Storage} [o.storage]      localStorage-like adapter (default: the engine's/store's adapter, else localStorage/memory)
 * @param {DialogueEngine} [o.engine]  resets its in-memory profile too (no stale memory is written back on the next save)
 * @param {ProfileStore} [o.store]   a dialogue store to reset (when no engine)
 * @param {object} [o.director]      a live design/director.js instance: director.reset() is called first, then its key is removed
 * @param {boolean} [o.keepGore=true]  keep a non-default ('implied') gore setting (director.md: Forget me keeps the gore setting)
 * @returns {{removed: string[], goreLevel: 'explicit'|'implied', directorReset: boolean}}
 */
export function forgetMe(o = {}) {
  const store = o.store || (o.engine && o.engine.store) || null;
  const st = o.storage ? safeStorage(o.storage) : store ? store.storage : safeStorage(detectStorage());
  // read the gore setting BEFORE wiping
  let gore = 'explicit';
  try { if (o.director && typeof o.director.goreLevel === 'function') gore = o.director.goreLevel(); else { const b = JSON.parse(st.get(DIRECTOR_KEY) || 'null'); if (b && b.goreLevel === 'implied') gore = 'implied'; } } catch (e) { /* default */ }
  let directorReset = false;
  if (o.director && typeof o.director.reset === 'function') { try { o.director.reset(); directorReset = true; } catch (e) { /* key is removed below anyway */ } }
  const removed = [];
  for (const k of [...FORGET_KEYS, ...LEGACY_KEYS]) { st.remove(k); removed.push(k); }
  // the dialogue profile lives in memory too: replace it WITHOUT saving, so the key stays absent until new play happens
  if (store) { store.profile = createEmptyProfile(store.now()); if (o.engine) o.engine.memory.profile = store.profile; }
  if (gore === 'implied' && o.keepGore !== false) {
    st.set(DIRECTOR_KEY, JSON.stringify({ v: 1, runs: 0, nights: 0, lastLoss: null, updated: 0, profile: {}, history: [], goreLevel: 'implied' }));
  }
  return { removed, goreLevel: gore, directorReset };
}
