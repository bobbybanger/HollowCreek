// GRAVE SHIFT 2000s UI: event bus on window CustomEvents.
// Game -> UI events are "gs:*". UI -> game events are "gs:ui-*". Full table in README.md.
export const EV = Object.freeze({
  // game -> UI
  CLOCK: 'gs:clock',     // {h,m,s,date?,running?}            DVR timestamp
  CAM: 'gs:cam',         // {id, label}                        DVR camera label
  THREAT: 'gs:threat',   // {level:'calm'|'threat'}            amber edge, body class
  CHASE: 'gs:chase',     // {on, text?}                        RUN stamp + heartbeat vignette
  CHASER: 'gs:chaser',   // {angle, dist, onScreen}            off-screen arrow (angle rad, 0=ahead, +=right)
  STAMINA: 'gs:stamina', // {s:0..1}                           stamina bar, WINDED at 0
  HIDE: 'gs:hide',       // {spot:'cooler'|'closet'|'counter'|null, secsLeft?}
  NEAR: 'gs:near',       // {near, dist?}                      STAY STILL + leave becomes a hold
  BREATH: 'gs:breath',   // {b:0..1, secs, holding?}           breath meter (game owns the timer)
  BELT: 'gs:belt',       // {flash:{on,battery 0..4}, flares, item:{id,name,count}|null}
  PHONE: 'gs:phone',     // {open} | {state:'ringing'|'connected'|'busy'|'ended'|'dropped', text?}
  SIGNAL: 'gs:signal',    // {bars:0..4, location?}           cell signal bars (4-bar display)
  LOCATION: 'gs:location',// {place, bars?}                   maps place→bars; landline only at counter
  LANDLINE: 'gs:landline',// {open} | {state:'connected'|'busy'|'ended', text?}
  CALL_DROPPED: 'gs:callDropped', // UI→game {source:'cell', number, contact, bars, location, reason, sanity:1}
  CHORE: 'gs:chore',     // {id,state:'new'|'done'|'late'|'failed',text,where?,when?} | {list:[...],night,reset:true}
  LOG: 'gs:log',         // {text, time?}                      LOG tab line
  DEATH: 'gs:death',     // {mode,cause,name,night,stats?}     instant, no knockout
  SHAKE: 'gs:shake',     // {power?:1}                         screen shake (no-op under reduced motion)
  MENU: 'gs:menu',       // {screen:'newgame'|'settings'|null}
  // UI -> game
  UI_NEWGAME: 'gs:ui-newgame',       // {name, mode:'story'|'endless'|'graveyard', gore, reducedMotion}
  UI_SETTINGS: 'gs:ui-settings',     // {gore:'explicit'|'implied', reducedMotion, rmSource:'user'|'system'}
  UI_RUN: 'gs:ui-run',               // {on}
  UI_LEAVE: 'gs:ui-leave',           // {held:boolean}
  UI_BREATH: 'gs:ui-breath',         // {holding}
  UI_TOOL: 'gs:ui-tool',             // {slot:1|2|3, id:'flash'|'flare'|'item'}
  UI_CALL: 'gs:ui-call',             // {number, contact|null, source:'cell'|'landline'}
  UI_HANGUP: 'gs:ui-hangup',         // {number, source:'cell'|'landline'}
  UI_PHONE: 'gs:ui-phone',           // {open:false}  player closed the phone
  UI_CLIPBOARD: 'gs:ui-clipboard',   // {open}
  UI_CHORE_TRACK: 'gs:ui-chore-track', // {id, tracked}
  UI_BACK: 'gs:ui-back',             // {from:'newgame'}  player backed out of a menu
  UI_DEATH: 'gs:ui-death',           // {action:'retry'|'newrun'|'newgame'|'menu', mode}
});

export const emit = (type, detail = {}) => window.dispatchEvent(new CustomEvent(type, { detail }));
export const on = (type, fn) => { const f = e => fn(e.detail || {}); window.addEventListener(type, f); return () => window.removeEventListener(type, f); };

// tiny DOM helpers shared by the modules
export const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const live = text => { const r = document.getElementById('gs-live'); if (r) { r.textContent = ''; requestAnimationFrame(() => { r.textContent = text; }); } };
export const isRM = () => document.body.classList.contains('rm');

// Cell signal by location (4-bar display). Malik: 3 bars at the counter, 50% in the lot, 0 in the cooler.
// Explicit `bars` on gs:signal / gs:location always wins. Unlisted indoor places default to 3.
export const SIGNAL_BY_PLACE = Object.freeze({ cooler: 0, lot: 2, pumps: 2, counter: 3, register: 3 });
export const DEFAULT_BARS = 3;
export function barsForPlace(place, bars) {
  if (bars != null && bars !== '') return Math.max(0, Math.min(4, bars | 0));
  if (place && Object.prototype.hasOwnProperty.call(SIGNAL_BY_PLACE, place)) return SIGNAL_BY_PLACE[place];
  return DEFAULT_BARS;
}
