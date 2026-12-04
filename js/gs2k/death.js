// Death screen: instant on capture (no knockout UI). One layout per mode. Gore setting picks the presentation:
//  explicit = red freeze-frame of the last camera frame + explicit cause; implied = blue "NO SIGNAL" DVR screen, no blood.
// Graveyard (permadeath) states plainly that the save has been erased and offers no retry.
import { EV, emit, on, h, esc, live, isRM } from './events.js';

const fmt = d => (d.mode === 'graveyard' ? 'GRAVEYARD' : d.mode === 'endless' ? 'ENDLESS' : 'STORY');

export function mountDeath(root) {
  const el = h(`<section class="gs-screen gs-death" id="gs-death" role="alertdialog" aria-modal="true" aria-labelledby="dt-title" aria-describedby="dt-cause" hidden>
    <div class="dt-feed" aria-hidden="true"><div class="dt-blood"></div><div class="dt-nosig"><b>NO SIGNAL</b><span class="dt-cam"></span></div></div>
    <div class="dt-panel">
      <div class="dt-mode"></div>
      <h1 class="dt-title" id="dt-title"></h1>
      <p class="dt-cause" id="dt-cause"></p>
      <div class="dt-slot" hidden><div class="ds-row"><span class="ds-name"></span><span class="ds-state">ERASED</span></div>
        <div class="ds-bar" aria-hidden="true"><i></i></div><p class="ds-note">This Graveyard save has been deleted. There is no retry.</p></div>
      <dl class="dt-stats"></dl>
      <div class="dt-actions"></div>
    </div>
  </section>`);
  root.append(el);
  const $ = s => el.querySelector(s);
  function show(d) {
    const mode = ['story', 'endless', 'graveyard'].includes(d.mode) ? d.mode : 'story';
    const gore = document.body.dataset.gore === 'explicit' ? 'explicit' : 'implied';
    document.body.classList.remove('chase', 'hiding', 'threat', 'sheet-open', 'phone-open');
    document.querySelectorAll('.gs-sheet:not([hidden])').forEach(s => s.hidden = true);
    el.dataset.mode = mode; el.dataset.gore = gore;
    $('.dt-mode').textContent = `${fmt({ mode })} · NIGHT ${d.night ?? 1} · ${d.time || ''}`.replace(/ · $/, '');
    $('.dt-cam').textContent = d.cam || 'CAM 02 · AISLE';
    const cause = gore === 'explicit' ? (d.cause || 'It got you.') : (d.causeImplied || 'The camera loses you in the dark. The tape keeps rolling.');
    $('.dt-cause').textContent = cause;
    const name = (d.name || 'CLERK').toUpperCase();
    let title, stats, acts;
    if (mode === 'story') {
      title = 'SHIFT TERMINATED';
      stats = [['CLERK', name], ['NIGHT', d.night ?? 1], ['SAVE', `KEPT · NIGHT ${d.night ?? 1} START`]];
      acts = [['retry', `↻ RETRY NIGHT ${d.night ?? 1}`, 'primary'], ['menu', 'MAIN MENU', 'ghost']];
    } else if (mode === 'endless') {
      const s = d.stats || {};
      title = 'END OF THE LINE';
      stats = [['CLERK', name], ['NIGHTS SURVIVED', s.nights ?? (d.night ?? 1) - 1], ['CUSTOMERS SERVED', s.served ?? 0], ['BEST', s.best ?? '—']];
      acts = [['newrun', '▶ NEW RUN', 'primary'], ['menu', 'MAIN MENU', 'ghost']];
    } else {
      const s = d.stats || {};
      title = 'SAVE ERASED';
      stats = [['NIGHTS SURVIVED', s.nights ?? (d.night ?? 1) - 1], ['SEED', s.seed || '—']];
      acts = [['newgame', '▶ NEW GAME', 'primary'], ['menu', 'MAIN MENU', 'ghost']];
    }
    $('.dt-title').textContent = title;
    const slot = $('.dt-slot'); slot.hidden = mode !== 'graveyard';
    $('.ds-name').textContent = `GRAVEYARD · ${name} · NIGHT ${d.night ?? 1}`;
    slot.classList.remove('erasing'); void slot.offsetWidth; slot.classList.toggle('erasing', !isRM());
    $('.dt-stats').innerHTML = stats.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('.dt-actions').innerHTML = acts.map(([a, l, c]) => `<button type="button" class="gs-btn ${c}" data-act="${a}">${esc(l)}</button>`).join('');
    // brief arming delay so a panicked tap from the chase can't skip the screen
    el.classList.add('arming'); setTimeout(() => el.classList.remove('arming'), 700);
    el.hidden = false; document.body.classList.add('dead', 'screen-open');
    live(`${title}. ${cause}${mode === 'graveyard' ? ' Your save has been erased.' : ''}`);
    setTimeout(() => $('.dt-actions button')?.focus({ preventScroll: true }), 720);
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || el.classList.contains('arming')) return;
    el.hidden = true; document.body.classList.remove('dead', 'screen-open');
    emit(EV.UI_DEATH, { action: b.dataset.act, mode: el.dataset.mode });
  });
  on(EV.DEATH, show);
  return { el, show };
}
