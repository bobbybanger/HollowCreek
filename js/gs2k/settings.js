// Settings: Gore (Explicit / Implied), Reduced motion, Forget me (two-step confirm) and the current run code.
// Reduced motion follows prefers-reduced-motion until the player flips the toggle (then their choice is saved).
// Persistence goes through prefs.js (injectable adapter; in the game: integration's shared storage) and is kept by Forget me.
import { EV, emit, on, h, live } from './events.js';
import { loadPrefs, savePrefs } from './prefs.js';
import { renderSeedBox, clearSeed } from './seedbox.js';

const mq = matchMedia('(prefers-reduced-motion: reduce)');
let state = { gore: 'explicit', followSystem: true }; // reducedMotion comes from the device until the player flips the toggle
let forgot = null;                          // {gore} after gs:forget: drives the "MEMORY CLEARED" note in every settings block
let forgotT;
const views = new Set();

export const getSettings = () => ({ gore: state.gore, reducedMotion: state.followSystem ? mq.matches : !!state.reducedMotion, rmSource: state.followSystem ? 'system' : 'user', followSystem: state.followSystem });

function loadState() { const p = loadPrefs(); state.gore = p.gore; state.followSystem = !!p.followSystem; state.reducedMotion = p.reducedMotion; }
function apply(announce = true) {
  const s = getSettings();
  document.body.classList.toggle('rm', s.reducedMotion);
  document.body.dataset.gore = s.gore;
  views.forEach(sync);
  if (announce) emit(EV.UI_SETTINGS, s);
}
const save = () => savePrefs({ gore: state.gore, reducedMotion: state.followSystem ? mq.matches : !!state.reducedMotion, followSystem: state.followSystem });
export function setGore(g) { state.gore = g === 'explicit' ? 'explicit' : 'implied'; save(); apply(); }
export function setReducedMotion(v) { if (v == null) { state.followSystem = true; state.reducedMotion = mq.matches; } else { state.followSystem = false; state.reducedMotion = !!v; } save(); apply(); }
/** The game is the authority for gore (director blob). Adopt it without echoing gs:ui-settings back. */
function adoptGore(g) { if ((g === 'explicit' || g === 'implied') && g !== state.gore) { state.gore = g; save(); apply(false); } }

function sync(el) {
  const s = getSettings();
  el.querySelectorAll('[data-gore]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.gore === s.gore)));
  const sw = el.querySelector('.set-rm');
  sw.setAttribute('aria-checked', String(s.reducedMotion));
  sw.querySelector('.sw-state').textContent = s.reducedMotion ? 'ON' : 'OFF';
  el.querySelector('.set-rm-note').textContent = s.rmSource === 'system'
    ? `Following your device setting (${mq.matches ? 'reduce motion' : 'motion allowed'}).`
    : 'Your choice. Cuts heartbeat pulse, screen shake and flicker.';
  const sys = el.querySelector('.set-rm-sys'); sys.hidden = s.rmSource === 'system';
  const done = el.querySelector('.set-forget-done');
  done.hidden = !forgot;
  if (forgot) done.textContent = `✔ MEMORY CLEARED. Kept: Gore (${s.gore.toUpperCase()}) and your options.`;
}

// Renders a settings block you can drop into any panel (new game screen, pause menu).
export function renderSettings() {
  const el = h(`<div class="gs-settings">
    <div class="set-row" role="radiogroup" aria-label="Gore">
      <span class="set-lbl" id="set-gore-lbl">GORE</span>
      <div class="seg">
        <button type="button" role="radio" class="gs-btn" data-gore="explicit">EXPLICIT</button>
        <button type="button" role="radio" class="gs-btn" data-gore="implied">IMPLIED</button>
      </div>
    </div>
    <div class="set-row">
      <span class="set-lbl">REDUCED MOTION</span>
      <button type="button" role="switch" class="gs-btn set-rm" aria-label="Reduced motion"><span class="sw-track" aria-hidden="true"><i></i></span><span class="sw-state">OFF</span></button>
    </div>
    <p class="set-rm-note"></p>
    <button type="button" class="gs-btn ghost set-rm-sys" hidden>USE DEVICE SETTING</button>
    <div class="set-row set-forget-row">
      <span class="set-lbl">PRIVACY</span>
      <button type="button" class="gs-btn danger set-forget" aria-haspopup="dialog">✖ FORGET ME</button>
    </div>
    <p class="set-forget-note">Erases your saves, Graveyard history and what the game learned about how you play. Keeps Gore and your options.</p>
    <p class="set-forget-done" role="status" hidden></p>
  </div>`);
  el.querySelectorAll('[data-gore]').forEach(b => b.addEventListener('click', () => setGore(b.dataset.gore)));
  el.querySelector('.set-rm').addEventListener('click', () => setReducedMotion(!getSettings().reducedMotion));
  el.querySelector('.set-rm-sys').addEventListener('click', () => setReducedMotion(null));
  el.querySelector('.set-forget').addEventListener('click', e => askForget(e.currentTarget));
  views.add(el); sync(el);
  return el;
}

// ---- Forget me: step 1 = button, step 2 = confirm sheet (never window.confirm) ----
let confirmEl, confirmFrom, toastEl, toastT;
function askForget(from) {
  confirmFrom = from; confirmEl.hidden = false;
  confirmEl.querySelector('[data-cancel]').focus({ preventScroll: true });   // safe choice has focus
  live('Forget me? This erases your saves, history and what the game learned. Gore and options are kept.');
}
function closeConfirm(restore = true) { if (confirmEl.hidden) return; confirmEl.hidden = true; if (restore && confirmFrom && confirmFrom.isConnected) confirmFrom.focus({ preventScroll: true }); }
function toast(text) {
  toastEl.textContent = text; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 3200);
}
function mountForget(root) {
  confirmEl = h(`<div class="gs-sheet gs-osd-sheet gs-confirm" id="gs-forget" role="alertdialog" aria-modal="true" aria-labelledby="gf-t" aria-describedby="gf-d" hidden>
    <div class="osd-panel">
      <h2 class="osd-title" id="gf-t">FORGET ME?</h2>
      <p id="gf-d" class="gf-body">This cannot be undone.</p>
      <ul class="gf-list">
        <li><b>✖ ERASED</b> Saves, Graveyard history, seed history, and what the game learned about how you play.</li>
        <li><b>✔ KEPT</b> Your Gore setting, Reduced motion and other options.</li>
      </ul>
      <div class="gf-actions">
        <button type="button" class="gs-btn primary" data-cancel>CANCEL</button>
        <button type="button" class="gs-btn danger" data-yes>✖ YES, FORGET ME</button>
      </div>
    </div></div>`);
  toastEl = h(`<div class="gs-toast" role="status" hidden></div>`);
  root.append(confirmEl, toastEl);
  confirmEl.querySelector('[data-cancel]').addEventListener('click', () => closeConfirm());
  confirmEl.querySelector('[data-yes]').addEventListener('click', () => { closeConfirm(false); emit(EV.UI_FORGET, { keepGore: true }); });
  confirmEl.addEventListener('pointerdown', e => { if (e.target === confirmEl) closeConfirm(); });
  confirmEl.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closeConfirm(); }
    if (e.key === 'Tab') { const b = [...confirmEl.querySelectorAll('button')]; const i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); }
  });
  // game says it is done: reflect the cleared state everywhere
  on(EV.FORGET, d => {
    if (d.goreLevel) adoptGore(d.goreLevel);          // gore survives Forget me; the game says which level it kept
    clearSeed();                                       // run code and share link are gone
    forgot = { at: Date.now() }; apply(false);
    toast('✔ MEMORY CLEARED');
    live('Memory cleared. Gore and your options were kept.');
    clearTimeout(forgotT); forgotT = setTimeout(() => { forgot = null; views.forEach(sync); }, 12000);
  });
  on(EV.RUN_NEW, () => { forgot = null; views.forEach(sync); });
  on(EV.SETTINGS, d => adoptGore(d.gore));            // authoritative gore from the director
}

// Standalone settings sheet (pause menu)
let sheet;
export function mountSettings(root) {
  loadState();
  sheet = h(`<div class="gs-sheet gs-osd-sheet" id="gs-settings" role="dialog" aria-modal="true" aria-labelledby="gs-settings-t" hidden>
    <div class="osd-panel"><h2 class="osd-title" id="gs-settings-t">SETUP ▸ OPTIONS</h2><div class="slot"></div><div class="slot-seed"></div>
    <button type="button" class="gs-btn primary" data-close>DONE</button></div></div>`);
  sheet.querySelector('.slot').append(renderSettings());
  sheet.querySelector('.slot-seed').append(renderSeedBox({ id: 'set-seed' }));
  sheet.querySelector('[data-close]').addEventListener('click', closeSettings);
  root.append(sheet);
  mountForget(root);
  on(EV.MENU, d => d.screen === 'settings' ? openSettings() : closeSettings());
  mq.addEventListener('change', () => apply());
  apply(false);
}
export const openSettings = () => { sheet.hidden = false; document.body.classList.add('sheet-open'); sheet.querySelector('button').focus(); };
export const closeSettings = () => { if (sheet.hidden) return; sheet.hidden = true; document.body.classList.remove('sheet-open'); };
