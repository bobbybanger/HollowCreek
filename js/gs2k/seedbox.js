// Run code ("seed") display + Share. Used on New Game (editable, optional), the pause Options sheet and the death screen (read-only).
// Code format = Darius's integration/seed.js: 8 Crockford-base32 characters "CXXX-XXXX" (no I, L, O, U), e.g. V1XQ-D6TR.
// We only DISPLAY and LINK codes here; parsing/validation belongs to the game (gs:ui-seed -> gs:seed / gs:newgame:error).
//
// Share: copy the ?seed=CODE link to the clipboard -> else navigator.share -> else reveal a select-all text box.
// Shows "✔ COPIED" and emits gs:ui-seed {input:code, action:'share', url, method}.
// Share must NOT set the pending seed (Malik / Darius): action stays 'share'; Darius ignores it for setPendingSeed.
// Replay (death screen) is a different action: gs:ui-seed {action:'replay', input}.
import { EV, emit, on, h, esc, live } from './events.js';

const CODE_RE = /^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;
export const isCode = s => CODE_RE.test(String(s || ''));
/** "v1xq d6tr" / "V1XQD6TR" -> "V1XQ-D6TR"; anything else is returned trimmed (the game decides what it is: number, phrase, link). */
export function normalizeInput(s) {
  const t = String(s || '').trim(); const c = t.toUpperCase().replace(/[\s-]/g, '');
  return /^[0-9A-Z]{8}$/.test(c) ? `${c.slice(0, 4)}-${c.slice(4)}` : t;
}
/** Seed typed into the page URL (?seed=...), raw. */
export const urlSeed = () => { try { return new URLSearchParams(location.search).get('seed') || ''; } catch (_) { return ''; } };
/** <this page>?seed=CODE. The game's gs:seed.shareUrl wins when it has one. */
export function shareUrlFor(input) {   // same rule as integration/seed.js shareUrl(): replace seed=, keep the other params and the hash
  try { const u = new URL(location.href); u.searchParams.set('seed', input); return u.toString(); } catch (_) { return `?seed=${encodeURIComponent(input)}`; }
}

// ---- shared current-run seed state ----
let typedPending = false;     // a seed typed on New Game is waiting for the game's gs:seed answer: that answer is NOT the current run's code
let S = null;                 // {code, shareUrl?, shareText?, daily?, mode?, label?}
const boxes = new Set();
export const getSeed = () => S;
export function setSeed(p) {
  if (!p || !p.code) return;
  const keep = S && S.code === p.code ? S : null;   // same run code: keep what we already knew (shareUrl, label...)
  S = { ...(keep || {}), ...Object.fromEntries(Object.entries(p).filter(([, v]) => v != null)) };
  boxes.forEach(b => b.sync());
}
export function clearSeed() { S = null; boxes.forEach(b => b.reset()); }

async function copyText(text) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); return true; } } catch (_) {}
  return false;
}

export function renderSeedBox({ editable = false, id = '', hideWhenEmpty = false } = {}) {
  const el = h(`<div class="gs-seed${editable ? ' editable' : ''}"${id ? ` id="${id}"` : ''}>
    <span class="set-lbl">${editable ? 'SEED <em>(OPTIONAL)</em>' : 'RUN CODE'}</span>
    <div class="seed-row">
      ${editable
        ? `<input class="seed-input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="64" placeholder="RANDOM" aria-label="Seed (optional). Leave blank for a random run." aria-describedby="${id || 'seed'}-msg">`
        : `<output class="seed-code" aria-label="Run code">—</output>`}
      <button type="button" class="gs-btn seed-share" aria-label="Share seed link">⤴ SHARE</button>
    </div>
    <p class="seed-msg" id="${id || 'seed'}-msg" aria-live="polite"></p>
    <label class="seed-fallback" hidden><span>No clipboard here. Select and copy this link:</span>
      <input class="seed-url" type="text" readonly aria-label="Seed link" spellcheck="false"></label>
  </div>`);
  const $ = s => el.querySelector(s);
  const input = $('.seed-input'), out = $('.seed-code'), btn = $('.seed-share'), msg = $('.seed-msg'), fb = $('.seed-fallback'), url = $('.seed-url');
  const label = btn.textContent;
  let t, pendingSet = false, disabledMode = false, defaultMsg = editable ? 'Blank = random seed. Used for Story and Endless.' : '';

  const current = () => editable ? normalizeInput(input.value) : (S && S.code) || '';
  function setMsg(text) { msg.textContent = text; }
  function paintShare() {
    const can = !!current() && !(editable && disabledMode);
    btn.setAttribute('aria-disabled', String(!can));
  }
  function sync() {
    if (!editable) {
      out.textContent = (S && S.code) || '—';
      if (hideWhenEmpty) el.hidden = !(S && S.code);
      setMsg(S && S.label ? S.label : '');
    }
    paintShare();
  }
  function reset() { if (editable) { input.value = ''; pendingSet = false; setMsg(defaultMsg); } fb.hidden = true; sync(); }
  async function doShare() {
    const val = current();
    if (!val || btn.getAttribute('aria-disabled') === 'true') { setMsg(editable ? 'Type a seed to share it.' : 'No run code yet.'); return; }
    const link = (S && S.code === val && S.shareUrl) || shareUrlFor(val);
    const text = (S && S.code === val && S.shareText) || `GRAVE SHIFT run code ${val}`;
    let method = null;
    if (await copyText(link)) method = 'clipboard';
    else if (typeof navigator.share === 'function') {
      try { await navigator.share({ title: 'GRAVE SHIFT', text, url: link }); method = 'share'; }
      catch (e) { if (e && e.name === 'AbortError') { setMsg('Share cancelled.'); return; } }
    }
    if (!method) {
      method = 'select'; fb.hidden = false; url.value = link; url.focus({ preventScroll: true }); url.select(); url.setSelectionRange(0, link.length);
      let copied = false; try { copied = document.execCommand && document.execCommand('copy'); } catch (_) {}
      setMsg(copied ? '✔ COPIED. Link is on your clipboard.' : 'Link selected. Press Ctrl/⌘+C to copy it.');
      if (copied) flash('✔ COPIED');
    } else {
      fb.hidden = true;
      setMsg(method === 'clipboard' ? '✔ COPIED. Link is on your clipboard.' : '✔ SHARED.');
      flash(method === 'clipboard' ? '✔ COPIED' : '✔ SHARED');
    }
    live(method === 'select' ? 'Link selected. Copy it manually.' : method === 'share' ? 'Shared.' : 'Copied.');
    emit(EV.UI_SEED, { input: val, action: 'share', url: link, method });
  }
  function flash(text) { clearTimeout(t); btn.textContent = text; btn.classList.add('copied'); t = setTimeout(() => { btn.textContent = label; btn.classList.remove('copied'); }, 2200); }
  btn.addEventListener('click', doShare);

  if (editable) {
    input.addEventListener('input', () => { pendingSet = false; typedPending = false; fb.hidden = true; el.classList.remove('bad'); input.setAttribute('aria-invalid', 'false'); setMsg(defaultMsg); paintShare(); });
    // typed seed: tell the game now so it can validate/normalise it (gs:seed / gs:newgame:error come back)
    input.addEventListener('change', () => { const v = normalizeInput(input.value); if (!v || disabledMode) return; pendingSet = true; typedPending = true; emit(EV.UI_SEED, { input: v, action: 'set' }); });
    el.setDaily = (on_, daily) => {
      disabledMode = on_; input.disabled = on_; el.classList.toggle('daily', on_);
      defaultMsg = on_ ? `Graveyard uses today's daily seed${daily ? ` (${daily})` : ''}. You can't change it.` : 'Blank = random seed. Used for Story and Endless.';
      setMsg(defaultMsg); paintShare();
    };
    el.fill = v => { input.value = v || ''; el.classList.remove('bad'); pendingSet = false; fb.hidden = true; setMsg(defaultMsg); paintShare(); };
    el.read = () => (disabledMode ? '' : normalizeInput(input.value));
    // game answers
    on(EV.SEED, d => { if (!pendingSet || !d.code) return; pendingSet = false; typedPending = false; input.value = d.code; setMsg(`✔ NEXT RUN: ${d.code}`); paintShare(); });
    on(EV.NEWGAME_ERROR, d => {
      if (d.code !== 'bad-seed' && d.field !== 'seed') return;
      pendingSet = false; typedPending = false; el.classList.add('bad'); input.setAttribute('aria-invalid', 'true');
      setMsg(`✖ ${d.message || 'That seed is not valid. Leave it blank for a random run.'}`); live(msg.textContent);
    });
  }
  const api = { sync, reset };
  boxes.add(api);
  sync();
  return el;
}

// game -> UI: current run's seed
on(EV.RUN_NEW, d => {
  typedPending = false;
  const code = typeof d.code === 'string' ? d.code : typeof d.seed === 'string' ? d.seed : (d.seed && d.seed.code) || null;
  if (code) setSeed({ code, daily: d.daily, mode: d.mode });
});
on(EV.SEED, d => {
  if (typedPending) return;
  const code = d.code || (typeof d.seed === 'string' ? d.seed : null);
  if (code) setSeed({ code, shareUrl: d.shareUrl, shareText: d.shareText, label: d.label, daily: d.daily, mode: d.mode });
});
