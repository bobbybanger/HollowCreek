// GRAVE SHIFT integration: tiny pub/sub for the gs:* events (see EVENTS.md).
// - on('gs:night:start', fn)  exact type;  on('gs:night:*', fn)  prefix wildcard;  on('*', fn) / onAny(fn)  everything.
// - Handlers get (payload, type). A throwing handler never breaks the emitter or the other handlers (it goes to onError / bus.errors).
// - bridgeWindow() mirrors the bus to window CustomEvents (Aaliyah's ui-p2 listens with `e.detail`) and brings gs:ui-* back in.

export function createBus({ onError = null, keepLog = 0 } = {}) {
  const exact = new Map();     // type -> Set<fn>
  const prefix = new Map();    // 'gs:night:' -> Set<fn>
  const any = new Set();
  const errors = [];
  const log = [];
  const set = (m, k) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); return s; };
  const bus = {
    errors,
    log,
    on(type, fn) {
      if (typeof fn !== 'function') throw new TypeError('handler must be a function');
      if (type === '*') any.add(fn);
      else if (type.endsWith('*')) set(prefix, type.slice(0, -1)).add(fn);
      else set(exact, type).add(fn);
      return () => bus.off(type, fn);
    },
    off(type, fn) {
      if (type === '*') return any.delete(fn);
      if (type.endsWith('*')) { const s = prefix.get(type.slice(0, -1)); return s ? s.delete(fn) : false; }
      const s = exact.get(type); return s ? s.delete(fn) : false;
    },
    once(type, fn) { const off = bus.on(type, (p, t) => { off(); fn(p, t); }); return off; },
    onAny(fn) { return bus.on('*', fn); },
    /** Returns the number of handlers called. */
    emit(type, payload = {}, meta = null) {
      if (keepLog) { log.push({ type, payload }); if (log.length > keepLog) log.shift(); }
      const hs = [...(exact.get(type) || [])];
      for (const [p, s] of prefix) if (type.startsWith(p)) hs.push(...s);
      hs.push(...any);
      let n = 0;
      for (const h of hs) {
        try { h(payload, type, meta); n++; } catch (e) { errors.push({ type, error: e }); if (onError) { try { onError(e, type, payload); } catch (e2) { /* ignore */ } } }
      }
      return n;
    },
    clear() { exact.clear(); prefix.clear(); any.clear(); },
    /** (event, payload) => void, the shape Imani's p2 adapter.emit() expects. */
    emitter() { return (type, payload) => bus.emit(type, payload); },
  };
  return bus;
}

/**
 * Mirror the bus to `win` (window or any EventTarget with dispatchEvent). Out: every bus event becomes `new CustomEvent(type, {detail: payload})`.
 * In: window events whose type matches `inbound` (default 'gs:ui-' prefix) are re-emitted on the bus, without echoing back out.
 * Returns an unbridge() function.
 */
export function bridgeWindow(bus, win = globalThis.window, { inbound = ['gs:ui-'], CustomEventCtor = globalThis.CustomEvent } = {}) {
  if (!win || typeof win.dispatchEvent !== 'function' || !CustomEventCtor) return () => {};
  let echo = false;
  const offAny = bus.onAny((payload, type, meta) => {
    if (meta && meta.fromWindow) return;
    echo = true;
    try { win.dispatchEvent(new CustomEventCtor(type, { detail: payload })); } finally { echo = false; }
  });
  const listeners = [];
  for (const type of UI_EVENT_TYPES) {
    if (!inbound.some(p => type.startsWith(p))) continue;
    const fn = e => { if (!echo) bus.emit(type, (e && e.detail) || {}, { fromWindow: true }); };
    win.addEventListener(type, fn); listeners.push([type, fn]);
  }
  return () => { offAny(); for (const [t, f] of listeners) win.removeEventListener(t, f); };
}

/** gs:ui-* events Aaliyah's ui-p2/js/events.js emits (UI -> game). Kept in sync with EVENTS.md. */
export const UI_EVENT_TYPES = [
  'gs:ui-newgame', 'gs:ui-settings', 'gs:ui-run', 'gs:ui-leave', 'gs:ui-breath', 'gs:ui-tool', 'gs:ui-call', 'gs:ui-hangup',
  'gs:ui-phone', 'gs:ui-clipboard', 'gs:ui-chore-track', 'gs:ui-back', 'gs:ui-death',
  'gs:ui-forget', 'gs:ui-seed',   // NEW (proposed in EVENTS.md): Forget me button, seed entry/share
];
