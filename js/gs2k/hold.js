// Hold-to-confirm. Duration comes from the --hold-duration CSS variable (read in JS, so CSS fill and JS timer never drift).
export function holdMs(el = document.documentElement) {
  const v = getComputedStyle(el).getPropertyValue('--hold-duration').trim();
  const n = parseFloat(v);
  const ms = /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n;
  return Number.isFinite(ms) && ms > 0 ? ms : 600;
}

// wireHold(btn, {onDone, isHold, mult}) -> {start, cancel}
//  isHold(): true = must hold, false = a plain tap fires onDone (used by LEAVE when no monster is near)
//  mult(): multiplier on --hold-duration (the sheriff call is 2x during a chase)
export function wireHold(btn, { onDone, isHold = () => true, mult = () => 1, onStart, onCancel } = {}) {
  if (!btn.querySelector(':scope > .fill')) btn.prepend(Object.assign(document.createElement('span'), { className: 'fill', ariaHidden: 'true' }));
  let timer = null;
  const start = () => {
    if (btn.disabled || timer) return;
    const ms = holdMs() * mult();
    btn.style.setProperty('--hold-ms', ms + 'ms');
    btn.classList.add('holding');
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
    onStart && onStart(ms);
    timer = setTimeout(() => { timer = null; btn.classList.remove('holding'); btn.classList.add('held'); setTimeout(() => btn.classList.remove('held'), 250); onDone && onDone({ held: true, ms }); }, ms);
  };
  const cancel = () => { if (!timer) return; clearTimeout(timer); timer = null; btn.classList.remove('holding'); onCancel && onCancel(); };
  btn.addEventListener('pointerdown', e => { if (!isHold()) return; e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (_) {} start(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => btn.addEventListener(t, cancel));
  btn.addEventListener('click', e => { if (!isHold() && !btn.disabled) onDone && onDone({ held: false, ms: 0 }); });
  btn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && isHold()) { e.preventDefault(); if (!e.repeat) start(); } });
  btn.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') cancel(); });
  btn.addEventListener('contextmenu', e => e.preventDefault());
  btn._hold = { start, cancel };
  return btn._hold;
}
