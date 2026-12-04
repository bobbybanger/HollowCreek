// Phrase-bank registry: archetype aliases (matching data/customers3d.json) and grammar assembly.
import { mergeRules } from '../grammar.js';
import { COMMON } from './common.js';
import { MOODS, MOOD_NAMES } from './moods.js';
import { BANKS_A } from './archetypes-a.js';
import { BANKS_B } from './archetypes-b.js';
import { BANKS_C, BANKS_CHOIR, REGULAR_LAYER } from './archetypes-c.js';
import { eraRules } from './era.js';
import { DEFAULT_ERA_YEAR } from '../era.js';

export { COMMON, MOODS, MOOD_NAMES };
export { REGULAR_LAYER };
export const BANKS = { ...BANKS_A, ...BANKS_B, ...BANKS_C, ...BANKS_CHOIR };
/** Banks that only monsters speak with. Their voice may be old-fashioned on purpose (the 1952 salesman), so they are exempt from the human era lint. */
export const MONSTER_ONLY_BANKS = ['salesman', 'drowned', 'gentleman', 'choir'];
export const HUMAN_BANKS = Object.keys(BANKS).filter(k => !MONSTER_ONLY_BANKS.includes(k));

/**
 * Archetype/occupation -> phrase bank. Authored data (customers3d.json) uses `archetype`;
 * procedural customers (design/generator.js) use `traits.occupation` for their DISGUISE
 * (a monster's `archetype` is its monster id, e.g. drowned-hitcher, which must not leak into speech).
 * Unknown keys fall back to 'generic'.
 */
export const ARCHETYPE_ALIASES = {
  'regular': 'regular', 'mimic-regular': 'regular',
  'nurse': 'nurse',
  'salesman-from-1952': 'salesman', 'suit': 'salesman', 'salesman': 'salesman',
  'farmer': 'farmer', 'trucker': 'trucker', 'mom': 'mom',
  'teen': 'teen', 'kid-in-mask': 'kid', 'kid': 'kid',
  'worker': 'worker', 'mill-worker': 'worker',
  'priest': 'priest', 'hippie': 'hippie', 'oldlady': 'oldlady', 'waitress': 'waitress',
  'drowned-woman': 'drowned', 'the-gentleman': 'gentleman', 'choir': 'choir', 'choir-children': 'choir',
  // procedural occupations (design/generator.js OCC)
  'miner': 'miner', 'retiree': 'retiree', 'traveler': 'traveler', 'deputy': 'deputy', 'preacher': 'preacher', 'parent': 'mom',
};
export const bankFor = archetype => ARCHETYPE_ALIASES[archetype] || (BANKS[archetype] ? archetype : 'generic');

/** Merged rule set for one bank + mood (COMMON <- bank <- mood). */
export function buildRules(bankName, mood, { regular = false, era = DEFAULT_ERA_YEAR } = {}) {
  const bank = BANKS[bankName] || BANKS.generic;
  const { defaultMood, ...rules } = bank;
  const merged = mergeRules(COMMON, eraRules(era), rules, regular ? REGULAR_LAYER : null, MOODS[mood] || MOODS.calm);
  // order_bare: bank order lines that START with the item, so "#order_open# #order_bare#" reads right
  const bare = (merged.order_body || []).filter(r => r.startsWith('#item#'));
  if (bare.length) merged.order_bare = bare;
  return merged;
}

/** Fragment counts per bank (all moods merged) — a size metric for docs/tests. */
export function bankStats() {
  const out = {};
  for (const name of Object.keys(BANKS)) {
    const own = Object.entries(BANKS[name]).filter(([k]) => k !== 'defaultMood').reduce((s, [, v]) => s + v.length, 0);
    const shared = Object.values(COMMON).reduce((s, v) => s + v.length, 0);
    const moods = Object.values(MOODS).reduce((s, m) => s + Object.values(m).reduce((a, v) => a + v.length, 0), 0);
    out[name] = { own, shared, moods, total: own + shared + moods };
  }
  return out;
}
