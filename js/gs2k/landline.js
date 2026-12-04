// Counter landline: a 2005 beige wall/desk phone at the register. Always has a line (no cell signal).
// Usable only at the counter (spots.json clerk-side ids + npc-life zone `counter`) and not while hiding. Both phones reach the sheriff (555-0147).
// During a chase, CALL is a hold at 2× --hold-duration (you're exposed at the register).
import { EV, emit, on, h, esc, live } from './events.js';
import { wireHold } from './hold.js';
import { CONTACTS } from './phone.js';

const KEYS = ['1','2','3','4','5','6','7','8','9','*','0','#'];
const pad = n => String(n).padStart(2, '0');
const COUNTER_IDS = new Set(['counter','clerk','playerstart','register','registerrack','lightswitch']);
const atCounter = place => COUNTER_IDS.has(String(place||'').trim().toLowerCase());
const IN_CALL = new Set(['calling', 'connected']);

export function mountLandline(root) {
  const el = h(`<div class="gs-sheet landline-sheet" id="gs-landline" role="dialog" aria-modal="true" aria-labelledby="ll-title" hidden>
    <div class="wall-phone">
      <button type="button" class="gs-btn icon phone-x" aria-label="Hang up and close">✕</button>
      <header class="wp-head">
        <span class="wp-brand">WESTERN BELL</span>
        <span class="wp-where">GAS-N-GO · REGISTER LINE</span>
      </header>
      <div class="wp-handset" aria-hidden="true"><i class="wp-ear"></i><i class="wp-cord"></i><i class="wp-mouth"></i></div>
      <div class="wp-card">
        <b>SPEED DIAL</b>
        ${CONTACTS.map(c => `<button type="button" class="gs-btn wp-speed" data-n="${esc(c.number)}" data-name="${esc(c.name)}"><span>${esc(c.name)}</span><small>${esc(c.number)}</small></button>`).join('')}
      </div>
      <div class="wp-display" aria-live="polite">
        <div class="wp-title" id="ll-title">STORE PHONE</div>
        <div class="wp-status">READY</div>
        <div class="wp-digits"></div>
      </div>
      <div class="wp-away" hidden><b class="wp-away-t">WALK TO THE REGISTER</b><p class="wp-away-p">The store phone stays at the counter. It always has a line. Your cell is the one you can take with you.</p></div>
      <div class="wp-pad">
        <div class="k-grid wp-keys">${KEYS.map(d => `<button type="button" class="gs-btn key num" data-k="${d}" aria-label="${d}"><b>${d}</b></button>`).join('')}</div>
        <div class="k-row callrow">
          <button type="button" class="gs-btn key call" data-k="CALL" aria-label="Call"><span class="lbl">☎ CALL</span><span class="sub"></span></button>
          <button type="button" class="gs-btn key end" data-k="END" aria-label="Hang up">HANG UP</button>
        </div>
      </div>
    </div>
  </div>`);
  root.append(el);
  const S = { screen: 'idle', digits: '', contact: null, t0: 0, timer: null, text: '', place: 'counter' };
  const status = el.querySelector('.wp-status');
  const digits = el.querySelector('.wp-digits');
  const away = el.querySelector('.wp-away');

  const available = () => atCounter(S.place) && !document.body.classList.contains('hiding');
  function paintAvail() {
    const ok = available();
    el.dataset.available = String(ok);
    el.dataset.place = S.place || '';
    away.hidden = ok;
    const hid = document.body.classList.contains('hiding');   // decided: locked while hiding, even under the counter
    away.querySelector('.wp-away-t').textContent = hid ? 'LOCKED · YOU\'RE HIDING' : 'WALK TO THE REGISTER';
    away.querySelector('.wp-away-p').textContent = hid ? 'You can\'t reach the store phone while you hide. Stay quiet, or use your cell.' : 'The store phone stays at the counter. It always has a line. Your cell is the one you can take with you.';
    el.querySelectorAll('.wp-speed, .wp-keys .key, [data-k=CALL]').forEach(b => { b.disabled = !ok || (b.dataset.k === 'CALL' && IN_CALL.has(S.screen)); });
    const sub = el.querySelector('[data-k=CALL] .sub');
    sub.textContent = !ok ? (hid ? 'LOCKED' : 'AT COUNTER') : document.body.classList.contains('chase') ? 'HOLD ×2' : '';
  }
  function render() {
    clearInterval(S.timer); S.timer = null;
    el.dataset.screen = S.screen;
    paintAvail();
    const name = S.contact?.name || '';
    if (S.screen === 'idle') { status.textContent = available() ? 'READY · LINE OK' : document.body.classList.contains('hiding') ? 'LOCKED · HIDING' : 'NOT AT THE COUNTER'; digits.textContent = S.digits || ''; }
    else if (S.screen === 'calling') { status.textContent = `CALLING ${name || S.digits}`; digits.textContent = S.contact?.number || S.digits; }
    else if (S.screen === 'connected') {
      const tick = () => { const s = Math.floor((Date.now() - S.t0) / 1000); status.textContent = `CONNECTED ${name}  ${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
      digits.textContent = S.text || (S.contact?.number || S.digits); tick(); S.timer = setInterval(tick, 500);
    } else if (S.screen === 'ended' || S.screen === 'busy') {
      status.textContent = S.screen === 'busy' ? 'NO ANSWER' : 'CALL ENDED';
      digits.textContent = S.text || '';
    }
  }
  function dial(c, number) {
    if (!available()) { live('The store phone is at the register.'); render(); return; }
    S.contact = c || CONTACTS.find(x => x.number.replace(/\D/g, '') === String(number || S.digits).replace(/\D/g, '')) || null;
    const num = c ? c.number : (number || S.digits); if (!num) return;
    S.digits = num; S.screen = 'calling'; render();
    live(`Calling ${S.contact ? S.contact.name : num} on the store phone`);
    emit(EV.UI_CALL, { number: num, contact: S.contact ? S.contact.name : null, source: 'landline' });
  }
  const hang = () => {
    if (IN_CALL.has(S.screen)) emit(EV.UI_HANGUP, { number: S.digits, source: 'landline' });
    S.text = ''; S.screen = 'ended'; render();
    setTimeout(() => { if (S.screen === 'ended') { S.screen = 'idle'; S.digits = ''; render(); } }, 1200);
  };
  const callAction = () => {
    if (!available()) return;
    if (S.digits) dial(null, S.digits);
    else dial(CONTACTS[0], CONTACTS[0].number); // empty → sheriff, the labeled speed-dial
  };
  wireHold(el.querySelector('[data-k=CALL]'), { isHold: () => document.body.classList.contains('chase') && available(), mult: () => 2, onDone: callAction });
  el.querySelector('.wp-keys').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b || !available() || IN_CALL.has(S.screen)) return;
    if (S.digits.length < 14) S.digits += b.dataset.k;
    if (S.digits.replace(/\D/g, '').length === 3 && !S.digits.includes('-')) S.digits = S.digits.replace(/(\d{3})/, '$1-');
    render();
  });
  el.querySelectorAll('.wp-speed').forEach(b => b.addEventListener('click', () => { if (!available()) return; dial({ name: b.dataset.name, number: b.dataset.n }, b.dataset.n); }));
  el.querySelector('[data-k=END]').addEventListener('click', () => { if (IN_CALL.has(S.screen)) hang(); else close(); });
  el.querySelector('.phone-x').addEventListener('click', close);
  el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  function open() { emit(EV.PHONE, { open: false }); S.screen = 'idle'; S.digits = ''; S.contact = null; S.text = ''; render(); el.hidden = false; document.body.classList.add('phone-open'); (available() ? el.querySelector('[data-k=CALL]') : el.querySelector('.phone-x')).focus({ preventScroll: true }); if (!available()) live('The store phone is at the register.'); }
  function close() { if (el.hidden) return; if (IN_CALL.has(S.screen)) emit(EV.UI_HANGUP, { number: S.digits, source: 'landline' }); clearInterval(S.timer); el.hidden = true; document.body.classList.remove('phone-open'); emit(EV.UI_PHONE, { open: false, source: 'landline' }); }

  on(EV.LANDLINE, d => {
    if (d.open === true) open(); else if (d.open === false) close();
    if (d.state && !el.hidden) {
      S.text = d.text || '';
      if (d.state === 'connected') { S.t0 = Date.now(); S.screen = 'connected'; }
      else if (d.state === 'busy') S.screen = 'busy';
      else if (d.state === 'ended') S.screen = 'ended';
      render(); if (d.text) live(d.text);
    }
  });
  const setPlace = d => {
    const loc = d.place || d.location;
    if (loc) S.place = loc;
    // Walking away mid-call hangs up the physical handset; it's not a cell drop (no Sanity cost).
    if (!available() && IN_CALL.has(S.screen)) hang();
    if (!el.hidden) render();
  };
  on(EV.LOCATION, setPlace);
  on(EV.SIGNAL, d => { if (d.location || d.place) setPlace(d); });
  on(EV.HIDE, d => { if (d.spot) close(); });
  on(EV.CHASE, () => { if (!el.hidden) render(); });
  return { el, open, close };
}
