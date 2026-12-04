// Seeded NPC life (Imani p2/npc.js, browser-safe). Same PRNG: mulberry32(normSeed(seed) ^ (night * 0x9e3779b9) ^ 0x4c494645).
import { SPOT } from './config.js';

const LIFE_XOR = 0x4c494645;
const NIGHT_GOLDEN = 0x9e3779b9;

export function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
export function normSeed(s) { return typeof s === 'number' ? s >>> 0 : hashSeed(String(s)); }
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function lifeSeed(runSeed, nightNo) {
  return (normSeed(runSeed) ^ (((nightNo | 0) * NIGHT_GOLDEN) >>> 0) ^ LIFE_XOR) >>> 0;
}
export function rngFor(runSeed, nightNo) {
  const f = mulberry32(lifeSeed(runSeed, nightNo));
  return {
    next: f,
    int: (a, b) => a + Math.floor(f() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(f() * arr.length)],
    chance: (p) => f() < p,
    float: (a, b) => a + f() * (b - a)
  };
}

export function resolveSpot(id, spots = SPOT) {
  const m = String(id).match(/^(\w+)(?:\[(\d+)\])?$/);
  if (!m) return null;
  const v = spots[m[1]];
  if (v == null) return null;
  const p = m[2] !== undefined ? (Array.isArray(v) ? v[+m[2]] : undefined) : v;
  if (!Array.isArray(p) || typeof p[0] !== 'number') return null;
  return { id, x: p[0], z: p[1] };
}

// Authored story archetypes → npc-life occupations (generated customers already have traits.occupation).
export const ARCH_OCC = {
  regular: 'miner', trucker: 'trucker', farmer: 'farmer', hippie: 'hippie',
  'kid-in-mask': 'teen', 'mill-worker': 'miner', 'mimic-regular': 'miner',
  mom: 'parent', nurse: 'nurse', oldlady: 'retiree', priest: 'preacher',
  'salesman-from-1952': 'traveler', suit: 'traveler', teen: 'teen',
  'the-gentleman': 'retiree', waitress: 'nurse', worker: 'miner',
  'drowned-woman': 'traveler'
};
export function occupationOf(c) {
  return c.occupation || (c.traits && c.traits.occupation) || ARCH_OCC[c.archetype || c.archetypeId] || '*';
}

export const RESERVED_STALLS = ['carPark', 'carDoor'];
export function isReservedStall(id, data) {
  const ids = (data && data.parking && data.parking.reserved && data.parking.reserved.spotIds) || RESERVED_STALLS;
  return ids.includes(id);
}

function tellsOf(customer) {
  const t = customer.tells || customer.tell || [];
  return Array.isArray(t) ? t : [];
}
function hasNoVehicle(customer) {
  if (customer.noVehicle) return true;
  const types = tellsOf(customer).map(x => x.type || x.id || x);
  return types.some(x => /noRig|noParentCar|camOnly/.test(String(x)));
}
function isChildOrChoir(customer) {
  const occ = occupationOf(customer);
  const arch = customer.archetype || customer.archetypeId || '';
  const age = customer.ageBand || (customer.traits && customer.traits.ageBand) || '';
  return !!(customer.child || customer.childSafe || customer.isChild ||
    arch === 'choir-children' || /choir|child|kid/.test(`${occ} ${arch} ${age} ${customer.name || ''}`));
}
function arrivalMinutes(customer) {
  if (typeof customer.arrivalMinute === 'number') return customer.arrivalMinute;
  if (typeof customer.arrive === 'number') return customer.arrive;
  const t = customer.arrivalTime;
  if (typeof t === 'string' && /^\d{1,2}:\d{2}$/.test(t)) {
    const [h, m] = t.split(':').map(Number);
    return ((h * 60 + m) - 22 * 60 + 24 * 60) % (24 * 60);
  }
  return 0;
}
function after02(customer) { return arrivalMinutes(customer) >= 240; }

function pickWeighted(r, routes) {
  const total = routes.reduce((s, x) => s + (x.weight || 1), 0);
  let n = r.next() * total;
  for (const x of routes) { n -= x.weight || 1; if (n <= 0) return x; }
  return routes[routes.length - 1];
}

export function pickBrowseRoute(customer, r, data) {
  const occ = occupationOf(customer);
  const preferred = data.browseRoutes.filter(rt => (rt.occupations || []).includes(occ));
  const fallback = data.browseRoutes.filter(rt => (rt.occupations || []).includes('*'));
  const pool = preferred.length ? preferred : fallback;
  const route = pickWeighted(r, pool);
  const dwell = route.dwellGameMin || [0.5, 1];
  return { browseRouteId: route.id, waypoints: route.waypoints.slice(), dwellGameMin: r.float(dwell[0], dwell[1]) };
}

export function rollBathroom(customer, r, data) {
  const forced = tellsOf(customer).some(t => (t.type || t) === 'delayed-bathroom');
  const occ = occupationOf(customer);
  const chance = data.bathroom.chanceByOccupation[occ] ?? data.bathroom.defaultChance;
  if (!forced && !r.chance(chance)) return null;
  const dur = forced ? data.bathroom.delayedBathroomDurationGameMin : data.bathroom.durationGameMin;
  return { visited: true, delayed: forced, durationGameMin: r.float(dur[0], dur[1]), waypoints: data.bathroom.waypoints.slice() };
}

export function insertBathroom(waypoints, bathroom, { restroomLocked = false, isRestroomTenant = false } = {}) {
  const pts = waypoints.slice();
  if (!bathroom) return { waypoints: pts, skipped: false };
  if (restroomLocked && !isRestroomTenant) return { waypoints: pts, skipped: true, moodDelta: -1 };
  const counterIdx = pts.findIndex(id => id === 'customer' || id === 'register' || id === 'hatch');
  const insertAt = counterIdx >= 0 ? counterIdx : pts.length;
  pts.splice(insertAt, 0, (bathroom.waypoints && bathroom.waypoints[0]) || 'restroomDoor');
  return { waypoints: pts, skipped: false };
}

function loiterTables(data) {
  return ['smoking', 'phoneCall', 'lotAmbience'].map(id => ({ id, ...data.loiterOutside[id] }));
}

export function rollLoiter(customer, r, data) {
  if (isChildOrChoir(customer)) return null;
  const occ = occupationOf(customer);
  const late = after02(customer);
  for (const t of loiterTables(data)) {
    const occOk = (t.occupations || []).includes(occ) || (t.occupations || []).includes('*');
    if (!occOk) continue;
    if (!r.chance(t.chance)) continue;
    let wps = t.waypoints.slice();
    if (late) {
      const isolated = new Set(data.parking.isolated || []);
      if (t.after02Prefer) wps = t.after02Prefer.slice();
      else wps = wps.filter(id => !isolated.has(id));
      if (!wps.length) wps = t.waypoints.slice();
    }
    const spot = r.pick(wps);
    if (late && (data.parking.isolated || []).includes(spot) && !r.chance(0.5)) continue;
    const dur = t.durationGameMin || [1, 2];
    const rec = { kind: t.id, spot, durationGameMin: r.float(dur[0], dur[1]), phase: r.chance(0.5) ? 'arrival' : 'exit' };
    if (t.id === 'phoneCall' && t.signal && t.signal[spot]) {
      rec.signal = t.signal[spot];
      rec.connected = r.chance(t.signal[spot].connectChance);
    }
    return rec;
  }
  return null;
}

export function rollParking(customer, r, data) {
  if (hasNoVehicle(customer)) return { needGas: false, parkingSpot: null, parkingKind: 'none', walkFrom: 'footStart' };
  const occ = occupationOf(customer);
  const needGas = r.chance(data.parking.needGasChanceByOccupation[occ] ?? data.parking.defaultNeedGasChance);
  const lateOrSour = after02(customer) || (customer.mood ?? customer.moodCurrent ?? 0) <= -1;
  const isolated = new Set(data.parking.isolated || []);
  const closest = data.parking.closestToDoor || [];
  const reserved = new Set((data.parking.reserved && data.parking.reserved.spotIds) || RESERVED_STALLS);

  function take(pool, preferClose) {
    let ids = (pool || []).filter(id => !reserved.has(id));
    if (preferClose) {
      const close = ids.filter(id => closest.includes(id));
      const safe = ids.filter(id => !isolated.has(id));
      if (close.length) ids = close;
      else if (safe.length) ids = safe;
    }
    if (!ids.length) return null;
    return r.pick(ids);
  }

  if (needGas) {
    if (occ === 'trucker' && r.chance(0.5)) {
      const truck = take(data.parking.truck.spotIds, lateOrSour);
      if (truck) return { needGas: true, parkingSpot: truck, parkingKind: 'truck' };
    }
    if (r.chance(0.85) || occ !== 'trucker') {
      const pump = take(data.parking.pumps.spotIds, lateOrSour);
      if (pump) return { needGas: true, parkingSpot: pump, parkingKind: 'pumps' };
    }
    const truck = take(data.parking.truck.spotIds, lateOrSour);
    if (truck) return { needGas: true, parkingSpot: truck, parkingKind: 'truck' };
    const pump = take(data.parking.pumps.spotIds, lateOrSour);
    return { needGas: true, parkingSpot: pump, parkingKind: 'pumps' };
  }
  if (r.chance(0.9)) {
    const space = take(data.parking.spaces.spotIds, lateOrSour);
    return { needGas: false, parkingSpot: space, parkingKind: 'spaces' };
  }
  const pump = take(data.parking.pumps.spotIds, lateOrSour);
  return { needGas: false, parkingSpot: pump, parkingKind: 'pumps' };
}

export function attachLife(customer, { seed, nightNo, r, data, restroomLocked = false } = {}) {
  if (!data) throw new Error('attachLife needs npc-life data');
  const rng = r || rngFor(seed, nightNo);
  customer.occupation = occupationOf(customer);
  const browse = pickBrowseRoute(customer, rng, data);
  const bathroom = rollBathroom(customer, rng, data);
  const tenant = (customer.archetype || customer.archetypeId) === 'restroom-tenant';
  const inserted = insertBathroom(browse.waypoints, bathroom, { restroomLocked, isRestroomTenant: tenant });
  if (inserted.skipped && bathroom) bathroom.skipped = true;
  const loiter = rollLoiter(customer, rng, data);
  const parking = rollParking(customer, rng, data);
  const life = {
    browseRouteId: browse.browseRouteId,
    waypoints: inserted.waypoints,
    dwellGameMin: browse.dwellGameMin,
    bathroom,
    loiter,
    needGas: parking.needGas,
    parkingSpot: parking.parkingSpot,
    parkingKind: parking.parkingKind,
    walkFrom: parking.walkFrom || null
  };
  customer.life = life;
  return life;
}

export function attachLifeToQueue(queue, { seed, nightNo, data, restroomLocked = false } = {}) {
  const r = rngFor(seed, nightNo);
  for (const c of queue) attachLife(c, { seed, nightNo, r, data, restroomLocked });
  return queue;
}

export function ptsFromIds(ids, spots = SPOT) {
  const out = [];
  for (const id of ids || []) {
    const p = resolveSpot(id, spots);
    if (p) out.push([p.x, p.z, id]);
  }
  return out;
}
