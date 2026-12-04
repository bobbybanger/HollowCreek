// New Game: required name entry (no default), mode picker (Story / Endless / Graveyard), Gore + Reduced motion.
// Styled as a 2005 DVR on-screen-display setup menu ("EMPLOYEE CLOCK-IN").
import { EV, emit, on, h, live } from './events.js';
import { renderSettings, getSettings } from './settings.js';

export const MODES = [
  { id: 'story', name: 'STORY', tag: 'SAVES EACH NIGHT', desc: 'Five written nights. Saved at every shift start. Die and you retry the night.' },
  { id: 'endless', name: 'ENDLESS', tag: 'SAVES EACH NIGHT', desc: 'Random customers, night after night. How long can you keep the job?' },
  { id: 'graveyard', name: 'GRAVEYARD', tag: '⚠ PERMADEATH', desc: 'One life, daily seed. If you die, your save is erased. No retries.' },
];
const NAME_RE = /^[A-Za-z0-9 .'\-]{1,12}$/;

export function mountNewGame(root) {
  const el = h(`<section class="gs-screen gs-newgame" id="gs-newgame" role="dialog" aria-modal="true" aria-labelledby="ng-title" hidden>
    <form class="osd-panel" novalidate>
      <header class="osd-head"><span class="osd-brand">GAS-N-GO · SECURITY DVR</span><span class="osd-path">MENU ▸ NEW SHIFT</span></header>
      <h1 class="osd-title" id="ng-title">EMPLOYEE CLOCK-IN</h1>
      <label class="ng-field" for="ng-name"><span class="set-lbl">NAME ON YOUR TAG <em>(REQUIRED)</em></span>
        <input id="ng-name" name="name" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" required aria-describedby="ng-name-msg" value="">
      </label>
      <p class="ng-msg" id="ng-name-msg" aria-live="polite">1–12 letters or numbers.</p>
      <fieldset class="ng-modes" role="radiogroup" aria-label="Mode"><legend class="set-lbl">MODE</legend>
        ${MODES.map(m => `<button type="button" role="radio" class="gs-btn mode-card" data-mode="${m.id}" aria-checked="false">
          <span class="mc-radio" aria-hidden="true"></span><span class="mc-name">${m.name}</span><span class="mc-tag">${m.tag}</span><span class="mc-desc">${m.desc}</span></button>`).join('')}
      </fieldset>
      <fieldset class="ng-set"><legend class="set-lbl">OPTIONS</legend><div class="slot"></div></fieldset>
      <div class="ng-actions"><button type="button" class="gs-btn ghost" data-back>BACK</button><button type="submit" class="gs-btn primary" id="ng-start">▶ CLOCK IN</button></div>
    </form>
  </section>`);
  el.querySelector('.slot').append(renderSettings());
  root.append(el);
  const input = el.querySelector('#ng-name'), msg = el.querySelector('.ng-msg');
  let mode = 'story';
  const paintModes = () => el.querySelectorAll('.mode-card').forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === mode)));
  el.querySelectorAll('.mode-card').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; paintModes(); if (mode === 'graveyard') live('Graveyard mode: permadeath. Your save is erased when you die.'); }));
  paintModes();
  const check = (show) => {
    const v = input.value.trim(); const ok = NAME_RE.test(v);
    el.classList.toggle('bad-name', !ok && show);
    input.setAttribute('aria-invalid', String(!ok && show));
    msg.textContent = ok ? `✔ ${v.toUpperCase()}` : show ? (v ? '✖ Letters, numbers, space . \' - only (max 12).' : '✖ NAME REQUIRED. Type a name to clock in.') : '1–12 letters or numbers.';
    return ok;
  };
  input.addEventListener('input', () => check(el.classList.contains('bad-name')));
  el.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!check(true)) { input.focus(); return; }
    const s = getSettings();
    emit(EV.UI_NEWGAME, { name: input.value.trim(), mode, gore: s.gore, reducedMotion: s.reducedMotion });
    close();
  });
  el.querySelector('[data-back]').addEventListener('click', () => { close(); emit(EV.UI_BACK, { from: 'newgame' }); });
  const open = () => { input.value = ''; mode = 'story'; paintModes(); check(false); el.hidden = false; document.body.classList.add('screen-open'); input.focus({ preventScroll: true }); };
  const close = () => { el.hidden = true; document.body.classList.remove('screen-open'); };
  on(EV.MENU, d => d.screen === 'newgame' ? open() : (d.screen == null && close()));
  return { el, open, close };
}
