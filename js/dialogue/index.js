// GRAVE SHIFT dialogue engine — public entry point.
export { DialogueEngine, createDialogueEngine, INTENTS, formatItem, DEFAULT_NIGHTS } from './engine.js';
export { Grammar, mergeRules, tidy, MODIFIERS } from './grammar.js';
export { Rng, mulberry32, hashString, seedFrom } from './prng.js';
export { MemoryStorage, detectStorage, safeStorage } from './storage.js';
export {
  ProfileStore, PROFILE_KEY, LEGACY_KEYS, PROFILE_SCHEMA, PROFILE_VERSION, LIMITS, MIGRATIONS,
  createEmptyProfile, migrateProfile, validateProfile, pruneProfile, serializeProfile, deserializeProfile,
} from './save.js';
export { HABITS, DIRECTOR_HABITS, DIRECTOR_KEY, recordPlayerAction, recomputeHabits, getHabits, habitPressure, createHabitSource, dominantOf, pressureOf } from './director-bridge.js';
export { applyTells, lintHuman, TELL_KINDS, TRANSFORMS } from './tells.js';
export { NpcMemory, whenPhrase } from './memory.js';
export { forgetMe, FORGET_KEYS, registerForgetKeys } from './forget.js';
export { eraFor, nightsFor, fixDate, weekdayName, lintEra, lintEraYear, BANNED_70S_TERMS, BANNED_70S_RE, ANACHRONISMS, STALE_ERA_RE, DEFAULT_ERA_YEAR, ERA_YEARS } from './era.js';
export { lintChoir, lintCaught, isChoir, isMinor, GORE_TERMS, CAUGHT_SURVIVAL } from './banks/gore.js';
export { REGULAR_LAYER, BANKS, MONSTER_ONLY_BANKS, HUMAN_BANKS, ARCHETYPE_ALIASES, bankFor, buildRules, bankStats, MOOD_NAMES } from './banks/index.js';
