// GRAVE SHIFT integration: Settings -> Forget me.
// Wipes the director, dialogue AND integration keys through the shared adapter, resets every in-memory copy, and keeps ONLY the gore setting
// (dialogue/forget.js rewrites a non-default gore level into a blank director blob; keepGore:false removes it too).
import { forgetMe as dialogueForget, registerForgetKeys } from '../dialogue/forget.js';
import { KEYS, createSharedStorage } from './storage.js';
import { EV } from './events.js';

/** Integration-owned data keys. (Preferences `gs3d_settings` / `gs3d.settings.v1` are kept unless wipeSettings:true.) */
export const INTEGRATION_KEYS = Object.freeze([KEYS.integration, KEYS.genSeed, KEYS.legacySave]);
export const SETTINGS_KEYS = Object.freeze([KEYS.settings, KEYS.settingsV1]);

/** Make a bare dialogue `engine.forgetMe()` also wipe the integration keys. Idempotent; called on import. */
export function registerIntegrationForgetKeys() { return registerForgetKeys(...INTEGRATION_KEYS); }
registerIntegrationForgetKeys();

/**
 * @param {object} o
 * @param {object} [o.storage]   the shared adapter (default: the engine's/store's)
 * @param {object} [o.engine]    dialogue engine (in-memory profile reset, no write-back)
 * @param {object} [o.director]  live GSDirector instance (reset() then key removal)
 * @param {SaveStore} [o.saves]  integration save store (in-memory reset, no write-back)
 * @param {boolean} [o.keepGore=true]
 * @param {boolean} [o.wipeSettings=false]
 * @param {object} [o.bus]       emits gs:forget
 * @returns {{removed:string[], goreLevel:string, directorReset:boolean}}
 */
export function forgetEverything(o = {}) {
  registerIntegrationForgetKeys();
  const storage = createSharedStorage(o.storage || (o.saves && o.saves.storage) || undefined);
  const res = dialogueForget({ storage, engine: o.engine || null, store: o.engine ? undefined : o.dialogueStore, director: o.director || null, keepGore: o.keepGore });
  const removed = [...res.removed];
  for (const k of INTEGRATION_KEYS) { storage.removeItem(k); if (!removed.includes(k)) removed.push(k); }
  if (o.wipeSettings) for (const k of SETTINGS_KEYS) { storage.removeItem(k); removed.push(k); }
  if (o.saves) o.saves.reset();
  const out = { removed, goreLevel: res.goreLevel, directorReset: res.directorReset };
  if (o.bus) o.bus.emit(EV.FORGET, out);
  return out;
}
