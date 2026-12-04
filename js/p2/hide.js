/** Hide spots: counter 30 s, closet 60 s, cooler 45 s. Leave is a tap unless a monster is within 6 m (then a hold). */
import { assertAdapter } from "./adapter.js";
import { fairness as FAIR, spotsData, dist, resolveSpot } from "./data.js";

export const MONSTER_LEAVE_RADIUS_M = 6;
export const SANITY_INTERVAL_SEC = 20;
export const USES_BEFORE_CHECKED = 2;

export const HIDE_SPOTS = Object.freeze(
  FAIR.hideSpots.map((h) => Object.freeze({ id: h.id, spot: h.spot, maxSec: h.maxSec }))
);

export function hideSpotById(id) {
  return HIDE_SPOTS.find((h) => h.id === id || h.spot === id) || null;
}

export function monsterWithin(pos, monsters, radius = MONSTER_LEAVE_RADIUS_M) {
  for (const m of monsters || []) {
    const p = m.pos || m;
    if (p && typeof p.x === "number" && dist(pos, p) <= radius) {
      return m;
    }
  }
  return null;
}

export function createHide(adapter, opts = {}) {
  assertAdapter(adapter);
  const spots = opts.spots || spotsData;
  const uses = Object.fromEntries(HIDE_SPOTS.map((h) => [h.id, 0]));
  const compromised = new Set();
  let session = null; // { id, spot, enteredAt, maxSec, hiddenSec, sanityAcc }

  function posFor(h) {
    return resolveSpot(h.spot, spots.SPOT || spots) || adapter.getPlayerPos();
  }

  function enter(spotId) {
    if (session) return { ok: false, reason: "already-hidden" };
    const h = hideSpotById(spotId);
    if (!h) return { ok: false, reason: "unknown-spot" };
    const now = adapter.now();
    uses[h.id] += 1;
    if (uses[h.id] >= USES_BEFORE_CHECKED && !compromised.has(h.id)) {
      compromised.add(h.id);
      adapter.emit("hideSpotCompromised", { spotId: h.id, uses: uses[h.id] });
    }
    session = {
      id: h.id,
      spot: h.spot,
      enteredAt: now,
      maxSec: h.maxSec,
      hiddenSec: 0,
      sanityAcc: 0,
      compromised: compromised.has(h.id)
    };
    if (adapter.setPlayerPos) adapter.setPlayerPos(posFor(h));
    adapter.emit("hideEnter", { spotId: h.id, spot: h.spot, maxSec: h.maxSec, uses: uses[h.id], compromised: session.compromised });
    return { ok: true, ...session };
  }

  function leave(opts2 = {}) {
    if (!session) return { ok: false, reason: "not-hidden" };
    const hold = !!opts2.hold;
    const near = monsterWithin(adapter.getPlayerPos(), opts2.monsters || opts.monsters);
    if (near && !hold) {
      adapter.emit("hideBlocked", {
        spotId: session.id,
        reason: "monster-near",
        radiusM: MONSTER_LEAVE_RADIUS_M,
        actorId: near.id
      });
      return { ok: false, reason: "hold-required", actorId: near.id };
    }
    const rec = session;
    session = null;
    adapter.emit("hideLeave", { spotId: rec.id, hiddenSec: rec.hiddenSec, forced: !!opts2.forced, reason: opts2.reason || "leave" });
    return { ok: true, ...rec };
  }

  function tick(dt, world = {}) {
    if (!session) return null;
    session.hiddenSec += dt;
    session.sanityAcc += dt;
    while (session.sanityAcc >= SANITY_INTERVAL_SEC) {
      session.sanityAcc -= SANITY_INTERVAL_SEC;
      adapter.emit("sanityDelta", { amount: -1, reason: "hidden", spotId: session.id });
    }
    if (session.hiddenSec >= session.maxSec) {
      return leave({ hold: true, forced: true, reason: "timeout", monsters: world.monsters });
    }
    return session;
  }

  return {
    enter, leave, tick,
    hideSpotById, monsterWithin,
    get session() { return session; },
    get hidden() { return !!session; },
    remaining() { return session ? Math.max(0, session.maxSec - session.hiddenSec) : 0; },
    usesOf(id) { return uses[id] || 0; },
    isCompromised(id) { return compromised.has(id); },
    spots: HIDE_SPOTS
  };
}
