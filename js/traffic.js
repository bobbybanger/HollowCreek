// GRAVE SHIFT 3D — traffic (overhaul P1). Cars follow sampled paths with look-ahead braking against every other car's
// oriented box, a hard no-overlap check each step, a lot mutex (one car maneuvering in the lot at a time), pump-bay
// reservations, and a merge gate. Models: Jamal's assets-p2 2005 + modern cars (tevy.dev / Kenney, CC0) with hinged
// door nodes from data/vehicles.json (desktop GLB, -mobile on low quality); the old props-pack cars stay as a fallback.
// Paint + damage variants per car; pooled headlight spots (no shader recompiles).
import * as THREE from 'three';
import { LAYER } from './config.js';
import { Physics } from './collision.js';
import { R } from './rng.js';

// 2005 cars (assets-p2). w = weight for ambient/through traffic, cust = weight for customers (needs split doors).
export const CARS_2K = {
  'sedan-2000s':          {w:4,   cust:4},
  'minivan-2000s':        {w:2,   cust:2},
  'compact-hatch-2000s':  {w:2,   cust:2},
  'offroad-4x4-2000s':    {w:1.5, cust:2},
  'pickup-2000s':         {w:2.5, cust:0},
  'estate-2000s':         {w:2,   cust:0},
  'patrol-car-2000s':     {w:0,   cust:0},
  'supercar-modern':      {w:0.3, cust:0.3},
  'electric-gt-modern':   {w:0.3, cust:0},
  'crossover-suv-modern': {w:0.5, cust:0},
  'kenney-suv-luxury-modern':   {w:0.3, cust:0},
  'kenney-sedan-sports-modern': {w:0.3, cust:0}
};
export const CAR_MODELS = {
  c_sedan:     {len:5.45, paint:'tex', w:3},
  c_hatchback: {len:4.06, paint:'tex', w:2},
  c_coupe:     {len:5.0,  paint:'tex', w:2},
  c_muscle:    {len:4.9,  paint:'mat', w:1.5},
  c_classic:   {len:4.65, paint:'mat', w:2},
  c_pickup:    {len:5.3,  paint:'mat', w:2},
  k_sedan:     {len:4.6,  paint:'none', w:0}
};
// 1977 palette (hue shift targets for textured bodies; flat colours for material-painted bodies)
const PALETTE = [0x6b7a4a, 0x8b2e1f, 0x2f4a6a, 0xc8a070, 0x5a3e24, 0xd8d0b8, 0x2b2b2e, 0x7a5a8a, 0xa86b1a, 0x3c6a5a, 0x9a9a92, 0xc8641f];
const ARCH_CAR_OLD = { trucker:'c_pickup', farmer:'c_pickup', 'mill-worker':'c_pickup', mom:'c_sedan', 'salesman-from-1952':'c_classic', suit:'c_coupe', priest:'c_sedan', teen:'c_muscle', hippie:'c_hatchback', oldlady:'c_sedan', nurse:'c_hatchback' };
// customers need a car whose driver door opens (pickup/estate are parked-only in the source)
const ARCH_CAR = { trucker:'offroad-4x4-2000s', farmer:'offroad-4x4-2000s', 'mill-worker':'offroad-4x4-2000s', worker:'offroad-4x4-2000s', mom:'minivan-2000s', oldlady:'sedan-2000s', teen:'compact-hatch-2000s', hippie:'compact-hatch-2000s', nurse:'compact-hatch-2000s', priest:'sedan-2000s', suit:'sedan-2000s', 'salesman-from-1952':'sedan-2000s', regular:'sedan-2000s', 'mimic-regular':'sedan-2000s' };
const DEG = Math.PI / 180;
// lane centers between the canopy posts (x = -7 / 0 / 7). The old bays sat 1.65 m off each island, which put a wide SUV through the post and the pump.
export const PUMP_BAYS = [[-4.85,12.2],[-2.25,12.2],[2.25,12.2],[4.85,12.2]];
export const STALLS = [[-12.75,7.75,Math.PI/2],[-12.75,10.95,Math.PI/2],[-12.75,14.15,Math.PI/2],[13.25,7.75,-Math.PI/2],[13.25,10.95,-Math.PI/2],[13.25,14.15,-Math.PI/2],[-13.0,18.8,Math.PI/2]];
// spots.json parking ids → stall pose. NPCs never use carPark / carDoor (center island).
export const SPACE_STALLS = {
  'parkingWest[0]': [-12.75, 7.75, Math.PI/2],
  'parkingWest[1]': [-12.75, 10.95, Math.PI/2],
  'parkingWest[2]': [-12.75, 14.15, Math.PI/2],
  'parkingEast[0]': [13.25, 7.75, -Math.PI/2],
  'parkingEast[1]': [13.25, 10.95, -Math.PI/2],
  'parkingEast[2]': [13.25, 14.15, -Math.PI/2],
  'truckPark': [12.75, 19.7, -Math.PI/2]
};
const PLAYER_PARK = [0, 12.2];
const bayKey = b => b[0] + ',' + b[1];
const stallKey = s => (typeof s === 'string' ? s : s[0] + ',' + s[1]);
const isPlayerBay = b => Math.hypot(b[0] - PLAYER_PARK[0], b[1] - PLAYER_PARK[1]) < 1.7;

const WB = 24.2, EB = 27.8, ROADX = 75;

// Catmull-Rom sample a polyline into ~0.25 m steps; returns {pts:[[x,z]], s:[cum], len}
export function samplePath(P, step = 0.25){
  const pts = []; const n = P.length;
  const get = i => P[Math.max(0, Math.min(n-1, i))];
  for(let i=0;i<n-1;i++){ const p0 = get(i-1), p1 = get(i), p2 = get(i+1), p3 = get(i+2);
    const segLen = Math.hypot(p2[0]-p1[0], p2[1]-p1[1]); const k = Math.max(2, Math.ceil(segLen/step));
    for(let j=0;j<k;j++){ const t = j/k, t2 = t*t, t3 = t2*t;
      const f = (a,b,c,d)=> 0.5*((2*b) + (-a + c)*t + (2*a - 5*b + 4*c - d)*t2 + (-a + 3*b - 3*c + d)*t3);
      pts.push([f(p0[0],p1[0],p2[0],p3[0]), f(p0[1],p1[1],p2[1],p3[1])]); } }
  pts.push(P[n-1].slice());
  const s = [0]; for(let i=1;i<pts.length;i++) s.push(s[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
  return {pts, s, len:s[s.length-1]};
}
function poseAt(path, s){
  const S = path.s; s = Math.max(0, Math.min(path.len, s));
  let lo = 0, hi = S.length-1; while(hi - lo > 1){ const m = (lo+hi)>>1; if(S[m] <= s) lo = m; else hi = m; }
  const a = path.pts[lo], b = path.pts[hi], seg = (S[hi]-S[lo]) || 1, t = (s - S[lo])/seg;
  return [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t, Math.atan2(b[0]-a[0], b[1]-a[1])];
}

export class Traffic {
  constructor(world, opts = {}){
    this.w = world; this.S = world.scene; this.Q = world.Q; this.cars = []; this.models = {}; this.nextId = 1;
    this.lot = null; this.bays = new Map(); this.stalls = new Map(); this.throughT = 6; this.ambientT = 90; this.enabled = true; this.stats = {spawned:0, maxOverlap:0};
    this.pool = []; const nPool = this.Q.minLights ? 2 : 3;   // nearest 2-3 moving cars get real SpotLights (no shadows)
    for(let i=0;i<nPool;i++){ const sp = new THREE.SpotLight(0xfff4d8, 0, 30, Math.PI/6.5, 0.55, 1.3); sp.position.set(0,-50,0); sp.target.position.set(0,-50,1); this.S.add(sp, sp.target); this.pool.push(sp); }
  }
  async preload(){
    // 2005 cars from assets-p2 (mobile LODs on low quality)
    try{
      const man = await fetch('data/vehicles.json').then(r=>r.json());
      this.manifest = {}; (man.cars || []).forEach(c=>{ this.manifest[c.id] = c; });
      const mobile = this.Q.models === 'lo';
      await Promise.all(Object.keys(CARS_2K).filter(id=>this.manifest[id]).map(async id=>{
        try{ const g = await this.w.gltf.loadAsync(`assets/cars2k/${id}${mobile ? '-mobile' : ''}.glb`); this.models[id] = g.scene;
          const m = this.manifest[id]; CAR_MODELS[id] = {len:m.sizeM.z, paint:'mat', w:CARS_2K[id].w, era:m.era, split:!!m.doorsSplit && !m.ambientOnly, doors:m.doors || [], k2:true}; }
        catch(e){ console.warn('car2k', id, e && e.message); } }));
    }catch(e){ console.warn('vehicles manifest', e && e.message); }
    // fallback: the old props-pack cars (+ the Kenney wreck)
    const need = this.has2k() ? ['k_sedan'] : ['c_sedan','c_hatchback','c_coupe','c_muscle','c_classic','c_pickup','k_sedan'];
    for(const name of need){ try{ const g = await this.w.loadModel(name); this.models[name] = g.scene; }catch(e){ console.warn('car model', name, e && e.message); } }
    console.info('traffic models', Object.keys(this.models));
    this.hueUniformsKey = 'gs-carpaint';
  }
  has2k(){ return Object.keys(this.models).some(k=>CAR_MODELS[k] && CAR_MODELS[k].k2); }
  // weighted pick among loaded cars; cust=true limits to cars with an opening driver door
  pickCar(rng, cust){
    const ids = Object.keys(this.models).filter(k=>CAR_MODELS[k] && CAR_MODELS[k].k2 && (cust ? CARS_2K[k].cust > 0 && CAR_MODELS[k].split : CARS_2K[k].w > 0));
    if(ids.length) return rng.weighted(ids, k=> cust ? CARS_2K[k].cust : CARS_2K[k].w);
    return rng.weighted(['c_sedan','c_hatchback','c_coupe','c_classic','c_muscle','c_pickup'].filter(k=>this.models[k]), m=>CAR_MODELS[m].w);
  }
  pickParked(rng){
    const ids = Object.keys(this.models).filter(k=>CAR_MODELS[k] && CAR_MODELS[k].k2 && CARS_2K[k].w > 0);
    return ids.length ? rng.weighted(ids, k=>CARS_2K[k].w) : rng.pick(['c_sedan','c_hatchback','c_classic','c_coupe']);
  }
  setPhysics(phys, nav){ this.phys = phys; this.nav = nav; }

  /* ---------- building a car ---------- */
  build(name, opts = {}){
    const rng = opts.rng || R.traffic; const spec = CAR_MODELS[name] || CAR_MODELS.c_sedan; const src = this.models[name] || Object.values(this.models)[0];
    if(!src){ console.warn('no car model', name, Object.keys(this.models)); return null; }
    const g = new THREE.Group(); const body = src.clone(true);
    body.updateMatrixWorld(true); let bb = new THREE.Box3().setFromObject(body); const sz = bb.getSize(new THREE.Vector3());
    if(!spec.k2 && sz.x > sz.z){ body.rotation.y = Math.PI/2; body.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(body); bb.getSize(sz); }
    const k = spec.len / Math.max(sz.z, 0.1); if(!spec.k2 && Math.abs(k - 1) > 0.15) body.scale.multiplyScalar(k);
    body.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(body); const c = bb.getCenter(new THREE.Vector3());
    body.position.x -= c.x; body.position.z -= c.z; body.position.y -= bb.min.y; g.add(body);
    body.updateMatrixWorld(true); bb = new THREE.Box3().setFromObject(body); bb.getSize(sz);
    const hw = sz.x/2, hd = sz.z/2;
    // paint + damage variant
    const col = new THREE.Color(opts.color ?? rng.pick(PALETTE)); const variant = opts.variant || rng.weighted(['clean','dirty','rusty','oneLight'], v=>({clean:5, dirty:3, rusty:2, oneLight:1})[v]);
    const dirt = variant==='dirty' ? 0.35 : variant==='rusty' ? 0.2 : 0.05, rust = variant==='rusty' ? 0.45 : 0;
    body.traverse(n=>{ if(!n.isMesh) return; n.castShadow = true; n.receiveShadow = true;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      const out = mats.map(m=>{ const nm = (m.name||'').toLowerCase(); const mm = m.clone();
        if(spec.paint==='mat' && /paint/.test(nm) && !/rim/.test(nm) && mm.color){ mm.color.copy(col).lerp(new THREE.Color(0x5a3422), rust); mm.roughness = Math.min(1, (mm.roughness ?? 0.4) + dirt); }
        else if(spec.paint==='tex' && /body/.test(nm)){ this.paintShader(mm, col, rust); mm.roughness = Math.min(1, (mm.roughness ?? 0.5) + dirt); }
        else if(spec.paint==='none'){ mm.color && mm.color.multiplyScalar(0.55).lerp(new THREE.Color(0x5a3422), 0.4); mm.roughness = 1; }
        if(dirt > 0.2 && mm.color && !/glass/.test(nm)) mm.color.multiplyScalar(1 - dirt*0.5);
        return mm; });
      n.material = Array.isArray(n.material) ? out : out[0]; });
    // headlights + tail lights (emissive discs on the bumpers)
    const lightsOn = opts.lights !== false;
    const hl = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xfff0c0, emissiveIntensity: lightsOn ? 4 : 0});
    const hlDead = new THREE.MeshStandardMaterial({color:0x333333, emissive:0x000000});
    [-1,1].forEach((sx,i)=>{ const d = new THREE.Mesh(new THREE.CircleGeometry(0.085,12), (variant==='oneLight' && i===0) ? hlDead : hl); d.position.set(sx*(hw-0.32), 0.68, hd+0.01); g.add(d); });
    const tl = new THREE.MeshStandardMaterial({color:0x400000, emissive:0xff1010, emissiveIntensity: lightsOn ? 1.5 : 0});
    [-1,1].forEach(sx=>{ const d = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.08), tl); d.position.set(sx*(hw-0.3), 0.78, -hd-0.01); d.rotation.y = Math.PI; g.add(d); });
    // HC car lights: cheap additive ground beam + fog cone ahead, red glow behind (all cars; opacity driven by lampT in updateLights)
    let beam = null, cone = null, rear = null;
    if(lightsOn){
      const BT = Traffic.beamTex();
      beam = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 9).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({map:BT, color:0xfff0c8, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false, fog:false})); beam.position.set(0, 0.04, hd + 4.6); beam.renderOrder = 2; g.add(beam);
      cone = new THREE.Mesh(new THREE.ConeGeometry(1.7, 8, 14, 1, true).rotateX(-Math.PI/2).translate(0,0,4), new THREE.MeshBasicMaterial({color:0xfff0c8, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false})); cone.position.set(0, 0.72, hd); cone.rotation.x = 0.08; cone.renderOrder = 3; g.add(cone);
      rear = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({map:BT, color:0xff2010, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false, fog:false})); rear.position.set(0, 0.04, -hd - 1.0); rear.rotation.y = Math.PI; rear.renderOrder = 2; g.add(rear);
    }
    if(opts.passenger){ const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.2,0.45,4,8), new THREE.MeshStandardMaterial({color:0x111111, roughness:1})); f.position.set(-0.4,0.95,0.1); g.add(f);
      const hd2 = new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8), f.material); hd2.position.set(-0.4,1.45,0.1); g.add(hd2); }
    g.traverse(n=>{ n.layers.enable(LAYER.CCTV); n.layers.enable(LAYER.MIRROR); n.layers.enable(LAYER.SHADOW_A); n.layers.enable(LAYER.MAIN); });
    const wheels = []; body.traverse(n=>{ if(/wheel_(f|r)[lr]$/i.test(n.name) || /wheel_(FL|FR|RL|RR)$/.test(n.name)) wheels.push(n); });
    // right-side wheels are stored as a 180° yaw. Writing rotation.x rewrites that as Euler (π, 0, π) and the tire climbs off the ground.
    wheels.forEach(w => { w.userData.spinSign = w.quaternion.y < -0.5 ? -1 : 1; });
    // Doors: assets-p2 cars have hinge-pivoted door nodes (manifest axis/openDeg, slide for minivan rears).
    // Parked-only cars (ambientOnly) have none. Old pack cars keep the code-built pivots.
    let doors = [];
    if(spec.k2){
      for(const d of spec.doors){ const node = body.getObjectByName(d.node); if(!node) continue; const ax = (d.axis||'Y').toLowerCase();
        doors.push({ node, def:d, ax, rot0:node.rotation[ax], pos0:node.position.clone(), ang:0, target:0, driver:d.node==='door_FL', pass:d.node==='door_FR' }); }
    } else {
      const doorMat = new THREE.MeshLambertMaterial({color:0x1a1a1a});
      doors = [-1, 1].map(side => {
        const pivot = new THREE.Group(); pivot.position.set(side * hw * 0.92, 0.72, 0.15);
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.95, Math.min(hd * 0.7, 1.15)), doorMat);
        mesh.position.set(side * 0.04, 0, -0.15); pivot.add(mesh); g.add(pivot);
        return { pivot, side, ang: 0, target: 0, driver: side > 0, pass: side < 0 };
      });
    }
    const exitDriver = body.getObjectByName('exit_driver'), seatDriver = body.getObjectByName('seat_driver');
    return {id:this.nextId++, name, car:g, g, hw, hd, x:0, z:0, yaw:0, v:0, s:0, dir:1, path:null, state:'new', lightsOn, hlMat:hl, tl, lampT:0, lampHold:0, brk:0, vPrev:0, beam, cone, rear, variant, color:col.getHex(), wheels, doors, exitDriver, seatDriver, passenger:!!opts.passenger,
      body:{type:'obb', x:0, z:0, hw, hd, yaw:0, car:true}};
  }
  // hue/saturation remap for textured bodies: shift the texture's paint toward the target colour, leave greys/chrome alone
  paintShader(m, col, rust){
    const hsl = {}; col.getHSL(hsl); m.userData.paint = {h:hsl.h, s:hsl.s, l:hsl.l, rust};
    m.onBeforeCompile = (sh)=>{ sh.uniforms.uPaint = {value: new THREE.Vector4(hsl.h, hsl.s, hsl.l, rust)};
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); float sat = mx > 0.0 ? (mx - mn)/mx : 0.0;
          float lum = dot(c, vec3(0.299, 0.587, 0.114));
          float H = uPaint.x*6.0; vec3 tgt = clamp(vec3(abs(H-3.0)-1.0, 2.0-abs(H-2.0), 2.0-abs(H-4.0)), 0.0, 1.0);
          tgt = mix(vec3(1.0), tgt, uPaint.y) * (0.35 + 1.3*uPaint.z);
          vec3 painted = tgt * lum * 1.6; painted = mix(painted, vec3(0.35,0.2,0.13)*lum*1.8, uPaint.w);
          diffuseColor.rgb = mix(c, painted, smoothstep(0.12, 0.3, sat)); }`).replace('void main() {', 'uniform vec4 uPaint;\nvoid main() {');
    };
    m.customProgramCacheKey = ()=> 'gs-carpaint';
  }
  place(C, x, z, yaw){ C.x = x; C.z = z; C.yaw = yaw; C.g.position.set(x, 0, z); C.g.rotation.y = yaw; Object.assign(C.body, {x, z, yaw}); }
  add(C){ this.S.add(C.g); this.cars.push(C); if(this.phys) this.phys.add(C.body); this.stats.spawned++; return C; }
  remove(C){ this.S.remove(C.g); this.cars = this.cars.filter(x=>x!==C); if(this.phys) this.phys.remove(C.body); if(this.nav) this.nav.unstampOBB(C.body);
    if(this.lot === C) this.lot = null; for(const [k,v] of this.bays) if(v === C) this.bays.delete(k); for(const [k,v] of this.stalls) if(v === C) this.stalls.delete(k); }
  clear(){ this.sheriffLeave(); [...this.cars].forEach(c=>this.remove(c)); this.lot = null; this.bays.clear(); this.stalls.clear(); }
  park(C){ C.state = 'parked'; C.v = 0; C.ghost = false; if(this.nav) this.nav.stampOBB(C.body, 0.3, 1); }
  unpark(C){ if(this.nav) this.nav.unstampOBB(C.body); }
  setPath(C, pts, dir, vmax, next){ C.path = samplePath(pts); C.s = 0; C.dir = dir; C.vmax = vmax; C.next = next; const [x,z,yaw] = poseAt(C.path, 0); this.place(C, x, z, dir > 0 ? yaw : yaw + Math.PI); }

  /* ---------- night setup: a couple of parked cars in the stalls, a wreck ---------- */
  setupNight(rng = R.traffic){
    this.clear(); this.throughT = rng.range(4, 14); this.ambientT = rng.range(80, 200);
    this.stalls.clear(); this.bays.clear();
    const stalls = rng.shuffle(STALLS.slice(0, 6)); const n = rng.int(1, 2);
    for(let i=0;i<n;i++){ const [x,z,yaw] = stalls[i]; const C = this.build(this.pickParked(rng), {rng, lights:false}); if(!C) continue; C.kind = 'static'; this.place(C, x, z, yaw); this.add(C); this.claimStall(C, x+','+z); this.park(C); }
    const T = this.build(this.models['pickup-2000s'] ? 'pickup-2000s' : 'c_pickup', {rng, lights:false, variant:rng.pick(['dirty','rusty'])});
    if(T){ T.kind = 'static'; this.place(T, STALLS[6][0], STALLS[6][1], STALLS[6][2]); this.add(T); this.claimStall(T, STALLS[6][0]+','+STALLS[6][1]); this.park(T); }
    // the wreck: a Kenney sedan with no lights, out past the east stalls
    if(this.models.k_sedan){ const W = this.build('k_sedan', {rng, lights:false, variant:'rusty'}); if(W){ W.kind = 'static'; this.place(W, 14.8, 19.0, 0.4); this.add(W); this.park(W); } }
    if(!Object.keys(this.models).length) console.warn('traffic: no car models loaded', this.w._propNames);
  }

  /* ---------- customers + ambient pump visits ---------- */
  freeBay(rng = R.traffic){ const free = PUMP_BAYS.filter(b=>!this.bays.has(b[0]) && !isPlayerBay(b));
    if(!free.length) return null; return rng.weighted(free, b=> 4 - Math.abs(b[0] - 3)*0.4); }
  claimStall(C, key){ C.stallKey = key; this.stalls.set(key, C); }
  poseForSpot(id){ return SPACE_STALLS[id] || null; }
  freeStall(kind, preferred, rng = R.traffic){
    const ids = kind === 'truck' ? ['truckPark']
      : kind === 'spaces' ? Object.keys(SPACE_STALLS).filter(k=>k.startsWith('parking'))
      : Object.keys(SPACE_STALLS);
    const open = ids.filter(id => !this.stalls.has(id) && !this.stalls.has(stallKey(this.poseForSpot(id) || [0,0])));
    if(preferred && open.includes(preferred)) return preferred;
    if(!open.length) return null;
    return rng.pick(open);
  }
  doorTowardStore(C, x, z){
    const tx = 4.6 - x, tz = 2.0 - z, len = Math.hypot(tx, tz) || 1;
    const d = Math.max(C.hw, C.hd) + 0.45;
    C.door = [x + tx/len*d, z + tz/len*d];
  }
  // where the driver steps out: the car's exit_driver empty (driver side = model +X), once parked
  driverExit(C){
    if(!C.exitDriver) return C.door;
    C.g.updateMatrixWorld(true); const p = C.exitDriver.getWorldPosition(new THREE.Vector3());
    if(this.nav){ const k = this.nav.idx(p.x, p.z); if(k < 0 || this.nav.blocked(k)) return C.door; }
    return [p.x, p.z];
  }
  // open the driver door (+ passenger door if someone rides along)
  openDoors(C){ if(!C.doors || !C.doors.length) return; C.doors.forEach(d => { if(d.driver || (C.passenger && d.pass)) d.target = 1; }); C.doorWait = 0.6; }
  closeDoors(C){ if(!C.doors) return; C.doors.forEach(d => { d.target = 0; }); }
  tickDoors(C, dt){ if(!C.doors) return; C.doors.forEach(d => { d.ang += (d.target - d.ang) * Math.min(1, dt * 6);
    if(d.node){ const df = d.def; if(df.type === 'slide' && df.slide){ d.node.position.set(d.pos0.x + df.slide[0]*d.ang, d.pos0.y + df.slide[1]*d.ang, d.pos0.z + df.slide[2]*d.ang); }
      else d.node.rotation[d.ax] = d.rot0 + (df.openDeg || 0) * DEG * d.ang; }
    else d.pivot.rotation.y = d.ang * (d.side < 0 ? 1.15 : -1.15); }); }
  doorOpen(C){ return !!(C.doors && C.doors.some(d => d.ang > 0.5)); }
  // returns a car handle compatible with the old actors.spawnCar (C.car, C.onPark, C.state, C.door)
  spawnCustomer(arch, opts = {}){
    const rng = R.traffic; const pref = opts.model || (this.has2k() ? ARCH_CAR[arch] : ARCH_CAR_OLD[arch]);
    const name = (pref && this.models[pref]) ? pref : this.pickCar(rng, true);
    const C = this.build(name, {rng, lights: !opts.dark, passenger: opts.passenger}); if(!C) return null;
    C.kind = 'customer'; C.state = 'waiting'; C.wantLot = true; C.onPark = null;
    C.parkKind = opts.parkKind || 'pumps'; C.parkingSpot = opts.parkingSpot || null;
    C.door = [0,0]; this.add(C); C.g.visible = false; this.place(C, ROADX+20, WB, -Math.PI/2); C.body.off = true; return C;
  }
  beginEntry(C){
    if(C.parkKind === 'spaces' || C.parkKind === 'truck' || (C.parkingSpot && SPACE_STALLS[C.parkingSpot])){
      if(this.beginStallEntry(C)) return true;
    }
    return this.beginPumpEntry(C);
  }
  beginPumpEntry(C){
    const bay = this.freeBay(); if(!bay) return false; this.bays.set(bay[0], C); C.bay = bay; this.lot = C;
    const bx = bay[0], bz = bay[1];
    // line up on the bay x north of the posts (z = 16). The last three points are colinear so the spline cannot bow into a pillar.
    this.setPath(C, [[ROADX, WB], [bx + 20, WB], [bx + 8, WB], [bx + 2.2, 23.4], [bx, 22.2], [bx, 20.4], [bx, bz]], 1, 12, 'arrived');
    C.state = 'in'; C.g.visible = true; C.body.off = false; this.doorTowardStore(C, bx, bz); return true;
  }
  beginStallEntry(C){
    const id = this.freeStall(C.parkKind, C.parkingSpot); if(!id) return false;
    const pose = this.poseForSpot(id); if(!pose) return false;
    const [sx, sz, yaw] = pose;
    this.claimStall(C, id); C.parkingSpot = id; C.stallYaw = yaw; this.lot = C;
    // approach down the lane in front of the stalls (never through the other stalls), then turn in nose-first
    const s = Math.sign(sx) || 1, lane = sx - s*3.15;
    const path = [[ROADX, WB], ...(sx < 0 ? [[20, WB]] : []), [sx - s*1.0, WB], [lane, WB - 3.0], [lane, sz + 2.2], [sx - s*1.8, sz + 0.3], [sx, sz]];
    this.setPath(C, path, 1, 11, 'arrived');
    C.state = 'in'; C.g.visible = true; C.body.off = false; this.doorTowardStore(C, sx, sz); return true;
  }
  leave(C){ this.closeDoors(C); C.state = 'wantOut'; }
  beginExit(C){
    this.closeDoors(C);
    const bx = C.bay ? C.bay[0] : C.x, bz = C.z; this.unpark(C); this.lot = C;
    if(C.stallKey){ this.stalls.delete(C.stallKey); }
    // spaces / truck: reverse toward the road, then merge westbound
    if(!C.bay){
      const sx = C.x, sz = C.z, s = Math.sign(sx) || 1;
      this.setPath(C, [[sx, sz], [sx - s*2.4, sz + 0.4], [sx - s*3.9, sz + 2.4]], -1, 2.4, 'reversedStall');
      C.state = 'out'; return;
    }
    this.setPath(C, [[bx, bz], [bx, bz+4.5], [bx+1.2, bz+7.4], [bx+4.0, bz+8.8]], -1, 2.2, 'reversed'); C.state = 'out';
  }
  spawnThrough(rng = R.traffic){
    const east = rng.chance(0.5), lane = east ? EB : WB, x0 = east ? -ROADX : ROADX;
    if(this.cars.some(c=>c.state!=='parked' && Math.abs(c.z - lane) < 1.5 && Math.abs(c.x - x0) < 14)) return null;
    if(!east && this.mergeLock > 0) return null;
    const C = this.build(this.pickCar(rng, false), {rng}); if(!C) return null; C.kind = 'through';
    this.setPath(C, [[x0, lane], [-x0, lane]], 1, rng.range(11, 15), 'gone'); C.state = 'drive'; C.v = C.vmax; this.add(C); return C;
  }
  laneClearUpstream(x, dist){ return !this.cars.some(c=>c.kind==='through' && Math.abs(c.z - WB) < 1.0 && c.x > x - 2 && c.x < x + dist); }

  /* ---------- per frame ---------- */
  update(dt, ctx = {}){
    if(!this.enabled) return;
    const rng = R.traffic;
    this.mergeLock = Math.max(0, (this.mergeLock||0) - dt);
    // through traffic: a car every 15-45 s (quiet county road at night)
    this.throughT -= dt; if(this.throughT <= 0){ this.throughT = rng.range(15, 45) * (ctx.busy || this.gapMul || 1); this.spawnThrough(rng); }
    // ambient pump visits (nobody gets out; they idle a minute and pull away)
    this.ambientT -= dt; if(this.ambientT <= 0 && ctx.ambient !== false){ this.ambientT = rng.range(120, 300);
      if(!this.lot && !this.cars.some(c=>c.state==='waiting') && this.freeBay(rng)){ const C = this.spawnCustomer(null); if(C){ C.kind = 'ambient'; C.idle = rng.range(30, 70); } } }
    // the lot mutex: one car entering/leaving at a time
    if(!this.lot){
      const out = this.cars.find(c=>c.state==='wantOut');
      if(out && this.laneClearUpstream(out.bay ? out.bay[0] : out.x, 120)){ this.beginExit(out); this.mergeLock = 14; }
      else if(!out){ const w = this.cars.find(c=>c.state==='waiting'); if(w && this.laneClearUpstream(PUMP_BAYS[3][0], 30) && !this.cars.some(c=>c.kind==='through' && Math.abs(c.z-WB)<1 && c.x > ROADX-25)) this.beginEntry(w); }
    }
    for(const C of this.cars){
      if(C.state==='parked' || C.state==='waiting' || C.state==='wantOut') { this.tickDoors(C, dt); if(C.next==='doors'){ C.doorWait = (C.doorWait||0) - dt; if(C.doorWait<=0){ C.next = null; C.onPark && C.onPark(); } } if(C.kind==='ambient' && C.state==='parked'){ C.idle -= dt; if(C.idle <= 0) C.state = 'wantOut'; } continue; }
      if(!C.path) continue;
      this.drive(C, dt);
    }
    this.cars.filter(c=>c.state==='gone').forEach(c=>this.remove(c));
    this.tickPatrol(dt);
    this.updateLights(ctx.camPos, dt);
  }
  ahead(C, sFrom, sTo, pad){
    for(let s = sFrom; s <= sTo; s += 0.5){ const [x,z,yaw0] = poseAt(C.path, s); const yaw = C.dir > 0 ? yaw0 : yaw0 + Math.PI; const me = {x, z, yaw, hw:C.hw, hd:C.hd};
      for(const o of this.cars){ if(o === C || o.body.off) continue; if(Math.hypot(o.x - x, o.z - z) > 8) continue;
        if(Physics.obbOverlap(me, o.body, pad)) return s - C.s; } }
    return Infinity;
  }
  drive(C, dt){
    const A = 3.0, B = 5.5, remain = C.path.len - C.s;
    const look = C.v*C.v/(2*B) + 3;
    const block = C.ghost ? Infinity : this.ahead(C, C.s + 0.5, C.s + look, 0.35);
    let vt = C.vmax;
    if(block < Infinity) vt = Math.min(vt, Math.sqrt(2*B*Math.max(0, block - 1.0)));
    if(C.next !== 'gone') vt = Math.min(vt, Math.sqrt(2*A*Math.max(0, remain)) + 0.05);
    // pedestrians: slow to a crawl near people in the lot
    if(this.agents) for(const p of this.agents){ const [x,z] = poseAt(C.path, C.s + C.dir*0 + 2.5); if(Math.hypot(p.x - x, p.z - z) < 2.2 + C.hd*0.3) vt = Math.min(vt, 0.0); }
    C.v = vt > C.v ? Math.min(vt, C.v + A*dt) : Math.max(vt, C.v - B*dt*1.6);
    const ns = Math.min(C.path.len, C.s + C.v*dt);
    const [x,z,yaw0] = poseAt(C.path, ns); const yaw = C.dir > 0 ? yaw0 : yaw0 + Math.PI;
    // hard no-overlap: never take a step that intersects another car
    const me = {x, z, yaw, hw:C.hw, hd:C.hd};
    if(!C.ghost) for(const o of this.cars){ if(o === C || o.body.off) continue; if(Math.hypot(o.x - x, o.z - z) < 7 && Physics.obbOverlap(me, o.body, 0.02)){ C.v = 0; if(C.kind !== 'through'){ C.stuckT = (C.stuckT || 0) + dt; if(C.stuckT > 10){ C.stuckT = 0; console.warn('traffic: unstuck (overlap)', C.id); C.s = C.path.len; const [ex, ez, ey0] = poseAt(C.path, C.path.len); this.place(C, ex, ez, C.dir > 0 ? ey0 : ey0 + Math.PI); C.ghost = true; } } return; } }
    const moved = ns - C.s; C.s = ns; this.place(C, x, z, yaw);
    if(C.kind !== 'through' && moved < 0.002){ C.stuckT = (C.stuckT || 0) + dt; if(C.stuckT > 10){ C.stuckT = 0; console.warn('traffic: unstuck', C.id, C.state, C.next); C.s = C.path.len; const [ex, ez, ey0] = poseAt(C.path, C.path.len); this.place(C, ex, ez, C.dir > 0 ? ey0 : ey0 + Math.PI); C.ghost = true; } }
    else C.stuckT = 0;
    C.wheels.forEach(w => w.rotateX((moved / 0.33) * C.dir * (w.userData.spinSign || 1)));
    if(C === this.lot && C.state==='fwdOut' && C.z > 23.2){ this.lot = null; }
    if(C.s >= C.path.len - 0.02){
      if(C.next === 'arrived'){ this.park(C); if(C === this.lot) this.lot = null; C.door = this.driverExit(C); if(C.kind !== 'ambient') this.openDoors(C); C.next = 'doors'; if(C.kind === 'ambient') C.doorWait = 0; }
      else if(C.next === 'reversedStall'){ const x0 = C.x, z0 = C.z; this.setPath(C, [[x0, z0], [x0, Math.max(z0 + 1, WB - 2.5)], [x0 - 4, WB], [x0 - 12, WB], [-ROADX, WB]], 1, 10, 'gone'); C.state = 'fwdOut'; }
      else if(C.next === 'reversed'){ const x0 = C.x, z0 = C.z; this.setPath(C, [[x0, z0], [x0-2.5, z0+0.6], [x0-6.5, WB], [x0-14, WB], [-ROADX, WB]], 1, 12, 'gone'); C.state = 'fwdOut'; }
      else if(C.next === 'gone'){ C.state = 'gone'; if(C === this.lot) this.lot = null; }
    }
  }
  static beamTex(){
    if(Traffic._bt) return Traffic._bt;
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
    const g = x.createLinearGradient(0,0,0,128); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.55,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,.9)');
    x.fillStyle = g; x.fillRect(0,0,64,128);
    const m = x.createLinearGradient(0,0,64,0); m.addColorStop(0,'rgba(0,0,0,1)'); m.addColorStop(0.3,'rgba(0,0,0,0)'); m.addColorStop(0.7,'rgba(0,0,0,0)'); m.addColorStop(1,'rgba(0,0,0,1)');
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = m; x.fillRect(0,0,64,128);
    return (Traffic._bt = new THREE.CanvasTexture(c));
  }
  // headlights on while driving/waiting and for ~1.5 s after parking; tail lights red, brighter when braking
  tickLamps(dt){
    for(const C of this.cars){
      if(!C.lightsOn || !C.hlMat) continue;
      const moving = C.state!=='parked' && C.state!=='new' && C.state!=='gone';
      C.lampHold = moving ? 1.5 : Math.max(0, C.lampHold - dt);
      const tgt = (moving || C.lampHold > 0) ? 1 : 0; C.lampT += (tgt - C.lampT) * Math.min(1, dt*8);
      const dec = dt > 0 ? (C.vPrev - C.v)/dt : 0; C.vPrev = C.v;
      const wantBrk = (moving && (dec > 0.6 || (C.v < 0.4 && C.state !== 'new'))) ? 1 : 0; C.brk += (wantBrk - C.brk) * Math.min(1, dt*10);
      C.hlMat.emissiveIntensity = 4 * C.lampT;
      C.tl.emissiveIntensity = C.lampT * (1.1 + 2.6*C.brk);
      const vis = C.lampT > 0.02 && C.g.visible;
      if(C.beam){ C.beam.visible = C.cone.visible = C.rear.visible = vis; if(vis){ C.beam.material.opacity = 0.34*C.lampT; C.cone.material.opacity = 0.05*C.lampT; C.rear.material.opacity = (0.10 + 0.22*C.brk)*C.lampT; } }
    }
  }
  updateLights(camPos, dt = 0.1){
    this.tickLamps(dt);
    const lit = this.cars.filter(c=>c.lightsOn && c.lampT > 0.2 && c.g.visible && c.z < 32 && c.z > -2);
    if(camPos) lit.sort((a,b)=> Math.hypot(a.x-camPos.x, a.z-camPos.z) - Math.hypot(b.x-camPos.x, b.z-camPos.z));
    this.pool.forEach((sp,i)=>{ const C = lit[i];
      if(!C){ sp.intensity = 0; return; }
      const fx = Math.sin(C.yaw), fz = Math.cos(C.yaw), f = C.dir < 0 && C.state==='out' ? 1 : 1;
      sp.position.set(C.x + fx*(C.hd-0.1), 0.7, C.z + fz*(C.hd-0.1)); sp.target.position.set(C.x + fx*(C.hd+10)*f, 0, C.z + fz*(C.hd+10)*f); sp.intensity = 75 * C.lampT; });
  }
  // Sheriff Boone's cruiser (assets-p2 patrol livery): visual-only (no collider, no nav stamp) so it can never block a customer.
  sheriffVisit(secs = 45){
    if(this.patrol){ this.patrol.t = secs; return this.patrol; }
    if(!this.models['patrol-car-2000s']) return null;
    const C = this.build('patrol-car-2000s', {color:0xffffff, variant:'clean', lights:true}); if(!C) return null;
    this.place(C, 6.6, 5.0, -Math.PI/2); this.S.add(C.g); C.t = secs; C.ph = 0;
    const red = new THREE.PointLight(0xff2020, 0, 9, 2), blue = new THREE.PointLight(0x2050ff, 0, 9, 2);
    red.position.set(-0.45, 1.75, 0); blue.position.set(0.45, 1.75, 0); C.g.add(red, blue); C.bar = [red, blue];
    C.barMats = []; C.g.traverse(n=>{ if(!n.isMesh) return; const ms = Array.isArray(n.material) ? n.material : [n.material];
      ms.forEach(m=>{ const nm = (m.name||'') + ' ' + n.name; if(/light.?bar|lightbar|beacon|siren/i.test(nm) && m.emissive) C.barMats.push({m, red:/red|_l\b|left/i.test(nm)}); }); });
    this.patrol = C; return C;
  }
  sheriffLeave(){ if(this.patrol){ this.S.remove(this.patrol.g); this.patrol = null; } }
  tickPatrol(dt){ const C = this.patrol; if(!C) return; C.t -= dt; if(C.t <= 0){ this.sheriffLeave(); return; }
    C.ph += dt; const on = Math.floor(C.ph * 4) % 2;
    C.bar[0].intensity = on ? 6 : 0; C.bar[1].intensity = on ? 0 : 6;
    C.barMats.forEach(b=>{ b.m.emissiveIntensity = (b.red ? on : !on) ? 3 : 0.3; }); }
  // test helper: any two cars overlapping right now?
  overlaps(){ let n = 0; for(let i=0;i<this.cars.length;i++) for(let j=i+1;j<this.cars.length;j++){ const a = this.cars[i], b = this.cars[j]; if(a.body.off || b.body.off) continue; if(Physics.obbOverlap(a.body, b.body, -0.01)) n++; } return n; }
}
