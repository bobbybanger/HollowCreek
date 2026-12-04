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
  CALL_DROPPED: 'gs:callDropped', // UI→game {source:'cell', number, contact, bars, location, reason, sanity:1, minutes:10}
  // persistence / run (integration/EVENTS.md names and payloads)
  RUN_NEW: 'gs:run:new',   // game→UI {mode, seed:{code,label,daily,...}|code, daily?, attempt?}   a run just started
  SEED: 'gs:seed',         // game→UI {seed, code, mode?, daily?, label?, shareText?, shareUrl?}  answer to gs:ui-seed
  FORGET: 'gs:forget',     // game→UI {removed?, goreLevel?, directorReset?}                      answer to gs:ui-forget
  SETTINGS: 'gs:settings', // game→UI {gore?, directorMode?}                                       authoritative gore (director blob)
  NEWGAME_ERROR: 'gs:newgame:error', // game→UI {code:'bad-seed'|'name-required'|..., message?, field?}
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
  UI_FORGET: 'gs:ui-forget',         // {keepGore:true}   Forget me confirmed (two-step)
  UI_SEED: 'gs:ui-seed',             // {input, action:'set'|'share'|'replay', mode?, url?, method?}  typed / Share (no pending) / Replay (old-day Graveyard: mode:'endless')
  UI_DEATH: 'gs:ui-death',           // {action:'retry'|'newrun'|'newgame'|'menu', mode}
});

export const emit = (type, detail = {}) => window.dispatchEvent(new CustomEvent(type, { detail }));
export const on = (type, fn) => { const f = e => fn(e.detail || {}); window.addEventListener(type, f); return () => window.removeEventListener(type, f); };

// tiny DOM helpers shared by the modules
export const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const live = text => { const r = document.getElementById('gs-live'); if (r) { r.textContent = ''; requestAnimationFrame(() => { r.textContent = text; }); } };
export const isRM = () => document.body.classList.contains('rm');
