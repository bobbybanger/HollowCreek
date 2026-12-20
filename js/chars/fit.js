// CHARACTER REALISM POLISH (Dec 20, 2026): exact accessory fitting on every rig and every canon / town character.
// After an actor is dressed, its headwear, glasses, masks and neckwear are re-fitted to THAT model's measured head
// (js/chars/measure.js): hats sit on the skull at the brow line and clear the hair, glasses rest on the nose bridge
// with the arms reaching the temples, the trucker's built-in cap is only kept where the character wears a cap.
import * as THREE from 'three';
import { measureHead } from './measure.js';

const _v = new THREE.Vector3(), _b = new THREE.Box3();

// world-space -> head frame box of an object (visible meshes only)
function visibleChain(m, obj){ for(let p = m; p; p = p.parent){ if(!p.visible) return false; if(p === obj) break; } return true; }
function boxInHead(obj, headInv, filter){
  const box = new THREE.Box3(); box.makeEmpty();
  obj.updateWorldMatrix(true, true);
  const visit = (m) => {
    if(!m.isMesh || !m.geometry || !visibleChain(m, obj)) return;
    if(filter && !filter(m)) return;
    const P = m.geometry.attributes.position; if(!P) return;
    const mm = new THREE.Matrix4().multiplyMatrices(headInv, m.matrixWorld);
    for(let i = 0; i < P.count; i++){ _v.fromBufferAttribute(P, i); if(m.isSkinnedMesh) m.applyBoneTransform(i, _v); _v.applyMatrix4(mm); box.expandByPoint(_v); }
  };
  if(obj.isMesh) visit(obj);
  obj.traverse(m => { if(m !== obj) visit(m); });
  return box;
}

// apply a head-frame transform (scale about pivot, then translate) to an object living anywhere in the graph
function xformHead(obj, headM, pivot, s, t){
  obj.updateWorldMatrix(true, false);
  const parent = obj.parent; parent.updateWorldMatrix(true, false);
  const toHead = new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().copy(headM).invert(), obj.matrixWorld);
  const T = new THREE.Matrix4().makeTranslation(t.x, t.y, t.z);
  const S = new THREE.Matrix4().makeScale(s.x, s.y, s.z);
  const P = new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z);
  const Pi = new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z);
  const X = new THREE.Matrix4().multiplyMatrices(T, P).multiply(S).multiply(Pi);
  const newWorld = new THREE.Matrix4().multiplyMatrices(headM, X).multiply(toHead);
  const local = new THREE.Matrix4().multiplyMatrices(new THREE.Matrix4().copy(parent.matrixWorld).invert(), newWorld);
  local.decompose(obj.position, obj.quaternion, obj.scale);
  obj.updateWorldMatrix(false, true);
}

// hat fit rules: rim = where the lower edge of the hat body sits relative to the brow; w = target half width / head half width
const HAT_RULES = {
  cap:      { rim: -0.012, w: 1.10, depth: 1.08, brim: true },
  mesh:     { rim: -0.012, w: 1.10, depth: 1.08, brim: true },
  hunting:  { rim: -0.012, w: 1.10, depth: 1.08, brim: true },
  fedora:   { rim: -0.022, w: 1.16, depth: 1.14, brimmed: true },
  campaign: { rim: -0.02, w: 1.16, depth: 1.14, brimmed: true },
  hardhat:  { rim: -0.014, w: 1.16, depth: 1.14, brimmed: true },
  scarf:    { rim: -0.03, w: 1.08, depth: 1.08 },
  bonnet:   { rim: -0.02, w: 1.10, depth: 1.06 },
  bandana:  { rim: -0.004, w: 1.08, depth: 1.06, frontRim: 0.034 },
  rigcap:   { rim: -0.012, w: 1.10, depth: 1.08 }
};

function fitHat(group, type, F, headM, extraMeshes){
  const rule = HAT_RULES[type] || HAT_RULES.cap;
  const headInv = F.headInv;
  const all = boxInHead(group, headInv);
  if(extraMeshes) for(const m of extraMeshes) all.union(boxInHead(m, headInv));
  if(all.isEmpty()) return null;
  // body = the part that wraps the skull (brims, knots and tails excluded)
  const bodyFilter = rule.brimmed ? (m => m.geometry.type !== 'CylinderGeometry' || m.geometry.parameters.radiusTop < 0.15 || m.geometry.parameters.height > 0.05)
                   : (type === 'scarf' || type === 'bonnet' || type === 'bandana') ? (m => !(m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius < 0.05) && m.geometry.type !== 'ConeGeometry')
                   : null;
  let body = bodyFilter ? boxInHead(group, headInv, bodyFilter) : all.clone();
  if(extraMeshes && !rule.brimmed) for(const m of extraMeshes) body.union(boxInHead(m, headInv));
  if(body.isEmpty()) body = all.clone();
  const bSize = body.getSize(new THREE.Vector3()), bCtr = body.getCenter(new THREE.Vector3());
  // wraps (bonnet / scarf / bandana) must enclose the hair, including side buns; rigid hats only clear a little hair
  const headHalfW = rule.wrapHair ? Math.max(F.skullW, Math.min(F.hairSide, F.skullW * 1.75)) : Math.max(F.skullW, Math.min(F.hairSide, F.skullW * 1.22));
  const sx = THREE.MathUtils.clamp((headHalfW * rule.w + 0.005) / Math.max(1e-3, bSize.x / 2), 0.6, 1.5);
  const headDepth = F.allFront - F.allBack;
  const sz = THREE.MathUtils.clamp((headDepth * rule.depth / 2 + 0.005) / Math.max(1e-3, bSize.z / 2), 0.6, 1.5);
  const sy = THREE.MathUtils.clamp((sx + sz) / 2, 0.75, 1.2);
  const s = new THREE.Vector3(sx, sy, sz);
  let rimY = body.min.y;
  if(rule.brimmed) rimY = all.min.y;          // brim underside rests at the brow line
  const pivot = new THREE.Vector3(bCtr.x, rimY, bCtr.z);
  let wantRim = F.browY + rule.rim;
  if(rule.frontRim != null){
    // shallow caps (bandana) tilt back, so seat the FRONT edge on the hairline instead of the lowest (back) edge
    let frontLow = Infinity;
    group.traverse(m => { if(!m.isMesh || (bodyFilter && !bodyFilter(m))) return; const P = m.geometry.attributes.position; if(!P) return;
      const mm = new THREE.Matrix4().multiplyMatrices(headInv, m.matrixWorld);
      for(let i = 0; i < P.count; i++){ _v.fromBufferAttribute(P, i); _v.applyMatrix4(mm); if(Math.abs(_v.x - bCtr.x) < 0.04 && _v.z > bCtr.z + 0.05) frontLow = Math.min(frontLow, _v.y); } });
    if(isFinite(frontLow)){ rimY = frontLow; pivot.y = frontLow; wantRim = F.browY + rule.frontRim; }
  }
  const wantCz = (F.allFront + F.allBack) / 2 + (rule.back || 0);
  const t = new THREE.Vector3(F.cx - bCtr.x, wantRim - rimY, wantCz - bCtr.z);
  xformHead(group, headM, pivot, s, t);
  if(extraMeshes) for(const m of extraMeshes) xformHead(m, headM, pivot, s, t);
  if(type === 'bonnet'){
    // rain bonnet: widen sideways to cover the buns, keep the front edge up on the hairline (never down over the glasses)
    const after = boxInHead(group, headInv, bodyFilter);
    const halfW = (after.max.x - after.min.x) / 2;
    const wantHalf = Math.max(F.skullW * 1.12, Math.min(F.hairSide, F.skullW * 1.7) * 1.04);
    const kx = THREE.MathUtils.clamp(wantHalf / Math.max(1e-3, halfW), 1.0, 1.45);
    const c = after.getCenter(new THREE.Vector3());
    xformHead(group, headM, new THREE.Vector3(c.x, c.y, c.z), new THREE.Vector3(kx, 1.0, 1.0), new THREE.Vector3(0, 0, -0.012));
    // front edge must stay above the brow line
    let frontLow = Infinity;
    group.traverse(m => { if(!m.isMesh || m.geometry.type !== 'SphereGeometry' || m.geometry.parameters.radius < 0.05) return; const P = m.geometry.attributes.position;
      const mm = new THREE.Matrix4().multiplyMatrices(headInv, m.matrixWorld);
      for(let i = 0; i < P.count; i++){ _v.fromBufferAttribute(P, i); _v.applyMatrix4(mm); if(Math.abs(_v.x - F.cx) < 0.05 && _v.z > F.cz + 0.04) frontLow = Math.min(frontLow, _v.y); } });
    if(isFinite(frontLow) && frontLow < F.browY + 0.012) xformHead(group, headM, c, new THREE.Vector3(1, 1, 1), new THREE.Vector3(0, Math.min(0.05, F.browY + 0.012 - frontLow), 0));
  }
  if(rule.wrap){
    // pull the shell down so it covers the crown and the back of the hair (it used to perch on top as a dome)
    const after = boxInHead(group, headInv, bodyFilter);
    const drop = Math.min(0, (F.browY + 0.075) - after.min.y);
    if(drop < 0) xformHead(group, headM, pivot, new THREE.Vector3(1, 1, 1), new THREE.Vector3(0, Math.max(drop, -0.06), -0.006));
  }
  return { type, s: s.toArray().map(v => +v.toFixed(3)), rim: +wantRim.toFixed(3) };
}

function fitGlasses(meshes, F, headM){
  if(!meshes.length) return null;
  const box = new THREE.Box3().makeEmpty(); for(const m of meshes) box.union(boxInHead(m, F.headInv));
  if(box.isEmpty()) return null;
  const ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  // lens front should sit just in front of the face at eye level; width across temples
  const templeHalf = F.skullW * 1.02;
  const curHalf = size.x / 2;
  const sx = THREE.MathUtils.clamp(templeHalf / Math.max(1e-3, curHalf), 0.6, 1.5);
  const s = new THREE.Vector3(sx, Math.min(1.15, Math.max(0.85, sx)), 1);
  // arms run back to the ears: scale depth so the arm ends near the ear (skull back half)
  const wantFront = F.faceZ + 0.012;
  const front = box.max.z;
  const t = new THREE.Vector3(F.eyeCx - ctr.x, F.eyeY - ctr.y, wantFront - front);
  // depth scale: keep arms ending around the ear line
  const armBack = box.min.z; const wantBack = F.cz - F.skullW * 0.35;
  s.z = THREE.MathUtils.clamp((wantFront - wantBack) / Math.max(1e-3, front - armBack), 0.6, 1.5);
  const pivot = new THREE.Vector3(ctr.x, ctr.y, front);
  for(const m of meshes) xformHead(m, headM, pivot, s, t);
  return { s: s.toArray().map(v => +v.toFixed(3)) };
}

export function fitAccessories(A, a, id, look){
  try{
    if(!a || !a.head || a.mon) return null;
    // place the accessory anchor exactly where Actors.update puts it (head bone + 0.08 m, root-local)
    a.root.updateMatrixWorld(true);
    const hp = a.head.getWorldPosition(new THREE.Vector3());
    const inv = new THREE.Matrix4().copy(a.root.matrixWorld).invert();
    a.acc.position.copy(hp).applyMatrix4(inv); a.acc.position.y += 0.08;
    a.root.updateMatrixWorld(true);
    const F = measureHead(a); if(!F) return null;
    a.fit = F;
    const headM = a.head.matrixWorld.clone();
    const res = { hats: [], glasses: null };
    // --- rig cap (male-trucker) ---
    const rigCap = []; a.model.traverse(n => { if(/^prop_cap/.test(n.name)) rigCap.push(n); });
    const ownHat = !!(a.acc.userData && (a.acc.userData.hat || a.acc.userData.mask));
    const wantsRigCap = id ? !!(id.hat && id.hat.t === 'straw') : !!(look && look.hat === 'cap');
    if(rigCap.length){
      const keep = wantsRigCap && !ownHat && !(id && id.bernie);
      rigCap.forEach(n => { n.visible = keep; });
      if(keep) res.hats.push(fitRigCap(rigCap, F, headM));
    }
    // --- identity / legacy hats ---
    const hat = a.acc.userData && a.acc.userData.hat;
    if(hat){
      let type = hat.userData.hatType;
      if(!type){ type = id && id.hat ? id.hat.t : (look && look.hat) || 'fedora'; }
      res.hats.push(fitHat(hat, type, F, headM));
    }
    // --- masks ---
    const maskMeshes = [];
    a.acc.children.forEach(c => { if(c.isMesh && c.geometry && c.geometry.type === 'SphereGeometry' && !c.userData.beard) maskMeshes.push(c); });
    // --- glasses: torus + circle lens + thin arm boxes directly under acc ---
    const gl = a.acc.children.filter(c => c.isMesh && (c.geometry.type === 'TorusGeometry' || (c.geometry.type === 'CircleGeometry' && c.geometry.parameters.radius > 0.01)));
    if(gl.length){
      const arms = a.acc.children.filter(c => c.isMesh && c.geometry.type === 'BoxGeometry' && c.geometry.parameters && c.geometry.parameters.depth > 0.08 && c.geometry.parameters.width < 0.01);
      res.glasses = fitGlasses(gl.concat(arms), F, headM);
    }
    // bernie: glasses live on the head bone
    if(id && id.bernie){
      const bg = []; a.model.traverse(m => { if(m.isMesh && !m.isSkinnedMesh && /^(Torus|Circle)Geometry$/.test(m.geometry.type) && m.parent && m.parent.isBone && /head/i.test(m.parent.name)) bg.push(m); });
      const arms = []; a.model.traverse(m => { if(m.isMesh && !m.isSkinnedMesh && m.geometry.type === 'BoxGeometry' && m.parent && m.parent.isBone && /head/i.test(m.parent.name) && m.geometry.parameters.depth > 0.05) arms.push(m); });
      if(bg.length) res.glasses = fitGlasses(bg.concat(arms), F, headM);
      // remove any stray cap left on her (legacy regular cap)
      if(a.acc.userData && a.acc.userData.hat){ a.acc.remove(a.acc.userData.hat); a.acc.userData.hat = null; }
    }
    void maskMeshes;
    a.fitRes = res;
    return res;
  }catch(e){ console.warn('fit', e && e.message); return null; }
}
function fitRigCap(meshes, F, headM){
  const box = new THREE.Box3().makeEmpty(); for(const m of meshes) box.union(boxInHead(m, F.headInv));
  if(box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const crown = meshes.find(m => m.name === 'prop_cap') || meshes[0];
  const cb = boxInHead(crown, F.headInv);
  const bodyW = (cb.max.x - cb.min.x) / 2;
  const headHalfW = Math.max(F.skullW, Math.min(F.hairSide, F.skullW * 1.25));
  const sxz = THREE.MathUtils.clamp((headHalfW * 1.1 + 0.004) / Math.max(1e-3, bodyW), 0.55, 1.6);
  const s = new THREE.Vector3(sxz, Math.min(sxz, 1.08), sxz);
  const rimY = cb.min.y;
  const pivot = new THREE.Vector3(ctr.x, rimY, ctr.z);
  const wantCz = (F.allFront + F.allBack) / 2 - 0.004;
  const t = new THREE.Vector3(F.cx - ctr.x, F.browY - 0.012 - rimY, wantCz - ctr.z);
  for(const m of meshes) xformHead(m, headM, pivot, s, t);
  return { type: 'rigcap', s: s.toArray().map(v => +v.toFixed(3)) };
}
