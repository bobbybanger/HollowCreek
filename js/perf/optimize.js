
// PERFORMANCE PASS (Dec 20, 2026). Runs once after the world, graphics upgrade, static merge, actors and inventory are built.
//  1. Material dedupe: identical plain materials (same type + parameters + texture refs, no custom shader hooks) share one instance,
//     which lets the next step merge more meshes and cuts program / uniform churn.
//  2. Prop merge: static meshes are merged by (material, layers, shadow flags, attribute layout, 8 m cell) into world.mergedStatic.
//     Unlike perf/merge.js this also takes shadow casters and the sub-meshes of the 2005 GLB props (pumps, coolers, racks, cars...),
//     while leaving alone anything that moves or is looked up by name: animated subtrees (doors, cooler doors, hose/nozzle, switches,
//     fans, wheels), screens / LEDs / flicker nodes, transparent + shader materials, skinned / instanced / morph meshes,
//     hidden objects, and named anchor nodes used by gameplay.
//  3. Shadow hygiene: tiny decorative meshes (< 12 cm radius) stop casting shadows.
//  4. Static matrix freeze: every object whose local transform never changes gets matrixAutoUpdate = false after one updateMatrix().
//     Objects that code animates are detected structurally (door pivots, switches, traffic car roots / wheels / doors, actors).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const KEEP = new Set(['position', 'normal', 'uv', 'uv1', 'color', 'tangent']);
const MOVING_NAME = /door|hose|nozzle|wheel|fan|blade|spinner|switch|pivot|hinge|drawer|lid|flap|hand|clock_hand/i;
const SPECIAL_NAME = /screen|monitor|led|crt|reflector|mirror|flick|anchor|hide_|tell_|veil|glow|bulb|lamp_glow|eye|camera/i;
const CELL = 8;

function toFloat(g){
  const out = new THREE.BufferGeometry();
  for(const k of Object.keys(g.attributes)){ if(!KEEP.has(k)) continue; const a = g.attributes[k], n = a.count, s = a.itemSize, arr = new Float32Array(n * s);
    for(let i = 0; i < n; i++){ arr[i * s] = a.getX(i); if(s > 1) arr[i * s + 1] = a.getY(i); if(s > 2) arr[i * s + 2] = a.getZ(i); if(s > 3) arr[i * s + 3] = a.getW(i); }
    out.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
  if(g.index) out.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1));
  return out;
}

const MAT_KEYS = ['type', 'color', 'emissive', 'emissiveIntensity', 'roughness', 'metalness', 'opacity', 'transparent', 'alphaTest', 'side', 'depthWrite', 'depthTest',
  'vertexColors', 'flatShading', 'fog', 'toneMapped', 'envMapIntensity', 'blending', 'premultipliedAlpha', 'wireframe', 'visible', 'polygonOffset', 'polygonOffsetFactor',
  'polygonOffsetUnits', 'normalScale', 'aoMapIntensity', 'lightMapIntensity', 'dithering', 'shadowSide', 'colorWrite', 'stencilWrite', 'clippingPlanes', 'alphaHash'];
const TEX_KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'lightMap', 'envMap', 'displacementMap', 'specularMap'];
function matKey(m){
  if(!m || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return null;
  if(m.isMeshPhysicalMaterial) return null;
  if(m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) return null;
  if(Object.keys(m.userData || {}).length) return null;
  let k = '';
  for(const p of MAT_KEYS){ const v = m[p]; if(v === undefined) continue; k += p + ':' + (v && v.isColor ? v.getHexString() : (v && v.isVector2 ? v.x + ',' + v.y : String(v))) + ';'; }
  for(const p of TEX_KEYS){ const t = m[p]; k += p + ':' + (t ? t.uuid : '-') + ';'; }
  return k;
}
export function dedupeMaterials(scene){
  const canon = new Map(); let swapped = 0; const freed = new Set();
  scene.traverse(o => { if(!o.isMesh || !o.material || Array.isArray(o.material)) return; const k = matKey(o.material); if(!k) return;
    const c = canon.get(k); if(!c){ canon.set(k, o.material); return; } if(c !== o.material){ freed.add(o.material); o.material = c; swapped++; } });
  return { swapped, freed: freed.size };
}

function underMoving(o, scene, moving){
  for(let p = o; p && p !== scene; p = p.parent){ if(moving.has(p)) return true; if(p.name && MOVING_NAME.test(p.name)) return true; }
  return false;
}
function anyHidden(o, scene){ for(let p = o; p && p !== scene; p = p.parent) if(!p.visible) return true; return false; }

export function mergeProps(world, moving){
  const scene = world.scene; scene.updateMatrixWorld(true);
  const groups = new Map(); let cand = 0;
  const held = new Set();
  // meshes that gameplay code keeps references to (shelf tags, signs, flickerables...) must stay addressable: collect from world fields shallowly
  const collect = (root, depth, seen) => { if(!root || typeof root !== 'object' || seen.has(root) || depth < 0) return; seen.add(root);
    if(root.isObject3D){ if(root.isMesh) held.add(root); return; }
    if(root.isMaterial || root.isTexture || root.isBufferGeometry || ArrayBuffer.isView(root)) return;
    const vals = Array.isArray(root) ? root : (root instanceof Map ? [...root.values()] : Object.values(root));
    for(const v of vals) if(v && typeof v === 'object') collect(v, depth - 1, seen); };
  const seen = new Set();
  for(const [k, v] of Object.entries(world)){ if(k === 'scene' || k === 'r' || k === 'gltf' || k === 'manager' || k === 'propPack' || k === 'mergedStatic' || k === 'era2k' || k === 'detail') continue; collect(v, 3, seen); }
  scene.traverse(m => {
    if(!m.isMesh || m.isSkinnedMesh || m.isInstancedMesh || m.isPoints || m.isLine || m.isSprite) return;
    const mat = m.material; if(!mat || Array.isArray(mat) || mat.transparent || mat.isShaderMaterial || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return;
    const g = m.geometry; if(!g || !g.attributes.position || Object.keys(g.morphAttributes || {}).length) return;
    if(m.renderOrder) return;
    if(held.has(m)) return;
    if(m.name && SPECIAL_NAME.test(m.name)) return;
    if(m.userData && (m.userData.act2Keep || m.userData.noMerge || m.userData.interactive || m.userData.merged)) return;
    if(anyHidden(m, scene) || underMoving(m, scene, moving)) return;
    for(let p = m.parent; p && p !== scene; p = p.parent){ if(p.name && SPECIAL_NAME.test(p.name) && !/monitor-crt|Television/i.test(p.name)) return; if(p.userData && (p.userData.noMerge || p.userData.act2Keep)) return; }
    if(!g.boundingSphere) g.computeBoundingSphere();
    const r = g.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis(); if(r > 14) return;
    const c = g.boundingSphere.center.clone().applyMatrix4(m.matrixWorld);
    const layout = Object.keys(g.attributes).filter(k => KEEP.has(k)).sort().map(k => k + g.attributes[k].itemSize).join(',') + (g.index ? '|i' : '|n');
    const key = mat.uuid + '|' + m.layers.mask + '|' + (+m.castShadow) + '|' + (+m.receiveShadow) + '|' + layout + '|' + Math.floor(c.x / CELL) + ',' + Math.floor(c.z / CELL);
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
  return { candidates: cand, groups: made, removed };
}

export function shadowHygiene(scene){
  let off = 0; const s = new THREE.Vector3();
  scene.traverse(o => { if(!o.isMesh || !o.castShadow || o.isSkinnedMesh) return;
    if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(s); const r = o.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z);
    if(r < 0.12){ o.castShadow = false; off++; } });
  return off;
}

const DYNAMIC_ANC = /sedan|pickup|minivan|car|truck|suv|hatch|patrol|crossover|estate|offroad|actor|customer|npc|bernie|monster|creature|door|hose|nozzle|wheel/i;
export function freezeStatic(scene, moving){
  let frozen = 0;
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if(o === scene || !o.matrixAutoUpdate || o.isSkinnedMesh || o.isBone) return;
    if(!(o.isMesh || o.isLine || o.isPoints || o.isSprite)) return;   // groups / car roots / pivots keep updating
    let dyn = false; for(let p = o; p; p = p.parent){ if(moving.has(p)) { dyn = true; break; } if(p !== o && p.name && DYNAMIC_ANC.test(p.name)){ dyn = true; break; } }
    if(dyn) return;
    let skinned = false; o.traverse(n => { if(n.isSkinnedMesh || n.isBone) skinned = true; });
    if(skinned) return;
    o.updateMatrix(); o.matrixAutoUpdate = false; frozen++;
  });
  return frozen;
}

// objects whose local transforms are changed by game code
export function collectMoving(world, actors, extra = []){
  const moving = new Set();
  (world.doors || []).forEach(d => { if(d && d.pivot) moving.add(d.pivot); });
  (world.switches || []).forEach(s => s && moving.add(s));
  if(world.skyDome) moving.add(world.skyDome);
  if(actors && actors.list) actors.list.forEach(a => { if(a.root) a.root.traverse(n => moving.add(n)); });
  extra.forEach(o => o && moving.add(o));
  return moving;
}

export function optimizeScene(world, actors, traffic){
  const t0 = performance.now(); const scene = world.scene;
  const stats = {};
  const moving = collectMoving(world, actors);
  // traffic cars move as wholes; their roots are frozen safely only if traffic updates matrixWorld itself, so keep every traffic object dynamic
  if(traffic && traffic.cars) traffic.cars.forEach(c => { const root = c.g || c.car; if(root) root.traverse(n => moving.add(n)); });
  try{ stats.dedupe = dedupeMaterials(scene); }catch(e){ stats.dedupe = String(e && e.message); }
  try{ stats.merge = mergeProps(world, moving); }catch(e){ stats.merge = String(e && e.message); }
  try{ stats.smallCastersOff = shadowHygiene(scene); }catch(e){ stats.smallCastersOff = -1; }
  try{ stats.frozen = freezeStatic(scene, moving); }catch(e){ stats.frozen = -1; }
  stats.ms = Math.round(performance.now() - t0);
  world._optStats = stats;
  return stats;
}

