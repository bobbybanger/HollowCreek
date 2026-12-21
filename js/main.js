// GRAVE SHIFT 3D — boot, render loop, interaction, settings.
import { Story } from './story.js';
import * as THREE from 'three';
import { PRESETS, LAYER, IS_TOUCH, loadSettings, saveSettings, SPOT, NAV_BOUNDS } from './config.js';
import { World } from './world.js';
import { Actors } from './actors.js';
import { Player } from './player.js';
import { FX } from './fx.js';
import { Audio as AU } from './audio.js';
import { Radio } from './radio.js';
import { Music } from './music.js';
import { installTrailerHooks } from './trailerhooks.js';
import { createCollisionGuard } from './collguard.js';
import { Ledger, applySky, scheduleTick, trafficGap, DOW } from './hollow.js';
import { Weekend } from './town/weekend.js';
import { Act3 } from './act3/act3.js';
import { Game } from './game.js';
import { Physics, NavGrid } from './collision.js';
import { Traffic } from './traffic.js';
import { Inventory } from './inventory.js';
import { holdMs } from './game.js';
import { mountGS2K, EV, emit, on, getSettings, renderSettings as renderGS2KSettings } from './gs2k/index.js';
import { createGameSession, bridgeWindow, seedFromLocation, getSharedStorage } from './integration/index.js';
// one shared storage adapter for the UI prefs, saves, dialogue memory and the director (Forget me wipes run data, keeps gore)
const sharedStorage = getSharedStorage();
import { GSGen } from './generator.js';
import { P2Runtime, p2Flags } from './p2rt.js';
import { mergeStatic } from './perf/merge.js';
import { optimizeScene } from './perf/optimize.js';
import { buildWorldDetail, tickWorldDetail } from './world/detail.js';
import { upgradeWorldGraphics } from './world/graphics.js';
import { InputBuffer } from './input.js';
import { Creatures } from './creatures/index.js';
import { ACTS } from './acts.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
// Imani p2 gameplay modules: after era pass + NPC life, enable with ?p2=1, one module at a time.
const P2 = p2Flags(params);            // ?p2=1 all, ?p2=0 none, ?p2=monsters,chase,… some; default P2_DEFAULT
const P2_ENABLED = P2.size > 0;
let gs = null;
const settings = loadSettings();
if(IS_TOUCH) document.body.classList.add('touch');
if(params.get('q') && PRESETS[params.get('q')]) settings.quality = params.get('q');
const Q = PRESETS[settings.quality] || PRESETS.med;

/* ---------- loading card (Jamal) ---------- */
window.GSLoading = {
  set(p, msg){ p = Math.max(0, Math.min(1, p)); const total = Math.round(p*180);
    $('counter').textContent = `${Math.floor(total/3600)}:${String(Math.floor(total%3600/60)).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;
    $('bar').style.transform = `scaleX(${p})`; $('tape').setAttribute('aria-valuenow', Math.round(p*100)); if(msg) $('status').textContent = msg;
    if(p >= 1) $('loading').classList.add('ready'); }
};
const STAGES = [[0.15,'CALIBRATING HEADS…'],[0.4,'LOADING THE LOT…'],[0.7,'THREADING INTERIOR…'],[0.92,'SYNCING TAPE…'],[1,'CLOCK IN']];

/* ---------- renderer ---------- */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias:false, powerPreference:'high-performance'});
const BASE_PR = Math.min(devicePixelRatio || 1, Q.pr, 2); renderer.setPixelRatio(BASE_PR); renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; // refreshed at ~15 Hz, never per flicker (LIGHTING.md)
const camera = new THREE.PerspectiveCamera(IS_TOUCH ? 72 : 68, innerWidth/innerHeight, 0.08, 520);
camera.layers.enable(LAYER.MAIN);

const manager = new THREE.LoadingManager();
manager.onProgress = (url, done, total)=>{ const p = done/total*0.95; GSLoading.set(p, (STAGES.find(s=>p<=s[0])||STAGES[4])[1]); };

const world = new World(renderer, Q, manager); Ledger.mount();
const actors = new Actors(world);
const player = new Player(camera, canvas, world.colliders, settings);
const fx = new FX(renderer, world.scene, camera, Q);
fx.setSize(innerWidth, innerHeight);

const eng = { settings, world, actors, player, renderer, camera, fx, testMode: params.has('test'), counterPos: new THREE.Vector3(SPOT.clerk[0],0,SPOT.clerk[1]), monitorPos: new THREE.Vector3(-9.0,0,-1.8),
  show(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); },
  setControl(on, modal){ player.enabled = on && !modal; this._ctlModal = !player.enabled && !!modal; this._ctlT = 0; if(!on || modal){ player.unlock(); } updateTouchUI(); },
  resetPlayer(){ player.pos.set(SPOT.playerStart[0],0,SPOT.playerStart[1]); player.yaw = Math.PI; player.pitch = -0.12; if(player.body){ player.body.x=player.pos.x; player.body.z=player.pos.z; } },
  toTitle(){ game.G.phase = 'idle'; game.closeAll(); this.setControl(false); this.show('title'); document.body.classList.remove('shift'); $('btn-continue').hidden = !hasContinue(); },
  sting(){ if(!settings.fx) return; glitch = 1.0; const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); this.shake(); },
  shake(){ if(!settings.fx) return; document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); }
};
const game = new Game(eng);
if(params.has('cinematic') || params.has('trailer')) document.body.classList.add('cinematic');
// the score: scene cues, tension layer and ducking (js/music.js). eng.audio is the hook creatures/reveal.js uses to duck the music.
eng.audio = Music; Music.init(game, eng);
{ const unlock = ()=>{ AU.start(); if(AU.started) ['pointerup','touchend','keydown'].forEach(ev=>removeEventListener(ev, unlock, true)); };   // title music starts on the first tap or key (mobile autoplay unlock)
  ['pointerup','touchend','keydown'].forEach(ev=>addEventListener(ev, unlock, true)); }
let glitch = 0, shadowT = 1;

/* ---------- interactables ---------- */
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const G = ()=>game.G;
const active = ()=>{ const p = G().phase; return p==='active' || p==='weekend'; };
let weekend = null;
// Saturday in progress, or Saturday done and Sunday day not finished yet (M5)
function weekendPending(){ const a = Ledger.d.act2; return !!(a && a.weekend && a.flags && !a.flags.act2Complete); }
const curAt = ()=>{ const c = G().cur; return c && c.state==='counter' ? c : null; };
const INTER = [
  { id:'customer', pos:()=>{ const c = G().cur; return c && c.actor && c.state!=='arriving' ? c.actor.root.position.clone().setY(1.45) : null; }, range:3.2,
    label:()=>{ const c = G().cur; return c.state==='counter' ? (c.greeted ? `Deal with ${c.name}` : `Serve ${c.name}`) : `Look at ${c.name}`; },
    use:()=>{ const c = G().cur; if(c.state==='counter'){ if(player.area==='counter') game.greet(); else game.observe(); } else game.sheet('LOOKING', `<p>${c.appearance}</p>`); } },
  { id:'register', pos:()=>V(SPOT.register[0],1.15,SPOT.register[1]), range:2.2, ok:()=>!!curAt(), label:()=>'Use the register', use:()=>game.greet() },
  { id:'monitors', pos:()=>V(-9.15,1.45,-1.8), range:2.6, label:()=>'Watch the security monitors', use:()=>game.openCams() },
  { id:'phone', pos:()=>V(-9.38,1.45,-0.75), range:2.0, label:()=>'Wall phone: call the sheriff', use:()=>game.openPhone() },
  { id:'radio', pos:()=>V(-8.1,1.1,-0.15), range:1.8, label:()=>'Turn the radio dial', use:()=>{ const m = Radio.next(); if(m){ Radio.userOff = (m==='RADIO OFF'); game.toastMsg('📻 '+m); } else game.radio(); } },
  { id:'chore', hold:true, btn:'DO IT / HOLD', cone:0.7, range:2.6, pos:()=>game.chores3d ? game.chores3d.inter(V, player).pos() : null, ok:()=>!!game.chores3d && game.chores3d.inter(V, player).ok(), label:()=>game.chores3d.inter(V, player).label(), use:()=>game.chores3d.inter(V, player).use() },
  { id:'mirror', pos:()=>V(-2.4,2.45,2.75), range:7, cone:0.08, label:()=>'Check the shoplift mirror', use:()=>game.lookMirror() },
  { id:'floor', pos:()=>{ const c = G().cur; return c && c.actor ? c.actor.root.position.clone().setY(0.02).add(V(0,0,0.7)) : V(SPOT.door[0],0.02,2.2); }, range:3.5, cone:0.12, label:()=>'Look at the floor', use:()=>game.lookFloor() },
  { id:'doorglass', pos:()=>V(SPOT.door[0],1.4,SPOT.door[1]), range:3.5, cone:0.12, label:()=>'Look at the door glass', use:()=>game.lookDoor() },
  { id:'breaker', pos:()=>V(SPOT.breaker[0],1.65,SPOT.breaker[1]), range:2.2, label:()=>!world.power ? 'Reset the breaker' : (game.eventAt('breaker') ? 'Check the breaker box' : 'Breaker box'), use:()=>{ const ev = game.eventAt('breaker'); if(ev) game.resolveEvent(ev); else if(!world.power){ world.power = true; AU.breaker(); } else game.toastMsg('Every switch is on. The labels are in a dead man\'s handwriting.'); } },
  { id:'backroom', pos:()=>V(-6.0,0.8,-8.5), range:2.8, ok:()=>!!game.eventAt('back-room'), label:()=>'Check the noise', use:()=>game.resolveEvent(game.eventAt('back-room')) },
  { id:'bathroom', pos:()=>V(SPOT.restroomDoor[0],1.0,-7.2), range:2.8, label:()=>'Check the restroom', use:()=>game.bathroom() },
  { id:'pumps', pos:()=>V(SPOT.carPark[0],1.0,SPOT.carPark[1]), range:5.0, ok:()=>!!game.eventAt('pumps') || !!(G().cur && G().cur.car), label:()=>game.eventAt('pumps') ? 'Check the car at the pumps' : 'Look in the car', use:()=>{ const ev = game.eventAt('pumps'); if(ev) return game.resolveEvent(ev); const c = G().cur; const t = c.tells.find(t=>t.id.endsWith('noHeadlights')); if(t) game.sheet('THE CAR', `<p>${game.reveal(c,t)}</p>`); else game.sheet('THE CAR', `<p>${c.id==='n2-c6-hank-loomis' ? 'There is somebody sitting in the passenger seat, perfectly still, facing the store.' : 'A normal car. Fast-food wrappers, a map of Georgia, a rosary on the mirror.'}</p>`); } },
  { id:'booth', pos:()=>V(SPOT.booth[0],1.4,SPOT.booth[1]), range:2.2, label:()=>'Pay phone', use:()=>game.toastMsg('The pay phone is dead. The cord has been cut, neatly, from the inside of the booth.') }
];
let hot = null;
const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
function skuLabel(it, fallback){ return ((it && it.name) || fallback || '').replace(/\s*\(.*\)/,'').toUpperCase(); }
function carryHot(){
  const inv = eng.inv, p = player;
  if(game.carry){
    const aim = game.aimStock();
    if(aim && aim.ok){
      const it = aim.it, full = it.qty >= it.shelfMax;
      return { id:'stock', hold:!full, holdRepeat:true, disabled:full,
        label:()=> full ? `Shelf is full (${it.qty}/${it.shelfMax})` : `STOCK ${skuLabel(it)} / HOLD · ${it.qty}/${it.shelfMax}`,
        use:()=>game.stockRow() };
    }
    if(aim && !aim.ok) return { id:'wrong-shelf', disabled:true, label:()=>`✖ WRONG SHELF: this is ${skuLabel(aim.it)}`, use:()=>{} };
    return null;
  }
  if(!inv || game.panelOpen) return null;
  const n = inv.nearestCase(p.pos.x, p.pos.z, 1.85);
  if(!n) return null;
  const it = inv.items.get(n.sku);
  return { id:'case', label:()=>`PICK UP ${skuLabel(it, n.sku)}`, use:()=>game.pickCase(n) };
}
function pickInteract(){
  hot = null; if(!active() || !player.enabled && !game.panelOpen){ const pr0 = $('prompt'); if(pr0 && !pr0.hidden){ pr0.hidden = true; $('crosshair').classList.remove('hot'); } return; }
  const ch = carryHot();
  if(!(game.carry && ch)){
    camera.getWorldDirection(fwd); let best = 1e9;
    for(const it of INTER){
      if(it.ok && !it.ok()) continue; const p = it.pos(); if(!p) continue;
      tmp.subVectors(p, camera.position); const d = tmp.length(); if(d > it.range) continue;
      const ang = Math.acos(Math.min(1, tmp.normalize().dot(fwd))); const cone = (it.cone || 0.32) + (IS_TOUCH ? 0.1 : 0) + 0.25/Math.max(d,0.6);
      if(ang > cone) continue; const score = ang*3 + d*0.1; if(score < best){ best = score; hot = it; }
    }
  }
  if(ch && (game.carry || !hot)) hot = ch;
  const pr = $('prompt'), btn = $('btn-use');
  if(hot){ pr.hidden = false; pr.innerHTML = (IS_TOUCH || hot.hold ? '' : '[E] ') + (hot.hold && !IS_TOUCH ? '<span class="kc hold">E</span> ' : '') + hot.label();
    pr.classList.toggle('bad', !!(hot.disabled)); $('crosshair').classList.add('hot'); }
  else { pr.hidden = true; pr.classList.remove('bad'); $('crosshair').classList.remove('hot'); }
  const showUse = !!hot && (IS_TOUCH || hot.hold);
  btn.hidden = !showUse || (game.panelOpen && !ch);
  if(hot){ btn.textContent = hot.hold ? (hot.btn || 'STOCK / HOLD') : (hot.id==='case' ? 'PICK UP' : 'USE'); btn.classList.toggle('hold', !!hot.hold); btn.disabled = !!hot.disabled; }
  if($('btn-drop')) $('btn-drop').hidden = !game.carry;
}
function use(){ if(game.weekend && game.weekend._entering){ InputBuffer.push(use, 'use'); return; } if(game.dlg.waiting || game.dlg.typing && game.dlg.wait){ game.tapDialogue(); return; } if(hot && !hot.disabled && !hot.hold){ AU.click(); hot.use(); } }

let holding = false, holdRaf = 0, keyHeld = false, ptrHeld = false;
function holdStart(){
  if(game.dlg.waiting || game.dlg.typing && game.dlg.wait){ game.tapDialogue(); return; }
  if(!hot || !hot.hold || hot.disabled){ if(hot && !hot.hold && !hot.disabled) use(); return; }
  if(holding) return; holding = true;
  const btn = $('btn-use'); btn.classList.add('holding','progress'); $('crosshair').classList.add('progress');
  const ms = holdMs(settings.hold); const t0 = performance.now();
  const tick = (now)=>{
    if(!holding) return;
    const p = Math.min(1, (now-t0)/ms);
    btn.style.setProperty('--p', p); $('crosshair').style.setProperty('--p', p);
    if(p>=1){ holdStop(); if(hot && hot.hold && !hot.disabled){ AU.click(); hot.use(); } if((ptrHeld || keyHeld) && hot && hot.hold && !hot.disabled) holdStart(); return; }
    holdRaf = requestAnimationFrame(tick);
  };
  holdRaf = requestAnimationFrame(tick);
}
function holdStop(){ holding = false; if(holdRaf){ cancelAnimationFrame(holdRaf); holdRaf = 0; } const btn = $('btn-use'); btn.classList.remove('holding','progress'); $('crosshair').classList.remove('progress'); btn.style.setProperty('--p', 0); $('crosshair').style.setProperty('--p', 0); }
function holdPointerDown(e){ if(hot && hot.hold && !hot.disabled){ ptrHeld = true; e && e.preventDefault(); holdStart(); } }
function holdPointerUp(){ const was = ptrHeld; ptrHeld = false; if(holding) holdStop(); else if(was===false) return; }

/* ---------- input ---------- */
player.onTap = ()=>use();
// CONTROLS.md: with one thumb resting on the stick or look area, phones don't turn a second finger's tap into a click,
// so choice buttons, sheet options and HUD buttons ignored the tap and the game looked stuck. While another finger is down,
// a clean tap on a button (down + up on it, < 14 px travel) clicks it directly; the browser's own click, if it comes, is dropped.
{ const live = new Set(), taps = new Map();
  const btnOf = t => t && t.closest ? t.closest('button:not(.hold):not([disabled]), [role=button]') : null;
  document.addEventListener('pointerdown', e=>{ if(e.pointerType !== 'touch') return; live.add(e.pointerId); const b = btnOf(e.target);
    if(b) taps.set(e.pointerId, { b, x: e.clientX, y: e.clientY, multi: live.size > 1 }); }, true);
  const end = e=>{ if(e.pointerType !== 'touch') return; const others = live.size > 1; live.delete(e.pointerId); const d = taps.get(e.pointerId); taps.delete(e.pointerId);
    if(!d || e.type !== 'pointerup' || !(others || d.multi)) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if(Math.hypot(e.clientX - d.x, e.clientY - d.y) < 14 && hit && d.b.contains(hit) && d.b.isConnected){ d.b._synth = performance.now(); d.b.click(); } };
  ['pointerup', 'pointercancel'].forEach(t=>document.addEventListener(t, end, true));
  document.addEventListener('click', e=>{ const b = btnOf(e.target); if(b && b._synth && e.isTrusted && performance.now() - b._synth < 600){ e.stopImmediatePropagation(); e.preventDefault(); b._synth = 0; } }, true);
  addEventListener('blur', ()=>{ live.clear(); taps.clear(); }); }
player.onStep = (p)=>AU.step(p, p.z > 3.05);
player.onLockChange = (l)=>{ $('clicklock').hidden = l || IS_TOUCH || !active() || !player.enabled; };
canvas.addEventListener('click', ()=>{ AU.start(); if(IS_TOUCH) return; if(!player.locked && active() && player.enabled){ player.lock(); return; } if(player.locked) use(); });
addEventListener('keydown', e=>{
  AU.start();
  if(game._bannerRes && (e.code==='KeyE' || e.code==='Space' || e.code==='Enter')){ game._bannerRes(); return; }
  if(e.code==='Escape'){ if(!$('settings-modal').hidden){ closeTitleSettings(); return; } if(game.weekend && game.weekend.busy){ const sk = $('cliff-skip'); if(sk && !sk.hidden) sk.click(); return; } if(!$('sheet').hidden) game.closeSheet(); else if(game.camsOpen) game.closeCams(); else if(!$('phone').hidden){ $('phone').hidden = true; eng.setControl(true); } else if(game.panelOpen) game.closePanel(); else if(active()) togglePause(); return; }
  if(e.repeat) return;
  if(e.code==='KeyQ'){ if(game.carry){ game.dropCarry(false); return; } }
  if(e.code==='KeyE' || e.code==='Space'){ if(!$('sheet').hidden && e.code==='KeyE'){ game.closeSheet(); return; } if(hot && hot.hold){ keyHeld = true; holdStart(); } else use(); }
  if(!active()) return;
  if(e.code==='KeyL' || e.code==='KeyC') $('btn-log').click();
  if(e.code==='KeyZ') game.toggleWait();
  if(game.panelOpen && $('sheet').hidden){ if(e.code==='KeyO') game.observe(); if(e.code==='KeyT') game.talk(); if(e.code==='KeyI') game.items();
    if(e.code==='KeyF') $('dec-serve')._hold.start(); if(e.code==='KeyX') $('dec-refuse')._hold.start(); }
  if(game.camsOpen){ const ids = ['store','pumps','lot','back']; const k = '1234'.indexOf(e.key); if(k>=0) game.selectCam(ids[k]); }
  if(!$('phone').hidden && e.code==='KeyH') $('dec-call')._hold.start();
});
addEventListener('keyup', e=>{ if(e.code==='KeyF') $('dec-serve')._hold.cancel(); if(e.code==='KeyX') $('dec-refuse')._hold.cancel(); if(e.code==='KeyH') $('dec-call')._hold.cancel(); if(e.code==='KeyE' || e.code==='Space'){ keyHeld = false; holdStop(); } });
$('btn-use').addEventListener('click', e=>{ e.stopPropagation(); if(hot && hot.hold) return; use(); });
['pointerdown'].forEach(ev=>$('btn-use').addEventListener(ev, e=>{ e.stopPropagation(); holdPointerDown(e); }));
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('btn-use').addEventListener(ev, ()=>holdPointerUp()));
const drop = ()=>{ if(game.carry) game.dropCarry(false); };
$('btn-drop').addEventListener('click', e=>{ e.stopPropagation(); drop(); });
canvas.addEventListener('pointerdown', e=>{ if(player.locked && hot && hot.hold) holdPointerDown(e); });
canvas.addEventListener('pointerup', ()=>{ if(ptrHeld) holdPointerUp(); });
$('night-banner').addEventListener('click', ()=>AU.start());
// TALK-CONTROLS fix: the decision line after Serve / Refuse / Sheriff is tapped while the phase is still 'resolving', so
// setControl(true) hid #touch (stick + look zone) and nothing showed it again when the phase went back to 'active':
// after the customer walked away the phone had no touch controls. Keep the touch UI in step with the phase every frame.
let touchShown = null;
function syncTouchUI(){ const want = IS_TOUCH && active(); if(want !== touchShown){ touchShown = want; updateTouchUI(); if(want) player.releaseAll(); } }
function updateTouchUI(){ touchShown = IS_TOUCH && active(); $('touch').hidden = !IS_TOUCH || !active(); $('btn-wait').hidden = !IS_TOUCH || !active(); $('btn-wait-desk').hidden = IS_TOUCH || !active();
  $('clicklock').hidden = IS_TOUCH || player.locked || !active() || !player.enabled; }
function togglePause(){ const p = $('pause'); const show = p.hidden; p.hidden = !show; G().paused = show; AU.suspend(show); eng.setControl(!show, show); if(show) renderSettings($('settings-pause')); }
$('btn-pause').onclick = togglePause; $('btn-resume').onclick = togglePause; $('btn-quit').onclick = ()=>{ $('pause').hidden = true; G().paused = false; AU.suspend(false); eng.toTitle(); };
document.addEventListener('visibilitychange', ()=>{ if(document.hidden && active() && $('pause').hidden) togglePause(); });

/* ---------- settings ---------- */
function applySettings(){ document.body.classList.toggle('fx-on', settings.fx); document.body.classList.toggle('big-text', settings.big); AU.setMuted(settings.muted);
  document.documentElement.style.setProperty('--hold-duration', settings.hold+'ms'); saveSettings(settings); }
function renderSettings(el){
  el.innerHTML = '';
  const rows = [['muted','SOUND', v=>!v?'ON':'OFF', ()=>settings.muted = !settings.muted],
    ['fx','FLICKER / STATIC', v=>v?'ON':'OFF', ()=>settings.fx = !settings.fx],
    ['big','BIG TEXT', v=>v?'ON':'OFF', ()=>settings.big = !settings.big],
    ['textSpeed','TEXT SPEED', v=>({normal:'NORMAL',fast:'FAST',instant:'INSTANT'})[v||'fast'], ()=>settings.textSpeed = {normal:'fast',fast:'instant',instant:'normal'}[settings.textSpeed||'fast']],
    ['hold','HOLD TO CONFIRM', v=>v+' ms', ()=>settings.hold = {400:600,600:900,900:400}[settings.hold] || 600],
    ['quality','QUALITY', v=>PRESETS[v].name + (v!==settings._loaded ? ' (reload)' : ''), ()=>{ const o = ['low','med','high']; settings.quality = o[(o.indexOf(settings.quality)+1)%3]; }],
    ['sens','LOOK SPEED', v=>v.toFixed(1)+'×', ()=>settings.sens = {0.6:1.0,1:1.4,1.4:0.6}[settings.sens] || 1.0],
    ['invertY','INVERT LOOK', v=>v?'ON':'OFF', ()=>settings.invertY = !settings.invertY]];
  rows.forEach(([k,l,f,t])=>{ const b = document.createElement('button'); b.className = 'toggle'; b.innerHTML = `${l} <b>${f(settings[k])}</b>`; b.onclick = ()=>{ t(); applySettings(); renderSettings(el); }; el.appendChild(b); });
  if(settings.quality !== settings._loaded){ const b = document.createElement('button'); b.className = 'btn dark'; b.textContent = 'RELOAD NOW'; b.onclick = ()=>location.reload(); el.appendChild(b); }
  // Aaliyah's block: Gore, Reduced motion, run code + Share, Forget me (two-step confirm sheet -> gs:ui-forget -> session.forgetMe)
  el.appendChild(renderGS2KSettings());
}
settings._loaded = settings.quality;
applySettings();
function act2Done(){ const a = Ledger.d.act2; return !!(a && a.flags && a.flags.act2Complete); }
function hasContinue(){ try { return weekendPending() || act2Done() || !!(gs && gs.saves.summary().length); } catch(e){ return weekendPending() || act2Done(); } }

/* ---------- title wiring ---------- */
$('ctrl-hint').textContent = IS_TOUCH ? 'Left stick to walk • drag right side to look • tap USE' : 'WASD walk • mouse look • E use • Z wait • Esc pause';
$('btn-start').onclick = ()=>{ AU.start(); emit(EV.MENU, { screen: 'newgame' }); };
$('btn-continue').onclick = ()=>{ AU.start(); if(weekendPending() && weekend){ weekend.resume(); return; } if(act2Done()){ eng.show('act3-soon'); return; } game.continueGame(); if(!IS_TOUCH) player.lock(); };
$('btn-soon').onclick = ()=>{ $('btn-soon-again').hidden = true; eng.show('coming-soon'); };
$('btn-soon-back').onclick = ()=>eng.toTitle();
$('btn-soon-again').onclick = ()=>{ AU.start(); emit(EV.MENU, { screen: 'newgame' }); };
$('btn-howto').onclick = ()=>eng.show('howto'); $('btn-howto-back').onclick = ()=>eng.show('title');
function openTitleSettings(){ renderSettings($('settings-title')); $('settings-modal').hidden = false; }
function closeTitleSettings(){ if($('settings-modal').hidden) return; $('settings-modal').hidden = true; }
$('btn-settings').onclick = openTitleSettings;
$('settings-close').onclick = closeTitleSettings;
$('settings-modal').addEventListener('pointerdown', e=>{ if(e.target === $('settings-modal')) closeTitleSettings(); });
$('pause').addEventListener('pointerdown', e=>{ if(e.target === $('pause') && !$('pause').hidden) togglePause(); });


const ui = mountGS2K({
  storage: sharedStorage,
  hud: $('hud'),
  dvr: { cam: 1, label: 'REGISTER', date: '10/24/2005', night: 1, h: 22, m: 0, s: 0 },
  clerk: () => (game.PLAYER || '').toUpperCase()
});
ui.root.dataset.shakeTarget = 'gl';
document.documentElement.style.setProperty('--gs-hud-h', '52px');
document.documentElement.style.setProperty('--gs-thumb-h', IS_TOUCH ? '96px' : '0px');
// Phone HUD is two rows in portrait, so the DVR stamp and radio ticker follow the real bar height.
function syncHudChrome(){
  const hud = $('hud');
  if(!hud) return;
  const phone = document.body.classList.contains('touch') && matchMedia('(max-width: 960px)').matches;
  if(!phone){ document.documentElement.style.setProperty('--gs-hud-h', '52px'); return; }
  const h = Math.ceil(hud.getBoundingClientRect().height);
  if(h < 24) return;
  document.documentElement.style.setProperty('--gs-hud-h', h + 'px');
}
addEventListener('resize', syncHudChrome);
matchMedia('(max-width: 960px)').addEventListener('change', syncHudChrome);
if(window.ResizeObserver){ const hudEl = $('hud'); if(hudEl) new ResizeObserver(syncHudChrome).observe(hudEl); }
syncHudChrome();

on(EV.UI_BACK, () => { /* stay on title */ });
on(EV.UI_CALL, d => { game.onSheriffCall(d); });
on(EV.UI_HANGUP, () => { game.e.setControl(true); });
on(EV.UI_PHONE, d => { if(d && d.open === false) game.e.setControl(true); });
on(EV.UI_CLIPBOARD, d => { if(game.G.phase === 'active') game.e.setControl(!d.open, !!d.open); });
on(EV.CALL_DROPPED, d => { const san = (d && d.sanity) || 1; const mins = (d && d.minutes) != null ? d.minutes : 10; game.spend(mins); game.change('sanity', -san); game.log(`The call dropped. Weak signal. (-${mins} min, -${san} Sanity)`, 'PHONE'); });
on(EV.UI_SETTINGS, d => { if(d && d.gore) game.gore = d.gore; });

let lastPlace = '';
// WGHC/WHCR/WSOL beds: on while the shift is live, ducked under dialogue, off for report/cliffhanger/pause
function radioTick(){
  try{
    const ph = G().phase, live = ph==='active' && !G().paused;
    const porch = ph==='weekend' && game.weekend && game.weekend.radioOn && !G().paused;
    // Act II: the weekend picks the set (porch / diner / car) and its station; the shift keeps the counter set
    const wk = porch ? game.weekend : null, at = (wk && wk.radioAt) || [-5.65, 1.1, -1.05];
    if(Radio.ready) Radio.place(at[0], at[1], at[2]);
    if(wk && wk.radioIdx != null && Radio.on && Radio.idx !== wk.radioIdx) Radio.start(wk.radioIdx);
    if((live || porch) && AU.started && !Radio.on && !Radio.userOff){ Radio.start(wk && wk.radioIdx != null ? wk.radioIdx : (Radio.idx||0)); if(Radio.ready) Radio.place(at[0], at[1], at[2]); }
    else if(!live && !porch && Radio.on) Radio.stop();
    if(Radio.on){ const d = game.dlg; Radio.duck(!!(d && (d.timer || d.wait)) || !!(G().cur && G().cur.state==='counter')); Radio.mute(AU.muted); }
  }catch(e){}
}
// time-of-day sky + weekday schedule (live shift only; story cutscenes and the cliffhanger own the sky otherwise)
function skyTick(){
  try{
    const g = G(); if(g.phase !== 'active' || eng.camOverride) return;
    applySky(world, renderer, g.clock, g.night);
    if(eng.traffic) eng.traffic.gapMul = trafficGap(g.night, g.clock);
    scheduleTick(g, e => {
      game.log(e.text, 'SCHEDULE'); if(e.fx !== 'radio') game.toastMsg('🕐 ' + e.text);
      if(e.fx === 'through' && eng.traffic) for(let i = 0; i < (e.n||1); i++) setTimeout(()=>{ try{ eng.traffic.spawnThrough(); }catch(_){} }, i*2200);
      else if(e.fx === 'pumps' && eng.traffic) for(let i = 0; i < (e.n||1); i++) setTimeout(()=>{ try{ if(eng.traffic.lot) return; const C = eng.traffic.spawnCustomer(null); if(C){ C.kind = 'ambient'; C.idle = 25 + Math.random()*20; } }catch(_){} }, 4000 + i*6000);
      else if(e.fx === 'radio' && Radio.on) Radio.glitch('bleed', 2.5);
    });
  }catch(e){ console.warn('skyTick', e); }
}
function syncSignal(){
  if(!game.G || game.G.phase === 'idle') return;
  const place = game.playerPlace ? game.playerPlace() : 'counter';
  if(place === lastPlace) return;
  lastPlace = place;
  emit(EV.LOCATION, { place });
}

/* ---------- CCTV ---------- */
let camTick = 0, camIdx = 0;
function crtUpdate(t, dt){
  // in-world monitors: refresh one feed at a time, ~12 fps total, only when you're inside
  camTick += dt; const inside = player.pos.distanceTo(eng.monitorPos) < 3.2;
  if(world.crtScreens.length && !world.crtMats){ world.crtMats = world.cams.map(c=>fx.crtMaterial(c.rt.texture)); world.crtScreens.forEach((s,i)=>{ if(s) s.material = world.crtMats[i]; }); }
  if(world.crtMats){ world.crtMats.forEach(m=>{ m.uniforms.uTime.value = t; m.uniforms.uOff.value = world.power ? 0 : 1; }); }
  if(!world.power) return;
  // DVR OSD follows the shift clock (night date + game time); low sanity adds macroblock glitching
  { const G0 = G(); fx.dvrGlitch = Math.max(0, (60 - (G0.sanity ?? 100)) / 120);
    const ds = game.dvrDate ? game.dvrDate() : '10/24/2005', mm = /^(\d+)\/(\d+)\/(\d+)/.exec(ds) || [0,10,24,2005];
    const mins = (G0.clock || 0); fx.dvrTime = new Date(+mm[3], +mm[1]-1, +mm[2], 22, 0, 0); fx.dvrTime.setMinutes(fx.dvrTime.getMinutes() + mins); fx.dvrTime.setSeconds(Math.floor((t*7) % 60));
    if(G0.phase === 'weekend' && game.weekend){ const a3d = game.weekend.a3day; const when = a3d ? new Date(2005, 10, a3d === 'wed' ? 2 : 1, 0, 0, 0) : new Date(2005, 9, 29, 0, 0, 0); when.setMinutes(game.weekend.minute || 0); fx.dvrTime = when;
      if(game.weekend.locksCam2) fx.dvrGlitch = Math.max(fx.dvrGlitch, (game.weekend.act() && game.weekend.act().debt >= 6) ? 0.85 : 0.62); } }
  const forceCrt = !!(game.weekend && game.weekend.forceCrt);
  const period = game.camsOpen ? 1/15 : (forceCrt ? 0.45 : 1/8);
  if(camTick >= period && (inside || game.camsOpen || forceCrt)){ camTick = 0;
    if(game.camsOpen){ world.cams.forEach(c=>fx.renderCam(world.scene, c, period)); }
    else { fx.renderCam(world.scene, world.cams[camIdx], period*world.cams.length); camIdx = (camIdx+1) % world.cams.length; }
  }
}
function drawCamOverlay(t){
  if(!game.camsOpen) return;
  const sel = world.cams.find(c=>c.id===game.camSel);
  fx.blitToRect(sel.rt.texture, $('cam-main').getBoundingClientRect(), t, 0.12 + (100-G().sanity)/400, !world.power);
  document.querySelectorAll('.cam-thumb').forEach(b=>{ const c = world.cams.find(x=>x.id===b.dataset.cam); fx.blitToRect(c.rt.texture, b.getBoundingClientRect(), t, 0.15, !world.power); });
  $('cam-time').textContent = `${game.dvrDate ? game.dvrDate() : '10/24/2005'}  ${$('hud-clock').textContent}`;
}

/* ---------- main loop ---------- */
const clock = { last: performance.now(), elapsedTime: 0, getDelta(){ const n = performance.now(), d = (n - this.last)/1000; this.last = n; this.elapsedTime += d; return d; } }; let fpsAcc = 0, fpsN = 0; eng.fps = 0;
/* ---------- frame timing, dynamic resolution, first-launch quality check (PERFORMANCE.md §1, §3.9, §7) ---------- */
const FT = new Float32Array(120); let ftI = 0, ftN = 0, ftLast = performance.now(); const ftSorted = new Float32Array(120);
function ftStats(){ const n = ftN; if(!n) return { p50:0, p95:0, max:0 }; ftSorted.set(FT); const a = ftSorted.subarray(0, n).sort(); return { p50:a[Math.floor(n*0.5)], p95:a[Math.min(n-1, Math.floor(n*0.95))], max:a[n-1] }; }
const DYN = { on: !params.has('nodynres') && (!params.has('test') || params.has('dynres')), scale: 1, hiT: 0, loT: 0, check: 0, min: 0.7 };
function applyScale(){ const pr = BASE_PR * DYN.scale; renderer.setPixelRatio(pr); if(fx.composer && fx.composer.setPixelRatio) fx.composer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); fx.setSize(innerWidth, innerHeight); }
function dynTick(dt){ if(!DYN.on || document.hidden) return; DYN.check += dt; if(DYN.check < 0.5) return; DYN.check = 0; const s = ftStats();
  if(s.p95 > 30){ DYN.hiT += 0.5; DYN.loT = 0; if(DYN.hiT >= 2 && DYN.scale > DYN.min){ DYN.scale = Math.max(DYN.min, +(DYN.scale - 0.1).toFixed(2)); DYN.hiT = 0; applyScale(); } }
  else if(s.p95 < 14){ DYN.loT += 0.5; DYN.hiT = 0; if(DYN.loT >= 5 && DYN.scale < 1){ DYN.scale = Math.min(1, +(DYN.scale + 0.05).toFixed(2)); DYN.loT = 0; applyScale(); } }
  else { DYN.hiT = 0; DYN.loT = 0; } }
eng.dyn = DYN; eng.ftStats = ftStats;
// first launch on desktop with no saved quality: watch 90 title-screen frames, save a better default for next launch (Settings still overrides)
const AUTOQ = { on: !params.has('test') && !params.get('q') && !JSON.parse(localStorage.getItem('gs3d_settings')||'{}').quality, n: 0 };
function autoQTick(){ if(!AUTOQ.on || !$('title') || !$('title').classList.contains('active')) return; if(++AUTOQ.n < 120) return; AUTOQ.on = false; const s = ftStats();
  let q = settings.quality; if(s.p50 > 28) q = 'low'; else if(s.p50 < 12 && !IS_TOUCH && settings.quality === 'med') q = 'high';
  settings.autoQ = { p50: Math.round(s.p50), from: settings.quality, to: q }; settings.quality = q; saveSettings(settings); }
const guard = createCollisionGuard(eng); eng.guard = guard; eng.syncTouchUI = ()=>syncTouchUI(); actors.guard = guard;
// CONTROLS.md safety net: if a modal (dialogue line, choice box, sheet, panel, phone...) switched control off and has since
// closed without switching it back on, give control back after 0.4 s. Cutscenes switch control off as non-modal and are never touched.
function modalOpen(){ const b = document.body.classList, g = game, d = g.dlg || {}, dl = $('dialogue');
  return G().paused || !$('pause').hidden || !$('settings-modal').hidden || !$('sheet').hidden || g.panelOpen || g.camsOpen || d.waiting || d.typing && d.wait
    || (!dl.hidden && (dl.classList.contains('choosing') || dl.classList.contains('waiting'))) || ['sheet-open','screen-open','phone-open','cams-open','panel-open','town-choosing','cliff-on','choosing'].some(c=>b.contains(c))
    || !!(g.weekend && g.weekend.busy) || !$('phone').hidden; }
function ctlWatch(dt){ if(player.enabled || !eng._ctlModal || !active()) { eng._ctlT = 0; return; }
  if(modalOpen()){ eng._ctlT = 0; return; } eng._ctlT = (eng._ctlT||0) + dt; if(eng._ctlT > 0.4){ eng.setControl(true); eng.ctlRescues = (eng.ctlRescues||0) + 1; } }
function loop(){
  requestAnimationFrame(loop);
  const dt = window.__cineDt || Math.min(0.05, clock.getDelta()), t = clock.elapsedTime;
  fpsAcc += dt; fpsN++; if(fpsAcc > 1){ eng.fps = fpsN/fpsAcc; fpsAcc = 0; fpsN = 0; }
  { const now = performance.now(); FT[ftI] = Math.min(250, now - ftLast); ftLast = now; ftI = (ftI + 1) % 120; if(ftN < 120) ftN++; dynTick(dt); autoQTick(); }
  if(G().paused){ return; }
  syncTouchUI(); ctlWatch(dt); player.update(dt); guard.player();
  if(game.weekend) game.weekend.cineTick();
  if(eng.camOverride){ camera.position.copy(eng.camOverride.pos); camera.lookAt(eng.camOverride.look); }
  if(game.story) game.story.update(dt, t);
  syncSignal();
  game.update(dt);
  radioTick(); skyTick();
  actors.update(dt*(game.walkFast||1), camera.position, { t, cold:true, timeScale:1 });
  if(game.p2) game.p2.update(dt);
  if(eng.creatures){ try{ eng.creatures.tick(dt); }catch(e){ if(!eng._crWarn){ eng._crWarn = true; console.warn('creatures.tick', e && e.message); } } }
  guard.actors();
  if(game.weekend && G().phase === 'weekend') game.weekend.late(dt);
  const offLot = game.weekend && game.weekend.active && game.weekend.zone !== 'lot';
  AGENTS.length = 0; AGENTS.push(player.pos); for(const a of actors.list) AGENTS.push(a.root.position);
  if(eng.traffic && !offLot){ eng.traffic.agents = AGENTS; eng.traffic.update(dt*(game.walkFast||1), {camPos:camera.position}); }
  world.update(dt, t, { flickerT:G().flickerT||0, signFlick:true, fxOn:settings.fx, agents:AGENTS });
  AU.listener(camera); AU.ambience(player.area, world.weather==='rain', world.power && G().phase!=='idle' && !(G().humSilence>0), G().sanity);
  if(game.dripT > 0){ game.dripT -= dt; if(Math.random() < dt*1.5) AU.drip(); }
  InputBuffer.flush(!!(game.weekend && game.weekend._entering));
  pickInteract();
  updateViewOffset(dt);
  shadowT += dt; if(shadowT > 1/15){ shadowT = 0; renderer.shadowMap.needsUpdate = true; }
  // mirrors only when you could plausibly see them
  world.mirrors.forEach(m=>{ m.visible = camera.position.distanceTo(m.position) < 9 && camera.position.z < 3.2; });
  crtUpdate(t, dt);
  glitch = Math.max(0, glitch - dt*1.5);
  const san = G().phase==='idle' ? 100 : G().sanity;
  // ?perf counts the whole main frame (scene + shadow + post passes), not just the last post pass
  if(params.has('perf')){ renderer.info.autoReset = false; renderer.info.reset(); }
  if(game.camsOpen){ renderer.setRenderTarget(null); renderer.setClearColor(0x030503); renderer.clear(); drawCamOverlay(t); }
  else fx.render(t, (100-san)/100*0.8 + (G().lingering?0.1:0), glitch + (G().flickerT>0?0.3:0), settings.fx);
  if(params.has('perf')){ const inf = renderer.info.render; const st = ftStats();
    world._perf = { fps: eng.fps, calls: inf.calls, tris: inf.triangles, p50: +st.p50.toFixed(1), p95: +st.p95.toFixed(1), max: +st.max.toFixed(1), programs: renderer.info.programs.length, geos: renderer.info.memory.geometries, texs: renderer.info.memory.textures, scale: DYN.scale };
    if(!perfEl){ perfEl = document.createElement('div'); perfEl.id = 'perf-hud'; const g = document.createElement('canvas'); g.width = 120; g.height = 40; g.id = 'perf-graph'; perfTxt = document.createElement('span'); perfEl.appendChild(perfTxt); perfEl.appendChild(g); document.body.appendChild(perfEl); perfG = g.getContext('2d'); }
    if((perfFrame = (perfFrame + 1) % 10) === 0){
      const heap = performance.memory ? '  ' + Math.round(performance.memory.usedJSHeapSize/1048576) + 'MB' : '';
      const txt = Math.round(eng.fps) + ' fps  p50 ' + st.p50.toFixed(1) + ' p95 ' + st.p95.toFixed(1) + ' max ' + st.max.toFixed(0) + 'ms  ' + inf.calls + ' draws  ' + inf.triangles + ' tris  ' + renderer.info.programs.length + ' prog  ' + renderer.info.memory.geometries + 'g/' + renderer.info.memory.textures + 't' + heap + (DYN.scale < 1 ? '  x' + DYN.scale : '') + (game.weekend && game.weekend.zone ? '  ' + game.weekend.zone : '');
      if(txt !== perfTxt.textContent) perfTxt.textContent = txt;
      perfG.clearRect(0, 0, 120, 40); for(let i = 0; i < ftN; i++){ const v = FT[(ftI + i) % 120]; perfG.fillStyle = v > 33.3 ? '#e44' : v > 16.7 ? '#eb3' : '#5c5'; const h = Math.min(40, v * 0.8); perfG.fillRect(i, 40 - h, 1, h); } } }
}
const AGENTS = []; // reused every frame (no per-frame allocation)
let perfEl = null, perfTxt = null, perfG = null, perfFrame = 0;
addEventListener('resize', ()=>{ renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth/innerHeight; viewOff = 0; camera.clearViewOffset(); camera.updateProjectionMatrix(); fx.setSize(innerWidth, innerHeight); updateViewOffset(); });

/* ---------- framing with the counter panel open ----------
   Shift the projection so the look point (the customer) sits in the middle of the strip
   between the HUD and the dialogue/panel, instead of behind the panel. Eased, restored on close. */
let viewOff = 0;
function updateViewOffset(dt){
  let target = 0;
  if(game.panelOpen && !game.camsOpen){
    const H = innerHeight, top = $('hud').getBoundingClientRect().bottom;
    const dl = $('dialogue'), pn = $('panel');
    let bottom = pn.getBoundingClientRect().top;
    if(!dl.hidden){ const r = dl.getBoundingClientRect(); if(r.height > 0) bottom = Math.min(bottom, r.top); }
    if(bottom > top + 80) target = Math.max(0, H/2 - (top + bottom)/2);
  }
  let next = dt == null ? target : viewOff + (target - viewOff) * Math.min(1, dt*8);
  if(Math.abs(target - next) < 0.5) next = target;
  if(next === viewOff) return;
  viewOff = next;
  if(viewOff === 0) camera.clearViewOffset();
  else camera.setViewOffset(innerWidth, innerHeight, 0, viewOff, innerWidth, innerHeight);
  camera.updateProjectionMatrix();
}

/* ---------- boot ---------- */
(async function boot(){
  GSLoading.set(0.02, 'CALIBRATING HEADS…');
  try{
    await game.load();
    await world.build();
    try{ upgradeWorldGraphics(world, renderer); }catch(e){ console.warn('worldGraphics', e && e.message); }
    if(!params.has('nomerge')){ try{ const ms = mergeStatic(world); if(eng.testMode) console.info('mergeStatic', JSON.stringify(ms)); }catch(e){ console.warn('mergeStatic', e && e.message); } }
    await actors.preload();
    const inv = new Inventory(world); await inv.load(); inv.build();
    try{ buildWorldDetail(world); }catch(e){ console.warn('worldDetail', e && e.message); }
    if(!params.has('noopt')){ try{ const os = optimizeScene(world, actors, eng.traffic); if(eng.testMode) console.info('optimizeScene', JSON.stringify(os)); }catch(e){ console.warn('optimizeScene', e && e.message); } }
    eng.inv = inv; actors.inv = inv; actors.game = game;   // LIFELIKE: talk nods while the counter panel is open
    gs = createGameSession({
      storage: sharedStorage,
      GSGen, data: game.authored, monsters: game.monsters, chores: inv.chores,
      year: 2005, shareBase: location.origin + location.pathname.replace(/index\.html$/, ''),
      directorMode: P2.has('director') ? 'normal' : 'off', sheriffName: 'Boone'
    });
    bridgeWindow(gs.bus);
    gs.attachUi();
    // boot: tell the UI the authoritative gore level once (session/director blob, else the UI's stored choice)
    { const gore0 = (gs.director && gs.director.goreLevel && gs.director.goreLevel()) || getSettings().gore || 'explicit'; game.gore = gore0; emit(EV.SETTINGS, { gore: gore0 }); }
    on(EV.FORGET, ()=>{ $('btn-continue').hidden = !hasContinue(); });
    game.attachSession(gs);
    const urlSeed = seedFromLocation(location);
    if(urlSeed && urlSeed.ok) gs.setPendingSeed(urlSeed.code);
    // Session emits gs:run:new after a successful clock-in (attachUi -> newGame). Start the shift once.
    gs.bus.on('gs:run:new', ({ resumed }) => {
      if(resumed) return;
      AU.start();
      game.beginShift();
      if(!IS_TOUCH) player.lock();
    });
    // p2 modules stay behind ?p2=1; when enabled, pass emit: gs.p2Emit (no hand-mapping, no bridge-p2.js).
    // collision + nav + traffic (Jamal's layout). Built after props so every collider is in.
    const phys = new Physics(world.colliders); phys.build();
    const nav = new NavGrid(NAV_BOUNDS[0], NAV_BOUNDS[1], NAV_BOUNDS[2], NAV_BOUNDS[3], 0.25);
    nav.build(world.colliders, 0.28);
    player.phys = phys; player.body = phys.add({type:'circle', x:player.pos.x, z:player.pos.z, r:player.radius, player:true});
    actors.phys = phys; actors.nav = nav;
    const traffic = new Traffic(world); await traffic.preload(); traffic.setPhysics(phys, nav);
    actors.traffic = traffic; eng.traffic = traffic; eng.phys = phys; eng.nav = nav;
    traffic.setupNight();
    { const story = new Story(eng, game); story.build(world); game.story = story; eng.story = story; INTER.push(...story.interactions(V)); }
    weekend = new Weekend(eng, game); game.weekend = weekend; weekend.mount(INTER, V, CINE);
    { const act3 = new Act3(eng, game); act3.build(world); game.act3 = act3; INTER.push(...act3.interactions(V)); }   // Act III: hidden until it ships
    try{ const cr = new Creatures(eng, game); await cr.load(); eng.creatures = cr; game.creatures = cr; eng.act3Active = ()=>!!(game.act3 && ACTS.cur === 3);
      eng.onRevealSting = ()=>{ AU.sting(); eng.sting && eng.sting(); if(!(game.weekend && game.weekend.active)){ world.power = false; setTimeout(()=>{ world.power = true; G().flickerT = 1.2; }, 900); } }; }catch(e){ console.warn('creatures', e && e.message); }
    // Imani's p2 modules (each one behind its flag); events go out only through gs.p2Emit
    if(P2_ENABLED){ const p2 = new P2Runtime(eng, game, gs, P2); game.p2 = p2; eng.p2 = p2; INTER.push(...p2.interactions(V)); const pl = p2.preload(); if(eng.testMode || !IS_TOUCH) await pl; }
    // title backdrop: from the road, so the pole sign at (12.8, 20.2) and the new 22 m canopy share the frame
    player.pos.set(6.5, 0, 28.8); player.yaw = IS_TOUCH ? -0.55 : 0.42; player.pitch = IS_TOUCH ? -0.08 : 0.18;
    renderer.compile(world.scene, camera);
  }catch(e){ console.error(e); $('status').textContent = 'TAPE JAMMED: '+e.message; return; }
  GSLoading.set(1, 'CLOCK IN');
  setTimeout(()=>{ eng.show('title'); $('btn-continue').hidden = !hasContinue(); }, eng.testMode ? 50 : 700);
  loop();
})();

const CINE = { shots:{
  'hero-road':[[14,1.7,31],[-2,3.2,10]], 'canopy-low':[[-14,1.1,22],[0,3.5,12]], 'pumps-wide':[[10,1.3,20],[0,1.4,12]], 'pump-closeup':[[3.0,1.4,14.6],[0,1.4,10.8]],
  'counter-ots':[[-5.2,1.65,1.9],[-5.2,1.35,-1.0]], 'aisle-down':[[0.62,1.6,1.9],[1.64,1.1,-8]], 'cooler-row':[[9.6,1.5,2.5],[9.7,1.2,-4]], 'back-hall':[[0.6,1.6,-6.8],[2.4,1.4,-10.5]],
  'cam-store-high':[[-0.4,2.85,2.6],[-5.2,0.9,0.4]], 'lot-fog':[[-12,1.4,24],[-2,2,8]], 'foundation':[[-4.6,2.2,-14],[-8,0.5,-30]], 'town-ridge':[[6.5,1.7,28.8],[0,10,-100]] },
  go(name){ const s = CINE.shots[name]; if(!s) return false; eng.camOverride = { pos:new THREE.Vector3(...s[0]), look:new THREE.Vector3(...s[1]) }; return true; },
  to(pos, look){ eng.camOverride = { pos:new THREE.Vector3(...pos), look:new THREE.Vector3(...look) }; }, free(){ eng.camOverride = null; }, breathe(on){ game.story && game.story.breathe(on); }, bernieHide(){ return game.story && game.story.bernieHide(); }, bernieLore(){ return game.story && game.story.bernieLore(); } };
window.GS3D = { guard, radio: Radio, music: Music, ledger: Ledger, applySky, cine: CINE, eng, game, world, actors, player, camera, renderer, fx, Q, ui, P2_ENABLED, P2: [...P2], get p2(){ return game.p2; }, get gs(){ return gs; }, get act3(){ return game.act3; }, get weekend(){ return game.weekend; },
  skipNight(){ return game.skipNight(); },
  teleport(x,z,yaw=0,pitch=0){ [x,z] = guard.snap(x,z,player.radius||0.3); player.pos.set(x,0,z); if(player.body){ player.body.x=x; player.body.z=z; } player.yaw = yaw; player.pitch = pitch; },
  hot:()=>hot && hot.id, viewOffset:()=>viewOff, frameNow:()=>updateViewOffset(),
  // headless helper: advance the simulation (no rendering) in 0.1 s steps
  sim(sec){ for(let t=0; t<sec; t+=0.1){ ctlWatch(0.1); player.update(0.1); guard.player(); game.update(0.1); actors.update(0.1*(game.walkFast||1), camera.position, {t:clock.elapsedTime+t, cold:true, timeScale:1}); if(game.p2) game.p2.update(0.1); if(eng.creatures) eng.creatures.tick(0.1); guard.actors();
    if(eng.traffic){ eng.traffic.agents = [player.pos, ...actors.list.map(a=>a.root.position)]; eng.traffic.update(0.1*(game.walkFast||1), {camPos:camera.position, ambient:false}); }
    world.update(0.1, clock.elapsedTime+t, {flickerT:0, fxOn:false, agents:[player.pos, ...actors.list.map(a=>a.root.position)]}); } }, use, interact(id){ const it = INTER.find(i=>i.id===id); if(it) it.use(); },
  state(){ const g = game.G; return {phase:g.phase, night:g.night, clock:g.clock, sanity:g.sanity, rep:g.rep, trust:g.trust, cur:g.cur && {id:g.cur.id, state:g.cur.state}, results:g.results, fps:eng.fps}; } };
try{ installTrailerHooks(window.GS3D); }catch(e){ console.warn('trailer hooks', e); }
