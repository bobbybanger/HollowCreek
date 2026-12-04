// GRAVE SHIFT integration: seeds. Daily seed, short human-readable seed codes, share text, ?seed= URLs.
//
// A seed is a uint32 (what design/generator.js normSeed() accepts as-is). A seed CODE is 8 Crockford-base32 characters shown as "CXXX-XXXX":
// the first character is a check symbol, the other seven carry the (scrambled) 32 bits. No I, L, O or U, so it is easy to read aloud and retype.

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // Crockford
const MUL = 0x9E3779B1, MUL_INV = Number((() => {       // multiplicative scramble (odd constant, so it is a bijection mod 2^32) and its inverse
  let inv = 1n; const m = BigInt(MUL), mod = 1n << 32n;
  for (let i = 0; i < 6; i++) inv = (inv * (2n - m * inv)) % mod;
  return ((inv % mod) + mod) % mod;
})());
const u32 = n => n >>> 0;
const scramble = x => u32(Math.imul(x, MUL) ^ 0x5bd1e995);
const unscramble = y => u32(Math.imul(u32(y ^ 0x5bd1e995), MUL_INV));

/** FNV-1a, 32-bit. Stable across engines. */
export function hash32(str) {
  let h = 0x811c9dc5;
  for (const ch of String(str)) { const c = ch.codePointAt(0); h ^= c & 0xff; h = Math.imul(h, 0x01000193); if (c > 0xff) { h ^= c >>> 8; h = Math.imul(h, 0x01000193); } }
  return u32(h);
}

// ---------------------------------------------------------------- daily seed (Graveyard)
const pad = (n, w = 2) => String(n).padStart(w, '0');

/** Local calendar date as "YYYY-MM-DD" (the device's local date; injectable for tests). */
export function localDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function isDateKey(s) { const m = DATE_RE.exec(String(s)); if (!m) return false; const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]; }

/** The Graveyard seed for a day: the same for everyone with that local date. Accepts a Date or a "YYYY-MM-DD" key. */
export function dailySeed(dateOrKey = new Date()) {
  const key = typeof dateOrKey === 'string' ? dateOrKey : localDateKey(dateOrKey);
  if (!isDateKey(key)) throw new RangeError(`bad date key: ${key}`);
  return hash32(`GRAVE-SHIFT/graveyard/daily/${key}`);
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Fri, Dec 4, 2026" from a date key. */
export function prettyDate(key) { const m = DATE_RE.exec(key); const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); return `${DAYS[d.getUTCDay()]}, ${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}`; }
/** "GRAVEYARD DAILY · Fri, Dec 4, 2026 · 7K2Q-9M4T" */
export function dailyLabel(dateOrKey = new Date()) {
  const key = typeof dateOrKey === 'string' ? dateOrKey : localDateKey(dateOrKey);
  return `GRAVEYARD DAILY · ${prettyDate(key)} · ${seedToCode(dailySeed(key))}`;
}

// ---------------------------------------------------------------- seed <-> code
function checkSymbol(syms) { let s = 7; for (let i = 0; i < syms.length; i++) s += (ALPHABET.indexOf(syms[i]) + 1) * (i + 3); return ALPHABET[s % 32]; }

/** uint32 -> "CXXX-XXXX" */
export function seedToCode(seed) {
  const n = BigInt(u32(Number(seed)));
  let v = BigInt(scramble(Number(n)));
  const syms = [];
  for (let i = 0; i < 7; i++) { syms.unshift(ALPHABET[Number(v & 31n)]); v >>= 5n; }
  const body = syms.join('');
  const code = checkSymbol(body) + body;
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** Forgiving read of a typed/pasted code (any case, spaces or dashes, O->0, I/L->1, optional "GS" prefix). Returns the uint32 or null if it is not a valid code. */
export function codeToSeed(input) {
  let s = String(input ?? '').toUpperCase().replace(/[\s\-_.]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (s.length === 10 && s.startsWith('GS')) s = s.slice(2);
  if (s.length !== 8 || [...s].some(c => !ALPHABET.includes(c))) return null;
  const body = s.slice(1);
  if (checkSymbol(body) !== s[0]) return null;
  let v = 0n; for (const c of body) v = (v << 5n) | BigInt(ALPHABET.indexOf(c));
  if (v > 0xffffffffn) return null;
  return unscramble(Number(v));
}

// ---------------------------------------------------------------- parsing user input / URLs
function seedParam(text) {
  const m = /[?&#]seed=([^&#\s]*)/i.exec(String(text)); if (!m) return null;
  try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
}

/**
 * Turn whatever the player typed (or the page URL) into a seed.
 *   "7K2Q-9M4T" / "gs 7k2q 9m4t"   -> kind 'code'
 *   "12345"                         -> kind 'number' (a plain uint32, e.g. a generator seed)
 *   "?seed=7K2Q-9M4T" / full URL    -> same, unwrapped
 *   "daily" / "today"               -> kind 'daily' (seed filled from `date`)
 *   "GRAVE-2005"                    -> kind 'text'  (any other words hash to a seed, so friends can share a phrase)
 * @returns {{ok:boolean, kind:string, seed:number|null, code:string|null, input:string, daily:string|null}}
 */
export function parseSeedInput(input, { date = new Date() } = {}) {
  const raw = String(input ?? '').trim();
  const bad = { ok: false, kind: 'empty', seed: null, code: null, input: raw, daily: null };
  if (!raw) return bad;
  const inner = seedParam(raw);
  const t = (inner != null ? inner : raw).trim();
  if (!t) return bad;
  if (/^(daily|today)$/i.test(t)) { const key = typeof date === 'string' ? date : localDateKey(date); const seed = dailySeed(key); return { ok: true, kind: 'daily', seed, code: seedToCode(seed), input: raw, daily: key }; }
  const fromCode = codeToSeed(t);
  if (fromCode != null && /^[A-Za-z0-9 \-_.]+$/.test(t) && !/^\d{1,10}$/.test(t)) return { ok: true, kind: 'code', seed: fromCode, code: seedToCode(fromCode), input: raw, daily: null };
  if (/^\d{1,10}$/.test(t) && Number(t) <= 0xffffffff) { const seed = Number(t); return { ok: true, kind: 'number', seed, code: seedToCode(seed), input: raw, daily: null }; }
  if (t.length > 64) return { ...bad, kind: 'too-long' };
  const seed = hash32(`GRAVE-SHIFT/text/${t.toLowerCase()}`);
  return { ok: true, kind: 'text', seed, code: seedToCode(seed), input: raw, daily: null };
}

/** Read ?seed= from a URL, a search string, or a Location-like ({search} / {href}). Returns parseSeedInput(...) or null when absent. */
export function seedFromLocation(loc = globalThis.location, opts) {
  const text = typeof loc === 'string' ? loc : loc && (loc.search || loc.href) || '';
  const v = seedParam(text);
  return v == null || v === '' ? null : parseSeedInput(`?seed=${encodeURIComponent(v)}`, opts);
}

// ---------------------------------------------------------------- share
/** `base` may be a full page URL; any existing seed param is replaced and other params are kept. */
export function shareUrl(seedOrCode, base = 'https://example.invalid/grave-shift/') {
  const code = typeof seedOrCode === 'number' ? seedToCode(seedOrCode) : (codeToSeed(seedOrCode) != null ? seedToCode(codeToSeed(seedOrCode)) : String(seedOrCode));
  const [path, hash = ''] = String(base).split('#');
  const [head, query = ''] = path.split('?');
  const rest = query.split('&').filter(p => p && !/^seed=/i.test(p));
  rest.push(`seed=${encodeURIComponent(code)}`);
  return `${head}?${rest.join('&')}${hash ? '#' + hash : ''}`;
}

/** Share blurb. It never contains the player's name. */
export function shareText({ seed, mode = 'endless', daily = null, nights = null, base } = {}) {
  const code = seedToCode(seed);
  const url = shareUrl(seed, base);
  const head = daily ? `GRAVE SHIFT · Graveyard daily ${daily}` : `GRAVE SHIFT · ${mode === 'story' ? 'Story' : mode === 'graveyard' ? 'Graveyard' : 'Endless'} run`;
  const surv = nights != null ? ` I lasted ${nights} night${nights === 1 ? '' : 's'}.` : '';
  return `${head}.${surv} Seed ${code}. Play the same shift: ${url}`;
}

/** Everything the UI needs to show or copy for a run's seed. */
export function describeSeed({ seed, mode = 'endless', daily = null, nights = null, base } = {}) {
  const code = seedToCode(seed);
  return { seed: u32(seed), code, mode, daily, label: daily ? dailyLabel(daily) : `SEED ${code}`, shareText: shareText({ seed, mode, daily, nights, base }), shareUrl: shareUrl(seed, base) };
}
