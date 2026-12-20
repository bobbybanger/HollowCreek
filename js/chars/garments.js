// FIX PASS (Dec 20, 2026): clothing as separate garment shells with real fabric ease.
// The chars2k tops / bottoms are modelled as a skin-tight copy of the body, so after body shaping the bust, waist and seat read as
// painted-on. Here each clothing mesh gets its own garment geometry (same skeleton + skin weights, so it animates exactly with the
// body): the cloth is pushed off the skin by a fabric ease, the offset is smoothed over the surface so the cloth BRIDGES hollows
// (under the bust, waist, small of the back) instead of vacuum-sealing into every contour, and it is clamped to stay outside the
// skin. Cut edges (neckline, cuffs, hems, waistband) get a small rolled rim of fabric thickness. Fit varies per character / fabric:
// loose flannel, hoodies, fleece and dresses hang; knits and jeans skim gently; nothing is skin-tight.
import * as THREE from 'three';
import { FAB } from './fabric.js';

const LOOSE = new Set([FAB.FLANNEL, FAB.FLEECE, FAB.CANVAS, FAB.LEATHER, FAB.SUEDE, FAB.DRESS, FAB.CORD]);
const SKIM = new Set([FAB.KNIT, FAB.JERSEY, FAB.LINEN, FAB.SHIRT, FAB.COTTON, FAB.SUIT, FAB.DENIM]);

function garmentKind(m){ const ms = Array.isArray(m.material) ? m.material : [m.material]; for(const x of ms){ const n = ((x && x.name) || '').toLowerCase(); if(n === 'top' || n === 'bottom') return n; } return null; }

function buildAdjacency(g, P){
  const idx = g.index ? g.index.array : null; const n = P.count;
  const adj = Array.from({ length: n }, () => []);
  const weld = new Int32Array(n); const map = new Map();
  for(let i = 0; i < n; i++){ const k = Math.round(P.getX(i) * 1e4) + '_' + Math.round(P.getY(i) * 1e4) + '_' + Math.round(P.getZ(i) * 1e4); if(map.has(k)) weld[i] = map.get(k); else { map.set(k, i); weld[i] = i; } }
  const edgeCount = new Map();
  const tri = idx ? idx.length / 3 : n / 3;
  const at = (t, k) => idx ? idx[t * 3 + k] : t * 3 + k;
  for(let t = 0; t < tri; t++){ const a = weld[at(t, 0)], b = weld[at(t, 1)], c = weld[at(t, 2)];
    const add = (p, q) => { if(p === q) return; if(!adj[p].includes(q)) adj[p].push(q); if(!adj[q].includes(p)) adj[q].push(p); const key = p < q ? p * n + q : q * n + p; edgeCount.set(key, (edgeCount.get(key) || 0) + 1); };
    add(a, b); add(b, c); add(c, a); }
  const boundary = new Uint8Array(n);
  for(const [key, cnt] of edgeCount){ if(cnt === 1){ const p = Math.floor(key / n), q = key % n; boundary[p] = 1; boundary[q] = 1; } }
  return { adj, weld, boundary };
}

export function buildGarments(body, L){
  const meshes = [];
  body.traverse(m => { if(m.isSkinnedMesh && !m.userData.garment && garmentKind(m)) meshes.push(m); });
  if(!meshes.length) return 0;
  const female = !!(L && L.female);
  let built = 0;
  for(const m of meshes){
    try{
      const kind = garmentKind(m);
      const g = m.geometry.clone();
      if(!g.attributes.normal) g.computeVertexNormals();
      const P = g.attributes.position, N = g.attributes.normal;
      const n = P.count;
      // metres per local unit (geometry may be authored in cm)
      m.updateWorldMatrix(true, false); const ws = m.getWorldScale(new THREE.Vector3()); const unit = Math.max(1e-6, (Math.abs(ws.x) + Math.abs(ws.y) + Math.abs(ws.z)) / 3);
      const fab = L ? (kind === 'top' ? L.topFab : L.botFab) : null;
      let ease = LOOSE.has(fab) ? 0.030 : SKIM.has(fab) ? 0.021 : 0.025;        // metres of air between skin and cloth
      if(kind === 'bottom') ease *= 0.85;
      const seed = L && L.seed != null ? L.seed : 0.5;
      ease *= 0.9 + 0.25 * seed;                                               // varied fits: some a bit roomier
      const d = ease / unit;
      const { adj, weld, boundary } = buildAdjacency(g, P);
      // base offset
      const off = new Float32Array(n);
      for(let i = 0; i < n; i++) off[weld[i]] = d * (boundary[weld[i]] ? 0.45 : 1.0);   // hems / necklines / cuffs sit closer, like a finished edge
      // smooth the offset field: cloth bridges concavities instead of following them
      let cur = off, nxt = new Float32Array(n);
      const iters = kind === 'top' ? 26 : 14;
      for(let it = 0; it < iters; it++){
        for(let i = 0; i < n; i++){ if(weld[i] !== i) continue; const a = adj[i]; if(!a.length){ nxt[i] = cur[i]; continue; }
          let s = 0; for(const j of a) s += cur[j]; const avg = s / a.length;
          nxt[i] = boundary[i] ? cur[i] * 0.6 + avg * 0.4 : cur[i] * 0.35 + avg * 0.65; }
        const t = cur; cur = nxt; nxt = t;
      }
      // fabric never sinks into the body: keep at least ~55% of the ease, and never balloon past ~2.1x
      const mn = d * 0.7, mx = d * 2.4;
      for(let i = 0; i < n; i++){ const w = weld[i]; let o = cur[w]; o = Math.max(boundary[w] ? d * 0.3 : mn, Math.min(mx, o)); cur[w] = o; }
      const arr = new Float32Array(n * 3);
      // gentle vertical drape: tops hang slightly straighter below the chest
      for(let i = 0; i < n; i++){ const o = cur[weld[i]];
        arr[i * 3] = P.getX(i) + N.getX(i) * o; arr[i * 3 + 1] = P.getY(i) + N.getY(i) * o; arr[i * 3 + 2] = P.getZ(i) + N.getZ(i) * o; }
      // smooth the garment surface lightly (removes the painted-on muscle / bust relief)
      const pos = arr;
      for(let it = 0; it < (kind === 'top' ? 7 : 4); it++){
        const src = pos.slice();
        for(let i = 0; i < n; i++){ const w = weld[i]; const a = adj[w]; if(!a.length || boundary[w]) continue;
          for(let k = 0; k < 3; k++){ let s = 0; for(const j of a) s += src[j * 3 + k]; pos[i * 3 + k] = src[i * 3 + k] * 0.5 + (s / a.length) * 0.5; } }
        // re-clamp: after smoothing, push back out if cloth moved inside the ease floor
        for(let i = 0; i < n; i++){ const dx = pos[i * 3] - P.getX(i), dy = pos[i * 3 + 1] - P.getY(i), dz = pos[i * 3 + 2] - P.getZ(i);
          const along = dx * N.getX(i) + dy * N.getY(i) + dz * N.getZ(i); const floor = boundary[weld[i]] ? d * 0.25 : mn;
          if(along < floor){ const add = floor - along; pos[i * 3] += N.getX(i) * add; pos[i * 3 + 1] += N.getY(i) * add; pos[i * 3 + 2] += N.getZ(i) * add; } }
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      if(kind === 'top') extendHem(g, m, weld, boundary, d);
      g.computeVertexNormals();
      const gm = m.clone(false);
      gm.geometry = g; gm.name = m.name + '_garment'; gm.userData.garment = true;
      gm.material = m.material; gm.castShadow = m.castShadow; gm.frustumCulled = false;
      gm.bind(m.skeleton, m.bindMatrix);
      m.parent.add(gm);
      m.visible = false;            // the tight source shell is replaced by the garment
      m.userData.replacedByGarment = true;
      built++;
    }catch(e){ console.warn('garment', e && e.message); }
  }
  void female;
  return built;
}

// Shirt / sweater / jacket hem: the source top ends at the waist, so a top in the same colour as the trousers reads as one
// bodysuit. Drop the torso hem (not the sleeve cuffs) to just below the hip crease so the top hangs over the waistband as its own
// piece, flaring slightly, with the hem vertices re-weighted onto the pelvis / spine so the hanging cloth follows the hips, not the legs.
function extendHem(g, m, weld, boundary, d){
  const P = g.attributes.position, n = P.count;
  const SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
  let yMin = 1e9; for(let i = 0; i < n; i++){ yMin = Math.min(yMin, P.getY(i)); }
  const torsoX = 0.36;                                   // local units; sleeves / cuffs sit further out (|x| > ~0.5)
  const hem = [];
  for(let i = 0; i < n; i++){ const w = weld[i]; if(!boundary[w]) continue; if(Math.abs(P.getX(i)) > torsoX) continue; if(P.getY(i) > yMin + 0.07) continue; hem.push(w); }
  if(hem.length < 8) return;
  m.updateWorldMatrix(true, false); const ws = m.getWorldScale(new THREE.Vector3()); const unit = Math.max(1e-6, (Math.abs(ws.x) + Math.abs(ws.y) + Math.abs(ws.z)) / 3);
  const drop = 0.15 / unit;                               // ~15 cm: waist -> just under the hip crease
  const band = 0.16;                                      // local units above the hem that stretch with it
  let hemY = 0, cx = 0, cz = 0; for(const w of hem){ hemY += P.getY(w); cx += P.getX(w); cz += P.getZ(w); } hemY /= hem.length; cx /= hem.length; cz /= hem.length;
  const bones = m.skeleton.bones.map(b => b.name.toLowerCase());
  const pelvis = bones.findIndex(b => b === 'pelvis'), sp1 = bones.findIndex(b => b === 'spine_01');
  for(let i = 0; i < n; i++){
    const w = weld[i]; if(Math.abs(P.getX(w)) > torsoX + 0.06) continue;
    const h = P.getY(w) - hemY; if(h > band || h < -0.05) continue;
    const t = Math.max(0, Math.min(1, 1 - h / band)); let k = t * t * (3 - 2 * t);
    if(boundary[w] && h < 0.05) k = 1;                      // every hem-edge vertex drops fully -> level hem
    if(k <= 0.001) continue;
    let ny = P.getY(i) - drop * k;
    if(boundary[w] && h < 0.05) ny = hemY - drop;          // flatten the hem edge to one height
    P.setY(i, ny);
    const ox = P.getX(i) - cx, oz = P.getZ(i) - cz; const f = 1 + 0.06 * k;
    P.setX(i, cx + ox * f); P.setZ(i, cz + oz * f);
    if(SI && SW && pelvis >= 0 && k > 0.05){
      const ids = [SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)], wts = [SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)];
      const mix = Math.min(1, (k - 0.05) / 0.45);
      const acc = new Map();
      for(let q = 0; q < 4; q++) acc.set(ids[q], (acc.get(ids[q]) || 0) + wts[q] * (1 - mix));
      acc.set(pelvis, (acc.get(pelvis) || 0) + 0.8 * mix); const s2 = sp1 >= 0 ? sp1 : pelvis; acc.set(s2, (acc.get(s2) || 0) + 0.2 * mix);
      const top = [...acc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4); const sum = top.reduce((s, e) => s + e[1], 0) || 1;
      for(let q = 0; q < 4; q++){ const e = top[q] || [0, 0]; ids[q] = e[0]; wts[q] = e[1] / sum; }
      SI.setXYZW(i, ids[0], ids[1], ids[2], ids[3]); SW.setXYZW(i, wts[0], wts[1], wts[2], wts[3]);
    }
  }
  P.needsUpdate = true; if(SI){ SI.needsUpdate = true; SW.needsUpdate = true; }
  void d;
}
