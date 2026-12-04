// GRAVE SHIFT dialogue: a small Tracery-compatible grammar expander.
// Supports: #symbol#, #symbol.mod.mod#, nested rules, actions [key:value] / [key:#rule#] / [key:POP],
// inline actions inside a tag (#[hero:#name#]story#), empty-string options (optional fragments),
// and vars injected per call (strings or arrays) that shadow grammar symbols.
import { Rng } from './prng.js';

const VOWEL = /^[aeiou]/i;
const AN_EXCEPTIONS = /^(one|once|uni[^nmd]|use|usu|u[bcfhjkqrstn][aeiou]|eu)/i; // "a one", "a uniform", "a used"
const SILENT_H = /^(hour|honest|honor|heir)/i;

export const MODIFIERS = {
  capitalize: s => s.charAt(0).toUpperCase() + s.slice(1),
  capitalizeAll: s => s.replace(/\b[a-z]/g, c => c.toUpperCase()),
  lower: s => s.toLowerCase(),
  upper: s => s.toUpperCase(),
  a: s => {
    if (!s) return s;
    const an = (VOWEL.test(s) && !AN_EXCEPTIONS.test(s)) || SILENT_H.test(s);
    return (an ? 'an ' : 'a ') + s;
  },
  s: s => {
    if (/(s|sh|ch|x|z)$/i.test(s)) return s + 'es';
    if (/[^aeiou]y$/i.test(s)) return s.slice(0, -1) + 'ies';
    return s + 's';
  },
  ed: s => {
    if (/e$/i.test(s)) return s + 'd';
    if (/[^aeiou]y$/i.test(s)) return s.slice(0, -1) + 'ied';
    return s + 'ed';
  },
  ing: s => /[^e]e$/i.test(s) ? s.slice(0, -1) + 'ing' : s + 'ing',
  possessive: s => /s$/i.test(s) ? s + "'" : s + "'s",
  firstWord: s => s.split(/\s+/)[0] || s,
  trim: s => s.trim(),
  stripPeriod: s => s.replace(/[.!?]+$/, ''),
};

export class Grammar {
  /** @param {Object<string,string|string[]>} rules */
  constructor(rules = {}, { modifiers = {}, maxDepth = 40 } = {}) {
    this.rules = {};
    for (const [k, v] of Object.entries(rules)) this.rules[k] = Array.isArray(v) ? v : [v];
    this.modifiers = { ...MODIFIERS, ...modifiers };
    this.maxDepth = maxDepth;
    this.errors = [];
  }

  has(sym) { return Object.prototype.hasOwnProperty.call(this.rules, sym); }

  /**
   * Expand a rule string (or a #symbol#) with a seeded rng.
   * @param {string} text  e.g. "#greet#" or "Hey, #addr#."
   * @param {Rng|number|string} rngOrSeed
   * @param {Object<string,string|string[]>} vars  per-call symbols (shadow grammar rules)
   */
  flatten(text, rngOrSeed = 0, vars = {}) {
    const rng = rngOrSeed instanceof Rng ? rngOrSeed : new Rng(rngOrSeed);
    const stack = {}; // symbol -> array of pushed rule arrays
    for (const [k, v] of Object.entries(vars)) if (v !== undefined && v !== null) stack[k] = [Array.isArray(v) ? v.map(String) : [String(v)]];
    this.errors = [];
    return this._expand(String(text), rng, stack, 0);
  }

  _rulesFor(sym, stack) {
    const s = stack[sym];
    if (s && s.length) return s[s.length - 1];
    return this.rules[sym];
  }

  _action(body, rng, stack, depth) {
    const i = body.indexOf(':');
    if (i < 0) return; // function-style actions not supported
    const key = body.slice(0, i).trim();
    const val = body.slice(i + 1);
    if (val === 'POP') { if (stack[key]) stack[key].pop(); return; }
    const opts = val.split(',').map(v => this._expand(v, rng, stack, depth + 1));
    (stack[key] ||= []).push(opts);
  }

  _expand(text, rng, stack, depth) {
    if (depth > this.maxDepth) { this.errors.push('max depth'); return ''; }
    let out = '';
    let i = 0;
    while (i < text.length) {
      const c = text[i];
      if (c === '\\' && i + 1 < text.length) { out += text[i + 1]; i += 2; continue; }
      if (c === '[') {
        const end = matchBracket(text, i);
        this._action(text.slice(i + 1, end), rng, stack, depth);
        i = end + 1; continue;
      }
      if (c === '#') {
        const end = findTagEnd(text, i + 1);
        if (end < 0) { out += text.slice(i); break; }
        let tag = text.slice(i + 1, end);
        // inline actions at the start of a tag
        while (tag.startsWith('[')) {
          const e = matchBracket(tag, 0);
          this._action(tag.slice(1, e), rng, stack, depth);
          tag = tag.slice(e + 1);
        }
        if (tag) {
          const [sym, ...mods] = tag.split('.');
          const rules = this._rulesFor(sym, stack);
          let val;
          if (!rules || !rules.length) { this.errors.push(`missing symbol: ${sym}`); val = `((${sym}))`; }
          else val = this._expand(rules[rng.int(rules.length)], rng, stack, depth + 1);
          for (const m of mods) { const fn = this.modifiers[m]; if (fn) val = fn(val); else this.errors.push(`missing modifier: ${m}`); }
          out += val;
        }
        i = end + 1; continue;
      }
      out += c; i++;
    }
    return out;
  }

  /** Count every alternative reachable in the grammar (rough size metric). */
  stats() {
    let symbols = 0, fragments = 0;
    for (const v of Object.values(this.rules)) { symbols++; fragments += v.length; }
    return { symbols, fragments };
  }
}

function findTagEnd(text, from) {
  let depth = 0;
  for (let j = from; j < text.length; j++) {
    const ch = text[j];
    if (ch === '\\') { j++; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') depth--;
    else if (ch === '#' && depth <= 0) return j;
  }
  return -1;
}

function matchBracket(text, start) {
  let depth = 0;
  for (let j = start; j < text.length; j++) {
    if (text[j] === '[') depth++;
    else if (text[j] === ']') { depth--; if (depth === 0) return j; }
  }
  return text.length - 1;
}

/**
 * Merge grammar layers. Later layers override earlier keys, except keys written as "+key"
 * which APPEND to the existing list (so archetype banks can grow shared pools).
 */
export function mergeRules(...layers) {
  const out = {};
  for (const layer of layers) {
    if (!layer) continue;
    for (const [k, v] of Object.entries(layer)) {
      const arr = Array.isArray(v) ? v : [v];
      if (k.startsWith('+')) { const key = k.slice(1); out[key] = (out[key] || []).concat(arr); }
      else out[k] = arr.slice();
    }
  }
  return out;
}

/** Tidy whitespace and punctuation after expansion. */
export function tidy(s) {
  return s
    .replace(/\.\.\./g, '\u2026')                 // protect ellipses
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/([.!?])\s*\.(?!\.)/g, '$1')     // "?." -> "?"  but keep ellipses
    .replace(/,\s*([.!?])/g, '$1')
    .replace(/(^|[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase()) // sentence case
    .replace(/\u2026/g, '...')
    .trim()
    .replace(/([A-Za-z0-9])$/, '$1.');            // always end a line with punctuation
}
