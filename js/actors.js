// GRAVE SHIFT 3D — customers (skinned Quaternius CC0 humans) and their cars
import * as THREE from 'three';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { LAYER } from './config.js';
import { dressBernie, BERNIE_ID } from './bernie.js';
import { Life } from './anim/lifelike.js';
import { fitAccessories } from './chars/fit.js';
import { polishLook } from './chars/looks.js';
import { ID, skinTone, handTone, patternize, womanTexture, textTex, PALLOR, MONSTER } from './identity.js';

// archetype -> body model, tint, height, accessories
const LOOK = {
  'regular':            {m:'man',   tint:0x5d8a6a, h:1.76, hat:'cap', capCol:0x2f4f3f},
  'mimic-regular':      {m:'man',   tint:0x5d8a6a, h:1.76, hat:'cap', capCol:0x2f4f3f},
  'nurse':              {m:'woman', tint:0xf2f0ea, h:1.66},
  'salesman-from-1952': {m:'man',   tint:0x4a4038, h:1.80, hat:'fedora'},
  'farmer':             {m:'farmer',tint:0xffffff, h:1.80},
  'trucker':            {m:'man',   tint:0xb0453a, h:1.82, hat:'cap', capCol:0x1f3c6a},
  'mom':                {m:'woman', tint:0xd08a50, h:1.64},
  'teen':               {m:'man',   tint:0x5a78b0, h:1.72},
  'mill-worker':        {m:'man',   tint:0x8a7a4a, h:1.80, hat:'hardhat'},
  'worker':             {m:'man',   tint:0x7a6a50, h:1.74, hat:'cap', capCol:0x6a4a2a},
  'priest':             {m:'man',   tint:0x3a3a3a, h:1.75, collar:true},
  'hippie':             {m:'man',   tint:0x7a8a3a, h:1.78, band:true},
  'drowned-woman':      {m:'woman', tint:0x9fb8b8, h:1.68, wet:true},
  'oldlady':            {m:'woman', tint:0x9a7ab0, h:1.55},
  'waitress':           {m:'woman', tint:0xa8e0c8, h:1.66},
  'kid-in-mask':        {m:'man',   tint:0xd07030, h:1.38, mask:true},
  'suit':               {m:'man',   tint:0x6a5038, h:1.79, hat:'fedora'},
  'the-gentleman':      {m:'man',   tint:0x2a2a2e, h:1.92, hat:'fedora'}
};
const ANIM = {man:{walk:/Man_Walk/, idle:/Man_Idle/}, woman:{walk:/Walking/, idle:/Idle$/}, farmer:{walk:/Walk$/, idle:/\|Idle$/}, p2:{walk:/^walk$/, idle:/^idle$/}};
// assets-p2 customers (Jamal): one shared Quaternius rig, 22 clips, bone-parented props hidden at load
export const CHARS_2K = ['male-trucker','male-hoodie','male-clerk','female-tracksuit','female-denim','female-clerk'];
const CLIP_PROPS = { phone:['prop_phone','prop_phone_screen'], smoke:['prop_cigarette','prop_cigarette_ember'] };
const HIDE_PROP = /^prop_(phone|cigarette|carry_item)/;
const WORKWEAR = new Set(['trucker','farmer','mill-worker','worker','regular','mimic-regular']);
const SPORTY_F = new Set(['teen','hippie']);
// uniformed (polo + name badge): Jamal's clerk variants for service-job and pressed-suit archetypes
const CLERK_F = new Set(['waitress','nurse']), CLERK_M = new Set(['salesman-from-1952','suit','the-gentleman']);

// in-place the locomotion clips: a pelvis that also translates makes the feet skate while the actor root moves
export function plantLocomotion(gltf){
  if(!gltf || !gltf.animations) return;
  gltf.userData = gltf.userData || {};
  if(gltf.userData._planted) return;
  gltf.userData._planted = true;
  for(const clip of gltf.animations){
    if(!/walk|run|flee/.test(clip.name)) continue;
    for(const tr of clip.tracks){
      if(tr.name !== 'pelvis.position' && tr.name !== 'root.position') continue;
      const v = tr.values; if(!v || v.length < 3) continue;
      const x0 = v[0], z0 = v[2];
      for(let i = 0; i < v.length; i += 3){ v[i] = x0; v[i + 2] = z0; }
    }
  }
}
export class Actors {
  constructor(world){ this.w = world; this.S = world.scene; this.list = []; this.prints = []; this.puffs = []; this.base = {}; }

  async preload(){
    const L = this.w.gltf;
    this.base2k = {};
    await Promise.all([
      ...['man','woman','farmer'].map(async n=>{ this.base[n] = await L.loadAsync(`assets/chars/${n}.glb`); plantLocomotion(this.base[n]); }),
      ...CHARS_2K.map(async n=>{ try{ this.base2k[n] = await L.loadAsync(`assets/chars2k/${n}.glb`); plantLocomotion(this.base2k[n]); }catch(e){ console.warn('char2k', n, e && e.message); } })
    ]);
    console.info('chars2k', Object.keys(this.base2k));
    // footprint textures (procedural): shoe + bare/long
    const mk = (bare)=> this.w.canvasTex(64,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='rgba(255,255,255,1)';
      if(bare){ g.beginPath(); g.ellipse(32,78,13,40,0,0,Math.PI*2); g.fill(); for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(14+i*9,26-Math.abs(i-2)*3,4,9,0,0,Math.PI*2); g.fill(); } }
      else { g.beginPath(); g.ellipse(32,40,16,30,0,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(32,100,13,20,0,0,Math.PI*2); g.fill(); } });
    this.printTex = [mk(false), mk(true)];
    this.printMat = this.printTex.map(t=> new THREE.MeshStandardMaterial({color:0x0b0a08, roughness:0.08, metalness:0.1, transparent:true, opacity:0.55, alphaMap:t, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2}));
    this.puffTex = this.w.canvasTex(64,64,(g)=>{ const gr = g.createRadialGradient(32,32,2,32,32,30); gr.addColorStop(0,'rgba(255,255,255,0.8)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); });
  }

  /* ---------- customer ---------- */
  pick2k(cust, id, look){
    if(cust._rig && this.base2k && this.base2k[cust._rig]) return cust._rig;
    const female = (id ? id.m : look.m) === 'woman';
    const A = cust.archetype; const want = female ? (CLERK_F.has(A) ? 'female-clerk' : SPORTY_F.has(A) ? 'female-tracksuit' : 'female-denim') : (CLERK_M.has(A) ? 'male-clerk' : WORKWEAR.has(A) ? 'male-trucker' : 'male-hoodie');
    if(this.base2k && this.base2k[want]) return want;
    const alt = CHARS_2K.find(n => this.base2k && this.base2k[n] && n.startsWith(female ? 'female' : 'male'));
    return alt || null;
  }
  spawn(cust, tellKinds){
    let look = LOOK[cust.archetype] || LOOK.regular;
    // generated people carry their sex in traits; occupations without their own card (traveler, retiree, parent...) fell back to the male regular
    if(!cust.id || !(ID[cust.id] || cust.id === 'miss-bernie')){ const sx = cust.traits && cust.traits.sex;
      if(sx === 'f' && look.m !== 'woman' && !cust._monGlb) look = Object.assign({}, look, { m: 'woman', h: Math.min(look.h, 1.76) * 0.94, hat: undefined });
      else if(sx === 'm' && look.m === 'woman' && !cust._monGlb && cust.archetype !== 'oldlady' && cust.archetype !== 'drowned-woman') look = Object.assign({}, look, { m: 'man', h: 1.76 });
    }
    const id = cust.id === 'miss-bernie' ? BERNIE_ID : (ID[cust.id] || null); const H = id ? id.h : look.h;
    const monId = (cust._monGlb && this.baseMon && this.baseMon[cust._monGlb]) ? cust._monGlb : null;   // p2 monsters: Jamal's rigged monster
    const v2k = monId ? null : this.pick2k(cust, id, look);
    const model = (v2k || monId) ? 'p2' : (id ? id.m : look.m);
    const base = monId ? this.baseMon[monId] : v2k ? this.base2k[v2k] : this.base[model];
    const root = new THREE.Group(); root.name = cust.id;
    const body = skClone(base.scene);
    // normalise height
    body.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(body, true); const hNow = bb.max.y - bb.min.y || 1;
    body.scale.multiplyScalar(H / hNow); if(id && id.w){ body.scale.x *= id.w; body.scale.z *= Math.sqrt(id.w); } body.updateMatrixWorld(true);
    const bb2 = new THREE.Box3().setFromObject(body, true); body.position.y -= bb2.min.y;
    root.add(body);
    if(monId) this.dressMon(body);
    else if(v2k) this.dress2k(body, id, cust, look);
    else if(id) this.dressBody(body, id, cust, model, H);
    else {
      // fallback (no identity card): Jamal's pallor pass on the archetype tint
      const pallor = new THREE.Color(PALLOR), wash = new THREE.Color(0x8a9480), mon = new THREE.Color(MONSTER);
      body.traverse(n=>{ if(n.isMesh){ const m = n.material = n.material.clone();
        m.color.multiply(new THREE.Color(0xffffff).lerp(new THREE.Color(look.tint), 0.5)).lerp(m.color.clone().multiply(pallor), 0.5).lerp(wash, 0.08); if(cust.isMonster) m.color.lerp(mon, 0.1);
        m.roughness = look.wet ? 0.15 : 0.78; m.metalness = 0; m.emissive = wash.clone(); m.emissiveIntensity = 0.03; } });
    }
    body.traverse(n=>{ if(n.isMesh){ n.castShadow = true; n.frustumCulled = false; } });
    // uniform scale only: a non-uniform Y scale on the skinned root leaves the mesh in its bind A-pose
    const head = this.findBone(body, /^(Head|mixamorigHead)$/i) || this.findBone(body, /Head/i);
    // accessories attached to the head bone (keep world size stable by compensating scale)
    const acc = new THREE.Group(); root.add(acc);
    const headY = H - 0.12;
    if(monId){ /* the monster rig brings its own hat, veil, badge */ }
    else if(id && !id.bernie){ const hs = model!=='woman' ? Math.pow(H/1.76, 0.8) : 1; const sx = hs*(id.w||1)**0.6, sz = hs*(id.w||1)**0.35;
      if(id.beard && head) acc.userData.fit = headFit(root, body, head, sx, hs, sz);
      this.dressHead(acc, id, cust, model, v2k); acc.scale.set(sx, hs, sz); }
    else this.legacyHead(acc, look, tellKinds);
    // the trucker rig wears a cap; drop it when the identity card brings its own hat or mask
    if(v2k && acc.userData && (acc.userData.hat || acc.userData.mask)) body.traverse(n=>{ if(/^prop_cap/.test(n.name)) n.visible = false; });
    if(id && !monId && !id.bernie) this.dressProps(root, id, cust, model, H, !!v2k);
    // CHARACTER REALISM POLISH: unique look (face, hair, outfit fabrics, jewelry), then exact accessory fitting
    if(!monId && (v2k || id)){ try{ polishLook(this, { root, body, acc, head, id, cust, look, v2k, model, H }); }catch(e){ console.warn('looks', e && e.message); } }
    // animation
    const mixer = new THREE.AnimationMixer(body); const clips = base.animations; const A = ANIM[model];
    const walk = mixer.clipAction(clips.find(c=>A.walk.test(c.name)) || clips[0]); const idle = mixer.clipAction(clips.find(c=>A.idle.test(c.name)) || clips[0]);
    idle.play(); walk.play(); walk.weight = 0;
    let walkC = null, idleC = null;
    if(v2k){ const cw = clips.find(c=>c.name==='carry_walk'), ci = clips.find(c=>c.name==='carry_idle');
      if(cw && ci){ walkC = mixer.clipAction(cw); idleC = mixer.clipAction(ci); walkC.play(); idleC.play(); walkC.weight = 0; idleC.weight = 0; } }
    const headAnimated = !!head && clips.some(c=>c.tracks.some(t=>t.name.startsWith(head.name+'.quaternion')));
    const a = { cust, root, body, model: body, head, acc, accY:headY, mixer, walk, idle, walkC, idleC, p2: !!(v2k || monId), clipSpeed: monId ? 1.1 : (v2k && /^female/.test(v2k) ? 0.886*H/1.64 : 0.975*H/1.76), vel:0, variant: v2k || (monId && 'mon:'+monId), mon: monId, clips, H, path:[], speed: cust.archetype==='oldlady'?0.75:1.15, state:'arrive', lookAt:null,
      kinds:tellKinds, headAnimated, headBase: head ? head.quaternion.clone() : null, stride:0, lastPrint:null, breathT:Math.random()*3, lag:new THREE.Vector3(), shadowTwin:null, wet: (this.w.weather==='rain') };
    if(cust.archetype==='the-gentleman' || cust.archetype==='kid-in-mask') a.onFoot = true;
    this.setLayers(a);
    if(id && id.bernie && v2k){ dressBernie(this, a); this.setLayers(a); }
    if(!monId && (v2k || id)) fitAccessories(this, a, id, look);
    // shadow tell: lagging / wrong-way shadow twin (shadow-only), body casts nothing on layer A
    if(tellKinds.has('shadow')){
      const twin = skClone(body); twin.traverse(n=>{ if(n.isMesh){ n.material = new THREE.MeshBasicMaterial({colorWrite:false, depthWrite:false}); n.castShadow = true; n.frustumCulled=false; n.layers.set(LAYER.SHADOW_B); } });
      twin.layers.set(LAYER.SHADOW_B); twin.scale.copy(body.scale).multiplyScalar(1.0); this.S.add(twin);
      a.shadowTwin = twin; a.twinMixer = new THREE.AnimationMixer(twin); a.twinMixer.clipAction(clips.find(c=>A.idle.test(c.name))||clips[0]).play();
    }
    a.body = {type:'circle', x:0, z:0, r:0.24, npc:true}; if(this.phys) this.phys.add(a.body);
    a.mixer.update(0);
    this.S.add(root); this.list.push(a); return a;
  }

  // Jamal's monsters (assets-p2/monsters): keep tell nodes, hide the second veil / spark / fringe until the p2 runtime shows them
  dressMon(body){
    const pallor = new THREE.Color(PALLOR);
    body.traverse(n=>{
      if(n.name === 'veil_inner' || n.name === 'tell_spark' || n.name === 'tell_fringe') n.visible = false;
      if(n.name === 'prop_sample_case'){ n.position.set(-0.02, -0.2, 0.12); n.rotation.set(0.5, 0, 1.15); }
      if(!n.isMesh) return; n.castShadow = true; n.frustumCulled = false;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      const out = mats.map(m0=>{ const m = m0.clone(); if(m.color && !/^(tell_|badge|veil)/.test(m.name||'') && !m.transparent) m.color.lerp(m.color.clone().multiply(pallor), 0.2); return m; });
      n.material = Array.isArray(n.material) ? out : out[0]; });
  }
  // assets-p2 rig: hide hand/carry props, tint clothes toward the identity card, pallor + monster wash
  dress2k(body, id, cust, look){
    const mon = cust.isMonster, pallor = new THREE.Color(PALLOR), monC = new THREE.Color(MONSTER), white = new THREE.Color(0xffffff);
    const skin = id ? skinTone(id, mon) : new THREE.Color(PALLOR);
    const pick = (...hs)=> hs.find(h => h !== undefined && h !== null);
    const top = id ? pick(id.shirt, id.top) : look.tint, bottom = id ? pick(id.pants, id.bottom, id.overalls) : undefined, shoes = id ? pick(id.shoes, id.boots) : undefined;
    body.traverse(n=>{
      if(HIDE_PROP.test(n.name)) n.visible = false;
      if(!n.isMesh) return; n.castShadow = true; n.frustumCulled = false;
      const mats = Array.isArray(n.material) ? n.material : [n.material];
      const out = mats.map(m0=>{ const m = m0.clone(); const nm = (m.name||'').toLowerCase();
        if(nm === 'skin') m.color.copy(white).lerp(skin, 0.7);
        else if(nm === 'top' && top !== undefined) m.color.copy(white).lerp(new THREE.Color(cust.isMonster ? top : (id && id.cardigan) || top), 0.95);
        else if(nm === 'bottom' && bottom !== undefined) m.color.copy(white).lerp(new THREE.Color(bottom), 0.95);
        else if(nm === 'shoes' && shoes !== undefined) m.color.copy(white).lerp(new THREE.Color(shoes), 0.9);
        if(m.color && !/phone_screen|ember/.test(nm)){ m.color.lerp(m.color.clone().multiply(pallor), 0.25); if(mon) m.color.lerp(monC, 0.1); }
        if(id && id.wet && m.roughness !== undefined) m.roughness = Math.min(m.roughness, 0.35);
        return m; });
      n.material = Array.isArray(n.material) ? out : out[0]; });
  }
  // play a named clip (assets-p2 rig only); loops unless once. Walking cancels it. Shows that clip's props.
  play(a, name, opts = {}){
    if(!a || !a.p2) return false; const clip = a.clips.find(c=>c.name===name); if(!clip) return false;
    const act = a.mixer.clipAction(clip);
    const loco = act === a.idle || act === a.walk || act === a.walkC || act === a.idleC;
    if(a.poseAct && a.poseAct !== act && a.pose !== name) a.poseAct.stop();
    act.reset(); act.enabled = true;
    if(opts.once){ act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; } else act.setLoop(THREE.LoopRepeat, Infinity);
    act.timeScale = opts.speed || 1;
    // idle/walk are the locomotion pair. Treating them as a pose overlay zeroed their weight and left the bind A-pose on screen.
    if(loco){ act.weight = 1; a.pose = null; a.poseAct = null; a.pw = 0; }
    else { act.weight = a.pw || 0; a.pose = name; a.poseAct = act; }
    act.play(); this.showProps(a, name); return true;
  }
  stopPose(a){ if(!a || !a.pose) return; a.pose = null; this.showProps(a, null); }
  showProps(a, clip){ const on = new Set(CLIP_PROPS[clip] || []); (a.model || a.body).traverse(n=>{ if(/^prop_(phone|cigarette)/.test(n.name)) n.visible = on.has(n.name); }); }
  clipLen(a, name){ const c = a && a.clips && a.clips.find(c=>c.name===name); return c ? c.duration : 0; }
  legacyHead(acc, look, tellKinds){
    const hatMat = new THREE.MeshStandardMaterial({color: look.hat==='hardhat'?0xe8c23d : (look.capCol||0x1d1a18), roughness:0.6});
    if(look.hat==='fedora' || tellKinds.has('wrongDecade') || tellKinds.has('oldSuit')) this.hat(acc, {t:'fedora'});
    else if(look.hat) this.hat(acc, {t:look.hat, col:look.capCol});
    if(look.mask) this.mask(acc, 0xe8e2d0);
    if(look.collar){ const c = new THREE.Mesh(new THREE.BoxGeometry(0.06,0.03,0.01), new THREE.MeshBasicMaterial({color:0xffffff})); c.position.set(0,-0.17,0.08); acc.add(c); }
    if(look.band){ const b = new THREE.Mesh(new THREE.TorusGeometry(0.105,0.012,6,20), new THREE.MeshStandardMaterial({color:0xc8372d})); b.rotation.x = Math.PI/2; b.position.y = 0.04; acc.add(b); }
  }
  /* ---------- identity cards (pass 3) ---------- */
  dressBody(body, id, cust, model, H){
    const mon = cust.isMonster, skin = skinTone(id, mon);
    const cloth = (hex, rough=0.85)=>{ const c = new THREE.Color(hex).lerp(new THREE.Color(0x8a9480), 0.06); return {c, rough}; };
    // pattern cell size in the mesh's local (quantized) units: find the tallest local extent of the skin part
    let localH = 0; body.traverse(n=>{ if(n.isMesh){ n.geometry.computeBoundingBox(); const sz = n.geometry.boundingBox.getSize(new THREE.Vector3()); localH = Math.max(localH, sz.x, sz.y, sz.z); } });
    const cell = (world)=> world * localH / H;
    const ax = new THREE.Vector3(1,0,0), up = new THREE.Vector3(0,0,1);
    body.traverse(n=>{ if(!n.isMesh) return; const m = n.material = n.material.clone(); const name = m.name;
      m.metalness = 0; m.roughness = 0.85; m.emissive = new THREE.Color(0x8a9480); m.emissiveIntensity = 0.02;
      const set = (hex, rough)=>{ const k = cloth(hex, rough); m.color.copy(k.c); m.roughness = k.rough; };
      if(model==='woman'){
        m.map = womanTexture(id, skin); m.color.set(0xffffff); m.roughness = id.wet ? 0.35 : 0.8;
        if(id.pat) patternize(m, id.pat, id.patB||0xffffff, id.patC||id.patB||0xffffff, cell(0.07), ax, up, [17/32, 23/32]);
        return; }
      if(name==='Skin'){ m.color.copy(skin); m.roughness = 0.6; }
      else if(name==='Hair' || name==='Eyebrows'){ set(id.hair||0x2a2018, 0.7); }
      else if(name==='Eyes' || name==='Eye'){ m.color.set(0x0a0806); m.roughness = mon ? 1.0 : 0.12; m.emissiveIntensity = 0; }   // humans get a wet highlight, monsters don't
      else if(name==='Shirt' || (model==='farmer' && name==='Brown')){ set(id.shirt||0x555555, id.coat ? 0.35 : (id.wet ? 0.5 : 0.88));
        if(id.pat) patternize(m, id.pat, id.patB||0x222222, id.patC||id.patB||0x888888, cell(id.pat==='check'?0.05:0.085), ax, up); }
      else if(name==='Pants' || name==='LightBlue'){ set(model==='farmer' ? (id.overalls||0x3e5a80) : (id.pants||0x333333), 0.9); }
      else if(name==='Socks' || name==='Brown2'){ set(id.shoes||id.boots||0x2a2018, 0.5); }
      else if(name==='Beige'){ set(id.strawCol||0x9a8450, 0.9); }
      else if(name==='Red'){ set(id.bandCol||0x4a2a1a, 0.8); }
      if(id.dry && name!=='Eyes') m.roughness = Math.max(m.roughness, 0.9);
    });
  }
  hat(acc, h){
    const mat = (col, r=0.7)=> new THREE.MeshStandardMaterial({color: col, roughness: r});
    const g = new THREE.Group(); acc.add(g); acc.userData.hat = g; g.userData.hatType = h.t;
    if(h.t==='fedora'){ const m = mat(h.col||0x1a1716); const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.158,0.158,0.012,28), m);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.088,0.115,0.1,18), m); crown.position.y = 0.055; crown.scale.z = 1.15;
      const pinch = new THREE.Mesh(new THREE.SphereGeometry(0.09,14,6,0,Math.PI*2,0,Math.PI/2), m); pinch.scale.set(1,0.35,1.15); pinch.position.y = 0.104; g.add(pinch);
      const dent = new THREE.Mesh(new THREE.BoxGeometry(0.02,0.03,0.16), mat(0x000000)); dent.position.y = 0.13; dent.visible = false;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.122,0.122,0.03,18), mat(0x3a1a12)); band.position.y = 0.02; band.scale.z = 1.12; g.add(brim, crown, band, dent); g.position.y = 0.1; }
    else if(h.t==='cap' || h.t==='mesh' || h.t==='hunting'){
      let m = mat(h.col||0x2f4f3f, 0.85);
      if(h.t==='hunting'){ const t = textTex(64,64,(c,w)=>{ c.fillStyle='#8a2a20'; c.fillRect(0,0,w,w); c.fillStyle='rgba(10,8,8,0.75)'; for(let i=0;i<4;i++){ c.fillRect(i*16,0,8,w); c.fillRect(0,i*16,w,8); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3,2); m = new THREE.MeshStandardMaterial({map:t, roughness:0.95}); }
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.118,20,10,0,Math.PI*2,0,Math.PI/2), m); crown.scale.set(1,0.9,1.08);
      const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.11,0.012,20,1,false,-Math.PI/2,Math.PI), mat(new THREE.Color(h.col||0x2f4f3f).multiplyScalar(0.8)));
      bill.position.set(0,0.004,0.085); bill.scale.set(1,1,0.9); bill.rotation.x = 0.12; g.add(crown, bill);
      if(h.t==='mesh'){ const back = new THREE.Mesh(new THREE.SphereGeometry(0.12,16,8,Math.PI*0.65,Math.PI*0.7,0.1,Math.PI/2.4), new THREE.MeshStandardMaterial({color:0xd8d4c8, roughness:1, side:THREE.DoubleSide, transparent:true, opacity:0.85}));
        back.rotation.y = Math.PI; back.scale.set(1,0.9,1.08); g.add(back); }
      if(h.t==='hunting'){ [-1,1].forEach(sd=>{ const flap = new THREE.Mesh(new THREE.BoxGeometry(0.02,0.07,0.07), m); flap.position.set(sd*0.112,-0.03,0); g.add(flap); }); }
      if(h.text){ const t = textTex(256,96,(c,w,hh)=>{ c.fillStyle='#2f4f3f'; c.fillRect(0,0,w,hh); if(h.grime){ c.fillStyle='rgba(30,22,10,0.35)'; for(let i=0;i<40;i++){ c.beginPath(); c.arc(Math.random()*w, Math.random()*hh, 4+Math.random()*14, 0, 7); c.fill(); } }
          c.font = 'bold 74px "Special Elite", "Courier New", monospace'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle = h.clean ? '#fbf6e8' : '#e3d6b6';
          if(!h.clean){ c.save(); c.translate(w/2,hh/2+4); c.rotate(-0.03); c.fillText(h.text,0,0); c.restore(); } else c.fillText(h.text,w/2,hh/2+4); });
        const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.125,0.05), new THREE.MeshStandardMaterial({map:t, roughness:0.9, polygonOffset:true, polygonOffsetFactor:-2}));
        patch.position.set(0,0.055,0.104); patch.rotation.x = -0.5; g.add(patch); }
      g.position.y = 0.055; }
    else if(h.t==='campaign'){ // Act II: Sheriff Boone's campaign hat (flat brim, pinched four-dent crown, leather band)
      const m = mat(h.col||0x8a6a42, 0.75);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.012,28), m); brim.scale.z = 1.08;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.112,0.12,4,1), m); crown.position.y = 0.066; crown.rotation.y = Math.PI/4; crown.scale.set(1,1,1.1);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.103,0.108,0.025,18), mat(0x3a2414, 0.5)); band.position.y = 0.02; band.scale.z = 1.1;
      g.add(brim, crown, band); g.position.y = 0.075; }
    else if(h.t==='hardhat'){ const m = mat(h.col||0xe8c23d, 0.45); const c = new THREE.Mesh(new THREE.SphereGeometry(0.13,18,9,0,Math.PI*2,0,Math.PI/2), m); c.scale.set(1,0.92,1.1);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.165,0.165,0.012,20), m); r.scale.z = 1.1; const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.03,0.02,0.24), m); ridge.position.y = 0.118; g.add(c, r, ridge); g.position.y = 0.05; }
    else if(h.t==='scarf' || h.t==='bonnet'){ const clear = h.t==='bonnet';
      const m = new THREE.MeshStandardMaterial({color:h.col, roughness: clear?0.15:0.9, transparent:clear, opacity: clear?0.94:1, side:THREE.DoubleSide, depthWrite:true});
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.128,22,14,0,Math.PI*2,0,Math.PI*0.55), m); c.scale.set(1,1.02,1.08); c.rotation.x = acc.userData.lite ? 0.12 : -0.5;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.025,8,6), m); knot.position.set(0,-0.15,acc.userData.lite ? -0.09 : 0.06); if(acc.userData.lite) knot.position.y = -0.09; g.add(c, knot); g.position.y = acc.userData.lite ? 0.035 : 0.0; }
    else if(h.t==='bandana'){ const m = mat(h.col, 0.9); const b = new THREE.Mesh(new THREE.SphereGeometry(0.124,18,8,0,Math.PI*2,0,Math.PI*0.42), m); b.scale.set(1,0.9,1.08); b.rotation.x = -0.25;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04,0.09,4), m); tail.position.set(0,-0.02,-0.12); tail.rotation.x = 2.6; g.add(b, tail); g.position.y = 0.02; }
  }
  mask(acc, col){ const m = new THREE.Mesh(new THREE.SphereGeometry(0.125,16,12,0,Math.PI*2,0,Math.PI*0.78), new THREE.MeshStandardMaterial({color:col, roughness:0.4}));
    m.rotation.x = -Math.PI/2; m.position.set(0,0,0.03); const eye = new THREE.MeshBasicMaterial({color:0x000000});
    [-0.04,0.04].forEach(x=>{ const e = new THREE.Mesh(new THREE.CircleGeometry(0.018,8), eye); e.position.set(x,0.02,0.13); acc.add(e); });
    [-1,1].forEach(sd=>{ const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03,0.11,6), m.material); ear.position.set(sd*0.13,0.05,0); ear.rotation.z = -sd*1.1; acc.add(ear); });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02,0.07,6), m.material); nose.position.set(0,-0.005,0.15); nose.rotation.x = Math.PI/2; acc.add(nose, m); acc.userData.mask = m; }
  dressHead(acc, id, cust, model, lite){
    const mon = cust.isMonster; acc.userData.lite = !!lite;
    if(id.hat && id.hat.t!=='straw') this.hat(acc, id.hat);
    if(id.mask) this.mask(acc, id.mask);
    const hairMat = new THREE.MeshStandardMaterial({color: new THREE.Color(id.hair||0x2a2018), roughness: id.wet||id.plastered ? 0.3 : 0.8});
    if(id.beard){ const full = id.beard==='full' && !lite; // CHARACTER-FIXES §1: fitted shell, hair material, stubble as an alpha-tested decal
      const f = acc.userData.fit || FIT_DEFAULT; const col = new THREE.Color(id.beardCol||id.hair||0x2a2018);
      let bm;
      if(full){ bm = hairMat.color.equals(col) ? hairMat : hairMat.clone(); bm.color.copy(col); bm.roughness = 0.92; bm.bumpMap = beardBump(); bm.bumpScale = 0.6; }
      else { bm = new THREE.MeshStandardMaterial({ color: col.clone().lerp(new THREE.Color(id.skin||0x6a4a38), 0.35), roughness: 0.95, map: stubbleTex(), alphaTest: 0.5, transparent: false, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); }
      const bd = new THREE.Mesh(beardGeo(full), bm); bd.scale.set(f.rx + (full?0.008:0.003), f.ry + (full?0.008:0.003), f.rz + (full?0.01:0.003)); bd.position.set(f.cx, f.cy, f.cz);
      bd.userData.beard = true; acc.add(bd); }
    if(!lite && (id.longHair || id.plastered || id.ponytail || id.bun)){
      if(id.longHair || id.plastered){ const lh = new THREE.Mesh(new THREE.SphereGeometry(0.118,16,10,Math.PI*0.5+0.9, Math.PI*2-1.8, 0.15, Math.PI*0.75), hairMat); lh.scale.set(1.02, id.plastered?1.35:1.2, 1.02); lh.position.y = id.plastered?-0.05:-0.03; acc.add(lh); }
      if(id.bun){ const b = new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8), hairMat); b.position.set(0,0.04,-0.115); acc.add(b); }
      if(id.ponytail){ const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.03,0.13,4,8), hairMat); p.position.set(0,-0.02,-0.13); p.rotation.x = 0.35; acc.add(p);
        const tie = new THREE.Mesh(new THREE.TorusGeometry(0.03,0.008,6,12), new THREE.MeshStandardMaterial({color:0xd890a8})); tie.position.set(0,0.05,-0.12); tie.rotation.x = Math.PI/2; acc.add(tie); } }
    if(id.glasses){ const gy = model==='woman' ? 0.045 : 0; const thick = id.glasses==='thick'; const gm = new THREE.MeshStandardMaterial({color: thick?0x2a2018:0x7a6a48, metalness: thick?0:0.25, roughness:0.45});
      const lens = new THREE.MeshStandardMaterial({color:0xdde8e8, transparent:true, opacity: thick?0.45:0.18, roughness:0.05});
      [-1,1].forEach(sd=>{ const r = new THREE.Mesh(new THREE.TorusGeometry(thick?0.027:0.022, thick?0.005:0.0025, 6, 18), gm); r.position.set(sd*0.036, 0.012+gy, 0.112); acc.add(r);
        const l = new THREE.Mesh(new THREE.CircleGeometry(thick?0.026:0.021, 16), lens); l.position.set(sd*0.036, 0.012+gy, 0.113); acc.add(l);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.003,0.003,0.11), gm); arm.position.set(sd*0.062, 0.014+gy, 0.06); acc.add(arm); });
      const br = new THREE.Mesh(new THREE.BoxGeometry(0.022,0.003,0.003), gm); br.position.set(0,0.016+gy,0.113); acc.add(br); }
    // eyes catch the light: a tiny wet highlight for the living
    if(!mon && !lite){ const hl = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.55});
      [-1,1].forEach(sd=>{ const d = new THREE.Mesh(new THREE.CircleGeometry(0.0035, 6), hl); d.position.set(sd*0.034+0.004, 0.016+(model==='woman'?0.045:0), 0.116); acc.add(d); }); }
  }
  dressProps(root, id, cust, model, H, lite){
    const w = id.w || 1, front = 0.115 * Math.sqrt(w) + (model==='woman'?0.02:0);
    const chestY = H - (model==='woman'?0.36:0.4);
    const nk = lite ? 0.075 : 0;      // assets-p2 rig: neck/collar sits lower than the old rigs (tee/collar planes used to land on the chin and mouth)
    const flat = (wd, ht, tex, col, x, y, z, rx=0)=>{ const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshStandardMaterial({map:tex||null, color:col||0xffffff, roughness:0.8, polygonOffset:true, polygonOffsetFactor:-2})); m.position.set(x,y,z); m.rotation.x = rx; root.add(m); return m; };
    if(id.tee && !lite) flat(0.09, 0.05, null, id.tee, 0, chestY+0.13, front+0.012, -0.15);
    if(id.tie){ const t = new THREE.Mesh(new THREE.BoxGeometry(0.045,0.32,0.008), new THREE.MeshStandardMaterial({color:id.tie, roughness:0.5})); t.position.set(0, chestY-0.04, front+0.012); root.add(t);
      const sh = lite ? null : flat(0.08, 0.06, null, 0xe8e4da, 0, chestY+0.12, front+0.006, -0.1); }
    if(id.collar==='roman') flat(0.05, 0.022, null, 0xffffff, 0, H-0.255-nk-(lite?0.02:0), front+(lite?-0.02:0.0), -0.2);
    if(id.collar==='wide'){ [-1,1].forEach(sd=>{ const c = new THREE.Mesh(new THREE.ConeGeometry(0.05,0.12,3), new THREE.MeshStandardMaterial({color:0xe0d4b0, roughness:0.8})); c.position.set(sd*0.05, H-0.32-nk*0.6, front+0.01); c.rotation.set(Math.PI, 0, sd*0.4); c.scale.z = 0.15; root.add(c); }); }
    if(id.badge || id.tag || id.button){ const txt = id.tag || id.badge || id.button;
      const t = textTex(128,48,(c,wd,ht)=>{ c.fillStyle = id.button ? '#e8e0c8' : '#f4f0e4'; c.fillRect(0,0,wd,ht); c.fillStyle = id.tag ? '#2a2a2a' : '#1f3c6a'; c.font = `bold ${id.tag?30:20}px "Courier New", monospace`; c.textAlign='center'; c.textBaseline='middle'; c.fillText(txt, wd/2, ht/2+1); if(!id.tag){ c.strokeStyle='#c8372d'; c.lineWidth=4; c.strokeRect(2,2,wd-4,ht-4); } });
      flat(id.button?0.05:0.07, id.button?0.05:0.026, t, null, 0.075, chestY+0.05, front+0.014, -0.08); }
    if(id.letter){ const t = textTex(64,64,(c,wd)=>{ c.fillStyle='#e8e0c8'; c.fillRect(0,0,wd,wd); c.fillStyle='#a8201a'; c.font='bold 56px Georgia'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(id.letter, wd/2, wd/2+3); });
      flat(0.1, 0.1, t, null, -0.06, chestY+0.02, front+0.016, -0.05); }
    if(id.corsage){ const c = new THREE.Mesh(new THREE.SphereGeometry(0.03,8,6), new THREE.MeshStandardMaterial({color:0xe8c8d0, roughness:0.6, emissive:0x2a1a1a, emissiveIntensity:0.2})); c.position.set(0.09, chestY+0.1, front+0.02); root.add(c); }
    if(id.cardigan && !lite){ [-1,1].forEach(sd=>{ const p = flat(0.085, 0.36, null, id.cardigan, sd*0.105, chestY-0.07, front+0.004, 0); p.rotation.y = sd*0.35; }); }
    if(id.patch){ const p = flat(0.06, 0.05, null, id.patch, -0.17*Math.sqrt(w), chestY+0.02, 0.0, 0); p.rotation.y = -Math.PI/2.4; }
    if(id.neckerchief){ const n = new THREE.Mesh(new THREE.ConeGeometry(0.06,0.12,3), new THREE.MeshStandardMaterial({color:id.neckerchief, roughness:0.85})); n.rotation.x = Math.PI; n.scale.z = 0.2; n.position.set(0, H-0.28-nk, front+0.01); root.add(n); }
    if(id.star){ const sh = new THREE.Shape(); for(let i=0;i<10;i++){ const r = i%2 ? 0.012 : 0.026, a = Math.PI/2 + i*Math.PI/5; const x = Math.cos(a)*r, y = Math.sin(a)*r; if(i) sh.lineTo(x,y); else sh.moveTo(x,y); }
      const st = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({color:0xd8b24a, metalness:0.8, roughness:0.3, polygonOffset:true, polygonOffsetFactor:-2}));
      st.position.set(0.075, chestY+0.06, front+0.016); st.rotation.x = -0.08; root.add(st); }
    if(id.apron){ const ap = flat(0.34, 0.5, null, id.apron, 0, chestY-0.22, front+0.03, -0.04); ap.userData.apron = true; }
    if(id.cb){ const mic = new THREE.Mesh(new THREE.BoxGeometry(0.045,0.07,0.03), new THREE.MeshStandardMaterial({color:0x1a1a1a, roughness:0.5})); mic.position.set(-0.09, chestY+0.02, front+0.02); root.add(mic); }
    if(id.program){ const pr = flat(0.07, 0.1, null, 0xf0ece0, -0.08, chestY+0.04, front+0.016, 0); }
    if(id.bundle){ const b = new THREE.Mesh(new THREE.SphereGeometry(0.13,14,10), new THREE.MeshStandardMaterial({color:id.bundle, roughness:1})); b.scale.set(1.25,0.75,0.8); b.position.set(0.02, chestY-0.18, front+0.1); root.add(b); }
    if(id.umbrella){ const u = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.012,0.75,10), new THREE.MeshStandardMaterial({color:0x101012, roughness:0.4}));
      const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035,0.008,6,12,Math.PI), new THREE.MeshStandardMaterial({color:0x3a2414, roughness:0.4})); hd.position.y = 0.4; u.add(sh, hd); u.position.set(-0.3*w, 0.45, 0.06); u.rotation.z = 0.08; root.add(u); }
    if(id.underArm==='hardhat'){ const hh = new THREE.Mesh(new THREE.SphereGeometry(0.13,14,8,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({color:0xe8c23d, roughness:0.45})); hh.position.set(0.27*w, H*0.55, 0.02); hh.rotation.z = -1.4; root.add(hh); }
    if(id.cup){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.028,0.1,12), new THREE.MeshStandardMaterial({color:0xf0ece0, roughness:0.8})); c.position.set(0.22, H*0.55, 0.12); root.add(c); }
  }
  findBone(obj, re){ let f=null; obj.traverse(n=>{ if(!f && n.isBone && re.test(n.name)) f=n; }); return f; }
  setLayers(a){
    const k = a.kinds, mask = (n)=>{ n.layers.disableAll(); n.layers.enable(LAYER.MAIN);
      if(!k.has('camMissing')) n.layers.enable(LAYER.CCTV);
      if(!k.has('noReflection') && !k.has('windowReflection')) n.layers.enable(LAYER.MIRROR);
      if(!k.has('shadow')) n.layers.enable(LAYER.SHADOW_A); };
    a.root.traverse(mask);
    // CCTV-only proxy: facing the camera / standing in the wrong place
    if(k.has('camFacing') || k.has('camWrong')){
      const prox = skClone(a.model || a.body); prox.traverse(n=>{ n.layers.set(LAYER.CCTV); if(n.isMesh){ n.material = n.material.clone(); n.material.color.multiplyScalar(0.7); n.frustumCulled=false; } }); prox.layers.set(LAYER.CCTV);
      a.root.traverse(n=>{ if(n!==a.root && n!==prox) n.layers.disable(LAYER.CCTV); });
      this.S.add(prox); a.cctvProxy = prox;
    }
  }

  // overhaul P1: each waypoint is a leg; legs are routed through the nav grid (A* + string pulling) when they start
  walkTo(a, pts, then){ this.stopPose(a); a.legs = pts.map(p=>[p[0],p[1]]); a.path = []; a.onArrive = then; a.stuck = 0; this.nextLeg(a); }
  nextLeg(a){
    if(!a.legs || !a.legs.length) return false; let [tx, tz] = a.legs.shift(); const p = a.root.position;
    // never aim INTO geometry: snap the target to the nearest free spot, and never fall back to a straight line through walls
    const G = this.guard; if(G && !a.noClip){ [tx, tz] = G.snap(tx, tz, (a.body && a.body.r) || 0.26); }
    const route = this.nav ? this.nav.findPath(p.x, p.z, tx, tz) : null;
    if(!route && this.nav){ a.path = []; if(a.legs.length) return this.nextLeg(a); const f = a.onArrive; a.onArrive = null; f && f(); return false; }
    a.path = (route || [[tx, tz]]).map(q=>new THREE.Vector3(q[0],0,q[1]));
    a.path[a.path.length-1].set(tx, 0, tz); return true;
  }
  remove(a){ if(a.body && this.phys) this.phys.remove(a.body); this.clearCarry(a); if(this.life) this.life.release(a); this.S.remove(a.root); if(a.shadowTwin) this.S.remove(a.shadowTwin); if(a.cctvProxy) this.S.remove(a.cctvProxy); this.list = this.list.filter(x=>x!==a); }

  /* ---------- hand on the counter (fingers tell) ---------- */
  handOnCounter(a, fingers){
    if(a.hand) this.S.remove(a.hand);
    const id = ID[a.cust.id];
    // Jamal: no healthy #d9a884 hands. Hands sit on the pallor (#c9c6b8) scale, monsters toward #9aa892
    const tone = id ? handTone(id, a.cust.isMonster) : new THREE.Color(a.cust.isMonster ? MONSTER : PALLOR);
    const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({color: tone, roughness:0.55});
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.085,0.025,0.09), skin); g.add(palm);
    for(let i=0;i<fingers;i++){ const len = (i===0?0.05:0.075) * (fingers===4 && i===3 ? 0.45 : 1); const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, len, 3, 6), skin);
      f.rotation.x = Math.PI/2; const spread = fingers>1 ? (i/(fingers-1)-0.5) : 0; f.position.set(spread*0.085, 0, -0.045-len/2); f.rotation.z = spread*0.25; g.add(f); }
    if(id && id.fingers){ const st = new THREE.MeshStandardMaterial({color: new THREE.Color(tone).lerp(new THREE.Color(id.fingers), 0.55), roughness:0.6}); g.children.slice(1,3).forEach(f=>f.material = st); }
    if(id && id.ring==='R'){ const r = new THREE.Mesh(new THREE.TorusGeometry(0.0105,0.0028,6,14), new THREE.MeshStandardMaterial({color:0xc9a35a, metalness:0.9, roughness:0.25})); const f = g.children[1+Math.min(fingers-1, 3)]; if(f){ r.position.copy(f.position); r.position.z += 0.012; r.rotation.x = 0; g.add(r); } }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01,0.045,3,6), skin); thumb.rotation.z = Math.PI/2.6; thumb.position.set(0.06,0,0.005); g.add(thumb);
    const p = a.root.position; g.position.set(p.x+0.15, 1.015, 0.38); g.rotation.y = Math.PI + 0.15; g.traverse(n=>{ n.layers.enable(LAYER.MAIN); n.castShadow = true; });
    this.S.add(g); a.hand = g;
  }

  /* ---------- cars (overhaul P1: js/traffic.js owns every car; these are the old entry points) ---------- */
  spawnCar(a, opts={}){ const life = a.cust && a.cust.life; return this.traffic.spawnCustomer(a.cust.archetype, { ...opts, parkKind: (life && life.parkingKind) || opts.parkKind, parkingSpot: (life && life.parkingSpot) || opts.parkingSpot }); }
  leaveCar(C){ this.traffic.leave(C); }
  removeCar(C){ this.traffic.remove(C); }
  get cars(){ return this.traffic ? this.traffic.cars : []; }
  wait(a, sec, then){ a.task = {t:sec, fn:then}; }
  giveCarry(a, sku){
    if(!this.inv) return;
    if(!a.carryGrp){
      a.carryGrp = new THREE.Group();
      // LIFELIKE: the item sits in the palm of the right hand on every rig, held upright
      const LF = this.life || (this.life = new Life(this)); LF.bind(a);
      LF.attachToHand(a, a.carryGrp, 1);
    }
    const m = this.inv.unitMesh(sku); m.position.set(0.04*a.carryGrp.children.length, 0.04*a.carryGrp.children.length, 0);
    a.carryGrp.add(m); a.carry = a.carryGrp;
  }
  clearCarry(a){ if(a.carryGrp){ if(a.carryGrp.parent) a.carryGrp.parent.remove(a.carryGrp); a.carryGrp = null; } else if(a.carry && a.carry.parent) a.carry.parent.remove(a.carry); a.carry = null; }

  dropPrint(a, pos, yaw){
    const bare = false;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(bare?0.16:0.12, bare?0.38:0.28).rotateX(-Math.PI/2), this.printMat[bare?1:0]);
    const side = (a.stride++ % 2) ? 0.09 : -0.09;
    m.position.set(pos.x + Math.cos(yaw)*side, 0.004, pos.z - Math.sin(yaw)*side); m.rotation.y = yaw; m.userData.life = bare? 9999 : 260; m.userData.t = 0;
    m.layers.enable(LAYER.CCTV); m.layers.enable(LAYER.MIRROR);
    this.S.add(m); this.prints.push(m);
    if(this.prints.length > 120){ const o = this.prints.shift(); this.S.remove(o); }
  }
  clearPrints(){ this.prints.forEach(p=>this.S.remove(p)); this.prints = []; }

  // breath vapor: a small soft puff that leaves the mouth and drifts away (it used to be a big blob parked on the face)
  breath(pos, dir){
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map:this.puffTex, color:0xdfe6ee, transparent:true, opacity:0.0, depthWrite:false, fog:true}));
    s.position.copy(pos); s.scale.setScalar(0.04); s.userData.t = 0; s.userData.dir = dir ? dir.clone() : new THREE.Vector3(0,0.02,0.1); s.layers.enable(LAYER.MAIN); this.S.add(s); this.puffs.push(s);
  }

  update(dt, camPos, ctx){
    const tmp = new THREE.Vector3();
    for(const a of this.list){
      const LF = this.life || (this.life = new Life(this)); LF.pre(a);
      a.mixer.update(dt); if(a.twinMixer) a.twinMixer.update(dt);
      if(a.task){ a.task.t -= dt; const waiting = !!a.task; if(a.task && a.task.t<=0){ const f=a.task.fn; a.task=null; f&&f(); }
        if(waiting && a.p2 && !a.path.length){ const k = 1 - Math.exp(-dt*9); a.mv = (a.mv||0) * (1 - k); a.pw = (a.pw||0) + (((a.pose)?1:0) - (a.pw||0))*k;
          if(!a.pose && a.poseAct && a.pw < 0.02){ a.poseAct.stop(); a.poseAct = null; }
          const cr = (a.carry && a.walkC) ? 1 : 0, rest = 1 - a.pw;
          a.walk.weight = a.mv*(1-cr)*rest; a.idle.weight = (1-a.mv)*(1-cr)*rest;
          if(a.walkC){ a.walkC.weight = a.mv*cr*rest; a.idleC.weight = (1-a.mv)*cr*rest; }
          if(a.poseAct) a.poseAct.weight = a.pw; }
        LF.post(a, dt, camPos, ctx); continue; }
      let moving = false;
      if(!a.path.length && a.legs && a.legs.length) this.nextLeg(a);
      if(a.path.length){
        const tgt = a.path[0], p = a.root.position; tmp.subVectors(tgt, p); tmp.y = 0; const d = tmp.length();
        if(d < 0.08){ a.path.shift(); if(!a.path.length && !(a.legs && a.legs.length)){ a.legs = null; const f = a.onArrive; a.onArrive = null; f && f(); } }
        else { moving = true; const lastLeg = a.path.length === 1 && !(a.legs && a.legs.length); const tv = a.speed * (lastLeg ? Math.min(1, Math.max(0.45, d/0.7)) : 1);
          a.vel = Math.max(0.2, (a.vel||0) + (tv - (a.vel||0)) * (1 - Math.exp(-dt*5))); const step = Math.min(d, a.vel*dt); tmp.normalize(); const ox = p.x, oz = p.z; p.addScaledVector(tmp, step);
          // local avoidance: circle vs the player, other walkers and cars (statics are already routed around)
          if(this.phys && a.body){
            if(a.ghost > 0) a.ghost -= dt;      // squeezed past someone for too long: brush through for a moment instead of deadlocking
            else { const [rx, rz] = this.phys.resolve(p.x, p.z, a.body.r, a.body, {statics:false, skip:b=>b.type!=='circle'});   // walkers + player only: parked cars are already routed around by the nav grid, and a car OBB pinned a customer against the collision guard
              if(Math.hypot(rx - p.x, rz - p.z) > step*0.9){ a.stuck += dt; p.x = ox + (rx - ox)*0.5; p.z = oz + (rz - oz)*0.5; if(a.stuck > 2.0){ a.stuck = 0; a.ghost = 1.2; } }
              else { a.stuck = Math.max(0, a.stuck - dt); p.x = rx; p.z = rz; } }
            a.body.x = p.x; a.body.z = p.z; }
          const yaw = Math.atan2(tmp.x, tmp.z); a.root.rotation.y = turnToward(a.root.rotation.y, yaw, dt, 7, 3.6);
          // wet prints (indoors only, when it's raining or the thing is wet)
          // wet shoe prints on rainy nights; the 'footprints' tell (Imani) is their absence: bone dry, no tracks on the mat
          if(p.z < 3.0 && p.z > -1 && a.wet && !a.kinds.has('footprints') && (!a.lastPrint || a.lastPrint.distanceTo(p) > 0.42)){ this.dropPrint(a, p, a.root.rotation.y); a.lastPrint = p.clone(); }
        }
      } else if(a.faceYaw !== undefined){ a.root.rotation.y = turnToward(a.root.rotation.y, a.faceYaw, dt, 4.5, 2.8); }
      if(!moving && a.vel) a.vel *= Math.exp(-dt*8);
      if(a.p2){
        const k = 1 - Math.exp(-dt*9); a.mv = (a.mv||0) + ((moving?1:0) - (a.mv||0))*k;
        a.pw = (a.pw||0) + (((a.pose && !moving)?1:0) - (a.pw||0))*k;
        if(!a.pose && a.poseAct && a.pw < 0.02){ a.poseAct.stop(); a.poseAct = null; }
        const cr = (a.carry && a.walkC) ? 1 : 0, rest = 1 - a.pw;
        a.walk.weight = a.mv*(1-cr)*rest; a.idle.weight = (1-a.mv)*(1-cr)*rest;
        if(a.walkC){ a.walkC.weight = a.mv*cr*rest; a.idleC.weight = (1-a.mv)*cr*rest; a.walkC.timeScale = Math.max(0.2, (a.vel||a.speed)/a.clipSpeed); }
        if(a.poseAct) a.poseAct.weight = a.pw;
        a.walk.timeScale = Math.max(0.2, (a.vel||a.speed)/a.clipSpeed);
      } else {
      const wW = moving ? 1 : 0; a.walk.weight += (wW - a.walk.weight)*(1 - Math.exp(-dt*9)); a.idle.weight = 1 - a.walk.weight;
      a.walk.timeScale = Math.max(0.5, (a._life && a._life.spd > 0.05 ? a._life.spd : a.speed)/1.1);
      }
      LF.locomotion(a, dt, moving);
      // head: humans glance, monsters with stare tells lock onto the player
      a.root.updateMatrixWorld(true);
      if(a.head){
        // CHARACTER-FIXES §2: absolute head pose every frame (never +=), yaw about world-up expressed in the head's parent space
        const hq = a.head.quaternion; if(!a._headPose){ a._headPose = new THREE.Quaternion(); a._lastQ = new THREE.Quaternion(); a._gazeT = 1 + Math.random()*3; a._gazeOn = Math.random() < 0.5; }
        if(!a.headAnimated) hq.copy(a.headBase); else if(a._hadQ && hq.equals(a._lastQ)) hq.copy(a._headPose); // the mixer did not write the head this frame: undo last frame's yaw
        a._headPose.copy(hq);
        const monster = !!(a.cust.isMonster || a.creatureRevealed);
        const stare = (monster && (a.kinds.has('noBlink') || a.kinds.has('stare'))) || a.cust.boss;
        const near = a.root.position.distanceTo(camPos) < 6;
        // humans: look 1.5-4 s, look away 2-6 s (gaze breaks); monsters with stare tells lock on
        a._gazeT -= dt; if(a._gazeT <= 0){ a._gazeOn = !a._gazeOn; a._gazeT = a._gazeOn ? 1.5 + Math.random()*2.5 : 2 + Math.random()*4; }
        let want = 0, rate = 4;
        if(near && (stare || (!moving && a._gazeOn))){
          const hp0 = a.head.getWorldPosition(tmp); _wv.subVectors(camPos, hp0);
          const localYaw = Math.atan2(_wv.x, _wv.z) - a.root.rotation.y; const clamp = stare ? 1.4 : 0.6;
          want = Math.max(-clamp, Math.min(clamp, wrap(localYaw))); rate = stare ? 10 : 4;
        }
        const prevYaw = a.headYaw||0; let ny = lerp(prevYaw, want, 1 - Math.exp(-dt*rate));
        if(!stare){ const cap = 2.5*dt; ny = prevYaw + Math.max(-cap, Math.min(cap, ny - prevYaw)); ny = Math.max(-0.6, Math.min(0.6, ny)); }
        a.headYaw = ny;
        if(a.head.parent){ a.head.parent.getWorldQuaternion(_pq).invert(); _up.set(0,1,0).applyQuaternion(_pq).normalize(); _yq.setFromAxisAngle(_up, a.headYaw); hq.copy(_yq).multiply(a._headPose); }
        a._lastQ.copy(hq); a._hadQ = true;
        // accessories follow the head bone exactly (no 0.8 factor)
        a.head.updateMatrixWorld(true); const hp = a.head.getWorldPosition(_hp);
        a.acc.position.copy(hp).sub(a.root.position).applyAxisAngle(_Y, -a.root.rotation.y); a.acc.position.y += 0.08;
        a.acc.rotation.y = a.headYaw;
        // breath puffs when it's cold and they're near the counter
        if(ctx.cold && !a.kinds.has('noBreath') && !moving && near){ a.breathT -= dt; if(a.breathT<=0){ a.breathT = 2.8+Math.random(); const yawB = a.root.rotation.y + (a.headYaw||0); const f = _bf.set(0,a.p2?0.07:0.02,a.p2?0.14:0.12).applyAxisAngle(_Y, yawB); const dir = new THREE.Vector3(0,0,1).applyAxisAngle(_Y, yawB); this.breath(hp.clone().add(f), dir); } }
      }
      LF.post(a, dt, camPos, ctx);
      // lagging / wrong shadow twin
      if(a.shadowTwin){ a.lag.lerp(a.root.position, Math.min(1, dt*1.2)); a.shadowTwin.position.copy(a.lag); a.shadowTwin.rotation.y = a.root.rotation.y + Math.sin(ctx.t*0.7)*0.4; }
      if(a.cctvProxy){
        if(a.kinds.has('camFacing')){ a.cctvProxy.position.copy(a.root.position); a.cctvProxy.rotation.y = a.root.rotation.y + Math.PI; }
        else { a.cctvProxy.position.set(-2.3, 0, -0.3); a.cctvProxy.rotation.y = -Math.PI/2; } // in the wrong place: standing in the aisle
      }
    }
    // prints fade, breath puffs rise
    for(const m of this.prints){ m.userData.t += dt*ctx.timeScale; if(m.userData.life < 9999) m.material === this.printMat[0] && (m.visible = m.userData.t < m.userData.life); }
    this.puffs = this.puffs.filter(s=>{ s.userData.t += dt; const u = s.userData.t / 1.3; s.position.addScaledVector(s.userData.dir, dt*0.22); s.position.y += dt*0.03; s.scale.setScalar(0.04 + u*0.11);
      s.material.opacity = 0.2 * Math.sin(Math.min(1, u) * Math.PI);
      if(u >= 1){ this.S.remove(s); s.material.dispose(); return false; } return true; });
  }
}
const lerp = (a,b,t)=>a+(b-a)*t;
const wrap = (x)=>{ while(x>Math.PI) x-=Math.PI*2; while(x<-Math.PI) x+=Math.PI*2; return x; };
const lerpAngle = (a,b,t)=> a + wrap(b-a)*t;
// smooth turn with a capped angular speed: no instant snaps on 180-degree reversals
const turnToward = (cur, tgt, dt, gain, maxRate)=>{ const d = wrap(tgt-cur); const st = d*(1-Math.exp(-dt*gain)); const cap = maxRate*dt; return cur + Math.max(-cap, Math.min(cap, st)); };

// ---- character fixes helpers (CHARACTER-FIXES.md §1/§2); module scratch objects: no per-frame allocation ----
const _wv = new THREE.Vector3(), _pq = new THREE.Quaternion(), _up = new THREE.Vector3(), _yq = new THREE.Quaternion(), _hp = new THREE.Vector3(), _Y = new THREE.Vector3(0,1,0), _bf = new THREE.Vector3();
const FIT_DEFAULT = { rx: 0.085, ry: 0.11, rz: 0.1, cx: 0, cy: -0.02, cz: 0.0 };
// Measure the head (vertices skinned mostly to the Head bone) in accessory space: centre + half extents.
// acc sits at the head bone + 0.08 m (root-local), scaled by (sx, sy, sz) after dressing; values are returned in that scaled space.
function headFit(root, body, head, sx, sy, sz){
  try{
    root.updateMatrixWorld(true); const hw = head.getWorldPosition(new THREE.Vector3()); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const hl = hw.clone().applyMatrix4(inv); hl.y += 0.08;
    const min = new THREE.Vector3(1e9,1e9,1e9), max = new THREE.Vector3(-1e9,-1e9,-1e9), v = new THREE.Vector3(); let n = 0;
    body.traverse(m=>{ if(!m.isSkinnedMesh) return; const bi = m.skeleton.bones.indexOf(head); if(bi < 0) return; const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; if(!SI) return;
      for(let i = 0; i < P.count; i++){ let w = 0; for(let k = 0; k < 4; k++) if(SI.getComponent(i,k) === bi) w += SW.getComponent(i,k); if(w < 0.6) continue;
        v.fromBufferAttribute(P, i); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv).sub(hl); min.min(v); max.max(v); n++; } });
    if(n < 30) return FIT_DEFAULT;
    const c = min.clone().add(max).multiplyScalar(0.5), e = max.clone().sub(min).multiplyScalar(0.5);
    const f = { cx: c.x/sx, cy: c.y/sy, cz: c.z/sz, rx: e.x/sx, ry: e.y/sy, rz: e.z/sz };
    if(!(f.rx > 0.04 && f.rx < 0.2 && f.ry > 0.05 && f.ry < 0.25 && f.rz > 0.05 && f.rz < 0.25)) return FIT_DEFAULT;
    return f;
  }catch(e){ return FIT_DEFAULT; }
}
// unit-sphere shell over the lower front of the head (cheek line to under the chin); edges sink 6% into the face so no rim shows
const _beardGeo = {};
function beardGeo(full){
  const k = full ? 'f' : 's'; if(_beardGeo[k]) return _beardGeo[k];
  const phi0 = Math.PI*0.5 - 1.2, phiL = 2.4, th0 = Math.PI*(full ? 0.56 : 0.6), thL = Math.PI*(full ? 0.4 : 0.32);
  const g = new THREE.SphereGeometry(1, 22, 12, phi0, phiL, th0, thL); const P = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
  for(let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i); const u = uv.getX(i), t = uv.getY(i);
    const edge = Math.min(u, 1-u, 1-t) ; const sink = edge < 0.12 ? (1 - edge/0.12) * 0.06 : 0; // soft edges: cheek sides and the top (lip/cheek line)
    v.multiplyScalar(1 - sink); if(full && t < 0.25) v.y -= (0.25 - t) * 0.12; P.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return (_beardGeo[k] = g);
}
let _stub = null, _bump = null;
function stippleCanvas(n, density, soft){ const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.clearRect(0,0,128,128);
  let s = 1234567; const rnd = ()=>((s = (s*16807) % 2147483647) / 2147483647);
  for(let i = 0; i < n; i++){ const x = rnd()*128, y = rnd()*128; const ex = Math.min(x, 128-x, 128-y)/128; if(soft && rnd() > Math.min(1, ex*6)) continue; g.fillStyle = soft ? '#fff' : (rnd() < 0.5 ? '#000' : '#888'); g.fillRect(x, y, density, density); }
  return c; }
function stubbleTex(){ if(_stub) return _stub; const t = new THREE.CanvasTexture(stippleCanvas(2600, 1.6, true)); t.colorSpace = THREE.SRGBColorSpace; return (_stub = t); }
function beardBump(){ if(_bump) return _bump; const c = stippleCanvas(5000, 1, false); const g = c.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#ccc'; g.fillRect(0,0,128,128); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return (_bump = t); }
