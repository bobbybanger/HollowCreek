// Monster "almost-right" tells. Pure functions over strings + a seeded Rng.
// subtlety: 0 = blatant, 1 = barely there. Human lines never pass through applyTells, and
// lintHuman() double-checks that no tell artifact leaks into a human line.
import { MANGLED_IDIOMS, TENSE_RULES, TENSE_SLIPS, wrongNamesFor, WRONG_ADDR, MONSTER_UNCANNY, MONSTER_KNOWING, ERA_SLIPS, ERA_SLIP_WORDS } from './banks/monster.js';
import { eraFor, lintEra } from './era.js';

export const TELL_KINDS = ['wordOrder', 'wrongTense', 'repeat', 'idiom', 'knowing', 'wrongName', 'eraSlip'];
const reEsc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// sentence splitter without lookbehind (older iOS Safari)
const splitSentences = t => t.match(/[^.!?]+(?:[.!?]+["']?|$)/g)?.map(x => x.trim()).filter(Boolean) || [t];
const isWord = w => /^[A-Za-z']+$/.test(w);

export const TRANSFORMS = {
  /** Swap two adjacent words inside one sentence (never the first word). */
  wordOrder(text, rng, ctx, s) {
    const sents = splitSentences(text);
    const cands = [];
    sents.forEach((sent, si) => {
      const w = sent.split(' ');
      for (let i = 1; i < w.length - 1; i++) if (isWord(w[i]) && isWord(w[i + 1].replace(/[.,!?]+$/, '')) && w[i].toLowerCase() !== w[i + 1].replace(/[.,!?]+$/, '').toLowerCase()) cands.push([si, i]);
    });
    if (!cands.length) return null;
    const swaps = s < 0.35 && cands.length > 2 ? 2 : 1;
    const picked = rng.shuffle(cands).slice(0, swaps);
    const out = sents.map(x => x.split(' '));
    for (const [si, i] of picked) {
      const w = out[si]; const tail = (w[i + 1].match(/[.,!?]+$/) || [''])[0];
      const b = w[i + 1].slice(0, w[i + 1].length - tail.length);
      [w[i], w[i + 1]] = [b, w[i] + tail];
    }
    return { text: out.map(w => w.join(' ')).join(' '), detail: 'swapped word order' };
  },

  /** Wrong tense: rewrite one verb (subtle) or append a time-slipped sentence (obvious). */
  wrongTense(text, rng, ctx, s) {
    const rules = TENSE_RULES.filter(([re]) => re.test(text));
    if (rules.length && (s >= 0.4 || rng.chance(0.5))) {
      const [re, rep] = rng.pick(rules);
      return { text: text.replace(re, rep), detail: `tense: ${re.source} -> ${rep}` };
    }
    const slip = rng.pick(TENSE_SLIPS);
    return { text: `${text} ${slip}`, detail: 'tense slip sentence' };
  },

  /** Uncanny repetition: one word doubled (subtle) or a whole sentence echoed / name chanted (obvious). */
  repeat(text, rng, ctx, s) {
    const words = text.split(' ');
    if (s >= 0.5) {
      const idx = words.map((w, i) => [w, i]).filter(([w, i]) => i > 0 && isWord(w.replace(/[.,!?]+$/, '')) && w.replace(/[.,!?]+$/, '').length >= 4).map(([, i]) => i);
      if (idx.length) {
        const i = rng.pick(idx); const bare = words[i].replace(/[.,!?]+$/, ''); const tail = words[i].slice(bare.length);
        words[i] = `${bare} ${bare.toLowerCase()}${tail}`;
        return { text: words.join(' '), detail: `doubled "${bare}"` };
      }
    }
    const sents = splitSentences(text);
    if (rng.chance(0.4) && ctx.playerName) return { text: `${text} ${ctx.playerName}. ${ctx.playerName}. ${ctx.playerName}.`, detail: 'chanted name' };
    const first = sents[0];
    return { text: `${text} ${first}`, detail: 'echoed sentence' };
  },

  /** Misused idiom: mangle one in place, or append a mangled one. */
  idiom(text, rng, ctx, s) {
    const hit = Object.keys(MANGLED_IDIOMS).filter(k => text.includes(k));
    if (hit.length) { const k = rng.pick(hit); return { text: text.replace(k, MANGLED_IDIOMS[k]), detail: `idiom: ${MANGLED_IDIOMS[k]}` }; }
    const m = rng.pick(Object.values(MANGLED_IDIOMS));
    return { text: `${text} ${m}`, detail: `idiom: ${m}` };
  },

  /** Knowing details they shouldn't. Engine supplies ctx.knowing = { subtle: [...], obvious: [...] }. */
  knowing(text, rng, ctx, s) {
    const k = ctx.knowing || {};
    const pool = (s >= 0.5 ? (k.subtle && k.subtle.length ? k.subtle : k.obvious) : (k.obvious && k.obvious.length ? k.obvious : k.subtle)) || [];
    if (!pool.length) return null;
    const line = rng.pick(pool);
    return { text: `${text} ${line}`, detail: `knows: ${line}` };
  },

  /** Wrong name: near-miss of the player's name (subtle), a flat wrong name, or the wrong pet-name. */
  wrongName(text, rng, ctx, s) {
    const pn = ctx.playerName || null;
    const { near, far } = wrongNamesFor(pn);
    const wrong = s >= 0.5 && near.length ? rng.pick(near) : rng.pick(far);
    const re = pn ? new RegExp(`\\b${reEsc(pn)}\\b`) : null;
    if (re && re.test(text)) return { text: text.replace(re, wrong), detail: `called you ${wrong}` };
    const addrHit = Object.keys(WRONG_ADDR).find(a => new RegExp(`\\b${a}\\b`).test(text));
    if (addrHit && s >= 0.5) return { text: text.replace(new RegExp(`\\b${addrHit}\\b`), WRONG_ADDR[addrHit]), detail: `wrong pet-name ${WRONG_ADDR[addrHit]}` };
    return { text: `${text.replace(/[.!?]$/, '')}, ${wrong}.`, detail: `called you ${wrong}` };
  },

  /**
   * Era slip: the monster is from the wrong decade. Subtle = one word or fact rewritten in place (or a mild out-of-date
   * interjection); obvious = a blatant 1970s / future sentence appended. Needs ctx.era (defaults to the default era).
   */
  eraSlip(text, rng, ctx, s) {
    const era = ctx.era || eraFor();
    const swaps = eraSwaps(text, era);
    if (swaps.length && (s >= 0.4 || rng.chance(0.5))) { const [re, rep] = rng.pick(swaps); return { text: text.replace(re, typeof rep === 'function' ? rep(rng) : rep), detail: `era slip: ${re.source}` }; }
    const pool = s >= 0.5 ? ERA_SLIPS.subtle : ERA_SLIPS.obvious;
    const line = rng.pick(pool);
    return { text: `${text} ${line}`, detail: `era slip: ${line}` };
  },
};

/** In-place era rewrites that apply to this text (word swaps + the era's own year/president swapped for a wrong one). */
function eraSwaps(text, era) {
  const out = ERA_SLIPS.swaps.filter(([re]) => re.test(text));
  if (era.presidentShort && text.includes(era.presidentShort)) out.push([new RegExp(`\\b${reEsc(era.presidentShort)}\\b`), rng => rng.pick(ERA_SLIPS.wrongPresident)]);
  for (const f of [era.year, era.yearShort, era.yearWords]) if (f && text.includes(f)) out.push([new RegExp(reEsc(f)), rng => (f === era.yearShort ? "'" + rng.pick(ERA_SLIPS.wrongYear).slice(2) : rng.pick(ERA_SLIPS.wrongYear))]);
  return out;
}

/**
 * Apply 1-2 tells to a monster line.
 * @returns {{text:string, tells:{kind:string, detail:string}[]}}
 */
export function applyTells(text, rng, ctx = {}, { subtlety = 0.5, force = false, probability } = {}) {
  const s = Math.max(0, Math.min(1, subtlety));
  const p = probability ?? (0.85 - 0.55 * s);
  if (!force && !rng.chance(p)) return { text, tells: [] };
  const pn = ctx.playerName || null;
  const hasName = !!pn && new RegExp(`\\b${reEsc(pn)}\\b`).test(text);
  const hasIdiom = Object.keys(MANGLED_IDIOMS).some(k => text.includes(k));
  const weights = {
    wordOrder: 1, wrongTense: 1, repeat: 1,
    idiom: 0.8 + (hasIdiom ? 2.5 : 0),
    knowing: (ctx.knowing && ((ctx.knowing.subtle || []).length + (ctx.knowing.obvious || []).length)) ? 0.8 + (1 - s) : 0,
    wrongName: 0.8 + (hasName ? 2 : 0),
    eraSlip: 0.7 + (eraSwaps(text, ctx.era || eraFor()).length ? 1.5 : 0),
  };
  if (ctx.allowedKinds) for (const k of Object.keys(weights)) if (!ctx.allowedKinds.includes(k)) weights[k] = 0;
  const n = rng.chance((1 - s) * 0.5) ? 2 : 1;
  const tells = []; let out = text;
  for (let tries = 0; tells.length < n && tries < 8; tries++) {
    const kind = rng.weighted(Object.entries(weights).filter(([k]) => !tells.some(t => t.kind === k)));
    if (!kind || !weights[kind]) break;
    const r = TRANSFORMS[kind](out, rng, ctx, s);
    if (r && r.text !== out) { out = r.text; tells.push({ kind, detail: r.detail }); }
    else weights[kind] = 0;
  }
  return { text: out, tells };
}

// ---------- human lint ----------
const templ = s => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/#[^#]+#/g, '.+?'), 'i');
let _lint = null;
function lintPatterns() {
  if (_lint) return _lint;
  const monsterLines = [
    ...Object.values(MONSTER_UNCANNY).flat(), ...Object.values(MONSTER_KNOWING.habit).flat(),
    ...MONSTER_KNOWING.other, ...MONSTER_KNOWING.pastRun, ...MONSTER_KNOWING.disguise, ...MONSTER_KNOWING.personal,
  ];
  _lint = {
    idioms: Object.values(MANGLED_IDIOMS),
    slips: [...TENSE_SLIPS, ...TENSE_RULES.map(([, r]) => r).filter(r => r.split(' ').length > 1 && !/^I did$/.test(r))],
    addr: Object.values(WRONG_ADDR),
    monster: monsterLines.map(templ),
  };
  return _lint;
}

/** Returns a list of tell artifacts found in a supposedly-human line (empty = clean). */
export function lintHuman(text, { playerName = null } = {}) {
  const L = lintPatterns(); const issues = [];
  const dbl = text.match(/\b([A-Za-z']{2,})\b[\s,]+\1\b/i);
  if (dbl) issues.push(`repeat: ${dbl[0]}`);
  const sents = splitSentences(text).map(x => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()).filter(x => x.split(' ').length >= 2);
  if (new Set(sents).size !== sents.length) issues.push('repeat: echoed sentence');
  for (const m of L.idioms) if (text.includes(m)) issues.push(`idiom: ${m}`);
  for (const m of L.slips) if (text.includes(m)) issues.push(`tense: ${m}`);
  for (const m of L.addr) if (text.includes(m)) issues.push(`addr: ${m}`);
  const { near, far } = wrongNamesFor(playerName);
  for (const n of [...near, ...far]) if (new RegExp(`\\b${n}\\b`).test(text)) issues.push(`name: ${n}`);
  for (const x of lintEra(text)) issues.push(x);
  if (ERA_SLIP_WORDS.test(text)) issues.push(`era-slip word: ${text.match(ERA_SLIP_WORDS)[0]}`);
  for (const m of [...ERA_SLIPS.subtle, ...ERA_SLIPS.obvious]) if (text.includes(m)) issues.push(`era slip: ${m}`);
  for (const re of L.monster) if (re.test(text)) { issues.push(`monster-line: ${re.source.slice(0, 40)}`); break; }
  return issues;
}
