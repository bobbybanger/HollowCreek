// Flip phone (clerk's own cell, usable anywhere). Open clamshell, blue-backlit monochrome LCD.
// Signal is driven by gs:signal / gs:location: see SIGNAL_BY_PLACE below (counter 3, lot 2, cooler 0, ...).
// 0 bars: a call cannot connect (NO SERVICE). A mid-call drop (signal hits 0, or gs:phone {state:'dropped'})
// shows CALL DROPPED and, if the UI initiated it, emits gs:callDropped (sanity: 1, minutes: 10) for the game to apply the cost.
// During a chase the CALL key is a hold (2x --hold-duration).
import { EV, emit, on, h, esc, live } from './events.js';
import { wireHold } from './hold.js';

// ---- signal defaults (Malik, §5 closed) -------------------------------------------------
// Bars by REAL location id, keyed from art/spots.json (SPOT + cameras) and design/npc-life.json (zones +
// hideSpots in design/monsters.json fairness, which names hide ids counter / closet / cooler).
// Malik's values: counter 3, lot 2, cooler 0, stock room 1, restroom 1, back hall 1, broom closet 0.
// Guessed aliases (sales, store, aisle → 3; "stock room" as a made-up key; back → hall) are gone.
// Unmapped / unknown ids default to 2 (usable but can drop). Explicit `bars` always wins.
// Lookup is case-insensitive. Waypoints like pumps[0] / aisleMouths[2] use the base id (pumps, aisleMouths).
export const SIGNAL_BY_PLACE = Object.freeze({
  // 3 — counter (npc-life zone `counter`; clerk-side and counter-zone spots)
  counter: 3, clerk: 3, playerStart: 3, register: 3, registerRack: 3, lightSwitch: 3,
  customer: 3, hatch: 3, trashCan: 3, coffee: 3,
  // 2 — lot / forecourt (zones `lot` + `pumps`, camera `lot`, pump island spots). doorOut is in both lot and pumps waypoints.
  lot: 2, pumps: 2, island: 2, booth: 2, parkingWest: 2, parkingEast: 2, truckPark: 2,
  carPark: 2, carDoor: 2, sign: 2, footStart: 2, doorOut: 2,
  // 0 — cooler (spot + zone)
  cooler: 0,
  // 1 — stock room
  stockDoor: 1, stockRack: 1,
  // 1 — restroom (npc-life zone is `bathroom`; the only spots.json point is `restroomDoor`)
  bathroom: 1, restroomDoor: 1,
  // 1 — employees / back hall
  hallDoor: 1,
  // 0 — broom closet: hide id `closet` (fairness.hideSpots, spot: mop, 60s). `mop` and `breaker` share the mop/utility room.
  closet: 0, mop: 0, breaker: 0,
  // Malik, remaining ids (previously flagged):
  mapRack: 3,                                          // front walk, in sight of the register
  office: 2, iceChest: 2, patrol: 2,                   // office; ice chest at the front wall; patrol is a multi-room route
  safe: 1, overflowDoor: 1, receiving: 1, rearExit: 1, dumpster: 1, back: 1,  // back-of-house / rear; camera `back`
});
// Unknown / unnamed / unmapped place: 2 bars. Never a free 3, never a silent 0.
export const DEFAULT_BARS = 2;
export const DROPPED_CALL_MINUTES = 10;   // game-minutes a dropped call costs; APPLIED BY THE GAME, UI only announces + sends it
/** Lowercase exact id, or the base of `id[n]` waypoint forms used in npc-life. */
export function normalizePlace(place) {
  const s = String(place ?? '').trim();
  if (!s) return '';
  const indexed = s.match(/^([A-Za-z][A-Za-z0-9]*)\[\d+\]$/);
  return (indexed ? indexed[1] : s).toLowerCase();
}
const SIGNAL_LOOKUP = Object.freeze(Object.fromEntries(Object.entries(SIGNAL_BY_PLACE).map(([k, v]) => [k.toLowerCase(), v])));
export function barsForPlace(place, bars) {
  if (bars != null && bars !== '') return Math.max(0, Math.min(4, bars | 0));
  if (place) { const k = normalizePlace(place); if (Object.prototype.hasOwnProperty.call(SIGNAL_LOOKUP, k)) return SIGNAL_LOOKUP[k]; }
  return DEFAULT_BARS;
}

export const CONTACTS = [
  { name: 'SHERIFF', number: '555-0147', note: 'Co. Sheriff Dept' },
  { name: 'MGR GARY', number: '555-0192', note: 'Store manager' },
  { name: 'HOME', number: '555-0110', note: '' },
];
const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
const pad = n => String(n).padStart(2, '0');
const IN_CALL = new Set(['calling', 'connected']);

export function mountPhone(root, { carrier = 'NITELINK', getTime, getDate } = {}) {
  const el = h(`<div class="gs-sheet phone-sheet" id="gs-phone" role="dialog" aria-modal="true" aria-label="Flip phone" hidden>
    <div class="flip">
      <button type="button" class="gs-btn icon phone-x" aria-label="Close phone">✕</button>
      <div class="flip-lid">
        <div class="lid-ear" aria-hidden="true"></div>
        <div class="lcd" aria-live="polite">
          <div class="lcd-bar"><span class="sig" aria-label="Signal 3 of 4"><i></i><i></i><i></i><i></i></span><span class="lcd-carrier"></span><span class="batt" aria-hidden="true"><i></i></span></div>
          <div class="lcd-body"></div>
          <div class="lcd-soft"><span class="sl"></span><span class="sc"></span><span class="sr"></span></div>
        </div>
        <div class="lid-brand" aria-hidden="true">NITELINK</div>
      </div>
      <div class="flip-hinge" aria-hidden="true"></div>
      <div class="flip-base">
        <div class="k-row nav">
          <button type="button" class="gs-btn key soft" data-k="L" aria-label="Left soft key">—</button>
          <button type="button" class="gs-btn key navk" data-k="UP" aria-label="Up">▲</button>
          <button type="button" class="gs-btn key navk ok" data-k="OK" aria-label="OK">OK</button>
          <button type="button" class="gs-btn key navk" data-k="DN" aria-label="Down">▼</button>
          <button type="button" class="gs-btn key soft" data-k="R" aria-label="Right soft key">—</button>
        </div>
        <div class="k-row callrow">
          <button type="button" class="gs-btn key call" data-k="CALL" aria-label="Call"><span class="lbl">☎ CALL</span><span class="sub"></span></button>
          <button type="button" class="gs-btn key end" data-k="END" aria-label="End / close">END</button>
        </div>
        <div class="k-grid">${KEYS.map(([d, l]) => `<button type="button" class="gs-btn key num" data-k="${d}" aria-label="${d}${l ? ' ' + l : ''}"><b>${d}</b><small>${l}</small></button>`).join('')}</div>
        <div class="base-mic" aria-hidden="true"></div>
      </div>
    </div>
  </div>`);
  root.append(el);
  const body = el.querySelector('.lcd-body'), [sl, sc, sr] = el.querySelectorAll('.lcd-soft span');
  const S = { screen: 'home', digits: '', sel: 0, contact: null, t0: 0, timer: null, text: '', bars: 3, location: 'counter' };
  const clock = () => { if (getTime) return getTime(); const d = new Date(); return `${pad(d.getHours() % 12 || 12)}:${pad(d.getMinutes())}`; };
  const dateLine = () => (getDate && getDate()) || 'MON 10/24/05';

  function paintBars() {
    el.querySelectorAll('.sig i').forEach((i, n) => i.classList.toggle('off', n >= S.bars));
    el.querySelector('.sig').setAttribute('aria-label', S.bars === 0 ? 'No service, 0 of 4 bars' : `Signal ${S.bars} of 4`);
    el.querySelector('.lcd-carrier').textContent = S.bars === 0 ? 'NO SERVICE' : carrier;
    el.dataset.bars = String(S.bars);
    el.dataset.place = S.location || '';
  }
  function applySignal({ bars, location, place } = {}) {
    const loc = location || place;
    if (loc) S.location = loc;
    S.bars = barsForPlace(S.location, bars);
    paintBars();
    if (S.bars === 0 && IN_CALL.has(S.screen)) dropCall('no-service', true);
    else if (!el.hidden && (S.screen === 'home' || S.screen === 'noservice')) render();
  }
  function dropCall(reason, fromUI) {
    if (S.screen === 'dropped') return;
    const payload = { source: 'cell', number: S.digits, contact: S.contact ? S.contact.name : null, bars: S.bars, location: S.location, reason, sanity: 1, minutes: DROPPED_CALL_MINUTES };
    S.screen = 'dropped';
    S.text = reason === 'no-service' ? 'Signal lost. No service.' : 'Weak signal. The call was cut off.';
    render();
    live(`Call dropped. That costs ${DROPPED_CALL_MINUTES} minutes and 1 Sanity.`);
    if (fromUI) emit(EV.CALL_DROPPED, payload);
  }

  function render() {
    clearInterval(S.timer); S.timer = null;
    const scr = S.screen; el.dataset.screen = scr;
    paintBars();
    const soft = (l, c, r) => { sl.textContent = l; sc.textContent = c; sr.textContent = r; el.querySelector('[data-k=L]').setAttribute('aria-label', `Left soft key: ${l || 'none'}`); el.querySelector('[data-k=R]').setAttribute('aria-label', `Right soft key: ${r || 'none'}`); };
    if (scr === 'home') {
      const hint = S.bars === 0 ? '✖ NO SERVICE' : S.bars <= 2 ? 'LOW SIGNAL · HOLD 1: SHERIFF' : 'HOLD 1: SHERIFF';
      body.innerHTML = `<div class="lcd-clock">${esc(clock())}</div><div class="lcd-sub">${esc(dateLine())}</div><div class="lcd-hint">${hint}</div>`;
      soft('MENU', '', 'NAMES');
    } else if (scr === 'contacts') {
      body.innerHTML = `<div class="lcd-title">NAMES</div><ul class="lcd-list" role="listbox" aria-label="Contacts">${CONTACTS.map((c, i) =>
        `<li><button type="button" class="lcd-row${i === S.sel ? ' sel' : ''}" role="option" aria-selected="${i === S.sel}" data-i="${i}"><span>${esc(c.name)}</span><small>${esc(c.number)}</small></button></li>`).join('')}</ul>`;
      body.querySelectorAll('.lcd-row').forEach(b => b.addEventListener('click', () => { S.sel = +b.dataset.i; if (b.classList.contains('sel')) dial(CONTACTS[S.sel]); else render(); }));
      soft('BACK', 'CALL', '');
    } else if (scr === 'dial') {
      const c = CONTACTS.find(x => x.number.replace(/\D/g, '') === S.digits.replace(/\D/g, ''));
      body.innerHTML = `<div class="lcd-title">DIAL</div><div class="lcd-digits">${esc(S.digits) || '&nbsp;'}<i class="cursor"></i></div><div class="lcd-sub">${c ? esc(c.name) : (S.bars === 0 ? 'NO SERVICE' : '')}</div>`;
      soft('CLEAR', 'CALL', 'SAVE');
    } else if (scr === 'calling') {
      body.innerHTML = `<div class="lcd-big">CALLING<span class="dots"><i>.</i><i>.</i><i>.</i></span></div><div class="lcd-name">${esc(S.contact?.name || S.digits)}</div><div class="lcd-sub">${esc(S.contact?.number || '')}</div>`;
      soft('', '', 'END');
    } else if (scr === 'connected') {
      const tick = () => { const s = Math.floor((Date.now() - S.t0) / 1000); const t = body.querySelector('.lcd-timer'); if (t) t.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
      body.innerHTML = `<div class="lcd-name">${esc(S.contact?.name || S.digits)}</div><div class="lcd-timer">00:00</div><div class="lcd-msg">${esc(S.text || 'CONNECTED')}</div>`;
      tick(); S.timer = setInterval(tick, 500); soft('MUTE', '', 'END');
    } else if (scr === 'noservice') {
      body.innerHTML = `<div class="lcd-big">NO SERVICE</div><div class="lcd-sub">0 bars. The call cannot connect. Try the register phone, or move until you have a signal.</div>`;
      soft('', 'OK', '');
    } else if (scr === 'dropped') {
      body.innerHTML = `<div class="lcd-big">CALL DROPPED</div><div class="lcd-sub">${esc(S.text || 'The call was lost.')} That cost you ${DROPPED_CALL_MINUTES} minutes and 1 Sanity.</div>`;
      soft('', 'OK', '');
    } else if (scr === 'ended' || scr === 'busy') {
      body.innerHTML = `<div class="lcd-big">${scr === 'busy' ? 'NO ANSWER' : 'CALL ENDED'}</div><div class="lcd-sub">${esc(S.text || '')}</div>`;
      soft('', 'OK', '');
    }
    const call = el.querySelector('[data-k=CALL]');
    const sub = S.bars === 0 ? 'NO SVC' : document.body.classList.contains('chase') ? 'HOLD ×2' : (S.bars <= 2 ? 'LOW SIG' : '');
    call.querySelector('.sub').textContent = sub;
    call.disabled = !['home', 'contacts', 'dial'].includes(scr);
  }
  function dial(c) {
    S.contact = c || CONTACTS.find(x => x.number.replace(/\D/g, '') === S.digits.replace(/\D/g, '')) || null;
    const number = c ? c.number : S.digits; if (!number) return;
    S.digits = number;
    if (S.bars === 0) {
      S.screen = 'noservice'; render();
      live('No service. The call cannot connect.');
      return;
    }
    S.screen = 'calling'; render();
    live(`Calling ${S.contact ? S.contact.name : number}`);
    emit(EV.UI_CALL, { number, contact: S.contact ? S.contact.name : null, source: 'cell', bars: S.bars, location: S.location });
  }
  const hang = () => { emit(EV.UI_HANGUP, { number: S.digits, source: 'cell' }); S.text = ''; S.screen = 'ended'; render(); setTimeout(() => { if (S.screen === 'ended') { S.screen = 'home'; S.digits = ''; render(); } }, 1400); };
  const callAction = () => {
    if (S.screen === 'contacts') dial(CONTACTS[S.sel]);
    else if (S.screen === 'dial') dial(null);
    else if (S.screen === 'home') { S.screen = 'contacts'; render(); }
  };
  wireHold(el.querySelector('[data-k=CALL]'), { isHold: () => document.body.classList.contains('chase') && S.bars > 0, mult: () => 2, onDone: callAction });
  const one = el.querySelector('.key.num[data-k="1"]'); let lp;
  one.addEventListener('pointerdown', () => { lp = setTimeout(() => { lp = 'fired'; if (['home', 'dial'].includes(S.screen)) dial(CONTACTS[0]); }, 700); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => one.addEventListener(t, () => { if (lp !== 'fired') clearTimeout(lp); }));

  el.querySelector('.flip-base').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b || b.dataset.k === 'CALL') return;
    const k = b.dataset.k, scr = S.screen;
    if (/^[0-9*#]$/.test(k)) { if (k === '1' && lp === 'fired') { lp = null; return; } if (['home', 'dial'].includes(scr)) { S.screen = 'dial'; if (S.digits.length < 14) S.digits += k; if (S.digits.length === 3) S.digits += '-'; render(); } return; }
    if (k === 'END') { if (IN_CALL.has(scr)) hang(); else if (scr === 'home') close(); else { S.screen = 'home'; S.digits = ''; render(); } return; }
    if (k === 'L') { if (scr === 'contacts') { S.screen = 'home'; render(); } else if (scr === 'dial') { S.digits = S.digits.replace(/-?.$/, ''); if (!S.digits) S.screen = 'home'; render(); } return; }
    if (k === 'R') { if (scr === 'home') { S.screen = 'contacts'; render(); } else if (IN_CALL.has(scr)) hang(); return; }
    if (k === 'UP' || k === 'DN') { if (scr === 'contacts') { S.sel = (S.sel + (k === 'UP' ? -1 : 1) + CONTACTS.length) % CONTACTS.length; render(); } return; }
    if (k === 'OK') { if (scr === 'contacts') dial(CONTACTS[S.sel]); else if (scr === 'home') { S.screen = 'contacts'; render(); } else if (['ended', 'busy', 'noservice', 'dropped'].includes(scr)) { S.screen = 'home'; S.digits = ''; render(); } }
  });
  el.querySelector('.phone-x').addEventListener('click', () => close());
  el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  function open() { emit(EV.LANDLINE, { open: false }); S.screen = 'home'; S.digits = ''; S.sel = 0; render(); el.hidden = false; document.body.classList.add('phone-open'); el.querySelector('[data-k=CALL]').focus({ preventScroll: true }); }
  function close() { if (el.hidden) return; if (IN_CALL.has(S.screen)) emit(EV.UI_HANGUP, { number: S.digits, source: 'cell' }); clearInterval(S.timer); el.hidden = true; document.body.classList.remove('phone-open'); emit(EV.UI_PHONE, { open: false, source: 'cell' }); }
  on(EV.PHONE, d => {
    if (d.open === true) open(); else if (d.open === false) close();
    if (d.state && !el.hidden) {
      if (d.state === 'dropped') { dropCall(d.reason || 'weak-signal', false); if (d.text) { S.text = d.text; render(); } return; }
      S.text = d.text || '';
      if (d.state === 'connected') { S.t0 = Date.now(); S.screen = 'connected'; }
      else if (d.state === 'busy') S.screen = 'busy';
      else if (d.state === 'ended') S.screen = 'ended';
      render(); if (d.text) live(d.text);
    }
  });
  on(EV.SIGNAL, applySignal);
  on(EV.LOCATION, applySignal);
  on(EV.CHASE, () => { if (!el.hidden) render(); });
  on(EV.CLOCK, () => { if (!el.hidden && S.screen === 'home') render(); });
  paintBars();
  return { el, open, close };
}
