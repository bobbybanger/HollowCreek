// GRAVE SHIFT integration: the player's name. Entered at New Game. REQUIRED, never defaulted, sanitized, length-capped.
// Matches ui-p2 (maxlength 12, letters/digits/space . ' -), and is a little looser for accented letters (UI regex is ASCII-only).

export const NAME_MAX = 12;

export class NameError extends Error {
  constructor(code, message) { super(message); this.name = 'NameError'; this.code = code; }
}

/** Strip anything that could hurt a grammar (# [ ] { } < > & " \ and control chars), collapse spaces, cap length. Returns '' if nothing usable is left. */
export function sanitizePlayerName(raw, max = NAME_MAX) {
  if (typeof raw !== 'string') return '';
  let s = raw.normalize('NFKC').replace(/[\u2018\u2019\u02bc]/g, "'");
  s = s.replace(/[^\p{L}\p{M}\p{N} .'\-]/gu, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^[ .'\-]+/, '');                                   // no leading punctuation
  s = Array.from(s).slice(0, max).join('').trim();                  // cap by code points
  s = s.replace(/[ .'\-]+$/, (m) => (m.includes('.') ? '.' : ''));  // no dangling spaces/quotes/dashes (keep one trailing period: "Jr.")
  return /[\p{L}\p{N}]/u.test(s) ? s : '';
}

/** @returns {{ok:boolean, name:string, code:string|null, message:string|null, changed:boolean}} */
export function validatePlayerName(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return { ok: false, name: '', code: 'name-required', message: 'NAME REQUIRED. Type a name to clock in.', changed: false };
  const name = sanitizePlayerName(raw);
  if (!name) return { ok: false, name: '', code: 'name-invalid', message: `Use letters, numbers, space . ' - (max ${NAME_MAX}).`, changed: true };
  return { ok: true, name, code: null, message: null, changed: name !== raw.trim() };
}

/** Throws NameError('name-required' | 'name-invalid'); otherwise returns the sanitized name. There is deliberately no default. */
export function requirePlayerName(raw) {
  const v = validatePlayerName(raw);
  if (!v.ok) throw new NameError(v.code, v.message);
  return v.name;
}
