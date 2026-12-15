// Static-mesh merge pass (PERFORMANCE.md §3.1). Runs once after World.build().
// Groups static station meshes by (material instance, layers, shadow flags, attribute layout, 6 m area cell) and
// merges each group into one mesh with BufferGeometryUtils.mergeGeometries. Anything that code can still reach
// (referenced from world fields, named interactive nodes, transparent, skinned, instanced, morph, multi-material)
// is left alone, so every gameplay object keeps working. Merged meshes live in one scene child (world.mergedStatic),
// so Weekend.showStation() hides/shows them with the rest of the station.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const SKIP_NAME = /door|hose|nozzle|screen|monitor|mirror|reflector|crt|tell_|veil|prop_|chore|mop|broom|salt|payroll|a3-|sign_flick|flicker|light|lamp_glow|bulb/i;

// Object3D refs reachable from an object's own fields (depth-limited): anything code holds is not merged.
function collectRefs(root, depth, out, seen){
  if(!root || typeof root !== 'object' || seen.has(root) || depth < 0) return;
  seen.add(root);
  if(root.isObject3D){ out.add(root); return; }
  if(root.isMaterial || root.isTexture || root.isBufferGeometry || ArrayBuffer.isView(root)) return;
  const vals = Array.isArray(root) ? root : (root instanceof Map ? [...root.values()] : Object.values(root));
  for(const v of vals) if(v && typeof v === 'object') collectRefs(v, depth-1, out, seen);
}

const KEEP = new Set(['position', 'normal', 'uv', 'uv1', 'color', 'tangent']);
// plain Float32 copy of the geometry (de-interleaves and de-quantizes gltfpack/meshopt attributes)
function toFloat(g){
  const out = new THREE.BufferGeometry();
  for(const k of Object.keys(g.attributes)){ if(!KEEP.has(k)) continue; const a = g.attributes[k], n = a.count, s = a.itemSize, arr = new Float32Array(n * s);
    for(let i = 0; i < n; i++){ arr[i*s] = a.getX(i); if(s > 1) arr[i*s+1] = a.getY(i); if(s > 2) arr[i*s+2] = a.getZ(i); if(s > 3) arr[i*s+3] = a.getW(i); }
    out.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
  if(g.index) out.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1));
  return out;
}
export function mergeStatic(world, opt = {}){
  const scene = world.scene, t0 = performance.now();
  const held = new Set(); const seen = new Set();
  for(const [k, v] of Object.entries(world)){ if(k === 'scene' || k === 'r' || k === 'gltf' || k === 'manager' || k === 'propPack' || k === 'mergedStatic') continue; collectRefs(v, 3, held, seen); }
  (opt.extraRefs || []).forEach(o => collectRefs(o, 3, held, seen));
  scene.updateMatrixWorld(true);
  const blocked = (m)=>{ for(let o = m; o && o !== scene; o = o.parent){
    if(held.has(o) && (o === m || o.children.length < 40)) return true;
    if(!o.visible) return true; if(o.name && SKIP_NAME.test(o.name)) return true;
    if(o.userData && (o.userData.act2Keep || o.userData.noMerge || o.userData.interactive)) return true; } return false; };
  const groups = new Map(); let cand = 0;
  scene.traverse(m=>{
    if(!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.isPoints || m.isLine) return;
    const mat = m.material; if(!mat || Array.isArray(mat) || mat.transparent || mat.isShaderMaterial || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
    const g = m.geometry; if(!g || !g.attributes.position || Object.keys(g.morphAttributes || {}).length) return;
    if(m.renderOrder || m.castShadow) return; // shadow casters stay separate so merged bounds never grow the shadow pass
    if(held.has(m) || blocked(m)) return;
    if(!g.boundingSphere) g.computeBoundingSphere();
    const r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis(); if(r > 12) return;
    const c = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld);
    const layout = Object.keys(g.attributes).filter(k => KEEP.has(k)).sort().map(k => k + g.attributes[k].itemSize).join(',') + (g.index ? '|i' : '|n');
    const key = mat.uuid + '|' + m.layers.mask + '|' + (+m.castShadow) + (+m.receiveShadow) + '|' + layout + '|' + Math.floor(c.x / 6) + ',' + Math.floor(c.z / 6);
    let arr = groups.get(key); if(!arr) groups.set(key, arr = []); arr.push(m); cand++;
  });
  const out = world.mergedStatic || new THREE.Group(); out.name = 'merged-static'; if(!out.parent) scene.add(out);
  let removed = 0, made = 0;
  for(const arr of groups.values()){
    if(arr.length < 2) continue;
    const geos = arr.map(m => { const gg = toFloat(m.geometry); gg.applyMatrix4(m.matrixWorld); return gg; });
    let merged = null; try{ merged = mergeGeometries(geos, false); }catch(e){ merged = null; }
    geos.forEach(g => g.dispose());
    if(!merged) continue;
    const src = arr[0]; const mm = new THREE.Mesh(merged, src.material);
    mm.castShadow = src.castShadow; mm.receiveShadow = src.receiveShadow; mm.layers.mask = src.layers.mask; mm.matrixAutoUpdate = false; mm.updateMatrix();
    mm.userData.merged = arr.length; out.add(mm); made++;
    for(const m of arr){ m.parent.remove(m); removed++; }
  }
  // empty groups left behind are harmless; report numbers for the dev log / ?perf HUD
  world._mergeStats = { candidates: cand, groups: made, removed, ms: Math.round(performance.now() - t0) };
  return world._mergeStats;
}
