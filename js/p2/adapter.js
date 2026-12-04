/** Adapter contract. game.js implements this; tests use createMockAdapter(). */

export const ADAPTER_METHODS = [
  "getPlayerPos",  // () => { x, z, area? }
  "getNavGrid",    // () => nav grid from chase.buildNavGrid(), or null
  "spawnActor",    // (def) => actorId
  "playAnim",      // (actorId, name) => void
  "emit",          // (event, payload) => void
  "now"            // () => seconds (real time, monotonic)
];

export function assertAdapter(adapter) {
  if (!adapter) throw new Error("adapter is required");
  for (const m of ADAPTER_METHODS) {
    if (typeof adapter[m] !== "function") throw new Error(`adapter missing ${m}()`);
  }
  return adapter;
}

/**
 * In-memory adapter for tests and for bootstrapping before game.js is wired.
 * Optional: getClock() aliases now(); advance(dt) moves the clock.
 */
export function createMockAdapter(opts = {}) {
  let t = opts.now ?? 0;
  let playerPos = { x: -5.2, z: -1.4, area: "counter", ...(opts.playerPos || {}) };
  let navGrid = opts.navGrid ?? null;
  const events = [];
  const actors = new Map();
  let nextId = 1;
  const adapter = {
    getPlayerPos: () => ({ ...playerPos }),
    setPlayerPos: (p) => { playerPos = { ...playerPos, ...p }; },
    getNavGrid: () => navGrid,
    setNavGrid: (g) => { navGrid = g; },
    spawnActor(def) {
      const id = def && def.id ? String(def.id) : `actor-${nextId++}`;
      actors.set(id, { id, anim: "idle", x: 0, z: 0, ...(def || {}) });
      return id;
    },
    playAnim(id, name) {
      const a = actors.get(id);
      if (a) a.anim = name;
    },
    emit(event, payload) { events.push({ event, payload: payload ?? null, t }); },
    now: () => t,
    getClock: () => t,
    advance(dt) { t += dt; },
    events,
    actors,
    drain() { return events.splice(0, events.length); }
  };
  return adapter;
}
