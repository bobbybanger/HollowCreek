// GRAVE SHIFT 3D — inventory (overhaul P1). Imani's 29 SKUs (2005) (data/chores.json) + period filler SKUs (data/store-layout.json)
// on Jamal's fixtures. Every unit is an instance (two InstancedMeshes: boxes and cylinders, labels from one atlas).
// NPCs take units off shelves (instance hidden, a copy goes to their hand), the clerk restocks from cases, tags show LOW/OUT.
import * as THREE from 'three';
import { LAYER } from './config.js';

const CELLS = 8;   // atlas 8 x 8, 128 px cells
const lowAt = (max)=> Math.max(1, Math.floor(max*0.25));

export class Inventory {
  constructor(world){ this.w = world; this.S = world.scene; this.items = new Map(); this.faces = new Map(); this.listeners = []; this.night = 1; }
  async load(){
    const [ch, lay] = await Promise.all(['data/chores.json','data/store-layout.json'].map(u=>fetch(u).then(r=>r.json())));
    this.chores = ch; this.layout = lay; this.econ = ch.economy; this.stockRules = ch.stock;
    const look = lay.lookBySku;
    for(const it of ch.stock.items){ const [shape, dims, bg, fg] = look[it.sku] || ['box',[0.1,0.15,0.05],'#888','#fff'];
      this.items.set(it.sku, Object.assign({}, it, {shape, dims, bg, fg, lowAt: it.lowAt ?? lowAt(it.shelfMax), qty:it.shelfMax, cases:it.casesBackRoom, slots:[], outMin:0, outRepNight:0})); }
    for(const f of lay.fillers) this.items.set(f.sku, Object.assign({}, f, {qty:f.shelfMax, cases:f.casesBackRoom, slots:[], outMin:0, outRepNight:0}));
    let cell = 0; for(const it of this.items.values()) it.cell = cell++;
    // which face each sku sits on (register-rack, coolers etc. are faces too)
    for(const [face, skus] of Object.entries(lay.faces)) skus.forEach((sku, bay)=>{ const it = this.items.get(sku); if(it){ it.face = face; it.bay = bay; it.nBays = skus.length; } });
  }
  on(fn){ this.listeners.push(fn); }
  emit(type, detail){ this.listeners.forEach(f=>f(type, detail)); try{ dispatchEvent(new CustomEvent('gs:'+type, {detail})); }catch(e){} }

  /* ---------- build: atlas, slots, instanced meshes, tags ---------- */
  build(){
    const W = this.w;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d');
    for(const it of this.items.values()){ const cx = (it.cell % CELLS)*128, cy = Math.floor(it.cell / CELLS)*128;
      g.fillStyle = it.bg; g.fillRect(cx, cy, 128, 128); g.fillStyle = it.fg; g.fillRect(cx+6, cy+92, 116, 10); g.fillRect(cx+6, cy+18, 116, 4);
      const label = (it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase(); g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = 34; g.font = `bold ${fs}px Georgia, serif`; while(g.measureText(label).width > 116 && fs > 12){ fs -= 2; g.font = `bold ${fs}px Georgia, serif`; }
      g.fillText(label, cx+64, cy+56); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = W.Q.aniso; tex.flipY = true;
    this.atlasTex = tex;
    const mat = this.mat = new THREE.MeshStandardMaterial({map:tex, roughness:0.62, metalness:0.05});
    mat.onBeforeCompile = (sh)=>{ sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = vMapUv*'+(1/CELLS).toFixed(4)+' + aCell;\n#endif'); };
    mat.customProgramCacheKey = ()=>'gs-sku-atlas';
    const boxG = new THREE.BoxGeometry(1,1,1); boxG.translate(0,0.5,0);
    const cylG = new THREE.CylinderGeometry(0.5,0.5,1,12); cylG.translate(0,0.5,0);
    this.geos = {box:boxG, pack:boxG, cyl:cylG};
    // slots for every sku
    for(const it of this.items.values()) this.layoutSku(it);
    const groups = {box:[], cyl:[]}; for(const it of this.items.values()) for(const s of it.slots) groups[it.shape==='cyl'?'cyl':'box'].push(s);
    this.ims = {};
    for(const [k, list] of Object.entries(groups)){ const im = new THREE.InstancedMesh(this.geos[k], mat, Math.max(1, list.length));
      const cells = new Float32Array(list.length*2);
      list.forEach((s, i)=>{ s.im = im; s.i = i; const it = s.it; cells[i*2] = (it.cell % CELLS)/CELLS; cells[i*2+1] = 1 - (Math.floor(it.cell/CELLS)+1)/CELLS; });
      im.geometry = im.geometry.clone(); im.geometry.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
      im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false; im.layers.enable(LAYER.CCTV); im.layers.enable(LAYER.MIRROR); this.S.add(im); this.ims[k] = im; }
    for(const it of this.items.values()) this.buildTag(it);
    this.refreshAll();
    this.buildCases();
    this.buildTally();
  }
  faceGeom(face){
    const W = this.w; const f = W.shelfFaces.find(x=>x.id===face);
    if(face==='register-rack'){ const r = W.registerRack; return {axis:'x', z:r.z, nx:0, nz:1, a0:r.x0, a1:r.x1, boards:r.rows.map(y=>y), depth:0.22, rack:true}; }
    if(f && f.gap && !f._gapMapped){
      // a face with a doorway in it (the back run): lay stock out on the solid length only, then map across the gap
      const g0 = f.gap[0], g1 = f.gap[1], gl = g1 - g0, a0 = f.a0;
      const v = Object.assign({}, f, {a1: f.a1 - gl, _gapMapped: true});
      v.map = (a)=> a < g0 ? a : a + gl;
      v.realA0 = a0; return v;
    }
    return f;
  }
  layoutSku(it){
    const F = this.faceGeom(it.face); if(!F){ return; }
    const [dw, dh, dd] = it.shape==='cyl' ? [it.dims[0], it.dims[1], it.dims[0]] : it.dims;
    const slots = []; const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
    const push = (x, y, z, yaw=0, sx=dw, sy=dh, sz=dd)=>{ Qn.setFromAxisAngle(new THREE.Vector3(0,1,0), yaw); V.set(x,y,z); Sc.set(sx,sy,sz); M.compose(V, Qn, Sc); slots.push({it, m:M.clone(), pos:V.clone()}); };
    if(F.chest){ // ice: bags lying in the chest, two layers
      for(let i=0;i<it.shelfMax;i++){ const col = i%4, row = Math.floor(i/4)%2, lay = Math.floor(i/8); push(F.x0+0.13+col*0.22, F.top - 0.25 + lay*0.13, 2.08+row*0.3, 0.1*(i%3), dw*0.7, dh, dd); } }
    else if(F.spinner){ for(let i=0;i<it.shelfMax;i++){ const a = i/it.shelfMax*Math.PI*2, h = 0.95 + (i%3)*0.22; push(F.x + Math.sin(a)*0.07, h, F.z + Math.cos(a)*0.07, a); } }
    else {
      const bayLen = (F.a1 - F.a0)/it.nBays, b0 = F.a0 + bayLen*it.bay;
      const boards = F.boards.length, usedB = Math.min(boards, Math.max(1, Math.ceil(it.shelfMax/ Math.max(1, Math.floor((bayLen-0.06)/Math.max(dw,0.05)))))) ;
      const perB = Math.ceil(it.shelfMax/usedB), step = (bayLen-0.08)/perB;
      const sw = Math.min(dw, step*0.92), k = sw/dw;
      const inward = (F.rack ? 0.12 : F.cooler ? 0.16 : 0.2);
      const yaw = F.axis==='z' ? (F.nx > 0 ? Math.PI/2 : -Math.PI/2) : (F.nz > 0 ? 0 : Math.PI);
      const startBoard = boards - usedB >= 2 && !F.rack ? 1 : 0;      // leave the bottom board to big stuff
      const mapA = F.map || ((a)=>a);
      for(let i=0;i<it.shelfMax;i++){ const bi = startBoard + Math.floor(i/perB), j = i % perB; const a = mapA(b0 + 0.04 + step*(j+0.5));
        const y = F.boards[Math.min(boards-1, bi)] + 0.027;
        if(F.axis==='z'){ const x = (F.x ?? 0) - F.nx*inward; push(x, y, a, yaw, sw, dh*Math.min(1,0.6+k*0.4), dd); }
        else { const z = F.z - F.nz*inward; push(a, y, z, yaw, sw, dh*Math.min(1,0.6+k*0.4), dd); } }
      it.bayMid = mapA(b0 + bayLen/2); it.F = F;
    }
    it.slots = slots;
  }
  // where an NPC (or the clerk) stands to reach this sku, and which way they face
  standPoint(sku){ const it = this.items.get(sku); if(!it) return null; const F = it.F;
    if(it.face==='IC') return {x:5.7, z:1.45, yaw:Math.PI};
    if(it.face==='MR') return {x:2.4, z:1.8, yaw:Math.PI};
    if(it.sku==='coffee' || it.shelf==='coffee-station') return {x:-1.1, z:1.5, yaw:Math.PI};
    if(it.face==='register-rack') return {x:-5.2, z:-1.05, yaw:Math.PI};
    if(!F) return null;
    if(F.axis==='z') return {x:F.x + F.nx*0.62, z:it.bayMid, yaw: F.nx > 0 ? -Math.PI/2 : Math.PI/2};
    return {x:it.bayMid, z:F.z + F.nz*0.62, yaw: F.nz > 0 ? Math.PI : 0}; }
  shelfPoint(sku){ const it = this.items.get(sku); const s = it && it.slots[Math.max(0, it.qty-1)]; return s ? s.pos.clone().setY(s.pos.y + 0.1) : null; }
  buildTag(it){
    if(!it.slots.length || it.face==='IC' || it.face==='MR') return;
    const c = document.createElement('canvas'); c.width = 256; c.height = 48; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.056), new THREE.MeshBasicMaterial({map:t, toneMapped:false}));
    const F = it.F, y = (F.boards[0] ?? 0.15) + 0.045;
    if(F.axis==='z'){ m.position.set(F.x + F.nx*0.012, y, it.bayMid); m.rotation.y = F.nx > 0 ? Math.PI/2 : -Math.PI/2; }
    else { m.position.set(it.bayMid, it.face==='register-rack' ? 0.98 : y, F.z + F.nz*0.012); m.rotation.y = F.nz > 0 ? 0 : Math.PI; }
    this.S.add(m); it.tag = {c, t, m};
  }
  status(sku){ const it = this.items.get(sku); if(!it) return 'ok'; return it.qty <= 0 ? 'out' : it.qty <= it.lowAt ? 'low' : 'ok'; }
  tagText(it){ return `${(it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase()} ${it.qty}/${it.shelfMax}`; }
  drawTag(it){
    if(!it.tag) return; const {c, t} = it.tag, g = c.getContext('2d'), st = this.status(it.sku);
    g.fillStyle = st==='out' ? '#c8372d' : st==='low' ? '#f7d37a' : '#f1e6c6'; g.fillRect(0,0,256,48);
    g.fillStyle = st==='out' ? '#efe3c8' : '#2b1e12'; g.font = 'bold 22px "VT323", "Courier New", monospace'; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText(this.tagText(it), 8, 24); if(st!=='ok'){ g.textAlign = 'right'; g.fillStyle = st==='out' ? '#efe3c8' : '#c8372d'; g.fillText(st==='out' ? '✖ OUT' : '▼ LOW', 250, 24); }
    t.needsUpdate = true;
  }
  refresh(it){
    const zero = new THREE.Matrix4().makeScale(0,0,0);
    it.slots.forEach((s, i)=>{ s.im.setMatrixAt(s.i, i < it.qty ? s.m : zero); s.im.instanceMatrix.needsUpdate = true; });
    this.drawTag(it);
  }
  refreshAll(){ for(const it of this.items.values()) this.refresh(it); this.updateRegister(); }

  /* ---------- night start ---------- */
  startNight(n){
    this.night = n; const pct = this.stockRules.shelfStartPctByNight[String(n)] ?? 1;
    for(const it of this.items.values()){ it.qty = it.sku==='coffee' ? it.shelfMax : Math.round(it.shelfMax*pct); it.cases = it.casesBackRoom; it.outMin = 0; it.outRepNight = 0; it.wasLow = this.status(it.sku)!=='ok'; }
    if(this.ims) this.refreshAll();
    this.refreshCases(); this.drawTally();
    for(const it of this.items.values()) if(it.wasLow) this.emit('stock', {sku:it.sku, qty:it.qty, max:it.shelfMax, status:this.status(it.sku), start:true});
  }

  /* ---------- changes ---------- */
  take(sku, n = 1){ const it = this.items.get(sku); if(!it) return 0; const got = Math.min(n, it.qty); const before = this.status(sku); it.qty -= got; this.refresh(it); this.updateRegister();
    const st = this.status(sku); if(st !== before || st !== 'ok') this.emit('stock', {sku, qty:it.qty, max:it.shelfMax, status:st}); return got; }
  put(sku, n = 1){ const it = this.items.get(sku); if(!it) return 0; const room = it.shelfMax - it.qty, got = Math.min(n, room); it.qty += got; this.refresh(it); this.updateRegister();
    this.emit('stock', {sku, qty:it.qty, max:it.shelfMax, status:this.status(sku), restock:true}); return got; }
  // per game minute: OUT shelves cost -1 Rep per full hour (max -3 per SKU per night)
  tick(min, rep){
    for(const it of this.items.values()){ if(it.qty > 0 || it.sku==='coffee'){ it.outMin = 0; continue; }
      it.outMin += min; while(it.outMin >= 60){ it.outMin -= 60; if(it.outRepNight > -3){ it.outRepNight--; rep(-1, `${it.name} sat OUT for an hour`); } } }
  }
  lowList(){ return [...this.items.values()].filter(it=>it.sku!=='coffee' && this.status(it.sku)!=='ok'); }
  updateRegister(){
    const D = this.w.regDisplay; if(!D) return; const bad = this.lowList().sort((a,b)=>a.qty-b.qty).slice(0, 4);
    const txt = bad.length ? bad.map(it=>`${this.status(it.sku)==='out'?'OUT':'LOW'} ${(it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase().split(' ')[0]}`).join(' · ') : 'STOCK OK';
    this.regText = txt; const g = D.canvas.getContext('2d'); g.fillStyle = '#120a03'; g.fillRect(0,0,512,64); g.fillStyle = '#ffc45a'; g.font = 'bold 34px "VT323", "Courier New", monospace'; g.textBaseline = 'middle';
    g.fillText(txt, 10, 34); D.tex.needsUpdate = true;
  }
  // a single unit as its own tiny instanced mesh (NPC hand, counter)
  unitMesh(sku){ const it = this.items.get(sku); const k = it.shape==='cyl' ? 'cyl' : 'box';
    const im = new THREE.InstancedMesh(this.geos[k].clone(), this.mat, 1); const cells = new Float32Array([(it.cell % CELLS)/CELLS, 1 - (Math.floor(it.cell/CELLS)+1)/CELLS]);
    im.geometry.setAttribute('aCell', new THREE.InstancedBufferAttribute(cells, 2));
    const [dw, dh, dd] = it.shape==='cyl' ? [it.dims[0], it.dims[1], it.dims[0]] : it.dims; im.setMatrixAt(0, new THREE.Matrix4().makeScale(Math.min(dw,0.3), Math.min(dh,0.32), Math.min(dd,0.25)));
    im.frustumCulled = false; im.castShadow = true; im.layers.enable(LAYER.CCTV); im.layers.enable(LAYER.MIRROR); return im; }
  // a labelled cardboard case for the player to carry
  caseMesh(sku){ const it = this.items.get(sku); const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
    g.fillStyle = '#b08a5a'; g.fillRect(0,0,256,160); g.fillStyle = '#f1e6c6'; g.fillRect(24,30,208,100); g.strokeStyle = '#2b1e12'; g.lineWidth = 3; g.strokeRect(24,30,208,100);
    g.fillStyle = '#2b1e12'; g.textAlign = 'center'; g.font = 'bold 30px "Special Elite", "Courier New", monospace'; g.fillText((it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase().slice(0,14), 128, 72);
    g.font = '18px "Courier New", monospace'; g.fillText(`${it.caseSize} UNITS · THIS SIDE UP`, 128, 108);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const side = new THREE.MeshStandardMaterial({color:0xb08a5a, roughness:0.9}), lbl = new THREE.MeshStandardMaterial({map:t, roughness:0.9});
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42,0.28,0.32), [side, side, side, side, lbl, side]); m.castShadow = true; return m; }
  isPublic(sku){ const it = this.items.get(sku); if(!it || it.face==='register-rack') return false; return !!this.standPoint(sku); }
  wantedSkus(text){
    const U = String(text||'').toUpperCase(); const found = [];
    const keys = Object.entries(this.layout.purchaseWords||{}).sort((a,b)=>b[0].length-a[0].length);
    for(const [w, sku] of keys){ if(U.includes(w) && !found.includes(sku) && this.items.has(sku)) found.push(sku); }
    return found.slice(0, 2);
  }
  rowSize(sku){ const it = this.items.get(sku); return Math.max(1, it && it.rowSize || 1); }

  buildCases(){
    this.caseNodes = [];
    const racks = (this.w.caseRacks||[]).map(([x,z])=>({x, z, yaw:0}));
    racks.push({x:-9.0, z:-8.3, yaw:Math.PI/2});
    const skus = [...this.items.values()].filter(it=>it.sku!=='coffee' && (it.casesBackRoom||0)>0);
    let i = 0;
    for(const r of racks){
      for(let row=0; row<3 && i<skus.length; row++){
        for(let col=0; col<4 && i<skus.length; col++, i++){
          const it = skus[i], localX = (col-1.5)*0.36, y = 0.22+row*0.40, localZ = 0.14;
          const c = Math.cos(r.yaw), s = Math.sin(r.yaw);
          const x = r.x + localX*c + localZ*s, z = r.z - localX*s + localZ*c;
          const m = this.caseMesh(it.sku); m.position.set(x, y, z); m.rotation.y = r.yaw + (r.yaw ? 0 : Math.PI);
          m.layers.enable(LAYER.CCTV); this.S.add(m);
          this.caseNodes.push({sku:it.sku, mesh:m, x, y, z});
        }
      }
    }
    this.loose = [];
    this.refreshCases();
  }
  refreshCases(){
    if(!this.caseNodes) return;
    for(const n of this.caseNodes){ const it = this.items.get(n.sku); n.mesh.visible = !!(it && it.cases > 0); }
  }
  nearestCase(x, z, max=1.85){
    let best = null, bd = max;
    const nodes = [...(this.caseNodes||[]), ...(this.loose||[])];
    for(const n of nodes){ if(n.mesh && n.mesh.visible===false) continue; const d = Math.hypot(x-n.x, z-n.z); if(d < bd){ bd = d; best = n; } }
    return best;
  }
  takeCase(sku){ const it = this.items.get(sku); if(!it || it.cases <= 0) return false; it.cases--; this.refreshCases(); this.drawTally(); return true; }
  returnCase(sku){ const it = this.items.get(sku); if(!it) return; it.cases++; this.refreshCases(); this.drawTally(); }

  buildTally(){
    const c = document.createElement('canvas'); c.width = 512; c.height = 384;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.w.Q.aniso;
    const board = this.w.tallyBoard;
    if(board){ board.material = new THREE.MeshBasicMaterial({map:t, toneMapped:false}); }
    this.tally = {c, t}; this.drawTally();
  }
  drawTally(){
    if(!this.tally) return; const {c, t} = this.tally, g = c.getContext('2d');
    g.fillStyle = '#1a2a20'; g.fillRect(0,0,512,384);
    g.strokeStyle = '#3a4a3c'; g.strokeRect(8,8,496,368);
    g.fillStyle = '#d7e6c8'; g.font = 'bold 28px "Special Elite", "Courier New", monospace'; g.textAlign = 'center';
    g.fillText('STOCK  —  BACK ROOM', 256, 40);
    g.textAlign = 'left'; g.font = '22px "Special Elite", "Courier New", monospace';
    const low = this.lowList();
    let y = 74;
    if(!low.length){ g.fillStyle = '#9cba8a'; g.fillText('Shelves are stocked.', 28, y); y += 28; }
    else {
      g.fillStyle = '#e8c23d'; g.fillText('NEED ON THE FLOOR', 28, y); y += 28;
      g.font = '20px "Courier New", monospace';
      for(const it of low.slice(0, 8)){ g.fillStyle = it.qty<=0 ? '#c8372d' : '#f7d37a';
        g.fillText(`${it.qty<=0?'OUT':'LOW'}  ${(it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase().slice(0,16).padEnd(16)}  ${it.cases} cs`, 28, y); y += 24; }
    }
    y += 10; g.fillStyle = '#9cba8a'; g.font = '20px "Special Elite", "Courier New", monospace'; g.fillText('CASES ON THE RACK', 28, y); y += 24;
    g.font = '18px "Courier New", monospace'; g.fillStyle = '#d7e6c8';
    const lined = [...this.items.values()].filter(it=>it.sku!=='coffee' && it.cases>0).slice(0, 8);
    for(const it of lined){ g.fillText(`${String(it.cases).padStart(2)}  ${(it.name||it.sku).replace(/\s*\(.*\)/,'').toUpperCase().slice(0,18)}`, 28, y); y += 22; }
    t.needsUpdate = true;
  }

}
