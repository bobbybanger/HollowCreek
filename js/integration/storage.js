// GRAVE SHIFT integration: the ONE shared storage adapter.
//
// The director (design/director.js, `GSDirector.create({ storage })`), the dialogue engine (`createDialogueEngine({ storage })`) and the
// integration save system all read and write through the same adapter instance, so Forget me, tests and quota handling live in one place.
// It is localStorage-shaped (getItem / setItem / removeItem / key / length / clear), never throws, and remembers the last failure.
import { detectStorage, MemoryStorage } from '../dialogue/storage.js';

export { MemoryStorage };

/** Every localStorage key this project owns (see SCHEMA.md in dialogue/ and README.md here). */
export const KEYS = Object.freeze({
  director: 'gs3d.director.v1',          // Imani's director (design/director.js)
  dialogue: 'gs3d.dialogue.v1',          // dialogue profile
  integration: 'gs3d.integration.v1',    // this layer: per-night saves, Graveyard history
  genSeed: 'gs3d.overhaul.seed.v1',      // design/generator.js storeSeed(); wiped by Forget me (it is run state)
  legacySave: 'gs3d_save',               // Phase 1 game.js save; superseded by the integration key, wiped by Forget me
  settings: 'gs3d_settings',             // config.js settings (preferences): NOT wiped by Forget me
  settingsV1: 'gs3d.settings.v1',        // director.SETTINGS_KEY: NOT wiped by Forget me
});

/** Wrap anything with getItem/setItem/removeItem (or nothing: localStorage, else memory) into the shared adapter. */
export function createSharedStorage(base) {
  if (base && base.__gsShared) return base;
  const inner = base || detectStorage();
  const adapter = {
    __gsShared: true,
    raw: inner,
    lastError: null,
    get length() { try { return typeof inner.length === 'number' ? inner.length : 0; } catch (e) { return 0; } },
    key(i) { try { return typeof inner.key === 'function' ? inner.key(i) : null; } catch (e) { return null; } },
    getItem(k) { try { const v = inner.getItem(k); return v === undefined ? null : v; } catch (e) { adapter.lastError = e; return null; } },
    setItem(k, v) { try { inner.setItem(k, String(v)); return true; } catch (e) { adapter.lastError = e; return false; } },   // quota / private mode: reported, never raised
    removeItem(k) { try { inner.removeItem(k); return true; } catch (e) { adapter.lastError = e; return false; } },
    clear() { try { inner.clear && inner.clear(); } catch (e) { adapter.lastError = e; } },
    /** Our keys that currently hold data (handy for Forget me checks and tests). */
    ownedKeys() { return Object.values(KEYS).filter(k => adapter.getItem(k) != null); },
  };
  return adapter;
}

let _shared = null;
/** Process-wide singleton for game.js (`getSharedStorage()` everywhere). Tests pass their own adapter instead. */
export function getSharedStorage() { return _shared || (_shared = createSharedStorage()); }
export function setSharedStorage(adapter) { _shared = adapter ? createSharedStorage(adapter) : null; return _shared; }
