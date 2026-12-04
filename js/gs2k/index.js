// GRAVE SHIFT 2000s UI drop-in. mountGS2K() builds every component into one fixed overlay root and returns handles.
import { EV, emit, on, h } from './events.js';
import { mountSettings, renderSettings, getSettings, setGore, setReducedMotion, openSettings } from './settings.js';
import { mountDVR, fmtTime, NIGHT_DATES, dateForNight, shortDate } from './dvr.js';
import { mountNewGame } from './newgame.js';
import { mountChase } from './chase.js';
import { mountHide } from './hide.js';
import { mountBelt } from './belt.js';
import { mountPhone } from './phone.js';
import { mountLandline } from './landline.js';
import { mountChores } from './chores.js';
import { mountDeath } from './death.js';
import { holdMs, wireHold } from './hold.js';
import { setStorage, storageKind, validateUi2k, defaultUi2k, UI2K_VERSION } from './prefs.js';
import { getSeed, shareUrlFor } from './seedbox.js';
import { barsForPlace, SIGNAL_BY_PLACE, DEFAULT_BARS } from './phone.js';

export { EV, emit, on, holdMs, wireHold, setStorage, storageKind, validateUi2k, defaultUi2k, UI2K_VERSION, barsForPlace, SIGNAL_BY_PLACE, DEFAULT_BARS, getSeed, shareUrlFor, getSettings, setGore, setReducedMotion, renderSettings, openSettings, NIGHT_DATES, dateForNight, shortDate };

// storage: optional localStorage-shaped adapter (integration's getSharedStorage()). Omit it in standalone demos: falls back to localStorage, then memory.
export function mountGS2K({ root = document.body, hud = null, dvr = {}, clerk = null, storage = null } = {}) {
  setStorage(storage);
  let ui = document.getElementById('gs2k');
  if (!ui) { ui = h(`<div id="gs2k" class="gs2k"></div>`); root.append(ui); }
  if (!document.getElementById('gs-live')) ui.append(h(`<div id="gs-live" class="sr-only" aria-live="polite"></div>`));
  document.body.classList.add('calm');
  let name = '';
  on(EV.UI_NEWGAME, d => { name = d.name; });
  const api = {};
  api.dvr = mountDVR(ui, dvr);
  api.chase = mountChase(ui);
  api.hide = mountHide(ui);
  api.belt = mountBelt(ui);
  api.chores = mountChores(ui, { hud, clerk: clerk || (() => name.toUpperCase()) });
  api.phone = mountPhone(ui, { getTime: () => fmtTime(api.dvr.seconds).slice(0, 5), getDate: () => api.dvr.shortDate });
  api.landline = mountLandline(ui);
  mountSettings(ui);
  api.newgame = mountNewGame(ui);
  api.death = mountDeath(ui);
  // touch detection mirrors IS_TOUCH in the game: coarse pointer -> body.touch (bigger thumb-row layout)
  const touch = matchMedia('(pointer: coarse)');
  const setTouch = () => document.body.classList.toggle('touch', touch.matches);
  setTouch(); touch.addEventListener('change', setTouch);
  api.root = ui; api.storageKind = storageKind();
  return api;
}
