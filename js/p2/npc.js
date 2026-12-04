/** Seeded NPC life: browse routes, bathroom, loiter, parking. Derived PRNG, not the roster stream. */
import { npcLifeData, resolveSpot, spotsData } from "./data.js";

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

export function normSeed(s) {
  return typeof s === "number" ? s >>> 0 : hashSeed(String(s));
}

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

export const RESERVED_STALLS = Object.freeze([...(npcLifeData.parking.reserved.spotIds || ["carPark", "carDoor"])]);

export function isReservedStall(id) {
  return RESERVED_STALLS.includes(id);
}

export function isValidWaypoint(id, spots = spotsData) {
  return !!resolveSpot(id, spots.SPOT || spots);
}

export function expandZone(zoneName, data = npcLifeData) {
  const z = data.zones[zoneName];
  return z ? z.waypoints.slice() : [zoneName];
}

function tellsOf(customer) {
  const t = customer.tells || customer.tell || [];
  return Array.isArray(t) ? t : [];
}

function hasNoVehicle(customer) {
  if (customer.noVehicle) return true;
  const types = tellsOf(customer).map((x) => x.type || x.id || x);
  return types.some((x) => /noRig|noParentCar|camOnly/.test(String(x)));
}

function isChildOrChoir(customer) {
  const occ = customer.occupation || (customer.traits && customer.traits.occupation) || "";
  const arch = customer.archetype || customer.archetypeId || "";
  const age = customer.ageBand || (customer.traits && customer.traits.ageBand) || "";
  return !!(customer.child || customer.childSafe || customer.isChild ||
    arch === "choir-children" || /choir|child|kid/.test(`${occ} ${arch} ${age} ${customer.name || ""}`));
}

function arrivalMinutes(customer) {
  if (typeof customer.arrivalMinute === "number") return customer.arrivalMinute;
  const t = customer.arrivalTime;
  if (typeof t === "string" && /^\d{1,2}:\d{2}$/.test(t)) {
    const [h, m] = t.split(":").map(Number);
    // night clock: 22:00 = 0, 00:00 = 120, 02:00 = 240, 06:00 = 480
    const from22 = ((h * 60 + m) - 22 * 60 + 24 * 60) % (24 * 60);
    return from22;
  }
  return 0;
}

function after02(customer) {
  return arrivalMinutes(customer) >= 240;
}

function pickWeighted(r, routes) {
  const total = routes.reduce((s, x) => s + (x.weight || 1), 0);
  let n = r.next() * total;
  for (const x of routes) {
    n -= x.weight || 1;
    if (n <= 0) return x;
  }
  return routes[routes.length - 1];
}

export function pickBrowseRoute(customer, r, data = npcLifeData) {
  const occ = customer.occupation || (customer.traits && customer.traits.occupation) || "*";
  const preferred = data.browseRoutes.filter((rt) => (rt.occupations || []).includes(occ));
  const fallback = data.browseRoutes.filter((rt) => (rt.occupations || []).includes("*"));
  const pool = preferred.length ? preferred : fallback;
  const route = pickWeighted(r, pool);
  const dwell = route.dwellGameMin || [0.5, 1];
  return {
    browseRouteId: route.id,
    waypoints: route.waypoints.slice(),
    dwellGameMin: r.float(dwell[0], dwell[1])
  };
}

export function rollBathroom(customer, r, data = npcLifeData) {
  const forced = tellsOf(customer).some((t) => (t.type || t) === "delayed-bathroom");
  const occ = customer.occupation || (customer.traits && customer.traits.occupation) || "";
  const chance = data.bathroom.chanceByOccupation[occ] ?? data.bathroom.defaultChance;
  if (!forced && !r.chance(chance)) return null;
  const dur = forced ? data.bathroom.delayedBathroomDurationGameMin : data.bathroom.durationGameMin;
  return {
    visited: true,
    delayed: forced,
    durationGameMin: r.float(dur[0], dur[1]),
    waypoints: data.bathroom.waypoints.slice()
  };
}

export function insertBathroom(waypoints, bathroom, { restroomLocked = false, isRestroomTenant = false } = {}) {
  const pts = waypoints.slice();
  if (!bathroom) return { waypoints: pts, skipped: false };
  if (restroomLocked && !isRestroomTenant) return { waypoints: pts, skipped: true, moodDelta: -1 };
  const counterIdx = pts.findIndex((id) => id === "customer" || id === "register" || id === "hatch");
  const insertAt = counterIdx >= 0 ? counterIdx : pts.length;
  const rest = (bathroom.waypoints && bathroom.waypoints[0]) || "restroomDoor";
  pts.splice(insertAt, 0, rest);
  return { waypoints: pts, skipped: false };
}

function loiterTables(data) {
  return ["smoking", "phoneCall", "lotAmbience"].map((id) => ({ id, ...data.loiterOutside[id] }));
}

export function rollLoiter(customer, r, data = npcLifeData) {
  if (isChildOrChoir(customer)) return null;
  const occ = customer.occupation || (customer.traits && customer.traits.occupation) || "*";
  const late = after02(customer);
  const tables = loiterTables(data);
  // at most one beat; try in this order but each is independent — first success wins
  for (const t of tables) {
    const occOk = (t.occupations || []).includes(occ) || (t.occupations || []).includes("*");
    if (!occOk) continue;
    if (!r.chance(t.chance)) continue;
    let wps = t.waypoints.slice();
    if (late) {
      const isolated = new Set(data.parking.isolated || []);
      if (t.after02Prefer) wps = t.after02Prefer.slice();
      else wps = wps.filter((id) => !isolated.has(id));
      if (!wps.length) wps = t.waypoints.slice();
    }
    const spot = r.pick(wps);
    // after 02:00, isolated spots have their chance halved — already filtered prefer; if we still picked isolated, 50% drop
    if (late && (data.parking.isolated || []).includes(spot) && !r.chance(0.5)) continue;
    const dur = t.durationGameMin || [1, 2];
    const phase = r.chance(0.5) ? "arrival" : "exit";
    const rec = {
      kind: t.id,
      spot,
      durationGameMin: r.float(dur[0], dur[1]),
      phase
    };
    if (t.id === "phoneCall" && t.signal && t.signal[spot]) {
      rec.signal = t.signal[spot];
      rec.connected = r.chance(t.signal[spot].connectChance);
    }
    return rec;
  }
  return null;
}

export function rollParking(customer, r, data = npcLifeData) {
  if (hasNoVehicle(customer)) {
    return { needGas: false, parkingSpot: null, parkingKind: "none", walkFrom: "footStart" };
  }
  const occ = customer.occupation || (customer.traits && customer.traits.occupation) || "";
  const needGas = r.chance(data.parking.needGasChanceByOccupation[occ] ?? data.parking.defaultNeedGasChance);
  const lateOrSour = after02(customer) || (customer.mood ?? customer.moodCurrent ?? 0) <= -1;
  const isolated = new Set(data.parking.isolated || []);
  const closest = data.parking.closestToDoor || [];
  const reserved = new Set(RESERVED_STALLS);

  function take(pool, preferClose) {
    let ids = pool.filter((id) => !reserved.has(id));
    if (preferClose) {
      const close = ids.filter((id) => closest.includes(id));
      const safe = ids.filter((id) => !isolated.has(id));
      if (close.length) ids = close;
      else if (safe.length) ids = safe;
    }
    if (!ids.length) return null;
    return r.pick(ids);
  }

  if (needGas) {
    if (occ === "trucker" && r.chance(0.5)) {
      const truck = take(data.parking.truck.spotIds, lateOrSour);
      if (truck) return { needGas: true, parkingSpot: truck, parkingKind: "truck" };
    }
    // 85% a pump stall; 15% still need gas but... design says 85% a pump stall. Truckers already split.
    if (r.chance(0.85) || occ !== "trucker") {
      const pump = take(data.parking.pumps.spotIds, lateOrSour);
      if (pump) return { needGas: true, parkingSpot: pump, parkingKind: "pumps" };
    }
    const truck = take(data.parking.truck.spotIds, lateOrSour);
    if (truck) return { needGas: true, parkingSpot: truck, parkingKind: "truck" };
    const pump = take(data.parking.pumps.spotIds, lateOrSour);
    return { needGas: true, parkingSpot: pump, parkingKind: "pumps" };
  }

  // store-only: 90% a parking space, 10% stop at a pump and don't buy gas
  if (r.chance(0.9)) {
    const space = take(data.parking.spaces.spotIds, lateOrSour);
    return { needGas: false, parkingSpot: space, parkingKind: "spaces" };
  }
  const pump = take(data.parking.pumps.spotIds, lateOrSour);
  return { needGas: false, parkingSpot: pump, parkingKind: "pumps" };
}

export function attachLife(customer, { seed, nightNo, r, data = npcLifeData, restroomLocked = false } = {}) {
  const rng = r || rngFor(seed, nightNo);
  const browse = pickBrowseRoute(customer, rng, data);
  const bathroom = rollBathroom(customer, rng, data);
  const tenant = (customer.archetype || customer.archetypeId) === "restroom-tenant";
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

export function attachLifeToRun(run, opts = {}) {
  const seed = opts.seed ?? run.seed;
  for (const night of run.nights || []) {
    const n = night.night || night.n || night.nightNo;
    const r = rngFor(seed, n);
    for (const c of night.customers || night.roster || []) attachLife(c, { seed, nightNo: n, r, ...opts });
  }
  return run;
}

export function assertLifeWaypoints(life, spots = spotsData) {
  const ids = [...(life.waypoints || [])];
  if (life.bathroom && life.bathroom.waypoints) ids.push(...life.bathroom.waypoints);
  if (life.loiter && life.loiter.spot) ids.push(life.loiter.spot);
  if (life.parkingSpot) ids.push(life.parkingSpot);
  if (life.walkFrom) ids.push(life.walkFrom);
  const bad = ids.filter((id) => !isValidWaypoint(id, spots) && id !== "footStart");
  // footStart may or may not be in spots; if missing, still OK as a named walk-in
  const missingSpots = ids.filter((id) => {
    if (id === "footStart" && !resolveSpot(id, spots.SPOT || spots)) return false;
    return !isValidWaypoint(id, spots);
  });
  if (life.parkingSpot && isReservedStall(life.parkingSpot)) {
    missingSpots.push(`RESERVED:${life.parkingSpot}`);
  }
  return missingSpots;
}
