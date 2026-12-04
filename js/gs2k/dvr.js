// DVR / security-monitor overlay: "CAM 01  10/27/2005  02:13:47 AM", blinking REC, camera label, scanlines + compression blocks.
// Purely decorative (pointer-events:none, aria-hidden). The clock ticks on its own once per real second unless the game
// sends gs:clock with running:false; every gs:clock resyncs it.
// Night/date map (Story week): nights 1–5 = Thu 10/27/2005 … Mon 10/31/2005 (Halloween). gs:clock {night} applies the date.
import { EV, on, h } from './events.js';

const pad = n => String(n).padStart(2, '0');
export function fmtTime(sec) {
  sec = ((Math.floor(sec) % 86400) + 86400) % 86400;
  let hh = Math.floor(sec / 3600); const mm = Math.floor(sec / 60) % 60, ss = sec % 60;
  const ap = hh >= 12 ? 'PM' : 'AM'; hh = hh % 12 || 12;
  return `${pad(hh)}:${pad(mm)}:${pad(ss)} ${ap}`;
}

// Nights 1–5 of the Story week, late October 2005. The run ends Halloween night.
export const NIGHT_DATES = Object.freeze([
  { night: 1, date: '10/24/2005', dow: 'MON', short: 'MON 10/24/05' },
  { night: 2, date: '10/25/2005', dow: 'TUE', short: 'TUE 10/25/05' },
  { night: 3, date: '10/26/2005', dow: 'WED', short: 'WED 10/26/05' },
  { night: 4, date: '10/27/2005', dow: 'THU', short: 'THU 10/27/05' },
  { night: 5, date: '10/28/2005', dow: 'FRI', short: 'FRI 10/28/05', halloween: false },
]);
export const dateForNight = n => NIGHT_DATES[Math.max(1, Math.min(5, n | 0)) - 1];
export function shortDate(dateStr) {
  const known = NIGHT_DATES.find(x => x.date === dateStr);
  if (known) return known.short;
  const p = String(dateStr || '').split('/').map(Number);
  if (p.length !== 3 || p.some(n => !n)) return dateStr || '';
  const [m, d, y] = p;
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dt.getUTCDay()];
  return `${dow} ${pad(m)}/${pad(d)}/${String(y).slice(2)}`;
}

export function mountDVR(root, { cam = 1, label = 'REGISTER', date = '10/24/2005', night = 1, h: hh = 2, m = 13, s = 47, store = 'GAS-N-GO #0413' } = {}) {
  const el = h(`<div class="dvr" aria-hidden="true">
    <div class="dvr-scan"></div><div class="dvr-blocks"></div><div class="dvr-band"></div><div class="dvr-vig"></div>
    <div class="dvr-top">
      <div class="dvr-stamp"><span class="dvr-cam"></span><span class="dvr-date"></span><span class="dvr-time"></span></div>
      <div class="dvr-rec"><i></i>REC</div>
    </div>
    <div class="dvr-label"></div>
    <div class="dvr-bot"><span class="dvr-store"></span><span class="dvr-ch">SLP · 4CH · <b class="dvr-ch-n"></b></span></div>
  </div>`);
  root.prepend(el);
  const $ = sel => el.querySelector(sel);
  let t = hh * 3600 + m * 60 + s, running = true, current = date, nightN = night;
  const draw = () => { $('.dvr-date').textContent = current; $('.dvr-time').textContent = fmtTime(t); };
  const setCam = (id, lbl) => { $('.dvr-cam').textContent = `CAM ${pad(id)}`; $('.dvr-ch-n').textContent = `CH${id}`; if (lbl != null) $('.dvr-label').textContent = lbl; };
  $('.dvr-store').textContent = store;
  setCam(cam, label); draw();
  setInterval(() => { if (running) { t++; draw(); } }, 1000);
  on(EV.CLOCK, d => {
    if (d.night != null) { nightN = d.night; if (d.date == null) current = dateForNight(d.night).date; }
    if (d.date) current = d.date;
    if (d.h != null) t = d.h * 3600 + (d.m || 0) * 60 + (d.s || 0);
    if (d.running != null) running = !!d.running;
    draw();
  });
  on(EV.CAM, d => setCam(d.id ?? 1, d.label));
  return {
    el, setCam,
    get seconds() { return t; },
    get date() { return current; },
    get night() { return nightN; },
    get shortDate() { return shortDate(current); },
  };
}
