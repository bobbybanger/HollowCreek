// GRAVE SHIFT shared profile save (dialogue engine + Imani's director). See SCHEMA.md.
import { safeStorage, detectStorage } from './storage.js';

// Naming follows the team convention (gs3d.director.v1, gs3d.overhaul.seed.v1). The body ALSO carries
// `version`, and LEGACY_KEYS lists older keys to read + migrate when the key changes.
export const PROFILE_KEY = 'gs3d.dialogue.v1';
export const LEGACY_KEYS = [];   // e.g. ['gs3d.dialogue.v0'] once a v2 ships
export const PROFILE_SCHEMA = 'gs3d-profile';
export const PROFILE_VERSION = 1;
export const LIMITS = { runs: 25, visitsPerNpc: 20, saidPerVisit: 6, npcs: 400 };

export const DECISIONS = ['serve', 'refuse', 'call', 'none', 'left'];

export function createEmptyProfile(now = Date.now()) {
  return {
    schema: PROFILE_SCHEMA,
    version: PROFILE_VERSION,
    createdAt: now,
    updatedAt: now,
    currentRunId: null,
    runs: [],
    player: {
      // FALLBACK ONLY: used when Imani's director isn't attached and gs3d.director.v1 doesn't exist.
      // asksTheDate is the one habit dialogue always tracks itself.
      patterns: {
        counts: {},                       // action name -> count (observe, talk, talk_date, cameras, serve, ...)
        zoneSec: {},                      // zone -> seconds (from 'tick' actions)
        camSeenForCurrent: false,
        decisionSeconds: { n: 0, mean: 0 },
        firstAction: {},                  // first action at the counter -> count
      },
      habits: {},                         // habitId (director ids) -> { score 0..1, evidence, lastRunId, lastNight }
    },
    npcs: {},                             // npcId -> NpcMemory (see SCHEMA.md)
    dialogue: { nightUsed: null },        // { key: "runId:night", hashes: [..] } survives reloads mid-night
    director: {},                         // reserved for Imani's director; preserved verbatim
  };
}

/**
 * Migrations: MIGRATIONS[n] upgrades a version-n profile to n+1.
 * v0 = anything without a version field (e.g. a hand-written or pre-release blob).
 */
export const MIGRATIONS = {
  0: (old) => {
    const p = createEmptyProfile(old && old.createdAt || Date.now());
    if (old && typeof old === 'object') {
      if (Array.isArray(old.runs)) p.runs = old.runs;
      if (old.player && typeof old.player === 'object') p.player = { ...p.player, ...old.player };
      if (old.npcs && typeof old.npcs === 'object') p.npcs = old.npcs;
      if (old.director && typeof old.director === 'object') p.director = old.director;
    }
    p.version = 1;
    return p;
  },
  // 1: (p) => { ...; p.version = 2; return p; },   // add the next migration here and bump PROFILE_VERSION
};

export function migrateProfile(raw) {
  let p = raw;
  if (!p || typeof p !== 'object') return createEmptyProfile();
  let v = Number.isInteger(p.version) ? p.version : 0;
  if (v > PROFILE_VERSION) return p; // written by a newer build; leave as-is (read-only best effort)
  while (v < PROFILE_VERSION) {
    const step = MIGRATIONS[v];
    if (!step) throw new Error(`No profile migration from v${v}`);
    p = step(p); v = p.version;
  }
  return fillDefaults(p);
}

function fillDefaults(p) {
  const d = createEmptyProfile(p.createdAt);
  p.schema = PROFILE_SCHEMA;
  p.runs ||= []; p.npcs ||= {}; p.director ||= {};
  p.dialogue = { ...d.dialogue, ...(p.dialogue || {}) };
  p.player ||= d.player;
  p.player.patterns = { ...d.player.patterns, ...(p.player.patterns || {}) };
  p.player.patterns.counts ||= {}; p.player.patterns.firstAction ||= {};
  p.player.patterns.decisionSeconds ||= { n: 0, mean: 0 };
  p.player.habits ||= {};
  return p;
}

/** Returns a list of problems (empty when valid). Cheap structural check, not a full JSON schema. */
export function validateProfile(p) {
  const errs = [];
  if (!p || typeof p !== 'object') return ['not an object'];
  if (p.schema !== PROFILE_SCHEMA) errs.push('schema');
  if (p.version !== PROFILE_VERSION) errs.push('version');
  if (!Array.isArray(p.runs)) errs.push('runs');
  if (!p.player || !p.player.patterns || !p.player.habits) errs.push('player');
  if (!p.npcs || typeof p.npcs !== 'object') errs.push('npcs');
  for (const r of p.runs || []) if (!r.id || !Array.isArray(r.nights)) { errs.push('run ' + r.id); break; }
  return errs;
}

/** Keep the blob small: cap runs, visits, and remembered lines. */
export function pruneProfile(p) {
  if (p.runs.length > LIMITS.runs) p.runs = p.runs.slice(-LIMITS.runs);
  const ids = Object.keys(p.npcs);
  if (ids.length > LIMITS.npcs) {
    ids.sort((a, b) => lastSeen(p.npcs[a]) - lastSeen(p.npcs[b]));
    for (const id of ids.slice(0, ids.length - LIMITS.npcs)) delete p.npcs[id];
  }
  for (const m of Object.values(p.npcs)) {
    if (m.visits && m.visits.length > LIMITS.visitsPerNpc) m.visits = m.visits.slice(-LIMITS.visitsPerNpc);
    for (const v of m.visits || []) if (v.said && v.said.length > LIMITS.saidPerVisit) v.said = v.said.slice(-LIMITS.saidPerVisit);
  }
  return p;
}
const lastSeen = m => (m.visits && m.visits.length ? m.visits[m.visits.length - 1].t || 0 : 0);

export function serializeProfile(p) { return JSON.stringify(p); }
export function deserializeProfile(json) {
  if (!json) return createEmptyProfile();
  try { return migrateProfile(JSON.parse(json)); } catch (e) { return createEmptyProfile(); }
}

/**
 * Thin store around a storage adapter. Both the dialogue engine and the director should share ONE
 * ProfileStore instance (or at least the same key) so they read/write the same blob.
 */
export class ProfileStore {
  constructor({ storage, key = PROFILE_KEY, now = () => Date.now() } = {}) {
    this.storage = safeStorage(storage || detectStorage());
    this.key = key; this.now = now;
    this.profile = this.load();
  }
  load() {
    let raw = this.storage.get(this.key);
    if (!raw) for (const k of LEGACY_KEYS) { raw = this.storage.get(k); if (raw) break; } // migrate from an old key
    this.profile = deserializeProfile(raw);
    return this.profile;
  }
  save() {
    this.profile.updatedAt = this.now();
    pruneProfile(this.profile);
    return this.storage.set(this.key, serializeProfile(this.profile));
  }
  update(fn) { fn(this.profile); return this.save(); }
  reset() { this.profile = createEmptyProfile(this.now()); this.save(); return this.profile; }
  export() { return serializeProfile(this.profile); }
  import(json) { this.profile = deserializeProfile(json); this.save(); return this.profile; }
  currentRun() { return this.profile.runs.find(r => r.id === this.profile.currentRunId) || null; }
}
