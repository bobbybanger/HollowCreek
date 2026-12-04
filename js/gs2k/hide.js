// Hide spots: view masks (cooler / closet / counter), STAY STILL cue, HOLD BREATH button, LEAVE (tap, or hold when the monster is near).
import { EV, emit, on, h, live } from './events.js';
import { wireHold } from './hold.js';

const SPOTS = { cooler: 'WALK-IN COOLER', closet: 'BROOM CLOSET', counter: 'UNDER THE COUNTER' };

export function mountHide(root) {
  const mask = h(`<div class="hide-mask" aria-hidden="true" hidden><div class="hm-layer"></div><div class="hm-frost"></div></div>`);
  const cue = h(`<div class="still-cue" hidden><b>⚠ STAY STILL</b><small class="sc-sub">IT CAN HEAR YOU</small></div>`);
  const where = h(`<div class="hide-where" hidden><span class="hw-spot"></span><span class="hw-left"></span></div>`);
  const breath = h(`<button type="button" class="gs-btn breath-btn" id="btn-breath" hidden aria-label="Hold breath (press and hold)">
      <span class="br-ring" aria-hidden="true"></span><span class="lbl">HOLD<br>BREATH</span><span class="br-secs">4s</span></button>`);
  const leave = h(`<button type="button" class="gs-btn leave-btn" id="btn-leave" hidden><span class="lbl">↩ LEAVE</span><span class="sub">TAP</span></button>`);
  const help = h(`<div class="hide-help" hidden><kbd>SPACE</kbd> hold breath · <kbd>E</kbd> <span class="hh-leave">leave</span> · mouse to peek</div>`);
  root.prepend(mask); root.append(where, cue, breath, leave, help);

  let near = false, spot = null;
  const paintLeave = () => {
    leave.querySelector('.sub').textContent = near ? 'HOLD' : 'TAP';
    leave.classList.toggle('must-hold', near);
    leave.setAttribute('aria-label', near ? 'Leave hiding spot (press and hold, it is close)' : 'Leave hiding spot');
    help.querySelector('.hh-leave').textContent = near ? 'hold to leave' : 'leave';
  };
  wireHold(leave, { isHold: () => near, onDone: ({ held }) => emit(EV.UI_LEAVE, { held }) });

  // breath: press-and-hold for as long as you want to hold it (game owns the 4 s limit and drives gs:breath)
  const bStart = e => { e.preventDefault(); try { breath.setPointerCapture(e.pointerId); } catch (_) {} breath.classList.add('holding'); emit(EV.UI_BREATH, { holding: true }); };
  const bEnd = () => { if (!breath.classList.contains('holding')) return; breath.classList.remove('holding'); emit(EV.UI_BREATH, { holding: false }); };
  breath.addEventListener('pointerdown', bStart);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => breath.addEventListener(t, bEnd));
  breath.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); breath.classList.add('holding'); emit(EV.UI_BREATH, { holding: true }); } });
  breath.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') bEnd(); });
  breath.addEventListener('contextmenu', e => e.preventDefault());

  on(EV.HIDE, d => {
    spot = d.spot && SPOTS[d.spot] ? d.spot : null;
    const hiding = !!spot;
    document.body.classList.toggle('hiding', hiding);
    if (hiding) document.body.classList.remove('chase');
    [mask, breath, leave, help, where].forEach(x => x.hidden = !hiding);
    if (!hiding) { cue.hidden = true; near = false; paintLeave(); bEnd(); return; }
    mask.dataset.spot = spot; where.querySelector('.hw-spot').textContent = `HIDING · ${SPOTS[spot]}`;
    where.querySelector('.hw-left').textContent = d.secsLeft != null ? `${Math.ceil(d.secsLeft)}s` : '';
    where.classList.toggle('late', d.secsLeft != null && d.secsLeft <= 5);
    if (d.secsLeft != null && d.secsLeft <= 5) cue.querySelector('.sc-sub').textContent = "CAN'T STAY MUCH LONGER";
    paintLeave();
  });
  on(EV.NEAR, d => {
    const was = near; near = !!d.near;
    cue.hidden = !(near && spot);
    if (near && !was && spot) live('Stay still. It is close.');
    if (near) cue.querySelector('.sc-sub').textContent = d.dist != null ? `IT CAN HEAR YOU · ${Math.round(d.dist)}m` : 'IT CAN HEAR YOU';
    paintLeave();
  });
  on(EV.BREATH, d => {
    const b = Math.max(0, Math.min(1, d.b ?? 1));
    breath.style.setProperty('--b', b);
    breath.querySelector('.br-secs').textContent = `${Math.max(0, Math.ceil(d.secs ?? b * 4))}s`;
    breath.classList.toggle('empty', b <= 0);
    if (d.holding === false) breath.classList.remove('holding');
  });
  return { mask, cue, breath, leave };
}
