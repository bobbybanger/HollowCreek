// GRAVE SHIFT era settings: the game is set in the 2000s (2000-2009).
// Era-sensitive facts (year, president, gas price) live HERE so every bank reads one source.
// Default: October 2005. Thu Oct 27 - Mon Oct 31 2005 is the same weekday run the authored data uses
// (Thu Oct 27 ... Mon Oct 31), so the night calendar stays correct without editing Phase 1 data.
// Configure with createDialogueEngine({ year: 2007 }) or era: { year, president, presidentShort, gas }.

export const DEFAULT_ERA_YEAR = 2005;
export const ERA_YEARS = [2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009];

// President in office in late October of each year; gas = approximate US regular average that month, said aloud.
const PRES = {
  clinton: ['Bill Clinton', 'Clinton'], bush: ['George W. Bush', 'Bush'], obama: ['Barack Obama', 'Obama'],
};
const YEARS = {
  2000: { p: PRES.clinton, gas: 'a buck fifty' }, 2001: { p: PRES.bush, gas: 'a buck twenty-five' },
  2002: { p: PRES.bush, gas: 'a buck forty' }, 2003: { p: PRES.bush, gas: 'a buck fifty-five' },
  2004: { p: PRES.bush, gas: 'two bucks' }, 2005: { p: PRES.bush, gas: 'two-fifty' },
  2006: { p: PRES.bush, gas: 'two-thirty' }, 2007: { p: PRES.bush, gas: 'two-eighty' },
  2008: { p: PRES.bush, gas: 'three-fifty' }, 2009: { p: PRES.obama, gas: 'two-fifty' },
};
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** Era facts for a year (or a partial override object). Years outside 2000-2009 fall back to the default year. */
export function eraFor(input) {
  const o = typeof input === 'number' ? { year: input } : (input || {});
  const year = ERA_YEARS.includes(+o.year) ? +o.year : DEFAULT_ERA_YEAR;
  const y = YEARS[year];
  const n = year - 2000;
  return {
    year,
    yearShort: `'${String(n).padStart(2, '0')}`,
    yearWords: n === 0 ? 'two thousand' : `two thousand ${ONES[n]}`,
    president: o.president || y.p[0],
    presidentShort: o.presidentShort || y.p[1],
    gas: o.gas || y.gas,
  };
}

/** Weekday for an Oct date in a given year, e.g. weekdayName(2005, 10, 27) -> 'Thu'. */
export function weekdayName(year, month, day) { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(Date.UTC(year, month - 1, day)).getUTCDay()]; }

/** Re-label "Thu Oct 27" with the correct weekday for the era year (authored data only fixes the weekday for 2005). */
export function fixDate(date, year) {
  const m = /^([A-Za-z]{3})\s+([A-Za-z]{3})\s+(\d{1,2})$/.exec(String(date || '').trim());
  if (!m) return date;
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(m[2]);
  return mon < 0 ? date : `${weekdayName(year, mon + 1, +m[3])} ${m[2]} ${m[3]}`;
}

/** The five nights, Oct 27-31 of the era year. Weather/subtle flags follow customers3d.json. */
export function nightsFor(year = DEFAULT_ERA_YEAR) {
  const w = ['rain', 'dry', 'rain', 'storm', 'rain'];
  return w.map((weather, i) => ({ night: i + 1, date: `${weekdayName(year, 10, 27 + i)} Oct ${27 + i}`, weather, subtle: i >= 3 }));
}

/**
 * Human-line era lint: markers of the 1970s (and the older eras monsters slip into).
 * Human banks and generated human lines must match NONE of these. Monsters may use them on purpose (see ERA_SLIPS in banks/monster.js).
 */
export const BANNED_70S_TERMS = [
  'groovy', 'far out', 'dig it', 'can you dig', 'right on.', 'right on!', 'right on,', 'right on, man', 'good buddy', 'breaker one', 'breaker breaker', 'smokey', 'flip-flop',
  '8-track', 'eight-track', '8 track', 'rotary phone', 'rotary dial', 'pay phone', 'payphone', 'party line', 'phone booth', 'disco', 'bell-bottom', 'bell bottom',
  'leisure suit', 'platform shoes', 'pet rock', 'mood ring', 'studio 54', 'bogus', 'keep on truckin', 'stay groovy', 'skynyrd', 'creem',
  'nixon', 'watergate', 'carter', 'peanut farmer', 'president ford', 'gerald ford', 'vietnam', 'drive-in', 'cb radio', 'cb says', 'channel nineteen',
  'ten-four', 'jive', 'foxy', 'outta sight', 'on the horn', 'swell', 'gee whiz', 'golly', 'twenty-three skidoo', 'daddy-o',
  'transistor', 'typewriter', 'mimeograph', 'long distance operator', 'operator, get me',
];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** One regex over the whole list (word-boundary, case-insensitive). */
export const BANNED_70S_RE = new RegExp(`\\b(${BANNED_70S_TERMS.map(esc).join('|')})(?![A-Za-z]{2})`, 'i');
/** Returns the banned terms found in a human line (empty = clean). */
export function lintEra(text) { const m = String(text).match(BANNED_70S_RE); return m ? [`era: ${m[1]}`] : []; }

/** Stale-year markers in AUTHORED human lines written for the old setting (1977 / Carter): we skip those and generate an era-correct line instead. */
export const STALE_ERA_RE = /\b19[5-8]\d\b|'[5-8]\d\b|\bnineteen (fifty|sixty|seventy|eighty)\b|\bcarter\b|\bford\b(?=[^.]{0,20}\bpresident)|\bnixon\b|\bpeanut\b/i;

/**
 * Anachronism table: [pattern, firstYear, lastYear]. A human line for era year Y may not mention a thing outside its window.
 * (Used by lintEra(text, year) and by the per-year tests. Monster era slips ignore it on purpose.)
 */
export const ANACHRONISMS = [
  [/\bipod\b/i, 2001, 2099], [/\bmyspace\b/i, 2003, 2009], [/\brazr\b/i, 2004, 2099], [/\bkatrina\b/i, 2005, 2005],
  [/\bguitar hero\b/i, 2005, 2099], [/\bamerican idol\b/i, 2002, 2099], [/\byoutube\b/i, 2005, 2099], [/\bfacebook\b/i, 2004, 2099],
  [/\btext(ed|ing)?\b(?= (me|my|her|him|them|message|back))|\btext messages?\b/i, 2002, 2099], [/\bdsl\b/i, 2001, 2099], [/\bdial-?up\b/i, 1995, 2008],
  [/\by2k\b/i, 1998, 2002], [/\bnokia\b/i, 1995, 2099], [/\btivo\b/i, 1999, 2099], [/\bhalo\b/i, 2001, 2099], [/\blive ?strong|yellow rubber bracelet/i, 2004, 2006],
  [/\biphone\b/i, 2007, 2099], [/\bgoogle\b/i, 1999, 2099], [/\bblockbuster\b/i, 1995, 2009], [/\bmapquest\b/i, 1997, 2099],
  [/\bear ?buds\b/i, 2001, 2099], [/\bharry potter\b/i, 1999, 2099],
  // things from the future of the decade: never allowed in a human line
  [/\binstagram\b|\bipad\b|\bhashtag\b|\bsnapchat\b|\buber\b|\btiktok\b|\balexa\b|\bsiri\b|\bsmartphone\b|\bthe cloud\b|\btweet(ed|ing)?\b|\bselfie\b|\bstreaming\b|\bwi-?fi\b/i, 2099, 2099],
];
/** Era + anachronism lint for a human line written for `year`. */
export function lintEraYear(text, year = DEFAULT_ERA_YEAR) {
  const out = lintEra(text);
  for (const [re, from, to] of ANACHRONISMS) { const m = String(text).match(re); if (m && (year < from || year > to)) out.push(`anachronism(${year}): ${m[0]}`); }
  return out;
}
