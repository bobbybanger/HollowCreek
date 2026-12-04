/** Adaptive director + gore setting. Habits decay ×0.8 per run and ×0.97 per day away. */
import { archetypes } from "./data.js";

export const VERSION = 1;
export const KEY = "gs3d.director.v" + VERSION;
export const SETTINGS_KEY = "gs3d.settings.v1";
export const GORE_LEVELS = Object.freeze(["explicit", "implied"]);
export const GORE_DEFAULT = "explicit";
export const HABITS = Object.freeze([
  "camCheck", "alwaysRefuse", "alwaysServe", "sheriffSpam", "observeSpam",
  "talkSpam", "hideBack", "doorCamp", "choreHeavy", "leaveCounter"
]);
export const CFG = Object.freeze({
  alpha: 0.35,
  runDecay: 0.8,
  idleDecayPerDay: 0.97,
  threshold: 0.55,
  margin: 0.10,
  maxWeight: 2.0,
  minWeight: 0.6,
  maxPressure: 0.75,
  mercyAfterLoss: 0.5,
  offNights: Object.freeze([1]),
  historyMax: 15
});

export function memoryStore() {
  const d = {};
  return {
    getItem: (k) => (k in d ? d[k] : null),
    setItem: (k, v) => { d[k] = String(v); },
    removeItem: (k) => { delete d[k]; },
    _memory: true
  };
}

function pickStore(s) {
  if (s) return s;
  try {
    const ls = globalThis.localStorage;
    const t = "__gs3d_probe";
    ls.setItem(t, "1"); ls.removeItem(t);
    return ls;
  } catch (e) {
    return memoryStore();
  }
}

const blank = () => ({
  v: VERSION, runs: 0, nights: 0, lastLoss: false, updated: 0,
  goreLevel: GORE_DEFAULT,
  profile: Object.fromEntries(HABITS.map((h) => [h, 0])),
  history: []
});

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export function createDirector(opts = {}) {
  const store = pickStore(opts.storage);
  const now = opts.now || (() => Date.now());
  let mem = load();
  let night = null;

  function load() {
    let raw = null;
    try { raw = store.getItem(KEY); } catch (e) { raw = null; }
    let o = null;
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; }
    if (!o || o.v !== VERSION || typeof o.profile !== "object") o = blank();
    for (const h of HABITS) if (typeof o.profile[h] !== "number" || !isFinite(o.profile[h])) o.profile[h] = 0;
    if (!GORE_LEVELS.includes(o.goreLevel)) o.goreLevel = GORE_DEFAULT;
    return o;
  }
  function save() {
    mem.updated = now();
    try { store.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { return false; }
  }

  function beginRun() {
    const days = mem.updated ? Math.max(0, (now() - mem.updated) / 864e5) : 0;
    const k = CFG.runDecay * Math.pow(CFG.idleDecayPerDay, days);
    for (const h of HABITS) mem.profile[h] *= k;
    mem.runs++;
    save();
  }
  function beginNight(n) {
    night = {
      n, customers: 0, decisions: { serve: 0, refuse: 0, sheriff: 0 },
      camBeforeDecision: 0, observes: 0, talks: 0,
      zoneSec: {}, totalSec: 0, choreSec: 0, unattendedSec: 0, camSeenForCurrent: false
    };
  }
  const track = {
    customerArrived() { if (!night) return; night.customers++; night.camSeenForCurrent = false; },
    camView(sec) { if (night && sec >= 1.5) night.camSeenForCurrent = true; },
    action(kind) { if (!night) return; if (kind === "observe") night.observes++; if (kind === "talk") night.talks++; },
    decision(kind) {
      if (!night) return;
      night.decisions[kind] = (night.decisions[kind] || 0) + 1;
      if (night.camSeenForCurrent) night.camBeforeDecision++;
    },
    tick(dt, zone, flags) {
      if (!night) return;
      night.totalSec += dt;
      night.zoneSec[zone] = (night.zoneSec[zone] || 0) + dt;
      if (flags && flags.chore) night.choreSec += dt;
      if (flags && flags.counterUnattended) night.unattendedSec += dt;
    }
  };
  function nightScores(nt) {
    const d = nt.decisions, dec = Math.max(1, d.serve + d.refuse + d.sheriff), cust = Math.max(1, nt.customers), T = Math.max(1, nt.totalSec);
    return {
      camCheck: clamp01(nt.camBeforeDecision / dec),
      alwaysRefuse: clamp01((d.refuse / dec - 0.4) / 0.5),
      alwaysServe: clamp01((d.serve / dec - 0.6) / 0.35),
      sheriffSpam: clamp01((d.sheriff / cust) / 0.4),
      observeSpam: clamp01((nt.observes / cust - 1.5) / 2.5),
      talkSpam: clamp01((nt.talks / cust - 2) / 3),
      hideBack: clamp01(((nt.zoneSec.back || 0) + (nt.zoneSec.bathroom || 0)) / T / 0.35),
      doorCamp: clamp01((nt.zoneSec.door || 0) / T / 0.35),
      choreHeavy: clamp01(nt.choreSec / T / 0.4),
      leaveCounter: clamp01(nt.unattendedSec / T / 0.4)
    };
  }
  function endNight(result) {
    if (!night) return null;
    const s = nightScores(night);
    if (!CFG.offNights.includes(night.n)) {
      for (const h of HABITS) mem.profile[h] = mem.profile[h] * (1 - CFG.alpha) + CFG.alpha * s[h];
    }
    mem.nights++;
    mem.history.push({ n: night.n, t: now(), scores: s });
    if (mem.history.length > CFG.historyMax) mem.history.splice(0, mem.history.length - CFG.historyMax);
    if (result && result.runOver) mem.lastLoss = !!result.lost;
    save();
    night = null;
    return s;
  }
  function dominant() {
    const sorted = HABITS.map((h) => [h, mem.profile[h]]).sort((a, b) => b[1] - a[1]);
    const [top, second] = sorted;
    if (top[1] >= CFG.threshold && top[1] - second[1] >= CFG.margin) return { habit: top[0], strength: top[1] };
    return null;
  }
  function pressure() {
    const d = dominant();
    if (!d) return 0;
    let p = clamp01((d.strength - CFG.threshold) / (1 - CFG.threshold)) * CFG.maxPressure + 0.15;
    if (mem.lastLoss) p *= CFG.mercyAfterLoss;
    return Math.min(CFG.maxPressure, p);
  }
  function plan(list, nightNo) {
    const d = dominant(), p = pressure();
    const out = { dominant: d ? d.habit : null, pressure: +p.toFixed(3), archetypeWeights: {}, behaviourMods: {}, flavor: null };
    if (!d || (nightNo && CFG.offNights.includes(nightNo))) return out;
    for (const m of list || archetypes) {
      if (m.boss) continue;
      const counters = (m.counterHabits || []).includes(d.habit) || (m.counterHabits || []).includes("*");
      const w = counters ? 1 + p * (CFG.maxWeight - 1) / CFG.maxPressure : 1 - p * (1 - CFG.minWeight) / CFG.maxPressure;
      out.archetypeWeights[m.id] = +Math.max(CFG.minWeight, Math.min(CFG.maxWeight, w)).toFixed(3);
    }
    return out;
  }
  function setGoreLevel(level) {
    if (!GORE_LEVELS.includes(level)) throw new Error("goreLevel must be explicit or implied");
    mem.goreLevel = level;
    save();
    return mem.goreLevel;
  }
  function goreLevel() { return GORE_LEVELS.includes(mem.goreLevel) ? mem.goreLevel : GORE_DEFAULT; }
  function effectiveGore(archetype) {
    if (archetype && ((archetype.gore && (archetype.gore.alwaysImplied || archetype.gore.childSafe)) || archetype.id === "choir-children")) {
      return "implied";
    }
    return goreLevel();
  }
  function goreText(archetype, kind) {
    const mode = effectiveGore(archetype);
    const g = archetype && archetype.gore;
    if (!g) return null;
    const pack = (mode === "explicit" && g.explicit) ? g.explicit : g.implied;
    return (pack && pack[kind]) || (g.implied && g.implied[kind]) || null;
  }
  function forgetMe() {
    const gore = goreLevel();
    mem = blank();
    mem.goreLevel = gore;
    try { store.removeItem ? store.removeItem(KEY) : store.setItem(KEY, ""); } catch (e) {}
    save();
  }
  function snapshot() { return JSON.parse(JSON.stringify(mem)); }

  return {
    beginRun, beginNight, endNight, track, plan, dominant, pressure,
    setGoreLevel, goreLevel, effectiveGore, goreText,
    forgetMe, reset: forgetMe, snapshot,
    usingMemoryFallback: !!store._memory,
    KEY, SETTINGS_KEY
  };
}
