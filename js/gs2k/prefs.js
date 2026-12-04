// Preference + small-state storage for the UI, routed through ONE injectable adapter.
//
// In the 3D game, pass Darius's shared adapter:   mountGS2K({ storage: getSharedStorage() })   (integration/storage.js)
// so the UI's options live next to everything else Forget me manages. Any object with getItem/setItem/removeItem works.
// Standalone (demo.html, no integration): falls back to window.localStorage, then to an in-memory store. Never throws.
//
// Where things live (all inside the key Forget me KEEPS):
//   gs3d.settings.v1  (integration KEYS.settingsV1, "NOT wiped by Forget me")
//     { ...whatever else, untouched..., "ui2k": Ui2k }
//
// Ui2k schema (SPEC §2.7c):
//   { v:1, gore:'explicit'|'implied', reducedMotion:boolean, followSystem?:boolean }
// `followSystem:true` means reducedMotion at load is taken from prefers-reduced-motion (the stored boolean is a last-known snapshot).
// The old standalone key `gs2k.settings` `{gore, rm}` (rm: null = follow system) is migrated once, then removed.
// Gore's authoritative copy is the director blob (Forget me keeps it; the build emits gs:settings {gore} at boot).
export const STORAGE_KEY = 'gs3d.settings.v1';
export const UI2K_NS = 'ui2k';
export const UI2K_VERSION = 1;
const KEY = STORAGE_KEY, NS = UI2K_NS, LEGACY = 'gs2k.settings', INTEGRATION_KEY = 'gs3d.integration.v1';

class MemoryStore { constructor() { this.m = new Map(); } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } setItem(k, v) { this.m.set(k, String(v)); } removeItem(k) { this.m.delete(k); } }
function detectLocal() {
  try { const t = '__gs2k_probe'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return localStorage; } catch (_) { return null; }
}
let store = null, kind = 'memory';
function pick(adapter) {
  if (adapter && typeof adapter.getItem === 'function' && typeof adapter.setItem === 'function') { store = adapter; kind = 'shared'; return; }
  const l = detectLocal();
  if (l) { store = l; kind = 'local'; } else { store = new MemoryStore(); kind = 'memory'; }
}
export function setStorage(adapter) { pick(adapter); }
export const storageKind = () => { if (!store) pick(null); return kind; };
export const getStorage = () => { if (!store) pick(null); return store; };

const read = (k) => { try { const v = getStorage().getItem(k); return v == null ? null : JSON.parse(v); } catch (_) { return null; } };
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** System reduced-motion bit. Injectable for tests (`systemReducedMotion`). */
export function prefersReducedMotion(explicit) {
  if (typeof explicit === 'boolean') return explicit;
  try { return !!matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; }
}

/** Defaults: gore Explicit, reducedMotion from prefers-reduced-motion, follow the device. */
export function defaultUi2k(opts = {}) {
  const reducedMotion = prefersReducedMotion(opts.systemReducedMotion ?? opts.reducedMotion);
  return { v: UI2K_VERSION, gore: 'explicit', reducedMotion, followSystem: true };
}

/**
 * Normalize / repair a ui2k blob. Never throws.
 * Invalid or missing input is replaced with defaults (gore explicit, reducedMotion from the system preference).
 * Accepts the current schema and the legacy `{gore, rm}` shape (`rm:null` = follow system).
 * @returns {{v:1, gore:'explicit'|'implied', reducedMotion:boolean, followSystem:boolean, repaired:boolean}}
 */
export function validateUi2k(raw, opts = {}) {
  const sys = prefersReducedMotion(opts.systemReducedMotion);
  const defaults = { v: UI2K_VERSION, gore: 'explicit', reducedMotion: sys, followSystem: true };
  if (!isObj(raw)) return { ...defaults, repaired: true };

  let repaired = false;
  if (raw.v !== UI2K_VERSION) repaired = true;

  const goreOk = own(raw, 'gore') && (raw.gore === 'explicit' || raw.gore === 'implied');
  const gore = goreOk ? raw.gore : 'explicit';
  if (!goreOk) repaired = true;

  // reducedMotion: strict boolean only (don't coerce "true"/1). Legacy field is `rm`.
  const hasNew = own(raw, 'reducedMotion');
  const hasLegacy = own(raw, 'rm');
  const rmCand = hasNew ? raw.reducedMotion : hasLegacy ? raw.rm : undefined;
  const hasRM = typeof rmCand === 'boolean';
  if ((hasNew || hasLegacy) && !hasRM && rmCand !== null) repaired = true;

  // followSystem: explicit field, or legacy rmSource / rm:null, or missing RM → follow the device
  let followSystem, followInferred = false;
  if (own(raw, 'followSystem') && typeof raw.followSystem === 'boolean') followSystem = raw.followSystem;
  else if (own(raw, 'rmSource') && raw.rmSource === 'system') followSystem = true;
  else if (own(raw, 'rmSource') && raw.rmSource === 'user') followSystem = false;
  else if (rmCand === null) followSystem = true;          // legacy {rm:null}
  else if (hasRM) followSystem = false;
  else { followSystem = true; followInferred = true; }    // no usable value
  if (own(raw, 'followSystem') && typeof raw.followSystem !== 'boolean') repaired = true;
  if (followInferred && !hasRM) repaired = true;

  let reducedMotion;
  if (followSystem) reducedMotion = sys;
  else if (hasRM) reducedMotion = rmCand;
  else { reducedMotion = sys; followSystem = true; repaired = true; }

  return { v: UI2K_VERSION, gore, reducedMotion, followSystem, repaired };
}

/** -> validated ui2k. Migrates the legacy standalone key on first call. */
export function loadPrefs(opts) {
  const blob = read(KEY);
  let p = isObj(blob) && blob[NS] != null ? blob[NS] : null;
  if (p == null) {
    let old = read(LEGACY), from = getStorage();
    if (!isObj(old)) { const l = detectLocal(); if (l && l !== from) { try { old = JSON.parse(l.getItem(LEGACY) || 'null'); from = l; } catch (_) { old = null; } } }
    if (isObj(old)) {
      p = validateUi2k(old, opts);
      savePrefs(p, opts); try { from.removeItem(LEGACY); } catch (_) {}
      return p;
    }
  }
  const v = validateUi2k(p, opts);
  if (v.repaired) savePrefs(v, opts);
  return v;
}

/** Merge-writes a validated ui2k and leaves every other field of the blob alone. */
export function savePrefs(p, opts) {
  const v = validateUi2k(p, opts);
  const blob = read(KEY); const out = isObj(blob) ? blob : {};
  out[NS] = { v: v.v, gore: v.gore, reducedMotion: v.reducedMotion, followSystem: v.followSystem };
  try { getStorage().setItem(KEY, JSON.stringify(out)); return true; } catch (_) { return false; }
}

/** Graveyard attempt number for a daily key, from the integration save blob (gs3d.integration.v1 -> graveyard.attempts[date]). */
export function attemptFor(daily) {
  if (!daily) return null;
  const b = read(INTEGRATION_KEY); const n = b && b.graveyard && b.graveyard.attempts && b.graveyard.attempts[daily];
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}
