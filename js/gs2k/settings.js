// Settings: Gore (Explicit / Implied) and Reduced motion.
// Reduced motion follows prefers-reduced-motion until the player flips the toggle (then their choice is saved).
import { EV, emit, on, h } from './events.js';

const KEY = 'gs2k.settings';
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let state = { gore: 'explicit', rm: null }; // default Explicit; rm: null = follow system
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
const views = new Set();

export const getSettings = () => ({ gore: state.gore, reducedMotion: state.rm ?? mq.matches, rmSource: state.rm == null ? 'system' : 'user' });

function apply(announce = true) {
  const s = getSettings();
  document.body.classList.toggle('rm', s.reducedMotion);
  document.body.dataset.gore = s.gore;
  views.forEach(sync);
  if (announce) emit(EV.UI_SETTINGS, s);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {} }
export function setGore(g) { state.gore = g === 'explicit' ? 'explicit' : 'implied'; save(); apply(); }
export function setReducedMotion(v) { state.rm = v == null ? null : !!v; save(); apply(); }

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
  </div>`);
  el.querySelectorAll('[data-gore]').forEach(b => b.addEventListener('click', () => setGore(b.dataset.gore)));
  el.querySelector('.set-rm').addEventListener('click', () => setReducedMotion(!getSettings().reducedMotion));
  el.querySelector('.set-rm-sys').addEventListener('click', () => setReducedMotion(null));
  views.add(el); sync(el);
  return el;
}

// Standalone settings sheet (pause menu)
let sheet;
export function mountSettings(root) {
  sheet = h(`<div class="gs-sheet gs-osd-sheet" id="gs-settings" role="dialog" aria-modal="true" aria-labelledby="gs-settings-t" hidden>
    <div class="osd-panel"><h2 class="osd-title" id="gs-settings-t">SETUP ▸ OPTIONS</h2><div class="slot"></div>
    <button type="button" class="gs-btn primary" data-close>DONE</button></div></div>`);
  sheet.querySelector('.slot').append(renderSettings());
  sheet.querySelector('[data-close]').addEventListener('click', closeSettings);
  root.append(sheet);
  on(EV.MENU, d => d.screen === 'settings' ? openSettings() : closeSettings());
  mq.addEventListener('change', () => apply());
  apply(false);
}
export const openSettings = () => { sheet.hidden = false; document.body.classList.add('sheet-open'); sheet.querySelector('button').focus(); };
export const closeSettings = () => { if (sheet.hidden) return; sheet.hidden = true; document.body.classList.remove('sheet-open'); };
