/** Seven survival paths, path flags, and ending resolution. Catch is instant death (not handled here). */
import { assertAdapter } from "./adapter.js";
import { archetypeById } from "./data.js";

export const PATHS = Object.freeze([
  "book", "lockIn", "blackout", "sheriff", "sanctified", "fled", "appeased"
]);

export const CLASSIC_ENDINGS = Object.freeze(["perfect", "survived", "tainted", "dead", "fired"]);
export const NEW_ENDINGS = Object.freeze([
  "closed-for-business", "afraid-of-the-light", "deputized", "consecrated", "the-arrangement"
]);

export const APPEASEABLE = Object.freeze(["toll-man", "sweet-tooth", "drowned-hitcher", "choir-children"]);

/** ✓ works, ✗ fails, ~ partial — from design/survival-paths.md */
export const PATH_MATRIX = Object.freeze({
  "pressed-salesman": { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "yes", salt: "yes", flee: "yes", appease: "no" },
  "drowned-hitcher":  { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "yes", salt: "yes", flee: "yes", appease: "yes" },
  "static-man":       { book: "yes", lockIn: "partial", blackout: "yes", sheriff: "yes", salt: "no", flee: "yes", appease: "no" },
  "glass-widow":      { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "yes", salt: "yes", flee: "yes", appease: "no" },
  "hollow-regular":   { book: "yes", lockIn: "no", blackout: "yes", sheriff: "yes", salt: "yes", flee: "partial", appease: "no" },
  "long-shadow":      { book: "yes", lockIn: "yes", blackout: "no", sheriff: "yes", salt: "no", flee: "yes", appease: "no" },
  "barefoot-pilgrim": { book: "yes", lockIn: "yes", blackout: "partial", sheriff: "yes", salt: "yes", flee: "partial", appease: "no" },
  "cold-caller":      { book: "yes", lockIn: "no", blackout: "no", sheriff: "yes", salt: "no", flee: "no", appease: "no" },
  "sweet-tooth":      { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "yes", salt: "partial", flee: "yes", appease: "yes" },
  "lot-lurker":       { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "yes", salt: "yes", flee: "no", appease: "no" },
  "restroom-tenant":  { book: "yes", lockIn: "no", blackout: "partial", sheriff: "yes", salt: "yes", flee: "yes", appease: "no" },
  "echo-trucker":     { book: "yes", lockIn: "no", blackout: "yes", sheriff: "partial", salt: "yes", flee: "partial", appease: "no" },
  "choir-children":   { book: "yes", lockIn: "yes", blackout: "yes", sheriff: "no", salt: "yes", flee: "yes", appease: "yes" },
  "breaker-eater":    { book: "yes", lockIn: "no", blackout: "no", sheriff: "yes", salt: "no", flee: "no", appease: "no" },
  "toll-man":         { book: "yes", lockIn: "no", blackout: "partial", sheriff: "partial", salt: "partial", flee: "partial", appease: "yes" },
  "shelf-crawler":    { book: "yes", lockIn: "partial", blackout: "partial", sheriff: "yes", salt: "yes", flee: "yes", appease: "no" },
  "night-manager":    { book: "yes", lockIn: "no", blackout: "no", sheriff: "yes", salt: "no", flee: "partial", appease: "no" }
});

export function pathWorks(archetypeId, path) {
  const row = PATH_MATRIX[archetypeId];
  if (!row) throw new Error(`unknown archetype ${archetypeId}`);
  const key = path === "sanctified" ? "salt" : path === "fled" ? "flee" : path === "lockIn" ? "lockIn" : path;
  if (!(key in row)) throw new Error(`unknown path ${path}`);
  return row[key];
}

export function breaksLocks(arch) {
  const a = typeof arch === "string" ? archetypeById[arch] : arch;
  return !!(a && a.chaseRules && a.chaseRules.breaksLocks);
}

export function crossesSalt(arch) {
  const a = typeof arch === "string" ? archetypeById[arch] : arch;
  return !!(a && a.chaseRules && a.chaseRules.crossesSalt);
}

export function canAppease(arch) {
  const id = typeof arch === "string" ? arch : arch && arch.id;
  return APPEASEABLE.includes(id);
}

export function blankPaths() {
  return Object.fromEntries(PATHS.map((p) => [p, 0]));
}

/**
 * Resolve the night/run ending. Precedence:
 * dead > fired (rep 0 or fled twice) > closed-for-business > the-arrangement
 * > consecrated > deputized > afraid-of-the-light > tainted > perfect > survived
 */
export function resolveEnding(state) {
  const paths = { ...blankPaths(), ...(state.paths || {}) };
  if (state.dead) return "dead";
  if ((state.rep ?? 100) <= 0) return "fired";
  if ((paths.fled || 0) >= 2) return "fired";
  if ((paths.lockIn || 0) >= 3) return "closed-for-business";
  if ((paths.appeased || 0) >= 3) return "the-arrangement";
  if ((paths.sanctified || 0) >= 3 && state.preacherKindlyAll) return "consecrated";
  if ((state.trust ?? 0) >= 80 && state.nightNo === 5 && !state.dead) return "deputized";
  if ((paths.blackout || 0) >= 2 && state.survived) return "afraid-of-the-light";
  if (state.tainted || (state.servedMonsters || 0) > 0) return "tainted";
  const usedAlt = PATHS.filter((p) => p !== "book").some((p) => (paths[p] || 0) > 0);
  if (!usedAlt && state.perfect) return "perfect";
  return "survived";
}

export function createSurvival(adapter, opts = {}) {
  assertAdapter(adapter);
  const state = {
    paths: blankPaths(),
    locked: false,
    lockedSec: 0,
    lockBrokenIn: null,
    saltLines: new Set(),
    callsLeft: 3,
    flaggedTonight: new Set(),
    codeWord: opts.codeWord || "HARLAN",
    rep: opts.rep ?? 100,
    trust: opts.trust ?? 0,
    sanity: opts.sanity ?? 100,
    nightNo: opts.nightNo ?? 1,
    preacherKindlyAll: opts.preacherKindlyAll ?? false,
    servedMonsters: 0,
    tainted: false,
    dead: false,
    survived: false,
    perfect: false
  };

  function flag(path, n = 1) {
    if (!PATHS.includes(path)) throw new Error(`unknown path ${path}`);
    if (n === 1 && state.flaggedTonight.has(path)) return state.paths[path];
    if (n === 1) state.flaggedTonight.add(path);
    state.paths[path] += n;
    adapter.emit("pathFlag", { path, count: state.paths[path] });
    return state.paths[path];
  }

  function lockDoor() {
    state.locked = true;
    state.lockedSec = 0;
    state.lockBrokenIn = null;
    flag("lockIn");
    adapter.emit("doorLocked", { at: adapter.now() });
    return { ok: true };
  }

  function unlockDoor() {
    state.locked = false;
    state.lockBrokenIn = null;
    adapter.emit("doorUnlocked", { at: adapter.now() });
    return { ok: true };
  }

  function monsterAtLockedDoor(arch) {
    if (!state.locked) return { ok: false, reason: "unlocked" };
    if (breaksLocks(arch)) {
      state.lockBrokenIn = 40;
      adapter.emit("lockThreatened", { archetypeId: typeof arch === "string" ? arch : arch.id, breakSec: 40 });
      return { ok: true, breaksIn: 40 };
    }
    adapter.emit("doorTell", { archetypeId: typeof arch === "string" ? arch : arch.id });
    return { ok: true, breaksIn: null };
  }

  function humanTurnedAway() {
    state.rep -= 4;
    adapter.emit("repDelta", { amount: -4, reason: "locked-door" });
  }

  function laySalt(doorwayId) {
    state.saltLines.add(doorwayId);
    flag("sanctified");
    adapter.emit("saltLaid", { doorwayId });
    return { ok: true, blocks: true };
  }

  function breakSalt(doorwayId, reason = "human-cross") {
    state.saltLines.delete(doorwayId);
    adapter.emit("saltBroken", { doorwayId, reason });
  }

  function saltBlocks(arch, doorwayId) {
    if (!state.saltLines.has(doorwayId)) return false;
    return !crossesSalt(arch);
  }

  function startBlackout(kind = "switch") {
    flag("blackout");
    adapter.emit("blackout", { kind });
    adapter.emit("sanityDelta", { amount: -2, reason: "dark" });
  }

  function startFlee(opts2 = {}) {
    flag("fled");
    state.rep -= 25;
    adapter.emit("repDelta", { amount: -25, reason: "walked-off" });
    adapter.emit("fleeStart", { nightNo: state.nightNo, after0400: !!opts2.after0400 });
    return { ok: true, driveSec: 60, loopsBack: state.nightNo === 5 };
  }

  function callSheriff({ from = "landline", area = "counter", codeWord = null, isHuman = false, archetypeId = null } = {}) {
    const connect = from === "landline"
      ? (area === "counter" ? 1 : 0)
      : ({ counter: 1, sales: 0.9, lot: 0.5, pumps: 0.5, back: 0.25, cooler: 0 }[area] ?? 0);
    const roll = opts.rng ? opts.rng() : 1; // tests can pass rng; default always connects if chance is 1
    if (connect < 1 && roll >= connect) {
      adapter.emit("sheriffCallDropped", { from, area });
      adapter.emit("sanityDelta", { amount: -1, reason: "dropped-call" });
      return { ok: false, reason: "dropped", spentCall: false };
    }
    if (state.callsLeft <= 0) return { ok: false, reason: "no-calls" };
    if (isHuman) {
      state.callsLeft -= 1;
      state.trust -= 8;
      adapter.emit("sheriffCalled", { from, correct: false });
      return { ok: true, correct: false, arrives: false };
    }
    state.callsLeft -= 1;
    const echoFake = archetypeId === "echo-trucker" && from === "cell" && codeWord !== state.codeWord;
    if (echoFake) {
      adapter.emit("sheriffFaked", { by: "echo-trucker" });
      return { ok: true, correct: false, faked: true, arrives: false };
    }
    flag("sheriff");
    // Arrival requires Trust ≥ 30 before the bonus lands (he already has to be willing to come).
    const willArrive = state.trust >= 30;
    state.trust += 10;
    state.sanity += 12;
    adapter.emit("sheriffCalled", { from, correct: true, arrives: willArrive });
    if (willArrive) adapter.emit("sheriffArrived", { endsChases: true });
    return { ok: true, correct: true, arrives: willArrive };
  }

  function offer(archetypeId, item) {
    if (archetypeId === "night-manager") {
      state.sanity -= 6;
      adapter.emit("sanityDelta", { amount: -6, reason: "mocked-offering" });
      adapter.emit("offeringMade", { archetypeId, item, accepted: false });
      return { ok: false, reason: "cannot-appease" };
    }
    if (!canAppease(archetypeId)) {
      adapter.emit("offeringMade", { archetypeId, item, accepted: false });
      return { ok: false, reason: "wasted" };
    }
    flag("appeased");
    adapter.emit("offeringMade", { archetypeId, item, accepted: true });
    return { ok: true };
  }

  function tick(dt) {
    if (state.locked) {
      state.lockedSec += dt;
      if (state.lockBrokenIn != null) {
        state.lockBrokenIn -= dt;
        if (state.lockBrokenIn <= 0) {
          state.locked = false;
          state.lockBrokenIn = null;
          adapter.emit("lockBroken", { at: adapter.now() });
        }
      }
    }
  }

  function endNight(result = {}) {
    Object.assign(state, result);
    const ending = resolveEnding(state);
    adapter.emit("ending", { ending, paths: { ...state.paths } });
    return ending;
  }

  return {
    state, flag, lockDoor, unlockDoor, monsterAtLockedDoor, humanTurnedAway,
    laySalt, breakSalt, saltBlocks, startBlackout, startFlee, callSheriff, offer,
    tick, endNight, pathWorks, resolveEnding: () => resolveEnding(state)
  };
}
