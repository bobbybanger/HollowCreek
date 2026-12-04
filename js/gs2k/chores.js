// Chores as thermal receipt-printer slips. #btn-log stays the "clipboard" entry point (live tally), and opens a
// receipt with CHORES | LOG tabs. New / done / late chores print a short slip that drops from under the HUD.
import { EV, emit, on, h, esc, live, isRM } from './events.js';

const MARK = { open: '[ ]', done: '[✔]', late: '[!]', failed: '[✖]' };
const WORD = { open: '', done: 'DONE', late: 'LATE', failed: 'FAILED' };

export function mountChores(root, { hud, clerk = () => '' } = {}) {
  let btn = document.getElementById('btn-log');
  if (!btn) { btn = h(`<button type="button" class="gs-btn hud-btn" id="btn-log"></button>`); (hud || root).append(btn); }
  btn.classList.add('clip-btn');
  btn.innerHTML = `<span class="cb-ico" aria-hidden="true"></span><span class="cb-n">0/0</span>`;
  const peek = h(`<div class="slip-peek" aria-hidden="true" hidden></div>`);
  const sheet = h(`<div class="gs-sheet receipt-sheet" id="gs-chores" role="dialog" aria-modal="true" aria-labelledby="rc-title" hidden>
    <div class="receipt">
      <div class="rc-tabs" role="tablist">
        <button type="button" class="gs-btn tab" role="tab" data-tab="chores" aria-selected="true">CHORES</button>
        <button type="button" class="gs-btn tab" role="tab" data-tab="log" aria-selected="false">LOG</button>
        <button type="button" class="gs-btn icon rc-x" aria-label="Close task list">✕</button>
      </div>
      <div class="rc-paper">
        <div class="rc-head"><b>GAS-N-GO #0413</b><span>RT 9 · OPEN 24 HRS</span><span class="rc-meta"></span></div>
        <div class="rc-rule">================================</div>
        <h2 class="rc-title" id="rc-title">SHIFT TASK LIST</h2>
        <ul class="rc-list" data-pane="chores"></ul>
        <ul class="rc-log" data-pane="log" hidden></ul>
        <div class="rc-rule">--------------------------------</div>
        <div class="rc-total"><span>DONE</span><span class="rc-done"></span></div>
        <div class="rc-total"><span>LATE / FAILED</span><span class="rc-late"></span></div>
        <div class="rc-rule">================================</div>
        <p class="rc-foot">TAP A LINE TO TRACK IT<br>*** THANK YOU · COME AGAIN ***</p>
        <div class="rc-barcode" aria-hidden="true"></div>
      </div>
      <button type="button" class="gs-btn primary rc-back">BACK TO WORK</button>
    </div>
  </div>`);
  root.append(peek, sheet);
  const list = sheet.querySelector('.rc-list'), log = sheet.querySelector('.rc-log');
  let chores = [], night = 1, tracked = null, peekT;

  const counts = () => ({ done: chores.filter(c => c.state === 'done').length, late: chores.filter(c => c.state === 'late' || c.state === 'failed').length, n: chores.length });
  function paint() {
    const { done, late, n } = counts();
    btn.querySelector('.cb-n').textContent = `${late ? '! ' : done === n && n ? '✔ ' : ''}${done}/${n}`;
    btn.classList.toggle('late', late > 0); btn.classList.toggle('all', n > 0 && done === n);
    btn.setAttribute('aria-label', `Task list: ${done} of ${n} chores done${late ? `, ${late} late` : ''}`);
    sheet.querySelector('.rc-meta').textContent = `NIGHT ${night} · CLERK ${clerk() || '----'}`;
    sheet.querySelector('.rc-done').textContent = `${done} OF ${n}`;
    sheet.querySelector('.rc-late').textContent = String(late);
    list.innerHTML = chores.map(c => `<li><button type="button" class="chore ${c.state}${c.id === tracked ? ' tracked' : ''}" data-id="${esc(c.id)}" aria-pressed="${c.id === tracked}">
      <span class="ch-mark" aria-hidden="true">${MARK[c.state] || '[ ]'}</span><span class="ch-text">${esc(c.text)}${c.where ? `<small>${esc(c.where)}</small>` : ''}</span>
      <span class="ch-when">${WORD[c.state] ? `<b>${WORD[c.state]}</b>` : ''}${esc(c.when || '')}${c.id === tracked ? '<b class="ch-trk">◎ TRACKING</b>' : ''}</span></button></li>`).join('') || '<li class="rc-empty">NO TASKS YET</li>';
  }
  list.addEventListener('click', e => { const b = e.target.closest('.chore'); if (!b) return; const id = b.dataset.id; tracked = tracked === id ? null : id; emit(EV.UI_CHORE_TRACK, { id, tracked: tracked === id }); paint(); });
  function slip(kind, text) {
    if (isRM()) { live(`${kind} ${text}`); return; }
    peek.innerHTML = `<b>${esc(kind)}</b> ${esc(text)}`; peek.hidden = false; peek.classList.remove('go'); void peek.offsetWidth; peek.classList.add('go');
    clearTimeout(peekT); peekT = setTimeout(() => { peek.hidden = true; }, 2600); live(`${kind} ${text}`);
  }
  const tab = t => { sheet.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === t))); list.hidden = t !== 'chores'; log.hidden = t !== 'log'; sheet.querySelector('.rc-title').textContent = t === 'log' ? 'NIGHT LOG' : 'SHIFT TASK LIST'; };
  sheet.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
  const open = (t = 'chores') => { paint(); tab(t); sheet.hidden = false; document.body.classList.add('sheet-open'); emit(EV.UI_CLIPBOARD, { open: true }); sheet.querySelector('.tab').focus({ preventScroll: true }); };
  const close = () => { if (sheet.hidden) return; sheet.hidden = true; document.body.classList.remove('sheet-open'); emit(EV.UI_CLIPBOARD, { open: false }); btn.focus({ preventScroll: true }); };
  btn.addEventListener('click', () => open());
  sheet.querySelector('.rc-x').addEventListener('click', close);
  sheet.querySelector('.rc-back').addEventListener('click', close);
  sheet.addEventListener('pointerdown', e => { if (e.target === sheet) close(); });
  sheet.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  on(EV.CHORE, d => {
    if (d.list) { chores = d.list.map(c => ({ state: 'open', ...c })); if (d.night) night = d.night; paint(); return; }
    let c = chores.find(x => x.id === d.id);
    if (d.state === 'new' || !c) { c = { id: d.id, text: d.text, where: d.where, when: d.when, state: 'open' }; chores.push(c); slip('+ CHORE', d.text); }
    else { c.state = d.state; if (d.when) c.when = d.when; slip(d.state === 'done' ? '✔ DONE' : d.state === 'late' ? '! LATE' : '✖ FAILED', c.text); }
    paint();
  });
  on(EV.LOG, d => { log.insertAdjacentHTML('afterbegin', `<li><span>${esc(d.time || '')}</span> ${esc(d.text)}</li>`); });
  // Forget me: the night log and tracked chore are session memory too; the chore list itself is rebuilt by the game's next gs:chore {list}
  on(EV.FORGET, () => { log.innerHTML = ''; tracked = null; paint(); });
  on(EV.CHASE, d => { if (d.on) close(); });
  on(EV.HIDE, d => { if (d.spot) close(); });
  paint();
  return { btn, sheet, open, close };
}
