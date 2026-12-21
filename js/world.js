// GRAVE SHIFT 3D — world: station interior, forecourt, road, lights, rain, props, CCTV rigs.
import * as THREE from 'three';
import { applyEra2k } from './era2k.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { LAYER } from './config.js';

// Jamal pass 3: neon is mostly steady with a 2% shimmer and a rare short brownout (not the breaker-style 35% blackout)
function neonFlicker(t){ const u = t % 11; const shimmer = 0.97 + 0.03*Math.sin(t*8.2);
  if(u > 9.72 && u < 9.80) return 0.70*shimmer; if(u > 9.88 && u < 9.93) return 0.82*shimmer; return shimmer; }

export class World {
  constructor(renderer, Q, manager){
    this.r = renderer; this.Q = Q; this.manager = manager;
    this.scene = new THREE.Scene();
    this.colliders = []; this.interact = []; this.doors = []; this.flickerables = []; this.mirrors = [];
    this.texLoader = new THREE.TextureLoader(manager);
    this.gltf = new GLTFLoader(manager); this.gltf.setMeshoptDecoder(MeshoptDecoder);
    const ktx2 = new KTX2Loader().setTranscoderPath('vendor/three/examples/jsm/libs/basis/');
    ktx2.detectSupport(this.r); this.gltf.setKTX2Loader(ktx2);
    this.models = {}; this.matCache = {}; this.texCache = {};
    this.time = 0; this.flicker = 1; this.power = true; this.weather = 'rain';
  }

  /* ---------- materials ---------- */
  tex(path, srgb){
    if(this.texCache[path]) return this.texCache[path];
    const t = this.texLoader.load(path); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.Q.aniso;
    if(srgb) t.colorSpace = THREE.SRGBColorSpace;
    return this.texCache[path] = t;
  }
  pbr(name, opts={}){
    const key = name + JSON.stringify(opts);
    if(this.matCache[key]) return this.matCache[key];
    const src = this.texMats[name];
    const m = new THREE.MeshStandardMaterial({ map:src.map, normalMap:src.normalMap, aoMap:src.aoMap, roughnessMap:src.roughnessMap, metalnessMap:src.metalnessMap,
      color:opts.color||0xffffff, roughness:opts.rough??1, metalness:opts.metal??1, envMapIntensity:opts.env??1 });
    if(opts.ns) m.normalScale.set(opts.ns, opts.ns);
    return this.matCache[key] = m;
  }
  // Jamal's pass-3 textures (CC0) live in the tex pack as materials named p3_<file>
  // assets-p2 2005 textures (assets/tex2k/*.png)
  t2k(name, rx=1, ry=1){ const t = this.texLoader.load(`assets/tex2k/${name}.png`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.Q.aniso;
    if(rx !== 1 || ry !== 1){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); } return t; }
  p3(name, rx=1, ry=1){ const src = this.texMats && this.texMats['p3_'+name]; if(!src || !src.map) return null; const t = src.map.clone(); t.repeat.set(rx, ry); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }
  decal(parent, name, w, h, x, y, z, o={}){ const t = this.p3(name); if(!t) return null;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map:t, transparent:true, opacity:o.opacity??1, depthWrite:false, roughness:o.rough??0.9, polygonOffset:true, polygonOffsetFactor:-4, color:o.color||0xffffff}));
    m.position.set(x, y, z); if(o.rx!==undefined) m.rotation.x = o.rx; if(o.ry!==undefined) m.rotation.y = o.ry; if(o.rz!==undefined) m.rotation.z = o.rz; m.receiveShadow = true; parent.add(m); return m; }
  flat(color, rough=0.8, metal=0, extra={}){ return new THREE.MeshStandardMaterial(Object.assign({color, roughness:rough, metalness:metal}, extra)); }

  /* ---------- geometry helpers ---------- */
  // Box with UVs scaled to world size (texScale meters per texture repeat)
  boxGeo(w,h,d,s=1){
    const g = new THREE.BoxGeometry(w,h,d), uv = g.attributes.uv;
    const dims = [[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
    for(let f=0; f<6; f++) for(let i=0;i<4;i++){ const k=f*4+i; uv.setXY(k, uv.getX(k)*dims[f][0]/s, uv.getY(k)*dims[f][1]/s); }
    return g;
  }
  box(parent, w,h,d, mat, x,y,z, o={}){
    const m = new THREE.Mesh(this.boxGeo(w,h,d,o.s||1), mat); m.position.set(x,y,z);
    if(o.ry) m.rotation.y = o.ry;
    m.castShadow = !!o.cast && this.Q.shadowsEnv; m.receiveShadow = o.receive!==false;
    parent.add(m); return m;
  }
  // axis-aligned block (min/max), optional collider
  block(parent, x0,x1,y0,y1,z0,z1, mat, o={}){
    const m = this.box(parent, x1-x0, y1-y0, z1-z0, mat, (x0+x1)/2, (y0+y1)/2, (z0+z1)/2, o);
    if(o.collide!==false && y0 < 1.6) this.colliders.push({x0,x1,z0,z1});
    return m;
  }
  canvasTex(w,h,draw){
    const c = document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); draw(g,w,h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.Q.aniso; return t;
  }
  sign(text, w, h, bg, fg, font){ return this.canvasTex(w,h,(g)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.font=font||`bold ${h*0.55}px Georgia, serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillText(text,w/2,h/2+2); }); }

  // all props for a quality tier live in two GLBs (assets/props-<tier>-0/1.glb), one scene per model (see tools/pack.mjs)
  async loadModel(name){
    if(!this.propPack) this.propPack = Promise.all([0,1].map(i=>this.gltf.loadAsync(`assets/props-${this.Q.models}-${i}.glb`)));
    const packs = await this.propPack;
    if(!this._propNames) this._propNames = packs.flatMap(g=> (g.scenes||[]).map(x=>x.name));
    let sc = null; for(const g of packs){ sc = sc || (g.scenes||[]).find(x=>x.name===name); }
    if(!sc) throw new Error('missing prop '+name+' (have: '+(this._propNames||[]).join(',')+')');
    return { scene: sc };
  }
  async loadTextures(){
    const g = await this.gltf.loadAsync(`assets/tex-${this.Q.tex}.glb`);
    const mats = await g.parser.getDependencies('material'); this.texMats = {};
    mats.forEach(m=>{ ['map','normalMap','aoMap','roughnessMap','metalnessMap'].forEach(k=>{ const t = m[k]; if(t){ t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.Q.aniso; t.needsUpdate = true; } }); this.texMats[m.name] = m; });
  }
  async place(name, x,y,z, ry=0, s=1, o={}){
    const g = await this.loadModel(name); const obj = g.scene.clone(true);
    obj.position.set(x,y,z); obj.rotation.y = ry; obj.scale.setScalar(s);
    obj.traverse(n=>{ if(n.isMesh){ n.castShadow = !!o.cast && this.Q.shadowsEnv; n.receiveShadow = true; } });
    (o.parent||this.scene).add(obj);
    if(o.solid){ obj.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(obj); if(isFinite(bb.min.x)) this.colliders.push({x0:bb.min.x, x1:bb.max.x, z0:bb.min.z, z1:bb.max.z, prop:name}); }
    return obj;
  }
  // Instanced copies of a GLB's meshes at many transforms (shelf goods)
  async instanced(name, mats4){
    const g = await this.loadModel(name); g.scene.updateMatrixWorld(true);
    g.scene.traverse(n=>{
      if(!n.isMesh) return;
      const im = new THREE.InstancedMesh(n.geometry, n.material, mats4.length);
      const tmp = new THREE.Matrix4();
      mats4.forEach((M,i)=>{ tmp.multiplyMatrices(M, n.matrixWorld); im.setMatrixAt(i, tmp); });
      im.instanceMatrix.needsUpdate = true; im.receiveShadow = true; im.computeBoundingSphere();
      this.scene.add(im);
    });
  }

  /* ---------- build ---------- */
  async build(){
    const S = this.scene, Q = this.Q;
    RectAreaLightUniformsLib.init();
    await this.loadTextures();
    S.background = new THREE.Color(0x05080d);
    S.fog = new THREE.FogExp2(0x10151d, Math.max(0.012, Q.fog*0.33) * 1.35);   // FIX PASS: darker, heavier night fog   // HC lighting standard: visible fog, long sight lines
    // environment (night HDRI) for reflections on wet asphalt / glass
    new HDRLoader(this.manager).load('assets/env/moonless_golf_1k.hdr', (hdr)=>{
      const pm = new THREE.PMREMGenerator(this.r); const env = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
      S.environment = env; S.environmentIntensity = 0.42;
    });
    S.add(this.hemi = new THREE.HemisphereLight(0x5a6b82, 0x2b2a28, 0.6));     // a touch more cool #d8e8c8-ish bounce so the ceiling reads
    // face fill over the customer spot: the troffer above the counter, read as soft bounce so faces hold at 1.9 m (pass 3)
    const faceFill = new THREE.PointLight(0xe8efe0, 3.0, 4.0, 2); faceFill.position.set(-5.2, 2.5, 0.2); S.add(faceFill); this.faceFill = faceFill;

    this.buildInterior(); this.buildExterior(); this.buildLights(); this.buildTown(); this.buildRain(); this.buildCCTV(); this.buildMirrors();
    await Promise.all(this.propPromises());
    // October 2005 art pass (Jamal's era-2000s props + PBR sets); never fatal: the procedural world stays if anything fails
    try{ await applyEra2k(this); }catch(e){ console.warn('era2k', e && e.message); }
    return this;
  }

  buildInterior(){
    const S = this.scene, Q = this.Q, H = this.H = 3.1;
    const panel = this.pbr('dark_paneled_wood', {color:0xb08560}), plaster = this.pbr('painted_plaster_wall', {color:0xd9b46a, metal:0});
    const plasterGrey = this.pbr('plastered_wall', {color:0xb8b0a0, metal:0}), tiles = this.pbr('long_white_tiles', {color:0xdde4d8});
    const exterior = this.pbr('brushed_concrete', {color:0xd8cdb8, metal:0});
    const floorM = this.pbr('old_linoleum_flooring_01', {rough:0.85});
    const ceilM = this.pbr('ceiling_interior', {color:0xd8d4c0, metal:0});
    this.mats = {panel, plaster, exterior, floorM, ceilM, plasterGrey, tiles};
    // ---- Jamal's overhaul plan: building x -9.5..10.5, z -11.5..3.0, ceiling 3.1; sales floor z -6.3..2.9, back of house behind z -6.5 ----
    const BX0 = -9.5, BX1 = 10.5, BZ0 = -11.5, BZ1 = 3.0, FW = BX1-BX0, FD = BZ1-BZ0;
    const floorG = new THREE.PlaneGeometry(FW, FD); floorG.rotateX(-Math.PI/2);
    const uv = floorG.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*FW/1.6, uv.getY(i)*FD/1.6);
    const floor = new THREE.Mesh(floorG, floorM); floor.position.set((BX0+BX1)/2,0,(BZ0+BZ1)/2); floor.receiveShadow = true; S.add(floor); this.floorMesh = floor;
    const ceil = new THREE.Mesh(floorG.clone(), ceilM); ceil.rotation.x = Math.PI; ceil.position.set((BX0+BX1)/2,H-0.012,(BZ0+BZ1)/2); S.add(ceil);   // 12 mm under the roof slab: coplanar with its underside caused the ceiling/roof z-fight
    const boh = new THREE.Mesh(new THREE.PlaneGeometry(FW,5).rotateX(-Math.PI/2), this.pbr('concrete_floor_worn_001',{metal:0})); this.mats.boh = boh.material; boh.position.set((BX0+BX1)/2,0.002,-9.0); boh.receiveShadow=true; S.add(boh);
    // walls: lower paneling (0-1.2) + upper plaster on the sales floor; grey plaster in back of house; tile in the restroom
    const wall = (x0,x1,z0,z1, yA=0, yB=H, inner='store')=>{
      const lowM = inner==='store'?panel: inner==='bath'?tiles: plasterGrey, upM = inner==='store'?plaster: inner==='bath'?tiles: plasterGrey;
      if(yA < 1.2){ this.block(S, x0,x1, yA, Math.min(1.2,yB), z0,z1, lowM, {s:1.2, cast:true}); }
      if(yB > 1.2){ this.block(S, x0,x1, Math.max(1.2,yA), yB, z0,z1, upM, {s:2, collide: yA<1.2 ? false : yA<1.6, cast:true}); }
    };
    const T = 0.2, hT = T/2;
    // x-run wall with door gaps [[a,b],...] at z, door head 2.2
    const runX = (x0, x1, z, gaps, inner, head=2.2)=>{ let a = x0; gaps.forEach(([g0,g1])=>{ if(g0>a) wall(a,g0,z-hT,z+hT,0,H,inner); wall(g0,g1,z-hT,z+hT,head,H,inner); a = g1; }); if(x1>a) wall(a,x1,z-hT,z+hT,0,H,inner); };
    const runZ = (z0, z1, x, gaps, inner, head=2.2)=>{ let a = z0; gaps.forEach(([g0,g1])=>{ if(g0>a) wall(x-hT,x+hT,a,g0,0,H,inner); wall(x-hT,x+hT,g0,g1,head,H,inner); a = g1; }); if(z1>a) wall(x-hT,x+hT,a,z1,0,H,inner); };
    // front wall z=3: windows (sill .8, head 2.3) and the 1.2 m front door at x 4.0..5.2
    const winX = [[-9.1,-7.3],[-7.0,-5.2],[-4.9,-3.1],[-2.8,-1.0],[-0.7,1.1],[1.4,3.7],[5.5,7.3],[7.6,9.4]];
    let cx = BX0+hT; const posts = []; winX.forEach(([a,b])=>{ posts.push([cx,a]); cx=b; }); posts.push([cx,BX1-hT]);
    posts.forEach(([a,b])=>{ if(b-a<0.01) return; if(a<5.2 && b>4.0){ if(a<4.0) wall(a,4.0,3-hT,3+hT); if(b>5.2) wall(5.2,b,3-hT,3+hT); } else wall(a,b,3-hT,3+hT); });
    winX.forEach(([a,b])=>{ wall(a,b,3-hT,3+hT,0,0.8); wall(a,b,3-hT,3+hT,2.3,H); this.colliders.push({x0:a,x1:b,z0:3-hT,z1:3+hT}); });
    wall(4.0,5.2,3-hT,3+hT,2.25,H);
    const glassM = new THREE.MeshStandardMaterial({color:0x8fa3a8, roughness:0.05, metalness:0.0, transparent:true, opacity:0.18, envMapIntensity:1.2, depthWrite:false});
    this.glassM = glassM; this.windowGlass = [];
    winX.forEach(([a,b])=>{ const g = new THREE.Mesh(new THREE.PlaneGeometry(b-a, 1.5), glassM); g.position.set((a+b)/2, 1.55, 3); g.renderOrder = 2; S.add(g); this.windowGlass.push(g);
      this.box(S, b-a, 0.05, 0.25, this.flat(0x3a2414,0.6), (a+b)/2, 0.82, 3); this.box(S, b-a, 0.05, 0.25, this.flat(0x3a2414,0.6), (a+b)/2, 2.28, 3); });
    // side + back walls (rear exit x -5.2..-4.0)
    wall(BX0-hT,BX0+hT,BZ0,BZ1); wall(BX1-hT,BX1+hT,BZ0,BZ1);
    runX(BX0, BX1, BZ0, [[-5.2,-4.0]], 'back');
    // back-of-house wall z=-6.5: stock -4.6..-3.6, hall -0.8..0.2, restroom 5.0..5.9, overflow 8.2..9.1
    runX(BX0+hT, BX1-hT, -6.5, [[-4.6,-3.6],[-0.8,0.2],[5.0,5.9],[8.2,9.1]], 'store');
    // partitions
    runZ(BZ0+hT, -6.6, -1.0, [], 'back');                                  // stock | hall
    runZ(BZ0+hT, -6.6, 0.4, [[-10.0,-9.1],[-7.6,-6.7]], 'back');          // hall | office, mop
    wall(0.5, 4.3, -8.5-hT, -8.5+hT, 0, H, 'back');                         // mop | office
    runZ(BZ0+hT, -6.6, 4.4, [], 'back');                                   // office/mop | restroom
    runX(4.5, 7.5, -8.0, [[4.6,5.5]], 'bath');                             // vestibule | restroom
    wall(6.2-hT, 6.2+hT, -7.9, -6.6, 0, H, 'bath');                        // vestibule east wall (pipe chase behind it)
    runZ(BZ0+hT, -6.6, 7.6, [], 'back');                                   // restroom | overflow cage
    this.block(S, 4.5,7.5, 0,2.2, -11.38,-11.32, tiles, {collide:false}); // restroom tile wainscot
    // exterior skin + roof + fascia
    const roofM = this.pbr('corrugated_iron', {color:0x6b6050, rough:0.8});
    this.block(S, BX0-0.4,BX1+0.4, H,H+0.3, BZ0-0.4,3.25, roofM, {collide:false});   // ends inside the parapet block: no coplanar end faces
    this.block(S, BX0-0.38,BX1+0.38, H-0.15,H+0.75, 3.1,3.5, this.flat(0xe9dcc0,0.6), {collide:false});
    const band = new THREE.Mesh(new THREE.PlaneGeometry(9,0.75), new THREE.MeshStandardMaterial({color:0x5a1418, roughness:0.5, emissive:0x3a0c0e, emissiveIntensity:0.6}));
    band.position.set(0.5,H+0.3,3.505); S.add(band);
    const storeT = this.t2k('store-sign-2005');
    const fascia = new THREE.Mesh(new THREE.PlaneGeometry(3.0,0.75), new THREE.MeshStandardMaterial({map:storeT, emissive:0xffffff, emissiveMap:storeT, emissiveIntensity:0.9}));
    fascia.position.set(0.5,H+0.3,3.515); S.add(fascia); this.fasciaMat = fascia.material; this.flickerables.push({mat:fascia.material, base:0.9, kind:'sign'});
    this.block(S,BX0-0.4,BX1+0.4,H-0.18,H-0.12,3.1,3.52,this.flat(0xc8641f,0.5),{collide:false});
    this.block(S,BX0-0.25,BX0-0.1,0,H,BZ0-0.2,3.1,exterior,{s:2,collide:false}); this.block(S,BX1+0.1,BX1+0.25,0,H,BZ0-0.2,3.1,exterior,{s:2,collide:false});
    this.block(S,BX0-0.25,BX1+0.25,0,H,BZ0-0.25,BZ0-0.1,exterior,{s:2,collide:false});

    // ---- doors ----
    this.makeDoor(S, 4.0, 5.2, 3.0, 'front');
    this.makeDoor(S, -4.6, -3.6, -6.5, 'stock');
    this.makeDoor(S, -0.8, 0.2, -6.5, 'back');
    this.makeDoor(S, 5.0, 5.9, -6.5, 'bath');
    this.makeDoor(S, 8.2, 9.1, -6.5, 'overflow');
    this.makeDoor(S, 4.6, 5.5, -8.0, 'bath2');
    this.makeDoor(S, -5.2, -4.0, -11.5, 'rear');
    this.makeDoor(S, -9.1, -10.0, 0.4, 'office', 'z');
    this.makeDoor(S, -6.7, -7.6, 0.4, 'closet', 'z');

    // ---- counter: 5.90 m main run, return with the 0.90 m hatch, coffee / hot-dog run ----
    const counterFront = this.pbr('dark_paneled_wood', {color:0x8a5a35});
    const lam = this.p3('counter-laminate', 5.9, 0.85);
    const topM = lam ? new THREE.MeshStandardMaterial({map:lam, color:0xffffff, roughness:0.46, metalness:0}) : this.flat(0xc99a2e, 0.46, 0); this.mats.counterTop = topM;
    const nose = this.flat(0x6b4423, 0.5, 0);
    this.block(S, -9.3,-2.9, 0,0.96, -0.45,0.3, counterFront, {cast:true});
    this.colliders[this.colliders.length-1] = {x0:-9.3,x1:-2.9,z0:-0.5,z1:0.35};
    this.block(S, -9.3,-2.85, 0.96,1.0, -0.5,0.35, topM, {collide:false, cast:true});
    this.decal(S, 'counter-wear-decal', 4.2, 0.85, -5.4, 1.0015, -0.075, {rx:-Math.PI/2, rough:0.5});
    this.block(S, -9.3,-2.85, 0.955,1.0, 0.35,0.38, nose, {collide:false});
    this.block(S, -3.4,-2.9, 0,0.96, -0.85,-0.5, counterFront, {cast:true});
    this.block(S, -3.4,-2.9, 0,0.96, -2.8,-1.75, counterFront, {cast:true});
    this.block(S, -3.45,-2.85, 0.96,1.0, -0.85,-0.45, topM, {collide:false}); this.block(S, -3.45,-2.85, 0.96,1.0, -2.85,-1.75, topM, {collide:false});
    // hatch: a lifted flap leaf (visual) leaning against the wall-side end
    // closed hatch lid, flat on the opening. A tilted board read as a pipe stuck through the rack.
    this.box(S, 0.46,0.028,0.82, topM, -3.15,1.016,-1.3);
    this.hatch = {x0:-3.4, x1:-2.9, z0:-1.75, z1:-0.85};
    // rubber mat in front of the register side of the counter
    this.mats.mat = this.block(S, -6.6,-3.9, 0.001,0.012, 0.38,1.35, this.flat(0x1a1714,0.95), {collide:false}).material;
    // back cabinet = the register rack (smokes, pills, candy): closes the clerk zone on the south side
    const cab = this.pbr('dark_paneled_wood',{color:0x6b4423});
    this.block(S, -9.3,-3.4, 0,0.92, -3.15,-2.8, cab, {cast:true});
    this.block(S, -9.3,-3.4, 0.92,2.1, -3.15,-3.05, cab, {cast:true, collide:false});
    this.registerRack = {id:'register-rack', x0:-9.2, x1:-3.5, z:-2.85, rows:[1.0,1.3,1.6,1.9]};
    this.registerRack.rows.forEach(y=> this.block(S, -9.3,-3.4, y-0.02,y, -3.05,-2.8, this.flat(0x3a2414), {collide:false}));
    // CRT shelf on the west wall
    this.block(S, -9.4,-8.85, 0,0.9, -2.5,-1.1, cab, {cast:true});
    // posters
    const poster = (txt, sub, x,y,z, ry, bg, fg)=>{ const t = this.canvasTex(256,360,(g,w,h)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.textAlign='center'; g.font='bold 54px Georgia'; g.fillText(txt,w/2,140); g.font='26px Georgia'; g.fillText(sub,w/2,200); g.strokeStyle=fg; g.lineWidth=6; g.strokeRect(12,12,w-24,h-24); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.7), new THREE.MeshStandardMaterial({map:t, roughness:0.8})); m.position.set(x,y,z); m.rotation.y = ry; S.add(m); (this.posters ||= {})[txt] = m; };
    poster('ENERGY','ice cold · 2 for $3', 10.38,2.35,1.9,-Math.PI/2,'#1f3c6a','#e8f0f8');
    poster('COLA','20 oz · $1.29', 6.9,2.2,-6.38,0,'#8a1a1e','#f4f0e8');
    poster('OCT','2005', -9.38,2.2,-3.6,Math.PI/2,'#efe3c8','#c8372d');
    poster('NO SHIRT','no shoes · no service', 3.2,2.55,2.88,Math.PI,'#efe3c8','#2b1e12');
    poster('ANTIFREEZE','winter is coming', -2.2,2.2,-6.38,0,'#2f4a6a','#e8c23d');
    // ---- coffee / hot-dog run (x -2.0..-0.2, z 0.25..1.0) ----
    const _cf0 = S.children.length;
    this.block(S, -2.0,-0.2, 0,0.92, 0.25,1.0, counterFront, {cast:true});
    this.block(S, -2.05,-0.15, 0.92,0.96, 0.2,1.05, topM, {collide:false});
    const steel = this.flat(0xb8b8b0,0.3,0.85);
    [-1.55,-1.05].forEach((x,i)=>{ const u = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.13,0.42,16), steel); u.position.set(x,1.17,0.62); S.add(u);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,0.05,16), this.flat(0x2b1e12,0.5)); lid.position.set(x,1.41,0.62); S.add(lid);
      const tap = this.box(S, 0.03,0.03,0.06, this.flat(0x1a1a1a), x,1.02,0.78); });
    this.coffeeUrns = [-1.55,-1.05];
    const roller = this.box(S, 0.5,0.18,0.4, steel, -0.5,1.05,0.62); [0,1,2,3,4].forEach(k=>{ const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.42,8).rotateZ(Math.PI/2), this.flat(0xa04a2a,0.4,0.2)); r.position.set(-0.5,1.16,0.48+k*0.07); S.add(r); });
    const cupStack = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.035,0.3,10), this.flat(0xefe3c8,0.6)); cupStack.position.set(-1.85,1.11,0.4); S.add(cupStack);
    const csign = new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.28), new THREE.MeshStandardMaterial({map:this.sign('COFFEE 99¢ · DOGS 2/$3',512,120,'#2b1e12','#e8a33d','bold 44px Arial')})); csign.position.set(-1.1,2.15,1.02); S.add(csign);

    this.oldCoffee = S.children.slice(_cf0); this.coffeeSign = csign;
    // ---- shelving: four 0.80 x 5.85 m double-sided gondolas, back run, wall coolers (inventory.js stocks them) ----
    const gm = this.flat(0x6b6a60, 0.5, 0.6), boardM = this.flat(0x8a8778, 0.45, 0.5), stripM = this.flat(0xe9dcc0), baseM = this.flat(0x2a2a26);
    this.shelfBoards = [0.15,0.55,0.95,1.35];
    this.gondolas = [ {id:'G1', n:1, x0:1.24, x1:2.04}, {id:'G2', n:2, x0:3.28, x1:4.08}, {id:'G3', n:3, x0:5.32, x1:6.12}, {id:'G4', n:4, x0:7.36, x1:8.16} ].map(g=>Object.assign(g, {z0:-4.75, z1:1.10}));
    this.shelfFaces = [];   // {id, x, z, nx, nz, axis, a0, a1, boards, depth}
    this.gondolas.forEach(g=>{ const {x0,x1,z0,z1} = g, top = 1.55, xc = (x0+x1)/2;
      this.block(S, x0,x1, 0,0.12, z0,z1, baseM, {cast:true});
      this.block(S, xc-0.02,xc+0.02, 0.12,top, z0,z1, gm, {collide:false, cast:true});
      this.shelfBoards.forEach(y=>{ this.block(S, x0,x1, y,y+0.025, z0,z1, boardM, {collide:false});
        this.block(S, x0-0.005,x0, y+0.025,y+0.06, z0,z1, stripM, {collide:false}); this.block(S, x1,x1+0.005, y+0.025,y+0.06, z0,z1, stripM, {collide:false}); });
      this.block(S, x0,x1, 0,top, z0-0.05,z0, gm, {collide:false}); this.block(S, x0,x1, 0,top, z1,z1+0.05, gm, {collide:false});
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.26), new THREE.MeshStandardMaterial({map:this.sign('AISLE '+g.n,192,100,'#2f4a6a','#efe3c8','bold 46px Georgia')}));
      card.position.set(xc, 2.45, z1+0.02); S.add(card);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.5,4), gm); rod.position.set(xc, 2.83, z1+0.02); S.add(rod);
      this.shelfFaces.push({id:g.id+'W', fixture:g.id, x:x0, nx:-1, nz:0, axis:'z', a0:z0+0.05, a1:z1-0.05, boards:this.shelfBoards, depth:0.38});
      this.shelfFaces.push({id:g.id+'E', fixture:g.id, x:x1, nx:1, nz:0, axis:'z', a0:z0+0.05, a1:z1-0.05, boards:this.shelfBoards, depth:0.38});
    });
    // back run along the BOH wall (single-sided, faces +z), split in two so the restroom door (x 5.0..5.9) stays clear
    { const x0 = 0.2, x1 = 8.16, z0 = -6.3, z1 = -5.85, top = 1.85, gap = [4.6, 6.3];
      const boards = [0.15,0.55,0.95,1.35,1.7];
      [[x0, gap[0]], [gap[1], x1]].forEach(([a, b])=>{
        this.block(S, a,b, 0,0.12, z0,z1, baseM, {cast:true}); this.block(S, a,b, 0.12,top, z0,z0+0.04, gm, {collide:false});
        boards.forEach(y=>{ this.block(S, a,b, y,y+0.025, z0,z1, boardM, {collide:false}); this.block(S,a,b,y+0.025,y+0.06,z1,z1+0.005,stripM,{collide:false}); });
        [a-0.04, b].forEach(x=> this.block(S, x,x+0.04, 0,top, z0,z1, gm, {collide:false}));
      });
      this.backRunGap = gap;
      this.shelfFaces.push({id:'BR', fixture:'BR', z:z1, nx:0, nz:1, axis:'x', a0:x0+0.05, a1:x1-0.05, boards, depth:0.4, gap:[gap[0]-0.06, gap[1]+0.1]}); }
    // procedural 70s boxed goods (filler brand art lives in inventory.js now)
    // ---- wall coolers (x 9.40..10.30, z -5.70..1.10), four doors facing -x ----
    const cx0 = 9.4, cx1 = 10.3, cz0 = -5.7, cz1 = 1.1;
    this.block(S, cx0,cx1, 0,2.25, cz0,cz1, this.flat(0xd8d0c0,0.4,0.3), {cast:true, collide:false});
    const coolIn = this.flat(0xeef6ff,0.3,0,{emissive:0xcfe8ff, emissiveIntensity:0.6});
    this.block(S, cx0-0.02,cx0+0.01, 0.15,2.0, cz0+0.05,cz1-0.05, coolIn, {collide:false}); this.coolerPanel = coolIn; this.flickerables.push({mat:coolIn, base:0.6});
    const crow = [0.3,0.75,1.2,1.65];
    crow.forEach(y=> this.block(S, cx0-0.3,cx0-0.02, y-0.02,y, cz0+0.05,cz1-0.05, this.flat(0xb8b8b0,0.4,0.6), {collide:false}));
    const nDoors = 4, dw = (cz1-cz0)/nDoors;
    for(let i=0;i<nDoors;i++){ const z = cz0 + dw/2 + i*dw; const g = new THREE.Mesh(new THREE.PlaneGeometry(dw-0.1,1.9), glassM); g.position.set(cx0-0.33, 1.08, z); g.rotation.y = -Math.PI/2; S.add(g);
      this.block(S, cx0-0.36,cx0-0.32, 0.1,2.05, z-dw/2+0.02,z-dw/2+0.06, this.flat(0xb8b8b0,0.3,0.8), {collide:false});
      this.block(S, cx0-0.39,cx0-0.36, 0.9,1.3, z+dw/2-0.12,z+dw/2-0.09, steel, {collide:false}); }
    const popM = new THREE.MeshStandardMaterial({map:this.sign('ICE COLD POP · MILK · BAIT',768,64,'#c8372d','#efe3c8'), emissive:0x331010});
    this.block(S, cx0-0.35,cx0-0.02, 2.0,2.25, cz0,cz1, popM, {collide:false});
    this.colliders.push({x0:cx0-0.37, x1:10.4, z0:cz0, z1:cz1});
    this.shelfFaces.push({id:'CL', fixture:'cooler', x:cx0-0.02, nx:-1, nz:0, axis:'z', a0:cz0+0.08, a1:cz1-0.08, boards:crow, depth:0.27, cooler:true});
    // ice chest by the door + map spinner
    const chestM = this.flat(0xe9e4d8,0.4,0.2);
    this.block(S, 5.15,6.25, 0,0.82, 1.95,2.55, chestM, {cast:true});
    const iceT = this.sign('ICE',256,96,'#2f6b9a','#efe3c8','bold 64px Georgia'); const iceSign = new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.22), new THREE.MeshStandardMaterial({map:iceT})); iceSign.position.set(5.7,0.55,1.945); iceSign.rotation.y = Math.PI; S.add(iceSign);
    const lidG = new THREE.Mesh(new THREE.PlaneGeometry(1.0,0.5).rotateX(-Math.PI/2), glassM); lidG.position.set(5.7,0.83,2.25); S.add(lidG);
    this.shelfFaces.push({id:'IC', fixture:'ice-chest', z:2.25, x0:5.25, x1:6.15, top:0.62, chest:true});
    const spin = new THREE.Group(); spin.position.set(2.4,0,2.4); S.add(spin);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,1.7,6), steel); pole.position.y = 0.85; spin.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.28,0.04,12), steel); foot.position.y = 0.02; spin.add(foot);
    this.mapRack = spin; this.colliders.push({x0:2.12,x1:2.68,z0:2.12,z1:2.68});
    this.shelfFaces.push({id:'MR', fixture:'map-rack', x:2.4, z:2.4, spinner:true});

    // ---- restroom (x 4.4..7.6, z -11.3..-8.0): toilet, sink, stall ----
    const porcelain = this.flat(0xeeeee6, 0.15, 0);
    this.block(S, 6.25,6.95, 0.75,0.95, -11.35,-10.95, porcelain, {collide:false}); this.block(S, 6.55,6.65, 0,0.75, -11.3,-11.1, porcelain, {collide:false});
    this.colliders.push({x0:6.25,x1:6.95,z0:-11.35,z1:-10.95});
    this.block(S, 4.75,5.35, 0,0.45, -11.35,-10.75, porcelain); this.block(S, 4.8,5.3,0.45,0.85,-11.38,-11.2,porcelain,{collide:false});
    this.block(S, 5.75,5.8, 0,2.0, -11.3,-9.9, this.flat(0x4a6a5a,0.5,0.3));
    // restroom dressing (Bobby: the room is reachable now, so it has to read as a 2005 gas-station restroom up close)
    this.block(S, 4.5,4.515, 0,1.4, -11.3,-8.1, tiles, {collide:false});            // tile wainscot, west wall
    this.block(S, 7.485,7.5, 0,1.4, -11.3,-8.1, tiles, {collide:false});            // east wall
    this.block(S, 5.5,7.5, 0,1.4, -8.115,-8.1, tiles, {collide:false});             // door wall, beside the door
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.21,0.19,0.05,18), porcelain); seat.scale.set(1,1,1.25); seat.position.set(5.05,0.475,-10.98); S.add(seat);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,0.02,18), this.flat(0xd8d8cc,0.3,0)); lid.scale.set(1,1,1.2); lid.position.set(5.05,0.51,-10.98); S.add(lid);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.11,12).rotateZ(Math.PI/2), this.flat(0xf2efe6,0.9)); roll.position.set(5.68,0.72,-10.6); S.add(roll);
    this.box(S, 0.12,0.36,0.26, this.flat(0xb8b8b0,0.35,0.6), 7.42,1.35,-10.45);    // paper-towel box by the sink
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.16), new THREE.MeshStandardMaterial({map:this.sign('EMPLOYEES MUST WASH HANDS',384,200,'#efe3c8','#2b1e12','bold 21px Arial'), roughness:0.9}));
    wash.position.set(7.47,1.62,-10.0); wash.rotation.y = -Math.PI/2; S.add(wash);
    // ---- office / safe ----
    const desk = this.pbr('dark_paneled_wood',{color:0x5a3e24});
    this.block(S, 2.2,3.8, 0,0.76, -11.25,-10.5, desk, {cast:true});
    this.block(S, 0.55,1.25, 0,0.9, -11.3,-10.7, this.flat(0x4a4a48,0.4,0.7), {cast:true}); this.safe = {x:0.9, z:-11.0};
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.02,16).rotateX(Math.PI/2), this.flat(0xc9a35a,0.3,0.9)); dial.position.set(0.9,0.6,-10.69); S.add(dial);
    // ---- mop / utility room: slop sink, shelf (props add the bucket + mop) ----
    const sinkM = this.flat(0xc8c8be,0.35,0.6); this.block(S, 0.55,1.25, 0,0.5, -8.4,-7.85, sinkM); this.block(S, 0.6,1.2, 0.45,0.5, -8.35,-7.9, this.flat(0x202020,0.3,0.4), {collide:false});
    const tapM = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.4,8), steel); tapM.position.set(0.9,0.75,-8.38); S.add(tapM);
    this.block(S, 3.1,4.25, 1.2,1.23, -8.42,-8.0, this.flat(0x6b6a60,0.5,0.5), {collide:false});
    // ---- overflow cage: chain-link look (wire mesh over the door wall) ----
    // ---- stock room tally board (chalkboard) on the hall partition ----
    const chalk = new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.8), new THREE.MeshStandardMaterial({color:0x1f2a22, roughness:0.9})); chalk.position.set(-1.135,1.5,-7.6); chalk.rotation.y = -Math.PI/2; S.add(chalk); this.tallyBoard = chalk;
    this.box(S, 0.03,0.86,1.16, this.pbr('dark_paneled_wood',{color:0x6b4a2b}), -1.115,1.5,-7.6);
  }

  makeDoor(S, x0, x1, z, kind, axis){
    // axis 'z': a door in a wall that runs along z at x = z-arg; x0 = hinge end, x1 = latch end (z values)
    const zax = axis==='z', w = Math.abs(x1-x0), pivot = new THREE.Group(), base = zax ? (x1>=x0 ? Math.PI/2 : -Math.PI/2) : 0;
    if(zax) pivot.position.set(z, 0, x0); else pivot.position.set(x0, 0, z); pivot.rotation.y = base; S.add(pivot);
    let mat;
    if(kind==='front'){
      // Jamal pass 3: anodized bronze #3a2414, 0.08 m stiles/rails, chrome crash bar, kick plate, closer, threshold, decal, rain on the glass
      const frame = this.flat(0x3a2414,0.38,0.75), chrome = this.flat(0xc9a35a,0.25,0.85), kick = this.flat(0x8a8780,0.35,0.85);
      this.box(pivot, 0.08,2.2,0.06, frame, 0.04,1.1,0); this.box(pivot, 0.08,2.2,0.06, frame, w-0.04,1.1,0);
      this.box(pivot, w,0.08,0.06, frame, w/2,2.16,0); this.box(pivot, w,0.26,0.06, frame, w/2,0.13,0); this.box(pivot,w,0.08,0.06,frame,w/2,1.05,0);
      this.box(pivot, w-0.16,0.22,0.004, kick, w/2,0.13,-0.033); this.box(pivot, w-0.16,0.22,0.004, kick, w/2,0.13,0.033);
      const dg = this.glassM.clone(); dg.opacity = 0.3; dg.color.set(0x9aaeb2);
      const g = new THREE.Mesh(new THREE.PlaneGeometry(w-0.16,1.78), dg); g.position.set(w/2,1.13,0); pivot.add(g); this.doorGlass = g;
      // rain streaks + grime on the outside face of the glass
      const rainT = this.canvasTex(256,512,(c,W,H)=>{ c.clearRect(0,0,W,H); for(let i=0;i<70;i++){ const x = Math.random()*W, y = Math.random()*H*0.9, l = 20+Math.random()*120;
          const gr = c.createLinearGradient(x,y,x,y+l); gr.addColorStop(0,'rgba(220,230,235,0)'); gr.addColorStop(0.7,'rgba(220,230,235,0.55)'); gr.addColorStop(1,'rgba(240,245,250,0.9)'); c.strokeStyle = gr; c.lineWidth = 1+Math.random()*2.2; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(Math.random()-0.5)*6,y+l); c.stroke();
          c.fillStyle='rgba(240,245,250,0.8)'; c.beginPath(); c.arc(x, y+l, 1.5+Math.random()*2, 0, 7); c.fill(); }
        const gr = c.createLinearGradient(0,H*0.75,0,H); gr.addColorStop(0,'rgba(60,50,35,0)'); gr.addColorStop(1,'rgba(60,50,35,0.55)'); c.fillStyle = gr; c.fillRect(0,H*0.75,W,H*0.25); });
      const rain = new THREE.Mesh(new THREE.PlaneGeometry(w-0.16,1.78), new THREE.MeshStandardMaterial({map:rainT, transparent:true, depthWrite:false, roughness:0.05, metalness:0, envMapIntensity:1.4}));
      rain.position.set(w/2,1.13,0.006); pivot.add(rain); this.doorRain = rain;
      // chrome crash bar on the push side (inside, -z) with mounts
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016,0.016,0.8,12), chrome); bar.rotation.z = Math.PI/2; bar.position.set(w/2,1.05,-0.075); pivot.add(bar);
      [-0.38,0.38].forEach(dx=> this.box(pivot, 0.03,0.05,0.05, chrome, w/2+dx,1.05,-0.05));
      const push = new THREE.Mesh(new THREE.PlaneGeometry(0.22,0.07), new THREE.MeshStandardMaterial({map:this.sign('PUSH',128,40,'#c99a2e','#2b1e12'), polygonOffset:true, polygonOffsetFactor:-2}));
      push.position.set(w/2,1.16,-0.004); push.rotation.y = Math.PI; pivot.add(push);
      // OPEN 24 HRS decal (cream on the glass, readable from outside)
      const openT = this.canvasTex(256,96,(c,W,H)=>{ c.clearRect(0,0,W,H); c.fillStyle='#efe3c8'; c.font='bold 44px "Special Elite", "Courier New", monospace'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('OPEN 24 HRS',W/2,H/2); });
      const open = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.19), new THREE.MeshStandardMaterial({map:openT, transparent:true, depthWrite:false, emissive:0xefe3c8, emissiveMap:openT, emissiveIntensity:0.25})); open.position.set(w/2,1.55,0.01); pivot.add(open);
      // closer arm on the head rail + threshold
      const closer = new THREE.Group(); closer.position.set(x0+w-0.25, 2.12, z-0.07); S.add(closer);
      this.box(closer, 0.32,0.07,0.07, frame, 0,0,0); this.box(closer, 0.3,0.02,0.02, chrome, 0.12,-0.02,-0.06); this.doorCloser = closer;
      this.box(S, w+0.1,0.04,0.2, this.flat(0x8a8780,0.4,0.8), x0+w/2,0.02,z);
      // bell
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.05,12,8,0,Math.PI*2,0,Math.PI/2), this.flat(0xc9a35a,0.3,1)); bell.position.set(x0+0.2,2.3,z-0.12); S.add(bell);
    } else {
      mat = this.pbr('dark_paneled_wood',{color:kind==='bath'?0x9a7a5a:0x6b4a2b});
      this.box(pivot, w-0.04, 2.15, 0.05, mat, w/2, 1.08, 0);
      // flush-panel 1970s door: two recessed panels per face, 0.15 m kick plate, scuffed bottom (Jamal pass 3)
      const inset = this.pbr('dark_paneled_wood',{color:kind==='bath'?0x84664a:0x5a3e24});
      [1,-1].forEach(sd=>{ [[1.5,0.75],[0.6,0.7]].forEach(([y,hh])=> this.box(pivot, w-0.26, hh, 0.012, inset, w/2, y, sd*0.028));
        this.box(pivot, w-0.06, 0.15, 0.006, this.flat(0x4a4a48,0.4,0.8), w/2, 0.085, sd*0.029);
        this.decal(pivot, 'grime-decal', w-0.06, 0.4, w/2, 0.22, sd*0.032, {ry: sd>0?0:Math.PI, opacity:0.7}); });
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035,10,8), this.flat(0xc9a35a,0.3,1)); knob.position.set(w-0.12,1.0,0.05); pivot.add(knob);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.12), new THREE.MeshStandardMaterial({map:this.sign({bath:'RESTROOM',bath2:'RESTROOM',stock:'STOCK ROOM',closet:'JANITOR',overflow:'OVERFLOW',office:'OFFICE',rear:'EXIT'}[kind]||'EMPLOYEES ONLY',256,64,'#efe3c8','#2b1e12','bold 30px "Courier New", monospace')}));
      lbl.position.set(w/2+0.03,1.88,0.04); lbl.rotation.z = kind==='bath' ? -0.035 : 0.025; pivot.add(lbl);
    }
    const sign = kind==='front' ? -1 : 1; // front door swings outward (+z), others swing into back rooms (-z)
    this.doors.push({pivot, kind, ax: zax?'z':'x', base, cx: zax ? z : (x0+x1)/2, cz: zax ? (x0+x1)/2 : z, z, open:0, target:0, dir: kind==='front' ? -1 : zax ? -1 : 1});
  }

  buildExterior(){
    const S = this.scene, Q = this.Q;
    const conc = this.pbr('concrete_floor_worn_001', {rough:0.35, metal:0, color:0x6c6c68});
    const asph = this.pbr('asphalt_02', {rough:0.32, metal:0, color:0x8a8a8a});
    this.wetMats = [conc, asph];
    const plane = (w,d,mat,x,z,s,y=0)=>{ const g = new THREE.PlaneGeometry(w,d); g.rotateX(-Math.PI/2); const uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*w/s, uv.getY(i)*d/s);
      const m = new THREE.Mesh(g, mat); m.position.set(x,y,z); m.receiveShadow = true; S.add(m); return m; };
    plane(44, 19, conc, 0, 12.5, 3.5);          // forecourt z 3..22
    plane(140, 8, asph, 0, 26, 5, 0.003);      // road
    plane(140, 60, this.flat(0x0c0f0a,1), 0, 60, 10, -0.01); // field across the road
    plane(60, 30, this.flat(0x0d100b,1), 0, -22, 10, -0.01);
    plane(40, 12, this.flat(0x10130d,1), -42, 12, 10, -0.005); plane(40,12,this.flat(0x10130d,1),42,12,10,-0.005);
    // road lines
    const dash = this.flat(0xd8b23a,0.6,0,{emissive:0x302000});
    for(let x=-70;x<70;x+=4){ const m = new THREE.Mesh(new THREE.PlaneGeometry(2,0.12).rotateX(-Math.PI/2), dash); m.position.set(x,0.008,26); S.add(m); }
    [22.25,29.75].forEach(z=>{ const m = new THREE.Mesh(new THREE.PlaneGeometry(140,0.1).rotateX(-Math.PI/2), this.flat(0xcfcfc0,0.6)); m.position.set(0,0.008,z); S.add(m); });
    // curb along forecourt edge (skip driveway)
    // puddles (very smooth dark planes)
    if(Q.puddles){
      const pm = new THREE.MeshStandardMaterial({color:0x0a0c0e, roughness:0.02, metalness:0.2, transparent:true, opacity:0.85,
        alphaMap:this.canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#000'; g.fillRect(0,0,w,h); g.fillStyle='#fff'; g.beginPath(); for(let i=0;i<7;i++){ g.ellipse(64+Math.cos(i)*24, 64+Math.sin(i*1.7)*18, 34-i*2, 22-i, i, 0, Math.PI*2);} g.fill(); }) });
      [[ -3,6.5,3],[4,18,4],[-9,15,3.5],[1,9,2],[ -1,20.5,5],[7,8,2.5]].forEach(([x,z,s])=>{ const m = new THREE.Mesh(new THREE.PlaneGeometry(s,s*0.7).rotateX(-Math.PI/2), pm); m.position.set(x,0.006,z); m.rotation.y = x; S.add(m); });
    }
    // ---- canopy (Jamal overhaul): 22.0 x 10.4 m, slab y 4.40-4.90, six posts, three islands / six pumps at x -7, 0, +7 ----
    const _cn0 = S.children.length;
    const CX0 = -11, CX1 = 11, CZ0 = 6.8, CZ1 = 17.2, CY = 4.4;
    this.canopyRect = {x0:CX0, x1:CX1, z0:CZ0, z1:CZ1};
    const post = this.flat(0xe9e4d8,0.5,0.3), rust = this.flat(0x5a3422,0.95,0.3);
    const posts = [[-10.2,8.0],[0,8.0],[10.2,8.0],[-10.2,16.0],[0,16.0],[10.2,16.0]]; this.canopyPosts = posts;
    // pump-island end posts (x = -7 / 0 / 7, z = 8.4 / 16.0) were solid-looking but walk-through
    [-7,0,7].forEach(x=>[8.4,16.0].forEach(z=>this.colliders.push({x0:x-0.22,x1:x+0.22,z0:z-0.22,z1:z+0.22})));
    posts.forEach(([x,z])=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,CY,14), post); c.position.set(x,CY/2,z); c.castShadow = Q.shadowsEnv; S.add(c); this.colliders.push({x0:x-0.22,x1:x+0.22,z0:z-0.22,z1:z+0.22});
      const r0 = new THREE.Mesh(new THREE.CylinderGeometry(0.192,0.2,0.04,14), rust); r0.position.set(x,0.02,z); S.add(r0);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.06,14), rust); t.position.set(x,CY-0.28,z); S.add(t); });
    this.block(S, CX0,CX1, CY+0.05,CY+0.5, CZ0,CZ1, this.flat(0xe9e4d8,0.6,0.2), {collide:false, cast:true});
    const fasM = (rx)=>{ const t = this.t2k('canopy-fascia-2005', Math.max(1, Math.round(rx/2.5)), 1); return t ? new THREE.MeshStandardMaterial({map:t, emissive:0xffffff, emissiveMap:t, emissiveIntensity:0.5, roughness:0.6})
      : new THREE.MeshStandardMaterial({color:0xc8372d, emissive:0xc8372d, emissiveIntensity:0.5, roughness:0.5}); };
    const fLong = fasM(13), fShort = fasM(6.4);
    const fasc = (w, x, z, ry, m)=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), m); p.position.set(x, CY+0.25, z); p.rotation.y = ry; S.add(p); };
    fasc(CX1-CX0+0.1, 0, CZ1+0.01, 0, fLong); fasc(CX1-CX0+0.1, 0, CZ0-0.01, Math.PI, fLong); fasc(CZ1-CZ0, CX1+0.01, 12, Math.PI/2, fShort); fasc(CZ1-CZ0, CX0-0.01, 12, -Math.PI/2, fShort);
    this.block(S, CX0,CX1, CY-0.05,CY, CZ0,CZ1, this.flat(0xd8d2c2,0.8,0.1), {collide:false});
    this.flickerables.push({mat:fLong, base:0.5, kind:'sign'}); this.flickerables.push({mat:fShort, base:0.5, kind:'sign'});
    const beam = this.flat(0x4a4a48,0.6,0.6); [-10.2,-3.5,0,3.5,10.2].forEach(x=> this.block(S, x-0.04,x+0.04, CY-0.25,CY-0.05, CZ0+0.1,CZ1-0.1, beam, {collide:false}));
    [[2.5,13.1,2.6,1.9],[-6.5,10.6,2.0,1.6],[0.6,12.2,3.0,2.2],[7.5,14.5,2.4,1.8]].forEach(([x,z,w,d],i)=> this.decal(S, 'grime-decal', w, d, x, CY-0.055, z, {rx:Math.PI/2, rz:i, opacity:0.8, color:0x9a8a70}));
    const panelM = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xf4f6e8, emissiveIntensity:3.0, toneMapped:false});
    this.canopyPanel = panelM; this.canopyPanels = [];
    [[-7,9.6,1],[-7,14.8,1],[0,9.6,1],[0,14.8,1],[7,9.6,1],[7,14.8,1],[-3.5,12.2,1],[3.5,12.2,1]].forEach(([x,z,k])=>{ const m = k===1 ? panelM : panelM.clone(); m.emissiveIntensity = 3.0*k;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.5).rotateX(Math.PI/2), m); p.position.set(x,CY-0.06,z); S.add(p); this.canopyPanels.push(m);
      if(k!==1) this.flickerables.push({mat:m, base:2.0*k, kind:k<0.7?'dying-sodium':'static'}); });
    this.oldCanopy = S.children.slice(_cn0);
    // islands + pumps (pump faces point along x, toward the lanes on either side of each island)
    const curb = this.flat(0xb0aa98,0.7);
    this.pumps = [];
    [-7,0,7].forEach((x,ii)=>{ this.block(S, x-0.45,x+0.45, 0,0.16, 10.0,14.4, curb, {cast:true});
      [10.8,13.6].forEach((z,i)=>{ this.makePump(S, x, z, ii===1 ? i : 1-i); this.pumps.push([x,z]); this.decal(S, 'oil-stain-decal', 1.25, 1.25, x+(i?0.85:-0.85), 0.012, z+0.1, {rx:-Math.PI/2, rz:z+x, opacity:0.62}); });
      this.decal(S, 'oil-stain-decal', 0.9, 0.9, x, 0.163, 12.2, {rx:-Math.PI/2, rz:x, opacity:0.55}); });
    // parking stall lines (west + east, 2.5 x 5.5)
    const lineM = this.flat(0xd8d2c2,0.7);
    const stall = (x0,x1,z0)=>{ [z0, z0+2.5].forEach(z=>{ const m = new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,0.1).rotateX(-Math.PI/2), lineM); m.position.set((x0+x1)/2,0.009,z); S.add(m); }); };
    [6.5,9.7,12.9].forEach(z=>{ stall(-15.5,-10.0,z); stall(10.5,16.0,z); });
    // wheel stops
    [7.75,10.95,14.15].forEach(z=>{ this.block(S, -15.3,-15.1, 0,0.12, z-0.8,z+0.8, curb, {collide:false}); this.block(S, 15.6,15.8, 0,0.12, z-0.8,z+0.8, curb, {collide:false}); });
    // pole sign (12.8, 20.2)
    const SX = 12.8, SZ = 20.2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,12.2,12), this.flat(0x4a4a48,0.5,0.8)); pole.position.set(SX,6.1,SZ); S.add(pole);
    this.colliders.push({x0:SX-0.25,x1:SX+0.25,z0:SZ-0.25,z1:SZ+0.25});
    const signTex = this.canvasTex(512,256,(g,w,h)=>{ g.fillStyle='#efe3c8'; g.fillRect(0,0,w,h); g.fillStyle='#c8372d'; g.fillRect(0,0,w,90); g.fillStyle='#efe3c8'; g.font='bold 64px Georgia'; g.textAlign='center'; g.fillText('GAS-N-GO',w/2,66);
      g.fillStyle='#2b1e12'; g.font='bold 52px Courier New'; g.fillText('REGULAR  62⁹',w/2,150); g.fillText('ETHYL    66⁹',w/2,215); });
    const priceT = this.t2k('price-sign-2005'); void signTex;
    const logoT = this.texLoader.load('assets/logo-emissive.webp'); logoT.colorSpace = THREE.SRGBColorSpace;
    const neonM = new THREE.MeshStandardMaterial({color:0x000000, emissive:0xffffff, emissiveMap:logoT, emissiveIntensity:2.3, toneMapped:false});
    const neonBox = new THREE.Mesh(new THREE.BoxGeometry(5.0,2.9,0.3), [this.flat(0x222222),this.flat(0x222222),this.flat(0x222222),this.flat(0x222222), neonM, neonM]);
    neonBox.position.set(SX,10.8,SZ); neonBox.rotation.y = -0.35; S.add(neonBox); this.flickerables.push({mat:neonM, base:2.3, kind:'neon'}); this.neonMat = neonM;
    const neonL = new THREE.PointLight(0xe8a33d, 7, 14, 2); neonL.position.set(SX-0.6,10.4,SZ-1.4); S.add(neonL); this.neonLight = neonL;
    // kitbashed phone booth (-12.0, 5.8)
    const booth = new THREE.Group(); booth.position.set(-12.0,0,5.8); S.add(booth);
    const alu = this.flat(0x9a9a92,0.35,0.85), bGlass = this.glassM;
    [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(([x,z])=> this.box(booth,0.06,2.2,0.06,alu,x,1.1,z,{cast:true}));
    this.box(booth,0.98,0.22,0.98,this.flat(0x2f4a6a,0.5,0.3),0,2.3,0);
    const telT = this.sign('TELEPHONE',256,48,'#2f4a6a','#efe3c8'); [0,1,2,3].forEach(k=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.17), new THREE.MeshStandardMaterial({map:telT, emissive:0xffffff, emissiveMap:telT, emissiveIntensity:0.5})); p.position.set(Math.sin(k*Math.PI/2)*0.495,2.3,Math.cos(k*Math.PI/2)*0.495); p.rotation.y = k*Math.PI/2; booth.add(p); });
    [[0,0.45,0],[0.45,0,Math.PI/2],[-0.45,0,Math.PI/2],[0,-0.45,0]].forEach(([x,z,r])=>{ const g = new THREE.Mesh(new THREE.PlaneGeometry(0.86,1.7), bGlass); g.position.set(x,1.15,z); g.rotation.y=r; booth.add(g); });
    this.box(booth,0.2,0.3,0.1,this.flat(0x3a3a3a,0.4,0.7),0,1.4,-0.4);
    if(!this.Q.minLights){ const bl = new THREE.PointLight(0xd8e8c8, 1.2, 3, 2); bl.position.set(0,2.05,0); booth.add(bl); this.boothLight = bl; }
    this.colliders.push({x0:-12.5,x1:-11.5,z0:5.3,z1:6.3});
    const sgn = new THREE.Mesh(new THREE.BoxGeometry(3.2,1.6,0.3), [this.flat(0x333333),this.flat(0x333333),this.flat(0x333333),this.flat(0x333333),
      new THREE.MeshStandardMaterial({map:priceT, emissive:0xffffff, emissiveMap:priceT, emissiveIntensity:0.55}), new THREE.MeshStandardMaterial({map:priceT, emissive:0xffffff, emissiveMap:priceT, emissiveIntensity:0.55})]);
    sgn.scale.set(2.4/3.2, 3.0/1.6, 1); sgn.position.set(SX,7.6,SZ); sgn.rotation.y = -0.35; S.add(sgn); this.flickerables.push({mat:sgn.material[4], base:0.55, kind:'sign'}); this.flickerables.push({mat:sgn.material[5], base:0.55, kind:'sign'});
    this.poleSignMats = [sgn.material[4], sgn.material[5]]; this.oldPole = [pole, neonBox, sgn];
    // back lot: receiving apron (-6.5..-3, z -13.5..-11.5) + dumpster (-8, -13.2)
    plane(9, 4, conc, -5.5, -13.5, 3.5, 0.004);
    const dump = new THREE.Group(); dump.position.set(-8.0,0,-13.2); S.add(dump);
    const dg = this.flat(0x2f4a3a,0.6,0.5); this.box(dump, 1.8,1.2,1.2, dg, 0,0.65,0, {cast:true}); this.box(dump, 1.84,0.06,1.24, this.flat(0x1a1a1a,0.5), 0,1.28,0.0);
    [-0.7,0.7].forEach(x=> this.box(dump, 0.08,0.1,0.08, this.flat(0x1a1a1a), x,0.05,-0.5)); this.dumpster = dump;
    this.colliders.push({x0:-8.95,x1:-7.05,z0:-13.85,z1:-12.55});
    // telephone poles + trees (silhouettes) along the road
    const wood = this.flat(0x2a2016,0.9);
    for(let x=-60; x<=60; x+=20){ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.16,8,8), wood); p.position.set(x,4,31); S.add(p); const c = new THREE.Mesh(new THREE.BoxGeometry(1.6,0.12,0.12), wood); c.position.set(x,7.6,31); S.add(c); }
    const wireM = new THREE.LineBasicMaterial({color:0x111111}); const pts=[]; for(let x=-60;x<60;x+=20){ for(let k=0;k<=8;k++){ const xx=x+k*2.5; pts.push(new THREE.Vector3(xx, 7.6-Math.sin(k/8*Math.PI)*0.6, 31)); } }
    S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
    const treeM = this.flat(0x070a06,1); const trunk = this.flat(0x0b0806,1);
    for(let i=0;i<46;i++){ const a = i*2.39, r = 34 + (i*7)%18; const x = Math.cos(a)*r*1.4, z = -10 + Math.sin(a)*r*0.6 + (Math.sin(a)>0?30:-6);
      if(z>14 && z<34) continue; const h = 6+ (i%5)*1.5; const t = new THREE.Mesh(new THREE.ConeGeometry(2+(i%3), h, 7), treeM); t.position.set(x, h/2+1, z); S.add(t);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.25,1.2,6), trunk); tr.position.set(x,0.6,z); S.add(tr); }
    // bounds
    this.colliders.push({x0:-26,x1:26,z0:33,z1:34},{x0:-27,x1:-26,z0:-17,z1:34},{x0:26,x1:27,z0:-17,z1:34},{x0:-27,x1:27,z0:-17.5,z1:-16.4});
    // building exterior collider (whole box except door handled by walls)
  }

  makePump(S, x, z, i){
    // Jamal pass 3: 1977 island pump proportions (0.78 x 1.50 x 0.52), brand-free computer faces, round globe, fat hose
    const g = new THREE.Group(); g.position.set(x, 0.16, z); g.rotation.y = x<0 ? Math.PI/2 : -Math.PI/2; S.add(g); (this.pumpGroups ||= []).push(g);
    const body = this.flat(i? 0xc8372d : 0xe9e4d8, 0.45, 0.2), trim = this.flat(0xd8d8d0, 0.25, 0.9), dark=this.flat(0x1a1a1a,0.6);
    this.box(g, 0.78,1.5,0.52, body, 0,0.75,0, {cast:true}); this.box(g, 0.82,0.08,0.56, trim, 0,1.54,0); this.box(g,0.82,0.12,0.56,dark,0,0.06,0);
    const faceT = this.t2k(i ? 'pump-face-2005-premium' : 'pump-face-2005-regular') || this.canvasTex(256,256,(c,w,h)=>{ c.fillStyle='#efe3c8'; c.fillRect(0,0,w,h); });
    const fm = new THREE.MeshStandardMaterial({map:faceT, roughness:0.3, emissive:0xffffff, emissiveMap:faceT, emissiveIntensity:0.38});
    [0.262,-0.262].forEach((zz,k)=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.52), fm); p.position.set(0,1.05,zz); if(k) p.rotation.y=Math.PI; g.add(p);
      const bez = this.flat(0xd8d8d0,0.3,0.9); [[0.56,0.025,0,1.32],[0.56,0.025,0,0.78],[0.025,0.56,-0.27,1.05],[0.025,0.56,0.27,1.05]].forEach(([bw,bh,bx,by])=> this.box(g, bw,bh,0.012, bez, bx,by,zz+(k?-0.004:0.004))); });
    // grime on the enamel (vertical streaks toward the base)
    [0.263,-0.263].forEach((zz,k)=> this.decal(g, 'grime-decal', 0.74, 0.6, 0, 0.42, zz+(k?-0.002:0.002), {ry:k?Math.PI:0, opacity:0.42, color:0x8a7a60}));
    // globe: nearly spherical, face decal on both hemispheres
    const gT = this.p3(i ? 'pump-globe-ethyl' : 'pump-globe-regular');
    const globeTex = gT ? this.canvasTex(512,256,(c,w,h)=>{ c.fillStyle = i ? '#f4c8b8' : '#f6eedc'; c.fillRect(0,0,w,h); const img = gT.image; if(img){ c.save(); c.scale(1,-1); c.drawImage(img, w*0.25-h*0.45, -h*0.95, h*0.9, h*0.9); c.drawImage(img, w*0.75-h*0.45, -h*0.95, h*0.9, h*0.9); c.restore(); } }) : null;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.17,24,16), new THREE.MeshStandardMaterial({color:0xffffff, map:globeTex, emissive:i?0xff8a70:0xfff0d0, emissiveMap:globeTex, emissiveIntensity:1.4, roughness:0.2}));
    globe.position.set(0,1.78,0); globe.scale.set(0.85,0.95,1.0); globe.visible = false; // 2005 dispensers have no globe
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.06,16), trim); collar.position.set(0,1.6,0); g.add(collar);
    // hose (r 0.03, dark rubber) + nozzle in a 0.08 x 0.16 boot
    const boot = new THREE.Vector3(0.46, 0.98, 0.18);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.30,1.05,0.02), new THREE.Vector3(0.55,0.55,0.08), new THREE.Vector3(0.58,0.30,0.14), boot.clone()]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.03, 8), this.flat(0x1a1714,0.55)); hose.castShadow = true; g.add(hose);
    this.box(g, 0.08,0.16,0.1, trim, boot.x, boot.y, boot.z);
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.014,0.2,10), this.flat(0xb8b8b0,0.3,0.9)); noz.rotation.z = 0.5; noz.position.set(boot.x + 0.02, boot.y + 0.08, boot.z); g.add(noz);
  }

  buildLights(){
    const S = this.scene, Q = this.Q;
    // fluorescent fixtures: emissive tube housings + RectAreaLights
    const tubeOn = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xc8c4a8, emissiveIntensity:2.2, toneMapped:false});
    const dyingTube = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xc8c4a8, emissiveIntensity:1.6, toneMapped:false});
    const lens = new THREE.MeshStandardMaterial({color:0xe8f0e0, emissive:0xa9b39a, emissiveIntensity:0.35, transparent:true, opacity:0.55, roughness:0.4});
    this.tubeMat = tubeOn;
    // overhaul: 11 troffers on Jamal's plan; [x, z, alongZ]. The first Q.rect get real RectAreaLights, the rest are emissive (+ a few point fills)
    const fixtures = [[-5.2,-0.6,0],[-1.0,-0.4,0],[2.66,-0.6,1],[6.74,-0.6,1],[2.66,-3.6,1],[6.74,-3.6,1],[-5.6,-4.6,0],[4.7,-5.3,0],[8.78,-2.0,1],[4.7,1.9,0],[-6.5,1.7,0]];
    this.fixtures = fixtures; this.rects = []; this.troffers = [];
    fixtures.forEach(([x,z,rz],i)=>{ const F = new THREE.Group(); F.position.set(x,0,z); if(rz) F.rotation.y = Math.PI/2; S.add(F); this.troffers.push(F);
      // simple 1'x4' troffer: steel housing, two tubes, prismatic lens with a couple of louvers (no CC0 source, built here)
      const steel = this.flat(0xc8c8be,0.5,0.4);
      const Y = this.H - 0.05;
      this.box(F, 1.34,0.1,0.36, steel, 0,Y,0, {receive:false});
      const tm = (i===4) ? dyingTube : tubeOn;
      [-0.07,0.07].forEach(dz=>{ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,1.2,8).rotateZ(Math.PI/2), tm); t.position.set(0,Y-0.06,dz); F.add(t); });
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.28,0.3).rotateX(Math.PI/2), lens); ln.position.set(0,Y-0.09,0); F.add(ln);
      [-0.4,0,0.4].forEach(dx=> this.box(F, 0.015,0.04,0.3, steel, dx,Y-0.07,0, {receive:false}));
      if(i < Q.rect){ const L = new THREE.RectAreaLight(0xe8efe0, 7.0, rz?0.3:1.2, rz?1.2:0.3); L.position.set(x,Y-0.1,z); L.lookAt(x,0,z); S.add(L); L.userData.dying = (i===4); L.userData.base = 7.0; this.rects.push(L); }
    });
    this.flickerables.push({mat:tubeOn, base:2.2, kind:'tube'}, {mat:dyingTube, base:1.6, kind:'tube', dying:true}, {mat:lens, base:0.35, kind:'tube'});
    // point fills for fixtures without a RectAreaLight (low: 4 wide fills; med/high: the back half of the floor)
    (Q.rect===0 ? [[-5.2,-0.6,10],[2.66,-1.6,11],[6.74,-1.6,11],[2.66,-4.6,10],[6.74,-4.6,10],[4.7,1.9,9]] : Q.rect < 8 ? [[-5.6,-4.6,8],[4.7,-5.3,9],[8.78,-2.0,8],[2.66,-1.6,9],[6.74,-1.6,9]] : [[4.7,1.9,8],[8.78,-2.0,7]]).forEach(([x,z,r])=>{ const p = new THREE.PointLight(0xe8efe0, 5.0, r, 1.6); p.position.set(x,2.7,z); p.userData.base = 5.0; S.add(p); this.rects.push(p); });
    // CRT glow: one green point light by the monitor bank
    this.crtLight = new THREE.PointLight(0x4b6e8a, 0.5, 1.6, 2); this.crtLight.position.set(-8.6,1.5,-1.8); S.add(this.crtLight);
    // shadow lights A (normal: shadow falls toward the door) and B (wrong-way)
    const mk = (x,y,z, tx,ty,tz, layer)=>{ const L = new THREE.SpotLight(0xe8efe0, 9, 9, Math.PI/3.2, 0.6, 1.6); L.position.set(x,y,z); L.target.position.set(tx,ty,tz);
      L.castShadow = true; L.shadow.mapSize.set(Q.shadow, Q.shadow); L.shadow.bias = -0.0008; L.shadow.normalBias = 0.02; L.shadow.camera.near = 0.3; L.shadow.camera.far = 9;
      L.shadow.camera.layers.disableAll(); layer.forEach(l=>L.shadow.camera.layers.enable(l)); S.add(L, L.target); return L; };
    this.spotA = mk(-5.2,2.95,-1.75, -5.2,0,1.95, [LAYER.ENV, LAYER.SHADOW_A]);
    this.spotB = mk(-5.0,2.95,2.6, -5.2,0,-1.0, [LAYER.SHADOW_B]); this.spotB.intensity = 5;
    // back rooms
    const bulb = (x,z)=>{ const p = new THREE.PointLight(0xffe9c8, 3.8, 7, 1.6); p.position.set(x,2.6,z); S.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06,10,8), new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffd8a0, emissiveIntensity:4})); b.position.set(x,2.75,z); S.add(b); return p; };
    // back of house: stock room (2 bulbs), hall/mop/office share one, restroom one; overflow cage is an emissive bulb only
    this.backBulb = bulb(-6.8,-8.9); this.backBulb.distance = 7; this.stockBulb = bulb(-2.8,-9.6); this.stockBulb.distance = 6;
    this.bathBulb = bulb(5.9,-9.6); this.hallBulb = Q.minLights ? null : bulb(1.6,-8.0);
    { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8), new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffd8a0, emissiveIntensity:3})); b.position.set(8.9,2.85,-8.9); S.add(b); this.closetBulbMat = b.material; }
    // canopy sodium lights
    this.canopyLights = [];
    (Q.minLights ? [[0,12]] : [[0,12],[-7,12],[7,12]]).forEach(([x,z],i)=>{ const L = new THREE.SpotLight(0xf4f6e8, Q.minLights ? 140 : i? 70 : 100, Q.minLights ? 20 : 16, Q.minLights ? 1.1 : 0.9, 0.7, 2); L.position.set(x,4.3,z); L.target.position.set(x,0,z);
      if(i===0 && Q.shadowsEnv){ L.castShadow = true; L.shadow.mapSize.set(Q.shadow/2,Q.shadow/2); L.shadow.camera.far = 8; L.shadow.camera.layers.enableAll(); }
      S.add(L, L.target); this.canopyLights.push(L); });
    // street lamp light
    this.streetLight = new THREE.PointLight(0xffd9a0, 34, 18, 2); this.streetLight.position.set(-9,4.0,21.4); S.add(this.streetLight);
    // spill of interior light through the windows onto the forecourt
    if(!Q.minLights){ const spill = new THREE.RectAreaLight(0xe8efe0, 2.2, 18, 1.6); spill.position.set(0.5,1.5,3.2); spill.lookAt(0.5,0.6,8); S.add(spill); }
  }

  /* ---------- HOLLOW CREEK: distant town, ridges, light shafts (no asset loads) ---------- */
  buildTown(){
    const S = this.scene, T = THREE, G = this.town = new T.Group(); G.name = 'town-backdrop';
    // deterministic pseudo-random
    let sd = 1234567; const rnd = ()=>{ sd = (sd*1664525 + 1013904223) >>> 0; return sd/4294967296; };
    const ridge = (z, col, base, amp, seedOff, w=260)=>{
      const sh = new T.Shape(); sh.moveTo(-w/2, 0);
      const N = 48; for(let i=0;i<=N;i++){ const x = -w/2 + w*i/N; const h = base + amp*(0.5+0.5*Math.sin(i*0.55+seedOff)) + amp*0.4*Math.sin(i*1.7+seedOff*2); sh.lineTo(x, h); }
      sh.lineTo(w/2, 0); sh.closePath();
      const m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({color:col, fog:false})); m.position.set(0,-2,z); G.add(m); return m; };
    ridge(-150, 0x131a23, 6, 14, 1.3); ridge(-105, 0x0d131a, 3, 9, 4.1);
    // church steeple silhouette on the near ridge
    const stp = new T.Mesh(new T.ConeGeometry(1.3, 7, 4), new T.MeshBasicMaterial({color:0x0a0f15, fog:false})); stp.position.set(-30,13,-104); G.add(stp);
    const nav = new T.Mesh(new T.BoxGeometry(7,5,2), stp.material); nav.position.set(-30,8.5,-104); G.add(nav);
    // glow sprite texture
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.25,'rgba(255,255,255,0.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0,0,64,64);
    const tex = new T.CanvasTexture(c);
    const pts = (n, col, size, place)=>{ const pos = new Float32Array(n*3); for(let i=0;i<n;i++){ const p = place(i); pos.set(p, i*3); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos,3));
      const pm = new T.Points(geo, new T.PointsMaterial({map:tex, color:col, size, sizeAttenuation:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending, fog:false})); G.add(pm); return pm; };
    // warm porch/window lights across both ridges (z -100 near ridge, -148 far ridge)
    pts(34, 0xffc27a, 3.2, ()=>{ const x = -85 + rnd()*170; return [x, 2 + rnd()*7, -102 - rnd()*4]; });
    pts(26, 0xffd9a0, 3.8, ()=>{ const x = -110 + rnd()*220; return [x, 4 + rnd()*13, -146 - rnd()*4]; });
    // haint-blue windows (two) and a row of street lights along the main road
    pts(4, 0xa8f0e4, 3.6, (i)=>[ -52 + i*17 + rnd()*3, 3.5 + rnd()*3, -101 ]);
    pts(10, 0xffe2b0, 5.5, (i)=>[ -60 + i*14, 7.5, -96 ]);
    this.townPts = G.children.filter(o=>o.isPoints);
    G.traverse(n => { n.frustumCulled = false; });
    S.add(G);
    // fog sheet drifting low over the lot (alpha plane) and canopy / pole-sign light shafts
    const sheetTex = new T.CanvasTexture((()=>{ const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); const id = x.createImageData(128,128);
      for(let i=0;i<128*128;i++){ const v = 140 + rnd()*115; id.data[i*4]=v; id.data[i*4+1]=v; id.data[i*4+2]=v; id.data[i*4+3]=255*(0.15+0.85*rnd()); } x.putImageData(id,0,0); x.filter='blur(4px)'; x.drawImage(cv,0,0); return cv; })());
    sheetTex.wrapS = sheetTex.wrapT = T.RepeatWrapping; sheetTex.repeat.set(5,5);
    this.fogSheet = new T.Mesh(new T.PlaneGeometry(120,120).rotateX(-Math.PI/2), new T.MeshBasicMaterial({map:sheetTex, color:0x6a7a8c, transparent:true, opacity:0.10, depthWrite:false}));
    this.fogSheet.position.set(0,0.5,10); this.fogSheet.renderOrder = 2; S.add(this.fogSheet);
    const shaftMat = new T.MeshBasicMaterial({color:0xf4f6e8, transparent:true, opacity:0.016, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide, fog:false});
    [[0,12.2],[-7,12.2],[7,12.2]].forEach(([x,z])=>{ const cn = new T.Mesh(new T.CylinderGeometry(2.0,4.2,4.2,20,1,true), shaftMat); cn.position.set(x,2.2,z); cn.renderOrder = 3; S.add(cn); });
    const sh2 = new T.Mesh(new T.ConeGeometry(5.5,12,20,1,true).translate(0,-6,0), shaftMat.clone()); sh2.material.opacity = 0.01; sh2.position.set(12.8,11,20.2); S.add(sh2);
  }

  buildRain(){
    const Q = this.Q, n = Q.rain, pos = new Float32Array(n*6), seeds = new Float32Array(n*2), offs = new Float32Array(n*2);
    for(let i=0;i<n;i++){
      let x,z; do { x = (Math.random()-0.5)*50; z = 3.6 + Math.random()*32; } while(x>-11.2 && x<11.2 && z>6.6 && z<17.4);
      const y = Math.random()*14; pos.set([x,y,z, x-0.02,y,z], i*6); seeds[i*2]=seeds[i*2+1]=Math.random(); offs[i*2+1]=0.35;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos,3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds,1)); g.setAttribute('off', new THREE.BufferAttribute(offs,1));
    this.rainMat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uTime:{value:0}, uAlpha:{value:0.38} },
      vertexShader:`attribute float seed; attribute float off; uniform float uTime; varying float vA; void main(){ vec3 p = position; float fall = mod(p.y - uTime*(9.0+seed*3.0), 14.0); p.y = fall - off; vA = 0.5+0.5*seed; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader:`uniform float uAlpha; varying float vA; void main(){ gl_FragColor = vec4(0.72,0.78,0.85, uAlpha*vA); }` });
    // keep each segment's 2 verts together: offset the bottom vertex by its length inside the shader via position difference (approx: both fall at same rate)
    this.rain = new THREE.LineSegments(g, this.rainMat); this.rain.frustumCulled = false; this.scene.add(this.rain);
    // splash sprites on the ground (cheap): small points that blink
    const sp = new Float32Array(600*3); for(let i=0;i<600;i++){ let x,z; do{ x=(Math.random()-0.5)*40; z=3.6+Math.random()*28; } while(x>-11.2&&x<11.2&&z>6.6&&z<17.4); sp.set([x,0.02,z],i*3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp,3));
    this.splashMat = new THREE.PointsMaterial({color:0xaabbcc, size:0.05, transparent:true, opacity:0.5, depthWrite:false});
    this.splash = new THREE.Points(sg, this.splashMat); this.scene.add(this.splash);
  }

  buildCCTV(){
    // four real security cameras; each renders the scene into a render target
    const Q = this.Q, [w,h] = Q.cctv;
    const defs = [
      {id:'store', label:'CAM 2 STORE', pos:[-0.4,2.85,2.6], look:[-5.2,0.9,0.4], fov:66},
      {id:'pumps', label:'CAM 1 PUMPS', pos:[10.6,4.3,16.8], look:[0,0.4,12.2], fov:64},
      {id:'lot',   label:'CAM 3 LOT',   pos:[-10.8,2.95,3.6], look:[-8,0.2,16], fov:68},
      {id:'back',  label:'CAM 4 BACK',  pos:[-1.3,2.7,-6.9], look:[-4.5,0.8,-9.5], fov:74}
    ];
    const housing = this.flat(0xd8d8d0,0.5,0.4);
    this.cams = defs.map(d=>{
      const cam = new THREE.PerspectiveCamera(d.fov, 4/3, 0.1, 60); cam.position.set(...d.pos); cam.lookAt(...d.look);
      cam.layers.disableAll(); cam.layers.enable(LAYER.ENV); cam.layers.enable(LAYER.CCTV);
      const rt = new THREE.WebGLRenderTarget(w, h, {type:THREE.HalfFloatType}); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.12,0.1,0.26), housing); body.position.copy(cam.position); body.quaternion.copy(cam.quaternion); this.scene.add(body); d.housing = [body];
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.012,6,6), new THREE.MeshBasicMaterial({color:0xff2020})); led.position.copy(cam.position).add(new THREE.Vector3(0,0.06,0)); this.scene.add(led); d.housing.push(led);
      return Object.assign({cam, rt}, d);
    });
  }

  buildMirrors(){
    const Q = this.Q, S = this.scene;
    const mk = (geo, pos, look, res)=>{
      const m = new Reflector(geo, {textureWidth:res, textureHeight:res, color:0x9aa0a0, clipBias:0.003});
      const orig = m.getReflectionCamera ? m.getReflectionCamera.bind(m) : null;
      if(orig) m.getReflectionCamera = (cam)=>{ const rc = orig(cam); rc.layers.disableAll(); rc.layers.enable(LAYER.ENV); rc.layers.enable(LAYER.MIRROR); return rc; };
      m.position.set(...pos); m.lookAt(...look); S.add(m); this.mirrors.push(m); return m;
    };
    // convex shoplift mirror high in the front corner, angled at the counter
    this.shopMirror = mk(new THREE.CircleGeometry(0.45, 40), [-2.4,2.45,2.75], [-5.2,1.2,-1.05], Q.mirror);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46,0.03,8,40), this.flat(0x1a1a1a,0.4,0.6)); ring.position.copy(this.shopMirror.position); ring.quaternion.copy(this.shopMirror.quaternion); S.add(ring);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.4,6), this.flat(0x333333,0.4,0.8)); arm.position.set(-2.4,2.8,2.85); arm.rotation.x=0.9; S.add(arm);
    if(Q.mirrors > 1) this.bathMirror = mk(new THREE.PlaneGeometry(0.42,0.6), [6.6,1.55,-11.28], [6.6,1.55,0], Q.mirror/2);
  }

  propPromises(){
    const P = (...a)=>this.place(...a).catch(e=>{ console.warn('prop', a[0], e); return null; });
    const out = [], S = this.scene;
    // ---- counter: register at Jamal's (-3.10, -0.15), radio, stool, clock ----
    out.push(P('CashRegister_01', -3.12,1.0,-0.2, Math.PI*0.82, 0.9, {cast:true}).then(o=>{ if(o) this.register=o; }));
    this.regDisplayParts = [];
    out.push(P('boombox', -8.1,1.0,-0.15, Math.PI*0.85, 0.45).then(o=>{ if(o) this.radio=o; }));
    out.push(P('metal_stool_01', -6.4,0,-1.75, 0, 1));  // behind the counter: walk-through on purpose (no collider)
    out.push(P('wall_clock', -9.37,2.45,-0.9, Math.PI/2, 1.2).then(o=>{ if(o) this.clock=o; }));
    // register display (amber VFD readout above the register; scrolls LOW/OUT, see inventory.js)
    { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.0625), new THREE.MeshBasicMaterial({map:t, toneMapped:false})); m.position.set(-3.55,1.42,-0.42); m.rotation.y = Math.PI*0.92; S.add(m);
      this.box(S, 0.56,0.1,0.05, this.flat(0x120a03,0.6), -3.55,1.42,-0.39).rotation.y = Math.PI*0.92;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.4,6), this.flat(0x333333,0.4,0.6)); pole.position.set(-3.55,1.2,-0.39); S.add(pole);
      this.regDisplay = {canvas:c, tex:t, mesh:m}; }
    // CRT monitor bank on the west-wall shelf behind the counter
    this.block(S, -9.4,-8.85, 1.08,1.12, -2.45,-1.15, this.flat(0x3a2414), {collide:false});
    this.block(S, -9.4,-8.85, 1.58,1.62, -2.45,-1.15, this.flat(0x3a2414), {collide:false});
    this.crtScreens = [];
    [[-1.5,1.12],[-2.1,1.12],[-1.5,1.62],[-2.1,1.62]].forEach(([z,y],i)=>{
      out.push(P('Television_01', -9.15, y, z, Math.PI/2, 0.78).then(o=>{ (this.tvs ||= [])[i] = o;
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32,0.25), new THREE.MeshBasicMaterial({color:0x223322}));
        scr.position.set(-9.15+0.21*0.78+0.005, y+0.24*0.78, z); scr.rotation.y = Math.PI/2; scr.layers.set(LAYER.MAIN); S.add(scr); this.crtScreens[i] = scr; }));
    });
    // wall phone (procedural rotary) on the west wall, clerk side
    const ph = new THREE.Group(); ph.position.set(-9.38,1.45,-0.75); ph.rotation.y = Math.PI/2; S.add(ph);
    const beige = this.flat(0xd9c9a0,0.35,0.05);
    this.box(ph, 0.2,0.28,0.09, beige, 0,0,0.045); const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.02,24).rotateX(Math.PI/2), this.flat(0xf0ead8,0.3)); dial.position.set(0,-0.03,0.1); ph.add(dial);
    const hand = new THREE.Mesh(new THREE.CapsuleGeometry(0.03,0.2,4,8), beige); hand.position.set(-0.07,0.02,0.11); ph.add(hand);
    const cordC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.07,-0.12,0.11), new THREE.Vector3(-0.05,-0.35,0.13), new THREE.Vector3(0.02,-0.4,0.1), new THREE.Vector3(0.05,-0.12,0.08)]);
    ph.add(new THREE.Mesh(new THREE.TubeGeometry(cordC,20,0.008,5), this.flat(0xd9c9a0)));
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.1), new THREE.MeshStandardMaterial({map:this.sign('SHERIFF (606) 555-0144',256,64,'#f6edd4','#c8372d','bold 22px Courier New')})); note.position.set(0,0.22,0.01); ph.add(note);
    this.phone = ph;
    // light switch bank (Aaliyah): four toggles on the east end of the back cabinet, facing the clerk
    { const sb = new THREE.Group(); sb.position.set(-3.85,1.35,-2.78); S.add(sb);
      this.box(sb, 0.42,0.16,0.02, this.flat(0xd9c9a0,0.4), 0,0,0);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.42,0.06), new THREE.MeshStandardMaterial({map:this.sign('SALES · CANOPY · SIGN · BACK',512,72,'#efe3c8','#2b1e12','bold 30px "Courier New", monospace')})); lbl.position.set(0,0.12,0.012); sb.add(lbl);
      this.switches = [-0.15,-0.05,0.05,0.15].map(x=>{ const t = this.box(sb, 0.025,0.05,0.025, this.flat(0xefe3c8,0.3), x,0,0.02); t.rotation.x = -0.4; return t; });
      this.switchBank = sb; }
    this.lights = {sales:true, canopy:true, sign:true, back:true};
    // ---- sales floor extras ----
    out.push(P('WetFloorSign_01', 2.75,0,-8.3, 0.6, 1).then(o=>{ if(!o) return; this.wetSign = o; this.wetSignHome = o.position.clone(); }));
    out.push(P('metal_trash_can', 0.35,0,2.5, 0, 0.9, {solid:true}) .then(o=>{ if(o) this.trashCan=o; }));
    out.push(P('metal_trash_can', 3.3,0,3.75, 0, 1, {solid:true}));
    out.push(P('k_freezer', -7.6,0,-5.6, 0, 2.2, {cast:true, solid:true}).then(o=>{ this.freezer = o; }));
    out.push(P('k_shelf-bags', -5.8,0,-5.95, 0, 2.0, {cast:true, solid:true}));
    out.push(P('utility_box_01', 10.75,0,-3, -Math.PI/2, 1, {solid:true}));
    out.push(P('street_lamp_01', -9,0,21.6, 0, 1.15)); this.colliders.push({x0:-9.2,x1:-8.8,z0:21.4,z1:21.8});
    const seat = (o, y) => { if(!o) return; o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o); if(isFinite(bb.min.y)) o.position.y += y - bb.min.y; };
    out.push(P('metal_jerrycan', -7.15,0.3,12.4, 1.2, 0.9).then(o => seat(o, 0.175)));
    out.push(P('small_oil_can_01', 7.15,0.3,12.05, 0.3, 1).then(o => seat(o, 0.175)));
    // ---- stock room (x -9.3..-1.0, z -11.3..-6.5): case racks along the back wall, the rear exit between them ----
    this.caseRacks = [[-8.0,-10.85],[-6.4,-10.85],[-2.6,-10.85]];
    this.caseRacks.forEach(([x,z])=> out.push(P('worn_metal_rack', x,0,z, 0, 1, {cast:true, solid:true})));
    [[-8.3,0.42,-10.8,0.1,0.7],[-7.7,0.42,-10.75,-0.2,0.7],[-6.6,0.42,-10.8,0.3,0.7],[-6.1,1.1,-10.75,0,0.6],[-8.0,1.1,-10.8,0.15,0.6],[-2.9,0.42,-10.8,0.2,0.7],[-2.3,1.1,-10.8,-0.1,0.6]].forEach(([x,y,z,r,sc])=> out.push(P('cardboard_box_01', x,y,z, r, sc)));
    out.push(P('worn_metal_rack', -9.0,0,-8.3, Math.PI/2, 1, {cast:true, solid:true}));
    out.push(P('cardboard_box_01', -2.0,0,-7.2, 0.4, 1, {solid:true})); out.push(P('plastic_crate_01', -2.0,0,-8.2, 0.1, 1, {solid:true})); out.push(P('plastic_crate_01', -2.0,0.33,-8.2, 0.3, 1));
    out.push(P('k_hand-truck', -3.0,0,-7.1, 0.6, 2.0, {solid:true}));
    out.push(P('metal_jerrycan', -1.5,0,-10.9, 0.5, 1, {solid:true}));
    const caseSign = new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.2), new THREE.MeshStandardMaterial({map:this.sign('CASES → SHELVES',256,64,'#efe3c8','#2b1e12','bold 28px "Courier New", monospace')}));
    caseSign.position.set(-6.4,2.1,-11.28); S.add(caseSign);
    // overflow cage: pallets of cases (the 01:00 delivery lands here in phase 2)
    const pal = new THREE.Group(); pal.position.set(9.0,0,-9.8); S.add(pal); const palW = this.pbr('dark_paneled_wood',{color:0x9a7a50});
    [-0.45,0,0.45].forEach(dz=> this.box(pal, 1.2,0.04,0.12, palW, 0,0.13,dz)); [-0.5,0,0.5].forEach(dx=> this.box(pal, 0.1,0.11,1.0, palW, dx,0.055,0));
    this.stockPallet = pal; this.colliders.push({x0:8.4,x1:9.6,z0:-10.3,z1:-9.3});
    [[-0.3,0.15,-0.25,0.1],[0.3,0.15,-0.25,-0.1],[-0.3,0.15,0.25,0.2],[0.3,0.15,0.25,0],[0,0.6,0,0.4]].forEach(([x,y,z,r])=> out.push(P('cardboard_box_01', 9.0+x, y, -9.8+z, r, 0.85)));
    out.push(P('k_hand-truck', 8.2,0,-7.4, -0.4, 2.0, {solid:true}));
    // ---- mop / utility room: bucket, mop on a hook, bleach shelf; breaker on the +X wall (4.1, -7.5) ----
    out.push(P('power_box_01', 4.28,1.55,-7.5, -Math.PI/2, 1.4).then(o=>{ if(o) this.breaker=o; }));
    out.push(P('bleach_bottle', 3.3,1.23,-8.25, 0, 1)); out.push(P('multi_cleaner_bottle', 3.65,1.23,-8.25, 0.4, 1)); out.push(P('bleach_bottle', 4.0,1.23,-8.2, 0.2, 1));
    const bucket = new THREE.Group(); bucket.position.set(1.9,0,-8.1); S.add(bucket);
    const yel = this.flat(0xe8c23d,0.5,0.05); const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.18,0.32,16,1,true), yel); bk.position.y = 0.2; bk.material.side = THREE.DoubleSide; bucket.add(bk);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.2,16).rotateX(-Math.PI/2), this.flat(0x4a4234,0.1,0.1)); water.position.y = 0.3; bucket.add(water);
    [-0.2,0.2].forEach(dx=>{ const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,10).rotateZ(Math.PI/2), this.flat(0x1a1a1a)); w.position.set(dx,0.035,0.12); bucket.add(w); });
    this.colliders.push({x0:1.65,x1:2.15,z0:-8.35,z1:-7.85}); this.mopBucket = bucket;
    const mop = new THREE.Group(); const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,1.4,8), this.pbr('dark_paneled_wood',{color:0xc8a070})); handle.position.y = 0.75; mop.add(handle);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.15,0.16,10), this.flat(0xd8d0b8,0.95,0)); head.position.y = 0.08; mop.add(head);
    mop.position.set(2.5,0,-8.33); mop.rotation.x = -0.1; S.add(mop); this.mop = mop; this.mopHome = mop.position.clone(); this.mopHomeRot = mop.rotation.clone();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.03,0.006,6,12), this.flat(0x888880,0.4,0.8)); hook.position.set(2.5,1.4,-8.38); S.add(hook);
    out.push(P('ornate_mirror_01', 6.6,1.6,-11.3, 0, 1.25));
    return out;
  }

  /* ---------- per-frame ---------- */
  update(dt, t, ctx){
    this.time = t;
    if(this.detail && this.detail.moths) this.detail.moths.material.uniforms.uTime.value = t;
    if(this.fogSheet){ this.fogSheet.material.map.offset.set(t*0.004, t*0.0025); }
    // rain
    const rainy = this.weather==='rain';
    this.rain.visible = rainy; this.splash.visible = rainy;
    if(rainy){ this.rainMat.uniforms.uTime.value = t; this.splashMat.opacity = 0.25 + Math.random()*0.35; }
    this.wetMats.forEach(m=> m.roughness = rainy ? (m===this.wetMats[1]?0.28:0.42) : 0.85);
    // flicker: calm ~92% of the time, two short dips on a 7 s cycle (Jamal's LIGHTING.md); one dying tube out of phase
    const fx = ctx.fxOn !== false;
    const ff = (u)=>{ u = u % 7; if(u>6.44&&u<6.51) return 0.4; if(u>6.65&&u<6.72) return 0.55; return 1; };
    let f = fx ? ff(t) : 1, fd = fx ? (0.55 + 0.45*ff(t*1.3 + 2)) : 1;
    if(ctx.flickerT > 0 && fx){ const r = Math.random(); f = r<0.5 ? 0.15 : 0.85; fd = f*0.8; }
    if(!this.power){ f = 0; fd = 0; }
    this.flicker = f;
    this.rects.forEach(L=>{ L.intensity = (L.userData.base||4) * (L.userData.dying ? fd : f); });
    this.spotA.intensity = 9*f; this.spotB.intensity = 5*f;
    this.flickerables.forEach(o=>{
      if(o.kind==='tube') o.mat.emissiveIntensity = o.base*(o.dying ? fd : f);
      else if(o.kind==='neon'){ o.mat.emissiveIntensity = o.base*(fx ? neonFlicker(t) : 1); }
      else if(o.kind==='dying-sodium'){ o.mat.emissiveIntensity = o.base*(fx ? (0.85 + 0.15*Math.sin(t*2.3) - (Math.sin(t*0.37)>0.97 ? 0.5 : 0)) : 1); }
      else if(o.kind==='static'){ }
      else if(ctx.signFlick && fx) o.mat.emissiveIntensity = o.base*(Math.random()<0.05?0.2:1); });
    this.crtLight.intensity = this.power ? 0.5 : 0;
    // light switch bank behind the counter (Aaliyah): SALES / CANOPY / SIGN / BACK
    const Ls = this.lights || {sales:true, canopy:true, sign:true, back:true}, bk = this.power && Ls.back ? 1 : 0;
    this.backBulb.intensity = 3.8*bk; this.stockBulb.intensity = 3.8*bk; if(this.hallBulb) this.hallBulb.intensity = 3.8*bk; this.closetBulbMat.emissiveIntensity = 3*bk; this.bathBulb.intensity = 3.8*bk*(fx?0.85+Math.random()*0.15:1);
    if(!Ls.sales){ this.rects.forEach(L=>L.intensity = 0); this.spotA.intensity = 0; this.spotB.intensity = 0; this.flickerables.forEach(o=>{ if(o.kind==='tube') o.mat.emissiveIntensity = 0; }); }
    this.canopyLights.forEach(L=>{ if(L.userData.base === undefined) L.userData.base = L.intensity; L.intensity = Ls.canopy ? L.userData.base : 0; });
    if(this.canopyPanels) this.canopyPanels.forEach(m=>{ if(!Ls.canopy) m.emissiveIntensity = 0; else if(m.emissiveIntensity === 0) m.emissiveIntensity = 3.0; });
    if(!Ls.sign){ [this.neonMat, this.fasciaMat, ...(this.poleSignMats||[])].forEach(m=>{ if(m) m.emissiveIntensity = 0; }); }
    if(this.neonLight) this.neonLight.intensity = Ls.sign ? 7 : 0;
    if(this.switches){ ['sales','canopy','sign','back'].forEach((k,i)=>{ this.switches[i].rotation.x = Ls[k] ? -0.4 : 0.4; }); }
    // FIX PASS (Dec 20, 2026): horror darkness. Outdoors the night fill is cut so practical lights (canopy, windows, signs) carry the scene;
    // when the sales lights are off or the power is out the store drops to deep darkness lit only by cool spill and the flashlight.
    {
      const salesOn = this.power && Ls.sales;
      const want = salesOn ? 1 : 0;
      this._dark = this._dark === undefined ? 1 - want : this._dark + ((1 - want) - this._dark) * Math.min(1, dt * 3.5);
      const dk = this._dark;
      if(this.hemi){ if(this._hemiBase === undefined || this._hemiSeen !== this.hemi.intensity){ this._hemiBase = this.hemi.intensity; } 
        // night fill: ~55% of the old hemisphere so unlit ground falls to near-black
        this.hemi.intensity = this._hemiBase * 0.55 * (1 - 0.86 * dk);
        this._hemiSeen = this.hemi.intensity; }
      const sc = this.scene;
      if(sc.environmentIntensity !== undefined){ if(this._envSeen !== sc.environmentIntensity) this._envBase = sc.environmentIntensity; sc.environmentIntensity = this._envBase * 0.6 * (1 - 0.85 * dk); this._envSeen = sc.environmentIntensity; }
      if(this.faceFill){ this.faceFill.intensity = 3.0 * (salesOn ? f : 0.03); }
    }
    // doors: open when any agent within 1.4m on the approach line
    this.doors.forEach(d=>{
      let near = false; for(const p of ctx.agents){ if(d.ax==='z' ? (Math.abs(p.z - d.cz) < 0.9 && Math.abs(p.x - d.cx) < 1.4) : (Math.abs(p.x - d.cx) < 0.9 && Math.abs(p.z - d.cz) < 1.4)) near = true; }
      if(d.hold) near = true;                                   // cine scripts (backroomEscape) keep doors open for a runner
      if(d.kind==='front' && this.frontLocked && !d.hold) near = false;   // p2 survival lock-in
      d.target = near ? 1 : 0; d.open += (d.target - d.open) * Math.min(1, dt*6);
      d.pivot.rotation.y = d.base + d.dir * d.open * 1.35;
    });
  }
}
