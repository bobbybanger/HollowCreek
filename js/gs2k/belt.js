// Survival belt: 1 flashlight (4 battery pips + ON/OFF), 2 road flares (xN), 3 the survival item (salt / holy water / medal). No bat.
import { EV, emit, on, h } from './events.js';

export function mountBelt(root) {
  const el = h(`<div class="belt" id="belt" role="toolbar" aria-label="Survival belt">
    <button type="button" class="gs-btn tool" data-slot="1" data-id="flash" aria-pressed="false">
      <kbd>1</kbd><span class="t-ico" aria-hidden="true">▮▸</span><span class="t-name">LIGHT</span>
      <span class="bat" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="t-state">OFF</span></button>
    <button type="button" class="gs-btn tool" data-slot="2" data-id="flare">
      <kbd>2</kbd><span class="t-ico" aria-hidden="true">✶</span><span class="t-name">FLARE</span><span class="t-state">×2</span></button>
    <button type="button" class="gs-btn tool item" data-slot="3" data-id="item">
      <kbd>3</kbd><span class="t-ico" aria-hidden="true">◆</span><span class="t-name">ITEM</span><span class="t-state">NONE</span></button>
  </div>`);
  root.append(el);
  const [fl, fr, it] = el.querySelectorAll('.tool');
  el.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') return; emit(EV.UI_TOOL, { slot: +b.dataset.slot, id: b.dataset.id }); }));
  const ICON = { salt: '▤', holywater: '♁', medal: '✠' };
  const st = { flash: { on: false, battery: 4 }, flares: 2, item: null };
  const paint = () => {
    const b = Math.max(0, Math.min(4, st.flash.battery | 0));
    fl.querySelectorAll('.bat i').forEach((p, i) => p.classList.toggle('on', i < b));
    fl.setAttribute('aria-pressed', String(!!st.flash.on));
    fl.querySelector('.t-state').textContent = b === 0 ? 'DEAD' : st.flash.on ? 'ON' : 'OFF';
    fl.classList.toggle('empty', b === 0); fl.setAttribute('aria-disabled', String(b === 0));
    fl.setAttribute('aria-label', `Flashlight, ${st.flash.on ? 'on' : 'off'}, battery ${b} of 4`);
    fr.querySelector('.t-state').textContent = st.flares > 0 ? `×${st.flares}` : 'NONE';
    fr.classList.toggle('empty', st.flares <= 0); fr.setAttribute('aria-disabled', String(st.flares <= 0));
    fr.setAttribute('aria-label', `Road flare, ${st.flares} left`);
    const i = st.item;
    it.classList.toggle('empty', !i); it.setAttribute('aria-disabled', String(!i));
    it.querySelector('.t-ico').textContent = i ? (ICON[i.id] || '◆') : '◇';
    it.querySelector('.t-name').textContent = i ? i.name : 'ITEM';
    it.querySelector('.t-state').textContent = !i ? 'NONE' : i.count == null ? 'HELD' : `×${i.count}`;
    it.setAttribute('aria-label', i ? `Survival item: ${i.name}${i.count != null ? `, ${i.count} left` : ''}` : 'Survival item slot, empty');
  };
  on(EV.BELT, d => { if (d.flash) Object.assign(st.flash, d.flash); if (d.flares != null) st.flares = d.flares; if ('item' in d) st.item = d.item ? { ...d.item, name: String(d.item.name || 'ITEM').toUpperCase().slice(0, 10) } : null; paint(); });
  paint();
  return { el };
}
