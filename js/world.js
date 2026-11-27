// GRAVE SHIFT 3D — world: station interior, forecourt, road, lights, rain, props, CCTV rigs.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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
    const packs = await this.propPack; let sc = null; for(const g of packs){ sc = sc || g.scenes.find(x=>x.name===name); }
    if(!sc) throw new Error('missing prop '+name);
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
    S.background = new THREE.Color(0x05070a);
    S.fog = new THREE.FogExp2(0x0d0b08, Q.fog);
    // environment (night HDRI) for reflections on wet asphalt / glass
    new HDRLoader(this.manager).load('assets/env/moonless_golf_1k.hdr', (hdr)=>{
      const pm = new THREE.PMREMGenerator(this.r); const env = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
      S.environment = env; S.environmentIntensity = 0.35;
    });
    S.add(new THREE.HemisphereLight(0x1a2420, 0x2a1a0e, 0.09));     // a touch more cool #d8e8c8-ish bounce so the ceiling reads
    // face fill over the customer spot: the troffer above the counter, read as soft bounce so faces hold at 1.9 m (pass 3)
    const faceFill = new THREE.PointLight(0xd8e8c8, 1.5, 3.4, 2); faceFill.position.set(-3.8, 2.5, 0.2); S.add(faceFill); this.faceFill = faceFill;

    this.buildInterior(); this.buildExterior(); this.buildLights(); this.buildRain(); this.buildCCTV(); this.buildMirrors();
    await Promise.all(this.propPromises());
    return this;
  }

  buildInterior(){
    const S = this.scene, Q = this.Q;
    const panel = this.pbr('dark_paneled_wood', {color:0xb08560}), plaster = this.pbr('painted_plaster_wall', {color:0xd9b46a, metal:0});
    const plasterGrey = this.pbr('plastered_wall', {color:0xb8b0a0, metal:0}), tiles = this.pbr('long_white_tiles', {color:0xdde4d8});
    const exterior = this.pbr('brushed_concrete', {color:0xd8cdb8, metal:0});
    const floorM = this.pbr('old_linoleum_flooring_01', {rough:0.85});
    const ceilM = this.pbr('ceiling_interior', {color:0xd8d4c0, metal:0});
    this.mats = {panel, plaster, exterior, floorM};
    // floor + ceiling (store + back rooms)
    // overhaul P1: the sales floor runs x -6..13 (19 x 8 m, was 12 x 8); stock room x 6..11 and mop closet x 11..13 behind it
    const FW = 19, FX = 3.5;
    const floorG = new THREE.PlaneGeometry(FW, 11); floorG.rotateX(-Math.PI/2);
    const uv = floorG.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, uv.getX(i)*FW/1.6, uv.getY(i)*11/1.6);
    const floor = new THREE.Mesh(floorG, floorM); floor.position.set(FX,0,-2.5); floor.receiveShadow = true; S.add(floor); this.floorMesh = floor;
    const ceil = new THREE.Mesh(floorG.clone(), ceilM); ceil.rotation.x = Math.PI; ceil.position.set(FX,3.0,-2.5); S.add(ceil);
    const backFloor = new THREE.Mesh(new THREE.PlaneGeometry(FW,3).rotateX(-Math.PI/2), this.pbr('concrete_floor_worn_001',{metal:0})); backFloor.position.set(FX,0.002,-6.5); backFloor.receiveShadow=true; S.add(backFloor);

    // walls: lower paneling (0-1.2) + upper plaster (1.2-3.0) on the inside; exterior concrete outside
    const wall = (x0,x1,z0,z1, yA=0, yB=3.0, inner='store')=>{
      const lowM = inner==='store'?panel: inner==='bath'?tiles: plasterGrey, upM = inner==='store'?plaster: inner==='bath'?tiles: plasterGrey;
      if(yA < 1.2){ this.block(S, x0,x1, yA, Math.min(1.2,yB), z0,z1, lowM, {s:1.2, cast:true}); }
      if(yB > 1.2){ this.block(S, x0,x1, Math.max(1.2,yA), yB, z0,z1, upM, {s:2, collide: yA<1.2 ? false : yA<1.6, cast:true}); }
    };
    const T = 0.2;
    // front wall z=3 with door gap 2.4..3.6 and windows (sill .8, head 2.3)
    const winX = [[-5.75,-3.95],[-3.65,-1.85],[-1.55,0.25],[0.55,2.15],[3.95,5.75],[6.25,8.05],[8.35,10.15],[10.45,12.25]];
    let cx = -6;
    const posts = []; winX.forEach(([a,b])=>{ posts.push([cx,a]); cx=b; }); posts.push([cx,13]);
    posts.forEach(([a,b])=>{ if(b-a<0.01) return; if(a<3.6 && b>2.4){ if(a<2.4) wall(a,2.4,3-T/2,3+T/2); if(b>3.6) wall(3.6,b,3-T/2,3+T/2); } else wall(a,b,3-T/2,3+T/2); });
    winX.forEach(([a,b])=>{ wall(a,b,3-T/2,3+T/2,0,0.8); wall(a,b,3-T/2,3+T/2,2.3,3.0); this.colliders.push({x0:a,x1:b,z0:3-T/2,z1:3+T/2}); });
    wall(2.4,3.6,3-T/2,3+T/2,2.25,3.0);
    // window glass
    const glassM = new THREE.MeshStandardMaterial({color:0x8fa3a8, roughness:0.05, metalness:0.0, transparent:true, opacity:0.18, envMapIntensity:1.2, depthWrite:false});
    this.glassM = glassM;
    winX.forEach(([a,b])=>{ const g = new THREE.Mesh(new THREE.PlaneGeometry(b-a, 1.5), glassM); g.position.set((a+b)/2, 1.55, 3); g.renderOrder = 2; S.add(g);
      // window frame trim
      this.box(S, b-a, 0.05, 0.25, this.flat(0x3a2414,0.6), (a+b)/2, 0.82, 3); this.box(S, b-a, 0.05, 0.25, this.flat(0x3a2414,0.6), (a+b)/2, 2.28, 3); });
    // side + back walls
    wall(-6-T/2,-6+T/2,-8,3); wall(13-T/2,13+T/2,-8,3);
    wall(-6,-1.6,-5-T/2,-5+T/2); wall(-0.6,2.6,-5-T/2,-5+T/2); wall(3.5,7.0,-5-T/2,-5+T/2); wall(8.2,11.6,-5-T/2,-5+T/2); wall(12.5,13,-5-T/2,-5+T/2);
    wall(-1.6,-0.6,-5-T/2,-5+T/2,2.2,3.0); wall(2.6,3.5,-5-T/2,-5+T/2,2.2,3.0); wall(7.0,8.2,-5-T/2,-5+T/2,2.2,3.0); wall(11.6,12.5,-5-T/2,-5+T/2,2.2,3.0);
    wall(-6,13,-8-T/2,-8+T/2,0,3,'back');
    wall(6-T/2,6+T/2,-8,-5,0,3,'back'); wall(11-T/2,11+T/2,-8,-5,0,3,'back');   // stock room | mop closet
    wall(0.9-T/2,0.9+T/2,-8,-5,0,3,'back'); wall(4.4-T/2,4.4+T/2,-8,-5,0,3,'bath');
    // bathroom tiles interior (thin overlay on back wall)
    this.block(S, 0.95,4.35, 0,2.4, -7.98,-7.9, tiles, {collide:false});
    // exterior skin + roof + fascia
    const roofM = this.pbr('corrugated_iron', {color:0x6b6050, rough:0.8});
    this.block(S, -6.4,13.4, 3.0,3.3, -8.4,3.5, roofM, {collide:false});
    this.block(S, -6.4,13.4, 2.85,3.75, 3.1,3.5, this.flat(0xe9dcc0,0.6), {collide:false});
    const fascia = new THREE.Mesh(new THREE.PlaneGeometry(9,0.75), new THREE.MeshStandardMaterial({map:this.sign('GAS-N-GO  ★  24 HRS',1024,96,'#e9dcc0','#c8372d'), emissive:0xffffff, emissiveIntensity:0.9,
      emissiveMap:this.sign('GAS-N-GO  ★  24 HRS',1024,96,'#000','#ff5a40')}));
    fascia.position.set(1.0,3.3,3.51); S.add(fascia); this.fasciaMat = fascia.material; this.flickerables.push({mat:fascia.material, base:0.9, kind:'sign'});
    this.block(S,-6.4,13.4,2.82,2.88,3.1,3.52,this.flat(0xc8641f,0.5),{collide:false});
    // outside walls skin (exterior faces)
    this.block(S,-6.25,-6.1,0,3,-8.2,3.1,exterior,{s:2,collide:false}); this.block(S,13.1,13.25,0,3,-8.2,3.1,exterior,{s:2,collide:false});
    this.block(S,-6.25,13.25,0,3,-8.25,-8.1,exterior,{s:2,collide:false});

    // ---- front door (glass, swings out) ----
    this.makeDoor(S, 2.4, 3.6, 3.0, 'front');
    this.makeDoor(S, -1.6, -0.6, -5.0, 'back');
    this.makeDoor(S, 2.6, 3.5, -5.0, 'bath');
    this.makeDoor(S, 7.0, 8.2, -5.0, 'stock');
    this.makeDoor(S, 11.6, 12.5, -5.0, 'closet');

    // ---- counter ----
    const counterFront = this.pbr('dark_paneled_wood', {color:0x8a5a35});
    const lam = this.p3('counter-laminate', 4.2, 0.85);
    const topM = lam ? new THREE.MeshStandardMaterial({map:lam, color:0xffffff, roughness:0.46, metalness:0}) : this.flat(0xc99a2e, 0.46, 0);
    this.block(S, -5.9,-1.7, 0,0.96, -0.45,0.3, counterFront, {cast:true, s:1});
    this.block(S, -5.95,-1.65, 0.96,1.0, -0.5,0.35, topM, {collide:false, cast:true});
    this.decal(S, 'counter-wear-decal', 4.2, 0.85, -3.8, 1.0015, -0.075, {rx:-Math.PI/2, rough:0.5});
    const nose = this.flat(0x6b4423, 0.5, 0); this.block(S, -5.95,-1.65, 0.955,1.0, 0.35,0.38, nose, {collide:false});
    this.block(S, -2.3,-1.7, 0,0.96, -2.6,-1.2, counterFront, {cast:true});
    this.block(S, -2.35,-1.65, 0.96,1.0, -2.65,-1.15, topM, {collide:false});
    this.block(S, -5.9,-5.88, 0,0.96, -0.45,0.3, this.flat(0x2a1a0e), {collide:false});
    // rubber mat in front of counter
    this.block(S, -5.0,-2.5, 0.001,0.012, 0.35,1.3, this.flat(0x1a1714,0.95), {collide:false});
    // cigarette / back cabinet with packs
    this.block(S, -6,-2.3, 0,2.1, -2.95,-2.6, this.pbr('dark_paneled_wood',{color:0x6b4423}), {cast:true});
    const packColors = [0xc8372d,0xe9e4d8,0x2f6b3a,0xc99a2e,0x3c5a7a,0x8b2e1f,0xf0f0f0];
    const packGeo = new THREE.BoxGeometry(0.055,0.085,0.022);
    const packIM = new THREE.InstancedMesh(packGeo, this.flat(0xffffff,0.55), 5*64); const m4 = new THREE.Matrix4(), col = new THREE.Color(); let k = 0;
    for(let row=0; row<5; row++){
      const shelfY = 1.05 + row*0.2; this.block(S, -5.95,-2.35, shelfY-0.02, shelfY, -2.6,-2.45, this.flat(0x3a2414), {collide:false});
      for(let i=0;i<64;i++){ if(Math.random()<0.12) continue; const brand = packColors[Math.floor(Math.random()*packColors.length)];
        m4.makeRotationY((Math.random()-0.5)*0.15); m4.setPosition(-5.9+i*0.056, shelfY+0.045, -2.52 + (Math.random()-0.5)*0.02);
        packIM.setMatrixAt(k, m4); packIM.setColorAt(k, col.set(brand).multiplyScalar(0.55+Math.random()*0.3)); k++; }
    }
    packIM.count = k; S.add(packIM);
    // posters + calendar
    const poster = (txt, sub, x,y,z, ry, bg, fg)=>{ const t = this.canvasTex(256,360,(g,w,h)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.textAlign='center'; g.font='bold 54px Georgia'; g.fillText(txt,w/2,140); g.font='26px Georgia'; g.fillText(sub,w/2,200); g.strokeStyle=fg; g.lineWidth=6; g.strokeRect(12,12,w-24,h-24); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.7), new THREE.MeshStandardMaterial({map:t, roughness:0.8})); m.position.set(x,y,z); m.rotation.y = ry; S.add(m); };
    poster('NEHI','ice cold', 12.97,2.0,2.35,-Math.PI/2,'#c8641f','#efe3c8');
    poster('PEPSI','have a pepsi day', 9.4,1.95,-4.89,0,'#2f4a6a','#efe3c8');
    poster('OCT','1977', -5.97,1.95,-1.9,Math.PI/2,'#efe3c8','#c8372d');
    poster('NO SHIRT','no shoes · no service', -1.0,2.0,2.89,Math.PI,'#efe3c8','#2b1e12');
    poster('PRESTONE','winter is coming', 1.0,1.9,-4.89,0,'#2f4a6a','#e8c23d');
    // mop bucket corner + wet floor sign placed in props
    // ---- shelving (overhaul P1): four gondolas, an impulse endcap, a back-wall unit and a 4-door cooler bank.
    // World builds the fixtures; js/inventory.js puts real, countable goods on them.
    this.gondolas = [ {id:'A1', x0:-0.4, x1:3.6, z0:-1.95, z1:-1.25}, {id:'A2', x0:-0.4, x1:3.6, z0:-3.85, z1:-3.15},
                      {id:'B1', x0:5.4, x1:9.4, z0:-1.95, z1:-1.25},  {id:'B2', x0:5.4, x1:9.4, z0:-3.85, z1:-3.15},
                      {id:'E1', x0:6.0, x1:9.0, z0:0.25, z1:0.85, low:true} ];
    this.shelfBoards = [0.15,0.55,0.95,1.35];
    const gm = this.flat(0x6b6a60, 0.5, 0.6), boardM = this.flat(0x8a8778, 0.45, 0.5), stripM = this.flat(0xe9dcc0);
    this.gondolas.forEach(g=>{ const {x0,x1,z0,z1} = g, top = g.low ? 1.0 : 1.5, boards = g.low ? [0.15,0.55,0.95] : this.shelfBoards; g.boards = boards;
      this.block(S, x0,x1, 0,0.12, z0,z1, this.flat(0x2a2a26), {cast:true});
      this.block(S, x0,x1, 0.12,top, (z0+z1)/2-0.02,(z0+z1)/2+0.02, gm, {collide:false, cast:true});
      boards.forEach(y=> this.block(S, x0,x1, y,y+0.025, z0,z1, boardM, {collide:false}));
      this.block(S, x0-0.05,x0, 0,top, z0,z1, gm, {collide:false}); this.block(S, x1,x1+0.05, 0,top, z0,z1, gm, {collide:false});
      boards.forEach(y=>{ this.block(S,x0,x1,y+0.025,y+0.06,z1,z1+0.005,stripM,{collide:false}); this.block(S,x0,x1,y+0.025,y+0.06,z0-0.005,z0,stripM,{collide:false}); });
      // aisle number card on the end post
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.22), new THREE.MeshStandardMaterial({map:this.sign(g.id,128,84,'#2f4a6a','#efe3c8','bold 52px Georgia')})); card.position.set(x1+0.055, top+0.18, (z0+z1)/2); card.rotation.y = Math.PI/2; S.add(card);
      this.block(S, x1+0.03,x1+0.05, top, top+0.07, (z0+z1)/2-0.01,(z0+z1)/2+0.01, gm, {collide:false});
    });
    // back-wall unit (single sided, faces the store) between the stock-room and closet doors
    this.wallUnits = [ {id:'W1', x0:8.5, x1:11.3, z0:-4.88, z1:-4.48, face:1} ];
    this.wallUnits.forEach(g=>{ g.boards = [0.15,0.55,0.95,1.35]; this.block(S, g.x0,g.x1, 0,0.12, g.z0,g.z1, this.flat(0x2a2a26), {cast:true});
      this.block(S, g.x0,g.x1, 0.12,1.6, g.z0,g.z0+0.04, gm, {collide:false}); g.boards.forEach(y=>{ this.block(S, g.x0,g.x1, y,y+0.025, g.z0,g.z1, boardM, {collide:false}); this.block(S,g.x0,g.x1,y+0.025,y+0.06,g.z1,g.z1+0.005,stripM,{collide:false}); });
      [g.x0-0.04, g.x1].forEach(x=> this.block(S, x,x+0.04, 0,1.6, g.z0,g.z1, gm, {collide:false})); });
    // procedural 70s boxed goods (cereal, crackers, detergent): materials shared with the inventory
    const brands = [['TANG','#f08a1c','#fff'],['SALTINES','#e9dcc0','#c8372d'],['MOON PIE','#2f4a6a','#e8c23d'],['OXYDOL','#2f6b3a','#fff'],['FIG BARS','#8b2e1f','#efe3c8'],['WHEATIES','#e8a33d','#2f4a6a']];
    this.brandNames = brands.map(b=>b[0]);
    this.brandMats = brands.map(([t,bg,fg])=> new THREE.MeshStandardMaterial({map:this.canvasTex(128,192,(g,w,h)=>{ g.fillStyle=bg; g.fillRect(0,0,w,h); g.fillStyle=fg; g.font='bold 24px Georgia'; g.textAlign='center'; g.save(); g.translate(w/2,h/2); g.fillText(t,0,0); g.restore(); g.fillRect(10,h-30,w-20,8); }), roughness:0.7}));
    // ---- cooler bank (east wall, 4 doors) ----
    const cx1 = 12.95, cx0 = 12.3, cz0 = -4.7, cz1 = 1.0;
    this.block(S, cx0,cx1, 0,2.25, cz0,cz1, this.flat(0xd8d0c0,0.4,0.3), {cast:true, collide:false});
    const coolIn = this.flat(0xeef6ff,0.3,0,{emissive:0xcfe8ff, emissiveIntensity:0.6});
    this.block(S, cx0-0.02,cx0+0.01, 0.15,2.0, cz0+0.05,cz1-0.05, coolIn, {collide:false}); this.coolerPanel = coolIn; this.flickerables.push({mat:coolIn, base:0.6});
    this.coolers = [{id:'C1', x0:cx0, x1:cx1, z0:cz0, z1:cz1, rows:[0.25,0.75,1.25,1.7]}];
    this.coolers[0].rows.forEach(y=> this.block(S, cx0-0.25,cx0-0.02, y-0.02,y, cz0+0.05,cz1-0.05, this.flat(0xb8b8b0,0.4,0.6), {collide:false}));
    const nDoors = 4, dw = (cz1-cz0)/nDoors;
    for(let i=0;i<nDoors;i++){ const z = cz0 + dw/2 + i*dw; const g = new THREE.Mesh(new THREE.PlaneGeometry(dw-0.1,1.9), glassM); g.position.set(cx0-0.28, 1.08, z); g.rotation.y = -Math.PI/2; S.add(g);
      this.block(S, cx0-0.31,cx0-0.27, 0.1,2.05, z-dw/2+0.02,z-dw/2+0.06, this.flat(0xb8b8b0,0.3,0.8), {collide:false}); }
    const popM = new THREE.MeshStandardMaterial({map:this.sign('ICE COLD POP · MILK · BEER',768,64,'#c8372d','#efe3c8'), emissive:0x331010});
    this.block(S, cx0-0.3,cx0-0.02, 2.0,2.25, cz0,cz1, popM, {collide:false});
    this.colliders.push({x0:cx0-0.32, x1:13, z0:cz0, z1:cz1});
    // ---- bathroom fixtures (procedural) ----
    const porcelain = this.flat(0xeeeee6, 0.15, 0);
    this.block(S, 2.4,3.1, 0.75,0.95, -7.95,-7.55, porcelain, {collide:false});
    this.block(S, 2.7,2.8, 0,0.75, -7.9,-7.7, porcelain, {collide:false});
    this.block(S, 1.1,1.7, 0,0.45, -7.95,-7.35, porcelain); this.block(S, 1.15,1.65,0.45,0.85,-7.98,-7.8,porcelain,{collide:false});
    this.block(S, 3.6,3.65, 0,2.0, -8,-6.6, this.flat(0x4a6a5a,0.5,0.3)); // stall wall
    // ---- back room: shelving, boxes added as props ----
    this.block(S, -5.95,-5.4, 0,1.9, -7.9,-6.0, this.flat(0x6b6a60,0.6,0.5), {cast:true});
  }

  makeDoor(S, x0, x1, z, kind){
    const w = x1-x0, pivot = new THREE.Group(); pivot.position.set(x0, 0, z); S.add(pivot);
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
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.12), new THREE.MeshStandardMaterial({map:this.sign({bath:'RESTROOM',stock:'STOCK ROOM',closet:'JANITOR'}[kind]||'EMPLOYEES ONLY',256,64,'#efe3c8','#2b1e12','bold 30px "Courier New", monospace')}));
      lbl.position.set(w/2+0.03,1.88,0.04); lbl.rotation.z = kind==='bath' ? -0.035 : 0.025; pivot.add(lbl);
    }
    const sign = kind==='front' ? -1 : 1; // front door swings outward (+z), others swing into back rooms (-z)
    this.doors.push({pivot, kind, cx:(x0+x1)/2, z, open:0, target:0, dir: kind==='front' ? -1 : 1});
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
    // canopy
    const post = this.flat(0xe9e4d8,0.5,0.3);
    [[-4.5,9.2],[4.5,9.2],[-4.5,14.8],[4.5,14.8]].forEach(([x,z])=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,4.4,14), post); c.position.set(x,2.2,z); c.castShadow = Q.shadowsEnv; S.add(c); this.colliders.push({x0:x-0.2,x1:x+0.2,z0:z-0.2,z1:z+0.2}); });
    this.block(S, -6.5,6.5, 4.4,4.85, 7.6,16.4, this.flat(0xe9e4d8,0.6,0.2), {collide:false, cast:true});
    // Jamal pass 3: 0.50 m fascia (y 4.35-4.85) with canopy-fascia.png, I-beam ribs, soffit grime, uneven sodium panels, rust cuffs
    const fasM = (rx)=>{ const t = this.p3('canopy-fascia', rx, 1); return t ? new THREE.MeshStandardMaterial({map:t, emissive:0xffffff, emissiveMap:t, emissiveIntensity:0.5, roughness:0.6})
      : new THREE.MeshStandardMaterial({color:0xc8372d, emissive:0xc8372d, emissiveIntensity:0.5, roughness:0.5}); };
    const fLong = fasM(8), fShort = fasM(5.5); fShort.map && (fShort.map.rotation = 0);
    const fasc = (w, x, z, ry, m)=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), m); p.position.set(x, 4.6, z); p.rotation.y = ry; S.add(p); };
    fasc(13.1, 0, 16.46, 0, fLong); fasc(13.1, 0, 7.54, Math.PI, fLong); fasc(8.92, 6.56, 12, Math.PI/2, fShort); fasc(8.92, -6.56, 12, -Math.PI/2, fShort);
    this.block(S, -6.55,6.55, 4.35,4.4, 7.55,16.45, this.flat(0xd8d2c2,0.8,0.1), {collide:false});
    this.flickerables.push({mat:fLong, base:0.5, kind:'sign'}); this.flickerables.push({mat:fShort, base:0.5, kind:'sign'});
    const beam = this.flat(0x4a4a48,0.6,0.6); [-4.5,0,4.5].forEach(x=> this.block(S, x-0.04,x+0.04, 4.15,4.35, 7.7,16.3, beam, {collide:false}));
    [[2.5,13.1,2.6,1.9],[-2.5,10.6,2.0,1.6],[0.6,12.2,3.0,2.2]].forEach(([x,z,w,d],i)=> this.decal(S, 'grime-decal', w, d, x, 4.345, z, {rx:Math.PI/2, rz:i, opacity:0.8, color:0x9a8a70}));
    const rust = this.flat(0x5a3422,0.95,0.3); [[-4.5,9.2],[4.5,9.2],[-4.5,14.8],[4.5,14.8]].forEach(([x,z])=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.172,0.18,0.04,14), rust); c.position.set(x,0.02,z); S.add(c);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.06,14), rust); t.position.set(x,4.12,z); S.add(t); });
    const panelM = new THREE.MeshStandardMaterial({color:0xffc45a, emissive:0xe8a33d, emissiveIntensity:2.0, toneMapped:false});
    this.canopyPanel = panelM;
    [[-2.6,10,1],[2.6,10,0.9],[-2.6,14,1.05],[2.6,14,0.6],[0,12,0.95]].forEach(([x,z,k])=>{ const m = k===1 ? panelM : panelM.clone(); m.emissiveIntensity = 2.0*k;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2,0.5).rotateX(Math.PI/2), m); p.position.set(x,4.34,z); S.add(p);
      if(k!==1) this.flickerables.push({mat:m, base:2.0*k, kind:k<0.7?'dying-sodium':'static'}); });
    // islands + pumps
    const curb = this.flat(0xb0aa98,0.7);
    [-2.5,2.5].forEach(x=>{ this.block(S, x-0.45,x+0.45, 0,0.16, 10.0,14.0, curb, {cast:true}); this.colliders.pop(); this.colliders.push({x0:x-0.45,x1:x+0.45,z0:10,z1:14});
      [10.9,13.1].forEach((z,i)=>{ this.makePump(S, x, z, i); this.decal(S, 'oil-stain-decal', 1.25, 1.25, x+(x<0?0.75:-0.75), 0.012, z+0.1, {rx:-Math.PI/2, rz:z, opacity:0.62}); });
      this.decal(S, 'oil-stain-decal', 0.9, 0.9, x, 0.163, 12.0, {rx:-Math.PI/2, rz:x, opacity:0.55}); });
    // pole sign (Jamal pass 3): moved to (10.5, 17.8) so it reads from the title/forecourt cameras and past the canopy from inside
    const SX = 10.5, SZ = 17.8;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,12.2,12), this.flat(0x4a4a48,0.5,0.8)); pole.position.set(SX,6.1,SZ); S.add(pole);
    this.colliders.push({x0:SX-0.2,x1:SX+0.2,z0:SZ-0.2,z1:SZ+0.2});
    const signTex = this.canvasTex(512,256,(g,w,h)=>{ g.fillStyle='#efe3c8'; g.fillRect(0,0,w,h); g.fillStyle='#c8372d'; g.fillRect(0,0,w,90); g.fillStyle='#efe3c8'; g.font='bold 64px Georgia'; g.textAlign='center'; g.fillText('GAS-N-GO',w/2,66);
      g.fillStyle='#2b1e12'; g.font='bold 52px Courier New'; g.fillText('REGULAR  62⁹',w/2,150); g.fillText('ETHYL    66⁹',w/2,215); });
    // GRAVE SHIFT neon (Jamal's logo-emissive: letters on black, used as color + emissive map)
    const logoT = this.texLoader.load('assets/logo-emissive.webp'); logoT.colorSpace = THREE.SRGBColorSpace;
    const neonM = new THREE.MeshStandardMaterial({color:0x000000, emissive:0xffffff, emissiveMap:logoT, emissiveIntensity:1.6, toneMapped:false});
    neonM.emissiveIntensity = 2.3;
    const neonBox = new THREE.Mesh(new THREE.BoxGeometry(5.0,2.9,0.3), [this.flat(0x222222),this.flat(0x222222),this.flat(0x222222),this.flat(0x222222), neonM, neonM]);
    neonBox.position.set(SX,10.8,SZ); neonBox.rotation.y = -0.35; S.add(neonBox); this.flickerables.push({mat:neonM, base:2.3, kind:'neon'});
    const neonL = new THREE.PointLight(0xe8a33d, 7, 14, 2); neonL.position.set(SX-0.6,10.4,SZ-1.4); S.add(neonL); this.neonLight = neonL;
    // kitbashed phone booth by the lot (no CC0 1970s booth exists; built from primitives)
    const booth = new THREE.Group(); booth.position.set(-8.6,0,6.2); S.add(booth);
    const alu = this.flat(0x9a9a92,0.35,0.85), bGlass = this.glassM;
    [[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].forEach(([x,z])=> this.box(booth,0.06,2.2,0.06,alu,x,1.1,z,{cast:true}));
    this.box(booth,0.98,0.22,0.98,this.flat(0x2f4a6a,0.5,0.3),0,2.3,0);
    const telT = this.sign('TELEPHONE',256,48,'#2f4a6a','#efe3c8'); [0,1,2,3].forEach(k=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.17), new THREE.MeshStandardMaterial({map:telT, emissive:0xffffff, emissiveMap:telT, emissiveIntensity:0.5})); p.position.set(Math.sin(k*Math.PI/2)*0.495,2.3,Math.cos(k*Math.PI/2)*0.495); p.rotation.y = k*Math.PI/2; booth.add(p); });
    [[0,0.45,0],[0.45,0,Math.PI/2],[-0.45,0,Math.PI/2],[0,-0.45,0]].forEach(([x,z,r])=>{ const g = new THREE.Mesh(new THREE.PlaneGeometry(0.86,1.7), bGlass); g.position.set(x,1.15,z); g.rotation.y=r; booth.add(g); });
    this.box(booth,0.2,0.3,0.1,this.flat(0x3a3a3a,0.4,0.7),0,1.4,-0.4);
    if(!this.Q.minLights){ const bl = new THREE.PointLight(0xd8e8c8, 1.2, 3, 2); bl.position.set(0,2.05,0); booth.add(bl); this.boothLight = bl; }
    this.colliders.push({x0:-9.1,x1:-8.1,z0:5.7,z1:6.7});
    const sgn = new THREE.Mesh(new THREE.BoxGeometry(3.2,1.6,0.3), [this.flat(0x333333),this.flat(0x333333),this.flat(0x333333),this.flat(0x333333),
      new THREE.MeshStandardMaterial({map:signTex, emissive:0xffffff, emissiveMap:signTex, emissiveIntensity:0.55}), new THREE.MeshStandardMaterial({map:signTex, emissive:0xffffff, emissiveMap:signTex, emissiveIntensity:0.55})]);
    sgn.scale.set(4.4/3.2, 1.8/1.6, 1); sgn.position.set(SX,8.3,SZ); sgn.rotation.y = -0.35; S.add(sgn); this.flickerables.push({mat:sgn.material[4], base:0.55, kind:'sign'}); this.flickerables.push({mat:sgn.material[5], base:0.55, kind:'sign'});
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
    this.colliders.push({x0:-26,x1:26,z0:33,z1:34},{x0:-27,x1:-26,z0:-9,z1:34},{x0:26,x1:27,z0:-9,z1:34},{x0:-27,x1:27,z0:-9.5,z1:-8.4});
    // building exterior collider (whole box except door handled by walls)
  }

  makePump(S, x, z, i){
    // Jamal pass 3: 1977 island pump proportions (0.78 x 1.50 x 0.52), brand-free computer faces, round globe, fat hose
    const g = new THREE.Group(); g.position.set(x, 0.16, z); g.rotation.y = x<0 ? Math.PI/2 : -Math.PI/2; S.add(g);
    const body = this.flat(i? 0xc8372d : 0xe9e4d8, 0.45, 0.2), trim = this.flat(0xd8d8d0, 0.25, 0.9), dark=this.flat(0x1a1a1a,0.6);
    this.box(g, 0.78,1.5,0.52, body, 0,0.75,0, {cast:true}); this.box(g, 0.82,0.08,0.56, trim, 0,1.54,0); this.box(g,0.82,0.12,0.56,dark,0,0.06,0);
    const faceT = this.p3(i ? 'pump-face-ethyl' : 'pump-face-regular') || this.canvasTex(256,256,(c,w,h)=>{ c.fillStyle='#efe3c8'; c.fillRect(0,0,w,h); });
    const fm = new THREE.MeshStandardMaterial({map:faceT, roughness:0.3, emissive:0xffffff, emissiveMap:faceT, emissiveIntensity:0.38});
    [0.262,-0.262].forEach((zz,k)=>{ const p = new THREE.Mesh(new THREE.PlaneGeometry(0.52,0.52), fm); p.position.set(0,1.05,zz); if(k) p.rotation.y=Math.PI; g.add(p);
      const bez = this.flat(0xd8d8d0,0.3,0.9); [[0.56,0.025,0,1.32],[0.56,0.025,0,0.78],[0.025,0.56,-0.27,1.05],[0.025,0.56,0.27,1.05]].forEach(([bw,bh,bx,by])=> this.box(g, bw,bh,0.012, bez, bx,by,zz+(k?-0.004:0.004))); });
    // grime on the enamel (vertical streaks toward the base)
    [0.263,-0.263].forEach((zz,k)=> this.decal(g, 'grime-decal', 0.74, 0.6, 0, 0.42, zz+(k?-0.002:0.002), {ry:k?Math.PI:0, opacity:0.42, color:0x8a7a60}));
    // globe: nearly spherical, face decal on both hemispheres
    const gT = this.p3(i ? 'pump-globe-ethyl' : 'pump-globe-regular');
    const globeTex = gT ? this.canvasTex(512,256,(c,w,h)=>{ c.fillStyle = i ? '#f4c8b8' : '#f6eedc'; c.fillRect(0,0,w,h); const img = gT.image; if(img){ c.save(); c.scale(1,-1); c.drawImage(img, w*0.25-h*0.45, -h*0.95, h*0.9, h*0.9); c.drawImage(img, w*0.75-h*0.45, -h*0.95, h*0.9, h*0.9); c.restore(); } }) : null;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.17,24,16), new THREE.MeshStandardMaterial({color:0xffffff, map:globeTex, emissive:i?0xff8a70:0xfff0d0, emissiveMap:globeTex, emissiveIntensity:1.4, roughness:0.2}));
    globe.position.set(0,1.78,0); globe.scale.set(0.85,0.95,1.0); g.add(globe); this.flickerables.push({mat:globe.material, base:1.4, kind:'sign'});
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.06,16), trim); collar.position.set(0,1.6,0); g.add(collar);
    // hose (r 0.03, dark rubber) + nozzle in a 0.08 x 0.16 boot
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.39,1.1,0), new THREE.Vector3(0.56,0.55,0.05), new THREE.Vector3(0.52,0.22,0.12), new THREE.Vector3(0.45,0.95,0.2)]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.03, 8), this.flat(0x1a1714,0.55)); hose.castShadow = true; g.add(hose);
    this.box(g, 0.08,0.16,0.1, trim, 0.43,1.0,0.2);
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.014,0.2,10), this.flat(0xb8b8b0,0.3,0.9)); noz.rotation.z = 0.9; noz.position.set(0.5,1.06,0.2); g.add(noz);
  }

  buildLights(){
    const S = this.scene, Q = this.Q;
    // fluorescent fixtures: emissive tube housings + RectAreaLights
    const tubeOn = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xd8e8c8, emissiveIntensity:2.2, toneMapped:false});
    const dyingTube = new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xd8e8c8, emissiveIntensity:1.6, toneMapped:false});
    const lens = new THREE.MeshStandardMaterial({color:0xe8f0e0, emissive:0x9fd39a, emissiveIntensity:0.35, transparent:true, opacity:0.55, roughness:0.4});
    this.tubeMat = tubeOn;
    const fixtures = [[-3.8,-0.6],[1.6,-0.6],[1.6,-3.2],[-3.0,-3.6],[7.4,-0.6],[7.4,-3.2],[11.0,-1.8]];   // overhaul: 3 more troffers over the east wing
    this.rects = [];
    fixtures.forEach(([x,z],i)=>{
      // simple 1'x4' troffer: steel housing, two tubes, prismatic lens with a couple of louvers (no CC0 source, built here)
      const steel = this.flat(0xc8c8be,0.5,0.4);
      this.box(S, 1.34,0.1,0.36, steel, x,2.95,z, {receive:false});
      const tm = (i===1) ? dyingTube : tubeOn;
      [-0.07,0.07].forEach(dz=>{ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,1.2,8).rotateZ(Math.PI/2), tm); t.position.set(x,2.89,z+dz); S.add(t); });
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(1.28,0.3).rotateX(Math.PI/2), lens); ln.position.set(x,2.86,z); S.add(ln);
      [-0.4,0,0.4].forEach(dx=> this.box(S, 0.015,0.04,0.3, steel, x+dx,2.88,z, {receive:false}));
      if(i < Q.rect){ const L = new THREE.RectAreaLight(0xd8e8c8, 4.5, 1.2, 0.3); L.position.set(x,2.85,z); L.lookAt(x,0,z); S.add(L); L.userData.dying = (i===1); L.userData.base = 4.5; this.rects.push(L); }
    });
    this.flickerables.push({mat:tubeOn, base:2.2, kind:'tube'}, {mat:dyingTube, base:1.6, kind:'tube', dying:true}, {mat:lens, base:0.35, kind:'tube'});
    if(Q.rect < fixtures.length){ (Q.rect===0 ? [[-3.8,-0.6],[1.6,-1.9],[8.6,-1.9]] : [[1.6,-1.9],[-3.0,-3.6],[8.6,-1.9]].slice(Q.rect>=4 ? 2 : 0)).forEach(([x,z])=>{ const p = new THREE.PointLight(0x9fd39a, 2.2, 6, 2); p.position.set(x,2.6,z); p.userData.base = 2.2; S.add(p); this.rects.push(p); }); }
    // CRT glow: one green point light by the monitor bank
    this.crtLight = new THREE.PointLight(0x6ee86a, 0.5, 1.6, 2); this.crtLight.position.set(-5.3,1.5,-1.9); S.add(this.crtLight);
    // shadow lights A (normal: shadow falls toward the door) and B (wrong-way)
    const mk = (x,y,z, tx,ty,tz, layer)=>{ const L = new THREE.SpotLight(0xd8e8c8, 6, 9, Math.PI/3.2, 0.6, 1.6); L.position.set(x,y,z); L.target.position.set(tx,ty,tz);
      L.castShadow = true; L.shadow.mapSize.set(Q.shadow, Q.shadow); L.shadow.bias = -0.0008; L.shadow.normalBias = 0.02; L.shadow.camera.near = 0.3; L.shadow.camera.far = 9;
      L.shadow.camera.layers.disableAll(); layer.forEach(l=>L.shadow.camera.layers.enable(l)); S.add(L, L.target); return L; };
    this.spotA = mk(-3.8,2.85,-1.9, -3.8,0,1.8, [LAYER.ENV, LAYER.SHADOW_A]);
    this.spotB = mk(-3.6,2.85,2.6, -3.8,0,-1.4, [LAYER.SHADOW_B]); this.spotB.intensity = 4;
    // back rooms
    const bulb = (x,z)=>{ const p = new THREE.PointLight(0xffd8a0, 2.2, 6, 1.8); p.position.set(x,2.6,z); S.add(p);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06,10,8), new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffd8a0, emissiveIntensity:4})); b.position.set(x,2.75,z); S.add(b); return p; };
    this.backBulb = bulb(-3,-6.5); this.bathBulb = bulb(2.6,-6.5); this.stockBulb = bulb(8.5,-6.5); this.stockBulb.distance = 7;
    // closet: a bare bulb you can see, lit by the stock-room bulb's spill (one fewer real light)
    { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8), new THREE.MeshStandardMaterial({color:0xffffff, emissive:0xffd8a0, emissiveIntensity:3})); b.position.set(12,2.75,-6.5); S.add(b); this.closetBulbMat = b.material; }
    // canopy sodium lights
    this.canopyLights = [];
    (Q.minLights ? [[0,12]] : [[-2.6,12],[2.6,12]]).forEach(([x,z],i)=>{ const L = new THREE.SpotLight(i? 0xa86b1a : 0xe8a33d, i? 22 : 40, 14, 0.75, 0.6, 2); L.position.set(x,4.3,z); L.target.position.set(x,0,z);
      if(i===0 && Q.shadowsEnv){ L.castShadow = true; L.shadow.mapSize.set(Q.shadow/2,Q.shadow/2); L.shadow.camera.far = 8; L.shadow.camera.layers.enableAll(); }
      S.add(L, L.target); this.canopyLights.push(L); });
    // street lamp light
    this.streetLight = new THREE.PointLight(0xe8a33d, 14, 14, 2); this.streetLight.position.set(-9,4.0,21.4); S.add(this.streetLight);
    // spill of interior light through the windows onto the forecourt
    if(!Q.minLights){ const spill = new THREE.RectAreaLight(0x9fd39a, 0.8, 10, 1.6); spill.position.set(-1,1.5,3.2); spill.lookAt(-1,0.6,8); S.add(spill); }
  }

  buildRain(){
    const Q = this.Q, n = Q.rain, pos = new Float32Array(n*6), seeds = new Float32Array(n*2), offs = new Float32Array(n*2);
    for(let i=0;i<n;i++){
      let x,z; do { x = (Math.random()-0.5)*50; z = 3.6 + Math.random()*32; } while(x>-6.6 && x<6.6 && z>7.5 && z<16.5);
      const y = Math.random()*14; pos.set([x,y,z, x-0.02,y,z], i*6); seeds[i*2]=seeds[i*2+1]=Math.random(); offs[i*2+1]=0.35;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos,3)); g.setAttribute('seed', new THREE.BufferAttribute(seeds,1)); g.setAttribute('off', new THREE.BufferAttribute(offs,1));
    this.rainMat = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uTime:{value:0}, uAlpha:{value:0.38} },
      vertexShader:`attribute float seed; attribute float off; uniform float uTime; varying float vA; void main(){ vec3 p = position; float fall = mod(p.y - uTime*(9.0+seed*3.0), 14.0); p.y = fall - off; vA = 0.5+0.5*seed; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
      fragmentShader:`uniform float uAlpha; varying float vA; void main(){ gl_FragColor = vec4(0.72,0.78,0.85, uAlpha*vA); }` });
    // keep each segment's 2 verts together: offset the bottom vertex by its length inside the shader via position difference (approx: both fall at same rate)
    this.rain = new THREE.LineSegments(g, this.rainMat); this.rain.frustumCulled = false; this.scene.add(this.rain);
    // splash sprites on the ground (cheap): small points that blink
    const sp = new Float32Array(600*3); for(let i=0;i<600;i++){ let x,z; do{ x=(Math.random()-0.5)*40; z=3.6+Math.random()*28; } while(x>-6.6&&x<6.6&&z>7.5&&z<16.5); sp.set([x,0.02,z],i*3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp,3));
    this.splashMat = new THREE.PointsMaterial({color:0xaabbcc, size:0.05, transparent:true, opacity:0.5, depthWrite:false});
    this.splash = new THREE.Points(sg, this.splashMat); this.scene.add(this.splash);
  }

  buildCCTV(){
    // four real security cameras; each renders the scene into a render target
    const Q = this.Q, [w,h] = Q.cctv;
    const defs = [
      {id:'store', label:'CAM 2 STORE', pos:[-0.9,2.8,2.6], look:[-3.9,0.9,0.4], fov:62},
      {id:'pumps', label:'CAM 1 PUMPS', pos:[6.2,4.3,16.3], look:[0,0.4,12], fov:60},
      {id:'lot',   label:'CAM 3 LOT',   pos:[-6.0,2.95,3.6], look:[-8,0.2,20], fov:65},
      {id:'back',  label:'CAM 4 BACK',  pos:[-0.9,2.7,-5.4], look:[-4.5,0.6,-7.6], fov:70}
    ];
    const housing = this.flat(0xd8d8d0,0.5,0.4);
    this.cams = defs.map(d=>{
      const cam = new THREE.PerspectiveCamera(d.fov, 4/3, 0.1, 60); cam.position.set(...d.pos); cam.lookAt(...d.look);
      cam.layers.disableAll(); cam.layers.enable(LAYER.ENV); cam.layers.enable(LAYER.CCTV);
      const rt = new THREE.WebGLRenderTarget(w, h, {type:THREE.HalfFloatType}); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.12,0.1,0.26), housing); body.position.copy(cam.position); body.quaternion.copy(cam.quaternion); this.scene.add(body);
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.012,6,6), new THREE.MeshBasicMaterial({color:0xff2020})); led.position.copy(cam.position).add(new THREE.Vector3(0,0.06,0)); this.scene.add(led);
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
    this.shopMirror = mk(new THREE.CircleGeometry(0.45, 40), [-2.1,2.4,2.8], [-3.8,1.2,-1.2], Q.mirror);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46,0.03,8,40), this.flat(0x1a1a1a,0.4,0.6)); ring.position.copy(this.shopMirror.position); ring.quaternion.copy(this.shopMirror.quaternion); S.add(ring);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.4,6), this.flat(0x333333,0.4,0.8)); arm.position.set(-2.1,2.75,2.9); arm.rotation.x=0.9; S.add(arm);
    if(Q.mirrors > 1) this.bathMirror = mk(new THREE.PlaneGeometry(0.42,0.6), [2.75,1.55,-7.88], [2.75,1.55,0], Q.mirror/2);
  }

  propPromises(){
    const P = (...a)=>this.place(...a).catch(e=>console.warn('prop', a[0], e));
    const out = [];
    out.push(P('CashRegister_01', -2.45,1.0,-0.15, Math.PI*0.92, 0.9, {cast:true}).then(o=>this.register=o));
    out.push(P('boombox', -5.65,1.0,-1.05, Math.PI*0.6, 0.45).then(o=>this.radio=o));
    out.push(P('metal_stool_01', -4.6,0,-1.7, 0, 1));  // behind the counter: walk-through on purpose (no collider)
    out.push(P('wall_clock', -5.94,2.35,-0.9, Math.PI/2, 1.2).then(o=>this.clock=o));
    // CRT monitor bank on a shelf (left wall, behind counter)
    this.block(this.scene, -5.98,-5.45, 1.08,1.12, -2.45,-1.35, this.flat(0x3a2414), {collide:false});
    this.block(this.scene, -5.98,-5.45, 1.58,1.62, -2.45,-1.35, this.flat(0x3a2414), {collide:false});
    this.crtScreens = [];
    [[-1.65,1.12],[-2.15,1.12],[-1.65,1.62],[-2.15,1.62]].forEach(([z,y],i)=>{
      out.push(P('Television_01', -5.7, y, z, Math.PI/2, 0.78).then(o=>{
        const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32,0.25), new THREE.MeshBasicMaterial({color:0x223322}));
        scr.position.set(-5.7+0.21*0.78+0.005, y+0.24*0.78, z); scr.rotation.y = Math.PI/2; scr.layers.set(LAYER.MAIN); this.scene.add(scr); this.crtScreens[i] = scr; }));
    });
    // wall phone (procedural rotary)
    const ph = new THREE.Group(); ph.position.set(-5.97,1.45,-0.55); ph.rotation.y = Math.PI/2; this.scene.add(ph);
    const beige = this.flat(0xd9c9a0,0.35,0.05);
    this.box(ph, 0.2,0.28,0.09, beige, 0,0,0.045); const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.02,24).rotateX(Math.PI/2), this.flat(0xf0ead8,0.3)); dial.position.set(0,-0.03,0.1); ph.add(dial);
    const hand = new THREE.Mesh(new THREE.CapsuleGeometry(0.03,0.2,4,8), beige); hand.position.set(-0.07,0.02,0.11); ph.add(hand);
    const cordC = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.07,-0.12,0.11), new THREE.Vector3(-0.05,-0.35,0.13), new THREE.Vector3(0.02,-0.4,0.1), new THREE.Vector3(0.05,-0.12,0.08)]);
    ph.add(new THREE.Mesh(new THREE.TubeGeometry(cordC,20,0.008,5), this.flat(0xd9c9a0)));
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.1), new THREE.MeshStandardMaterial({map:this.sign('SHERIFF  KL5-0144',256,64,'#f6edd4','#c8372d','bold 22px Courier New')})); note.position.set(0,0.22,0.01); ph.add(note);
    this.phone = ph;
    out.push(P('Shelf_01', -4.3,0,-4.88, 0, 1, {cast:true}));
    out.push(P('Shelf_01', -3.2,0,-4.88, 0, 1, {cast:true}));
    out.push(P('worn_metal_rack', -2.0,0,-7.6, 0, 1, {cast:true}));
    out.push(P('cardboard_box_01', -4.3,0.42,-4.75, 0.2, 0.7)); out.push(P('cardboard_box_01', -3.1,1.1,-4.75, -0.1, 0.6));
    out.push(P('cardboard_box_01', -4.6,0,-7.3, 0.4, 1, {solid:true})); out.push(P('cardboard_box_01', -4.3,0,-6.8, 1.0, 0.9, {solid:true})); out.push(P('plastic_crate_01', -3.5,0,-7.5, 0.1, 1, {solid:true}));
    out.push(P('plastic_crate_01', -3.5,0.33,-7.5, 0.3, 1));
    out.push(P('metal_jerrycan', -1.6,0,-7.4, 0.5, 1, {solid:true})); out.push(P('WetFloorSign_01', 4.6,0,2.4, 0.6, 1, {solid:true}).then(o=>this.wetSign=o));
    out.push(P('power_box_01', -5.92,1.55,-6.6, Math.PI/2, 1.4).then(o=>this.breaker=o));
    out.push(P('metal_trash_can', 4.3,0,3.75, 0, 1, {solid:true})); out.push(P('utility_box_01', 13.35,0,-3, -Math.PI/2, 1, {solid:true}));
    out.push(P('street_lamp_01', -9,0,21.6, 0, 1.15)); this.colliders.push({x0:-9.2,x1:-8.8,z0:21.4,z1:21.8}); out.push(P('metal_jerrycan', -2.5,0.16,12.0, 1.2, 0.9)); out.push(P('small_oil_can_01', 2.55,0.16,12.1, 0.3, 1));
    out.push(P('CoffeeCart_01', 0.6,0,2.35, Math.PI, 1, {cast:true}));
    out.push(P('k_freezer', 12.2,0,2.0, Math.PI/2, 2.2, {cast:true}));
    out.push(P('k_shelf-bags', -5.3,0,2.3, Math.PI, 2.0, {cast:true}));
    out.push(P('k_hand-truck', -0.2,0,-7.5, 0.6, 2.0, {solid:true}));
    // ---- stock room (x 6..11, z -8..-5): racks of cases + a pallet you pull cases from ----
    out.push(P('worn_metal_rack', 7.0,0,-7.6, 0, 1, {cast:true, solid:true})); out.push(P('worn_metal_rack', 9.6,0,-7.6, 0, 1, {cast:true, solid:true}));
    [[6.7,0.42,-7.55,0.1,0.7],[7.3,0.42,-7.5,-0.2,0.7],[9.3,0.42,-7.55,0.3,0.7],[9.9,1.1,-7.5,0,0.6],[7.0,1.1,-7.55,0.15,0.6]].forEach(([x,y,z,r,sc])=> out.push(P('cardboard_box_01', x,y,z, r, sc)));
    const pal = new THREE.Group(); pal.position.set(9.9,0,-5.95); this.scene.add(pal); const palW = this.pbr('dark_paneled_wood',{color:0x9a7a50});
    [-0.45,0,0.45].forEach(dz=> this.box(pal, 1.2,0.04,0.12, palW, 0,0.13,dz)); [-0.5,0,0.5].forEach(dx=> this.box(pal, 0.1,0.11,1.0, palW, dx,0.055,0));
    this.stockPallet = pal; this.colliders.push({x0:9.3,x1:10.5,z0:-6.5,z1:-5.4});
    [[-0.3,0.15,-0.25,0.1],[0.3,0.15,-0.25,-0.1],[-0.3,0.15,0.25,0.2],[0.3,0.15,0.25,0],[0,0.6,0,0.4]].forEach(([x,y,z,r])=> out.push(P('cardboard_box_01', 9.9+x, y, -5.95+z, r, 0.85)));
    const caseSign = new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.18), new THREE.MeshStandardMaterial({map:this.sign('CASES → SHELVES',256,76,'#efe3c8','#2b1e12','bold 30px "Courier New", monospace')}));
    caseSign.position.set(8.6,1.75,-7.88); this.scene.add(caseSign);
    out.push(P('k_hand-truck', 10.6,0,-7.4, -0.4, 2.0, {solid:true}));
    // ---- mop closet (x 11..13): bucket, mop on a hook, slop sink, bleach shelf ----
    const cl = this.scene;
    const sinkM = this.flat(0xc8c8be,0.35,0.6); this.block(cl, 12.3,12.95, 0,0.5, -7.95,-7.3, sinkM); this.block(cl, 12.35,12.9, 0.45,0.5, -7.9,-7.35, this.flat(0x202020,0.3,0.4), {collide:false});
    const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.4,8), this.flat(0xb8b8b0,0.3,0.9)); tap.position.set(12.62,0.75,-7.92); cl.add(tap);
    this.block(cl, 11.05,11.45, 1.2,1.23, -7.95,-6.6, this.flat(0x6b6a60,0.5,0.5), {collide:false});
    out.push(P('bleach_bottle', 11.25,1.23,-7.6, 0, 1)); out.push(P('multi_cleaner_bottle', 11.25,1.23,-7.2, 0.4, 1)); out.push(P('bleach_bottle', 11.25,1.23,-6.85, 0.2, 1));
    const bucket = new THREE.Group(); bucket.position.set(11.75,0,-6.2); cl.add(bucket);
    const yel = this.flat(0xe8c23d,0.5,0.05); const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.18,0.32,16,1,true), yel); bk.position.y = 0.2; bk.material.side = THREE.DoubleSide; bucket.add(bk);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.2,16).rotateX(-Math.PI/2), this.flat(0x4a4234,0.1,0.1)); water.position.y = 0.3; bucket.add(water);
    [-0.2,0.2].forEach(dx=>{ const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.03,10).rotateZ(Math.PI/2), this.flat(0x1a1a1a)); w.position.set(dx,0.035,0.12); bucket.add(w); });
    this.colliders.push({x0:11.5,x1:12.0,z0:-6.45,z1:-5.95}); this.mopBucket = bucket;
    // the mop itself (carried by the player when taken; see js/cleaning.js)
    const mop = new THREE.Group(); const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014,0.014,1.4,8), this.pbr('dark_paneled_wood',{color:0xc8a070})); handle.position.y = 0.75; mop.add(handle);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.15,0.16,10), this.flat(0xd8d0b8,0.95,0)); head.position.y = 0.08; mop.add(head);
    mop.position.set(12.85,0,-5.6); mop.rotation.z = 0.12; cl.add(mop); this.mop = mop; this.mopHome = mop.position.clone();
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.03,0.006,6,12), this.flat(0x888880,0.4,0.8)); hook.position.set(12.97,1.4,-5.6); hook.rotation.y = Math.PI/2; cl.add(hook);
    this.colliders.push({x0:-0.2,x1:2.05,z0:1.8,z1:2.95},{x0:11.5,x1:12.9,z0:1.1,z1:2.9},{x0:-6,x1:-4.5,z0:1.6,z1:2.95});
    out.push(P('ornate_mirror_01', 2.75,1.6,-7.92, 0, 1.25));
    this.colliders.push({x0:-4.85,x1:-2.65,z0:-5,z1:-4.6},{x0:-2.5,x1:-1.5,z0:-7.95,z1:-7.25});
    return out;
  }

  /* ---------- per-frame ---------- */
  update(dt, t, ctx){
    this.time = t;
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
    this.spotA.intensity = 6*f; this.spotB.intensity = 4*f;
    this.flickerables.forEach(o=>{
      if(o.kind==='tube') o.mat.emissiveIntensity = o.base*(o.dying ? fd : f);
      else if(o.kind==='neon'){ o.mat.emissiveIntensity = o.base*(fx ? neonFlicker(t) : 1); }
      else if(o.kind==='dying-sodium'){ o.mat.emissiveIntensity = o.base*(fx ? (0.85 + 0.15*Math.sin(t*2.3) - (Math.sin(t*0.37)>0.97 ? 0.5 : 0)) : 1); }
      else if(o.kind==='static'){ }
      else if(ctx.signFlick && fx) o.mat.emissiveIntensity = o.base*(Math.random()<0.05?0.2:1); });
    this.crtLight.intensity = this.power ? 0.5 : 0;
    this.backBulb.intensity = 2.2*(this.power?1:0.0); this.stockBulb.intensity = 2.2*(this.power?1:0); this.closetBulbMat.emissiveIntensity = this.power?3:0; this.bathBulb.intensity = 2.2*(this.power?(fx?0.85+Math.random()*0.15:1):0);
    // doors: open when any agent within 1.4m on the approach line
    this.doors.forEach(d=>{
      let near = false; for(const p of ctx.agents){ if(Math.abs(p.x - d.cx) < 0.9 && Math.abs(p.z - d.z) < 1.4) near = true; }
      d.target = near ? 1 : 0; d.open += (d.target - d.open) * Math.min(1, dt*6);
      d.pivot.rotation.y = d.dir * d.open * 1.35;
    });
  }
}
