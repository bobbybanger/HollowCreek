// First-person controller: WASD + pointer lock / drag look (desktop), multi-touch stick + look by pointerId (touch). AABB collision.
import * as THREE from 'three';
import { IS_TOUCH } from './config.js';

export class Player {
  constructor(camera, dom, colliders, settings){
    this.cam = camera; this.dom = dom; this.col = colliders; this.set = settings;
    this.pos = new THREE.Vector3(-5.2, 0, -1.05); this.yaw = 0; this.pitch = -0.08; this.eye = 1.62; this.radius = 0.26;
    this.keys = {}; this.move = new THREE.Vector2(); this.enabled = false; this.locked = false; this.bob = 0; this.speed = 2.1;
    this.stepDist = 0; this.onStep = null;
    this.bind();
  }
  // Input (CONTROLS.md): every finger is tracked by its own pointerId, so one finger can walk while another looks.
  // Left: virtual stick (the #stick ring, or any touch on the left 45% of the canvas floats a stick there).
  // Right: drag to look (#look-zone or the right side of the canvas); a quick tap = use.
  // Desktop: mouse look with pointer lock (click), drag-to-look fallback when lock is unavailable; WASD/arrows walk at the same time.
  // Nothing sticks: pointerup / pointercancel / lostpointercapture end a finger; blur and visibilitychange release everything.
  bind(){
    const typing = e => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };
    addEventListener('keydown', e=>{ if(!typing(e)) this.keys[e.code] = true; });
    addEventListener('keyup', e=>{ this.keys[e.code] = false; });
    addEventListener('blur', ()=>this.releaseAll());
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) this.releaseAll(); });
    addEventListener('pagehide', ()=>this.releaseAll());
    document.addEventListener('pointerlockchange', ()=>{ this.locked = document.pointerLockElement === this.dom; this.onLockChange && this.onLockChange(this.locked); });
    document.addEventListener('pointerlockerror', ()=>{ this.lockFailed = true; this.onLockChange && this.onLockChange(false); });
    document.addEventListener('mousemove', e=>{ if(!this.locked || !this.enabled) return; this.look(e.movementX, e.movementY, 0.0022); });
    this.ptr = new Map(); this.stickId = null; this.lookId = null; this.lookAcc = [0, 0];
    const stick = document.getElementById('stick'), knob = this.knob = document.getElementById('stick-knob'), zone = document.getElementById('look-zone');
    const capture = (el, id) => { try { el.setPointerCapture(id); } catch(_){} };
    const down = (e, el, role) => {
      if(this.ptr.has(e.pointerId) || (role === 'auto' && e.target !== el)) return;   // bubbled from a child: that child owns it
      if(e.pointerType === 'mouse'){
        // desktop drag-to-look fallback (no pointer lock available or it was refused)
        if(role === 'stick' || e.button !== 0 || this.locked || !(this.lockFailed || !this.dom.requestPointerLock)) return;
        role = 'look';
      }
      if(role === 'auto') role = e.clientX < innerWidth * 0.45 ? 'stick' : 'look';
      if(role === 'stick'){
        if(this.stickId != null) role = 'look';   // a second left finger looks instead of stealing the stick
        else { const r = stick.getBoundingClientRect(); const fixed = el === stick && r.width > 0;
          const p = { id: e.pointerId, role, el, x0: fixed ? r.left + r.width/2 : e.clientX, y0: fixed ? r.top + r.height/2 : e.clientY };
          this.ptr.set(e.pointerId, p); this.stickId = e.pointerId; capture(el, e.pointerId); this.moveTouch(e); e.preventDefault(); return; }
      }
      if(this.lookId != null) return;              // a third finger is ignored; never swaps roles
      this.ptr.set(e.pointerId, { id: e.pointerId, role: 'look', el, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), mouse: e.pointerType === 'mouse' });
      this.lookId = e.pointerId; capture(el, e.pointerId); if(e.pointerType !== 'mouse') e.preventDefault();
    };
    const move = e => { const p = this.ptr.get(e.pointerId); if(!p || e.currentTarget !== p.el) return;
      if(p.role === 'stick') this.moveTouch(e);
      else { const cx = e.clientX, cy = e.clientY;
        if(this.enabled){ this.lookAcc[0] += cx - p.x; this.lookAcc[1] += cy - p.y; }
        p.x = cx; p.y = cy; }
      if(e.pointerType !== 'mouse') e.preventDefault(); };
    const up = e => { const p = this.ptr.get(e.pointerId); if(!p || e.currentTarget !== p.el) return; this.release(p.id);
      if(p.role === 'look' && e.type === 'pointerup' && !p.mouse && this.enabled && Math.hypot(e.clientX-p.x0, e.clientY-p.y0) < 10 && performance.now()-p.t0 < 300) this.onTap && this.onTap(); };
    const wire = (el, role) => { if(!el) return;
      el.addEventListener('pointerdown', e=>down(e, el, role));
      el.addEventListener('pointermove', move);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t=>el.addEventListener(t, up));
      el.addEventListener('touchstart', e=>{ if(e.cancelable) e.preventDefault(); }, {passive:false});   // no scroll / zoom / double-tap zoom
      el.addEventListener('touchmove', e=>{ if(e.cancelable) e.preventDefault(); }, {passive:false});
      el.addEventListener('contextmenu', e=>e.preventDefault()); };
    // #touch covers the play area on phones (above the canvas), so it is the left-side floating stick / right-side look surface
    wire(stick, 'stick'); wire(zone, 'look'); wire(document.getElementById('touch'), 'auto'); wire(this.dom, IS_TOUCH ? 'auto' : 'look');
    document.addEventListener('gesturestart', e=>e.preventDefault());   // iOS pinch zoom
  }
  release(id){ const p = this.ptr.get(id); if(!p) return; this.ptr.delete(id);
    try { if(p.el.hasPointerCapture && p.el.hasPointerCapture(id)) p.el.releasePointerCapture(id); } catch(_){}
    if(id === this.stickId){ this.stickId = null; this.move.set(0, 0); if(this.knob) this.knob.style.transform = ''; }
    if(id === this.lookId){ this.lookId = null; } }
  releaseAll(){ this.keys = {}; for(const id of [...this.ptr.keys()]) this.release(id); this.move.set(0, 0); this.lookAcc[0] = this.lookAcc[1] = 0; this.runLatch = false; }
  get touchMove(){ return this.stickId != null ? this.ptr.get(this.stickId) : null; }
  get touchLook(){ return this.lookId != null ? this.ptr.get(this.lookId) : null; }
  moveTouch(t){ const p = this.ptr.get(this.stickId); if(!p) return; let dx = t.clientX-p.x0, dy = t.clientY-p.y0; const l = Math.hypot(dx,dy), m = 50; if(l>m){ dx*=m/l; dy*=m/l; }
    // small dead zone so a resting thumb doesn't drift
    const k = l < 6 ? 0 : 1; this.move.set(k*dx/m, -k*dy/m); if(this.knob) this.knob.style.transform = 'translate('+dx+'px,'+dy+'px)'; }
  // smooth touch look: fingers accumulate pixels; update() applies most of them each frame (no jitter from uneven touch rates)
  applyLook(dt){ const a = this.lookAcc; if(!a[0] && !a[1]) return; if(!this.enabled){ a[0] = a[1] = 0; return; }
    const f = Math.min(1, 1 - Math.exp(-dt * 28)); const dx = a[0]*f, dy = a[1]*f; a[0] -= dx; a[1] -= dy;
    if(Math.abs(a[0]) < 0.01) a[0] = 0; if(Math.abs(a[1]) < 0.01) a[1] = 0;
    this.look(dx, dy, IS_TOUCH ? 0.0048 : 0.0035); }
  look(dx, dy, k){ const s = (this.set.sens||1)*k; this.yaw -= dx*s; this.pitch -= dy*s*(this.set.invertY?-1:1); this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch)); }
  lock(){ if(!IS_TOUCH && this.dom.requestPointerLock && !this.lockFailed){ try{ const p = this.dom.requestPointerLock(); if(p && p.catch) p.catch(()=>{ this.lockFailed = true; this.onLockChange && this.onLockChange(false); }); }catch(e){ this.lockFailed = true; } } }
  unlock(){ if(document.pointerLockElement) document.exitPointerLock(); }
  collide(nx, nz){
    const r = this.radius;
    if(this.phys){ const [x, z] = this.phys.resolve(nx, nz, r, this.body); return [x, z]; }
    for(const c of this.col){
      if(nx > c.x0 - r && nx < c.x1 + r && nz > c.z0 - r && nz < c.z1 + r){
        // push out along the shallowest axis
        const dl = nx-(c.x0-r), dr = (c.x1+r)-nx, db = nz-(c.z0-r), df = (c.z1+r)-nz, m = Math.min(dl,dr,db,df);
        if(m===dl) nx = c.x0-r; else if(m===dr) nx = c.x1+r; else if(m===db) nz = c.z0-r; else nz = c.z1+r;
      }
    }
    return [nx, nz];
  }
  update(dt){
    this.applyLook(dt);
    let fx = 0, fz = 0;
    if(this.enabled){
      const k = this.keys;
      fz = (k.KeyW||k.ArrowUp?1:0) - (k.KeyS||k.ArrowDown?1:0) + this.move.y;
      fx = (k.KeyD||k.ArrowRight?1:0) - (k.KeyA||k.ArrowLeft?1:0) + this.move.x;
    }
    const l = Math.hypot(fx,fz); if(l>1){ fx/=l; fz/=l; }
    const sp = this.speed * ((this.keys.ShiftLeft||this.keys.ShiftRight||this.runLatch) && !this.sprintBlock ? 1.6 : 1);
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const dx = (fx*cos - fz*sin)*sp*dt, dz = (-fx*sin - fz*cos)*sp*dt;
    const ox = this.pos.x, oz = this.pos.z;
    const k = this.carrySlow || 1;
    let [nx, nz] = this.collide(this.pos.x + dx*k, this.pos.z + dz*k);
    // never tunnel: if a long frame step still ends inside something, fall back to the start
    // only bail out on a long (tunnelling) step; short slides along a wall must be allowed
    if(this.phys && Math.hypot(nx-ox, nz-oz) > this.radius && !this.phys.free(nx, nz, this.radius*0.8, this.body, false)){ [nx, nz] = this.collide(ox, oz); }
    this.pos.x = nx; this.pos.z = nz; if(this.body){ this.body.x = nx; this.body.z = nz; }
    const moved = Math.hypot(nx-ox, nz-oz);
    this.bob += moved*7; this.stepDist += moved; if(this.stepDist > 0.7){ this.stepDist = 0; this.onStep && this.onStep(this.pos); }
    this.cam.position.set(this.pos.x, this.eye + Math.sin(this.bob)*0.025, this.pos.z);
    this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    this.moving = moved > 0.0005;
  }
  // Jamal's plan: clerk zone x -9.3..-2.9 / z -2.8..-0.5; back of house behind z -6.5
  get area(){ const {x,z} = this.pos; return Player.areaAt(x, z); }
  static areaAt(x, z){
    if(z > 3.05 || x < -9.55 || x > 10.55 || z < -11.55) return z < -11.0 ? 'rear-lot' : 'forecourt';
    if(z < -6.5){
      if(x < -1.0) return 'stock-room';
      if(x < 0.4) return 'hall';
      if(x < 4.4) return z > -8.5 ? 'closet' : 'office';
      if(x < 7.6) return z > -8.0 && x < 6.2 ? 'vestibule' : 'bathroom';
      return 'overflow';
    }
    if(x < -2.85 && z < -0.45 && z > -2.85) return 'counter';
    return 'store'; }
}
