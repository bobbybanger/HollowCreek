// First-person controller: WASD + pointer lock (desktop), left joystick + right drag look (touch). AABB collision.
import * as THREE from 'three';
import { IS_TOUCH } from './config.js';

export class Player {
  constructor(camera, dom, colliders, settings){
    this.cam = camera; this.dom = dom; this.col = colliders; this.set = settings;
    this.pos = new THREE.Vector3(-5.2, 0, -1.05); this.yaw = 0; this.pitch = -0.08; this.eye = 1.62; this.radius = 0.26;
    this.keys = {}; this.move = new THREE.Vector2(); this.enabled = false; this.locked = false; this.bob = 0; this.speed = 2.1;
    this.touchMove = null; this.touchLook = null; this.stepDist = 0; this.onStep = null;
    this.bind();
  }
  bind(){
    addEventListener('keydown', e=>{ this.keys[e.code] = true; });
    addEventListener('keyup', e=>{ this.keys[e.code] = false; });
    addEventListener('blur', ()=>{ this.keys = {}; });
    document.addEventListener('pointerlockchange', ()=>{ this.locked = document.pointerLockElement === this.dom; this.onLockChange && this.onLockChange(this.locked); });
    document.addEventListener('mousemove', e=>{ if(!this.locked || !this.enabled) return; this.look(e.movementX, e.movementY, 0.0022); });
    // touch: fixed stick on the left, drag anywhere in the look zone to look; quick tap = use what's under the crosshair
    const stick = document.getElementById('stick'), knob = document.getElementById('stick-knob'), zone = document.getElementById('look-zone');
    stick.addEventListener('touchstart', e=>{ const t = e.changedTouches[0]; const r = stick.getBoundingClientRect(); this.touchMove = {id:t.identifier, x0:r.left+r.width/2, y0:r.top+r.height/2}; this.moveTouch(t, knob); e.preventDefault(); }, {passive:false});
    stick.addEventListener('touchmove', e=>{ for(const t of e.changedTouches) if(this.touchMove && t.identifier===this.touchMove.id) this.moveTouch(t, knob); e.preventDefault(); }, {passive:false});
    const endStick = e=>{ for(const t of e.changedTouches) if(this.touchMove && t.identifier===this.touchMove.id){ this.touchMove = null; this.move.set(0,0); knob.style.transform=''; } };
    stick.addEventListener('touchend', endStick); stick.addEventListener('touchcancel', endStick);
    const lookStart = e=>{ if(!this.enabled) return; const t = e.changedTouches[0]; if(!this.touchLook) this.touchLook = {id:t.identifier, x:t.clientX, y:t.clientY, x0:t.clientX, y0:t.clientY, t0:performance.now()}; e.preventDefault(); };
    const lookMove = e=>{ for(const t of e.changedTouches) if(this.touchLook && t.identifier===this.touchLook.id){ this.look(t.clientX-this.touchLook.x, t.clientY-this.touchLook.y, 0.0055); this.touchLook.x=t.clientX; this.touchLook.y=t.clientY; } e.preventDefault(); };
    const lookEnd = e=>{ for(const t of e.changedTouches) if(this.touchLook && t.identifier===this.touchLook.id){ const tl = this.touchLook; this.touchLook = null;
        if(Math.hypot(t.clientX-tl.x0, t.clientY-tl.y0) < 10 && performance.now()-tl.t0 < 300) this.onTap && this.onTap(); } };
    [zone, this.dom].forEach(el=>{ el.addEventListener('touchstart', lookStart, {passive:false}); el.addEventListener('touchmove', lookMove, {passive:false}); el.addEventListener('touchend', lookEnd); el.addEventListener('touchcancel', lookEnd); });
  }
  moveTouch(t, knob){ let dx = t.clientX-this.touchMove.x0, dy = t.clientY-this.touchMove.y0; const l = Math.hypot(dx,dy), m = 50; if(l>m){ dx*=m/l; dy*=m/l; }
    this.move.set(dx/m, -dy/m); knob.style.transform = `translate(${dx}px,${dy}px)`; }
  look(dx, dy, k){ const s = (this.set.sens||1)*k; this.yaw -= dx*s; this.pitch -= dy*s*(this.set.invertY?-1:1); this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch)); }
  lock(){ if(!IS_TOUCH && this.dom.requestPointerLock){ try{ const p = this.dom.requestPointerLock(); if(p && p.catch) p.catch(()=>{}); }catch(e){} } }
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
