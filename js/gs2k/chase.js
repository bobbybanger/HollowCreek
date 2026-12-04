// Chase HUD: RUN stamp, heartbeat vignette, stamina bar (WINDED), off-screen chaser arrow, latching RUN toggle, screen shake.
import { EV, emit, on, h, live, isRM } from './events.js';

export function mountChase(root) {
  const vig = h(`<div class="chase-vig" aria-hidden="true"></div>`);
  const stamp = h(`<div class="run-stamp" aria-hidden="true" hidden><span class="rs-word">RUN</span><span class="rs-sub"></span></div>`);
  const stam = h(`<div class="stamina" hidden role="meter" aria-label="Stamina" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100">
      <span class="st-lbl">STAMINA</span><span class="st-cells">${'<i></i>'.repeat(10)}</span><span class="st-val">100%</span></div>`);
  const arrow = h(`<div class="chaser-arrow" hidden aria-hidden="true"><span class="ca-tri"></span><span class="ca-dist"></span></div>`);
  const run = h(`<button type="button" class="gs-btn run-btn" id="btn-run" aria-pressed="false" hidden><span class="lbl">RUN</span><span class="sub">OFF</span></button>`);
  root.prepend(vig); root.append(stamp, stam, arrow, run);

  let stampTimer;
  const setRun = onv => { run.setAttribute('aria-pressed', String(onv)); run.querySelector('.sub').textContent = onv ? 'ON' : 'OFF'; };
  run.addEventListener('click', () => { const v = run.getAttribute('aria-pressed') !== 'true'; setRun(v); emit(EV.UI_RUN, { on: v }); });

  on(EV.THREAT, d => { document.body.classList.toggle('threat', d.level === 'threat' || d.level === 'chase'); document.body.classList.toggle('calm', !d.level || d.level === 'calm'); });
  on(EV.CHASE, d => {
    const onv = !!d.on;
    document.body.classList.toggle('chase', onv);
    if (onv) document.body.classList.remove('calm');
    stam.hidden = run.hidden = !onv;
    if (!onv) { arrow.hidden = true; setRun(false); stamp.hidden = true; return; }
    stamp.querySelector('.rs-sub').textContent = d.text || "IT'S INSIDE THE STORE";
    stamp.hidden = false; stamp.classList.remove('go'); void stamp.offsetWidth; stamp.classList.add('go');
    clearTimeout(stampTimer); stampTimer = setTimeout(() => { stamp.hidden = true; }, 1600);
    live(`Run. ${d.text || "It's inside the store."}`);
  });
  on(EV.STAMINA, d => {
    const s = Math.max(0, Math.min(1, d.s ?? 1)), pct = Math.round(s * 100), lit = Math.ceil(s * 10);
    stam.querySelectorAll('.st-cells i').forEach((c, i) => c.classList.toggle('on', i < lit));
    stam.style.setProperty('--s', s);
    stam.querySelector('.st-val').textContent = s <= 0 ? 'WINDED' : `${pct}%`;
    stam.classList.toggle('low', s > 0 && s < 0.3); stam.classList.toggle('winded', s <= 0);
    stam.setAttribute('aria-valuenow', pct);
  });
  on(EV.CHASER, d => {
    if (d.onScreen || d.angle == null || !document.body.classList.contains('chase')) { arrow.hidden = true; return; }
    arrow.hidden = false;
    const W = innerWidth, H = innerHeight, a = d.angle;
    const rx = W / 2 - 44, ry = H / 2 - 64; // keep inside the edge, clear of the safe area
    let x = Math.sin(a), y = -Math.cos(a); const k = Math.min(rx / Math.max(1e-3, Math.abs(x)), ry / Math.max(1e-3, Math.abs(y)));
    arrow.style.left = (W / 2 + x * k) + 'px'; arrow.style.top = (H / 2 + y * k) + 'px';
    arrow.style.setProperty('--rot', a + 'rad');
    arrow.querySelector('.ca-dist').textContent = d.dist != null ? `${Math.round(d.dist)}m` : '';
    arrow.classList.toggle('close', d.dist != null && d.dist < 4);
  });
  on(EV.SHAKE, d => {
    if (isRM()) return; // reduced motion: no screen shake
    const t = document.getElementById(root.dataset.shakeTarget || '') || root;
    t.style.setProperty('--shake', (d.power ?? 1) * 6 + 'px');
    t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
    setTimeout(() => t.classList.remove('shake'), 420);
  });
  return { vig, stamp, stam, arrow, run };
}
