// GRAVE SHIFT dialogue: storage adapters. Anything with getItem/setItem/removeItem works
// (window.localStorage, a test double, a wrapper around IndexedDB that caches synchronously, ...).

/** In-memory Storage-compatible adapter (Node, tests, private-mode browsers). */
export class MemoryStorage {
  constructor(initial = {}) { this._m = new Map(Object.entries(initial)); }
  get length() { return this._m.size; }
  key(i) { return [...this._m.keys()][i] ?? null; }
  getItem(k) { return this._m.has(k) ? this._m.get(k) : null; }
  setItem(k, v) { this._m.set(k, String(v)); }
  removeItem(k) { this._m.delete(k); }
  clear() { this._m.clear(); }
}

/**
 * Return window.localStorage if it exists and is writable, otherwise a MemoryStorage.
 * Never throws (Safari private mode, sandboxed iframes, Node all land on the fallback).
 */
export function detectStorage() {
  try {
    const ls = globalThis.localStorage;
    if (ls && typeof ls.getItem === 'function') {
      const probe = '__gs3d_probe__';
      ls.setItem(probe, '1'); ls.removeItem(probe);
      return ls;
    }
  } catch (e) { /* fall through */ }
  return new MemoryStorage();
}

/** Wrap any adapter so get/set never throw (quota errors are reported, not raised). */
export function safeStorage(adapter = detectStorage()) {
  return {
    raw: adapter,
    get(key) { try { return adapter.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { adapter.setItem(key, value); return true; } catch (e) { return false; } },
    remove(key) { try { adapter.removeItem(key); return true; } catch (e) { return false; } },
  };
}
