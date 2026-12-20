// CHARACTER REALISM POLISH (Dec 20, 2026): per-model head / face / neck / wrist measurement in the HEAD BONE's frame.
// Everything is measured once per actor at spawn from the actual skinned vertices (applyBoneTransform), so accessory
// fitting follows each rig's real geometry instead of one-size-fits-all offsets. Units: metres, head-bone frame
// (origin = head bone, +Y up the skull, +Z out of the face, +X the character's left).
import * as THREE from 'three';

const _v = new THREE.Vector3(), _m = new THREE.Matrix4();
const cache = new WeakMap();

function visibleUp(n, stop){ for(let p = n; p && p !== stop; p = p.parent) if(!p.visible) return false; return true; }

// collect skinned vertices (optionally only those weighted to a bone) into the head frame
function collect(mesh, headInv, boneIdx, out, minW = 0.5){
  const g = mesh.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
  _m.multiplyMatrices(headInv, mesh.matrixWorld);
  for(let i = 0; i < P.count; i++){
    if(boneIdx != null && SI){ let w = 0; for(let k = 0; k < 4; k++) if(SI.getComponent(i, k) === boneIdx) w += SW.getComponent(i, k); if(w < minW) continue; }
    _v.fromBufferAttribute(P, i); if(mesh.isSkinnedMesh) mesh.applyBoneTransform(i, _v);
    _v.applyMatrix4(_m); out.push(_v.x, _v.y, _v.z);
  }
}
function collectStatic(mesh, headInv, out){
  const P = mesh.geometry.attributes.position; _m.multiplyMatrices(headInv, mesh.matrixWorld);
  for(let i = 0; i < P.count; i++){ _v.fromBufferAttribute(P, i).applyMatrix4(_m); out.push(_v.x, _v.y, _v.z); }
}
function bounds(arr){
  if(!arr.length) return null; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for(let i = 0; i < arr.length; i += 3) for(let k = 0; k < 3; k++){ const x = arr[i + k]; if(x < mn[k]) mn[k] = x; if(x > mx[k]) mx[k] = x; }
  return { mn, mx };
}

export function measureHead(a){
  const model = a.model, head = a.head;
  if(!model || !head) return null;
  a.root.updateMatrixWorld(true); model.updateWorldMatrix(true, true);
  const headInv = new THREE.Matrix4().copy(head.matrixWorld).invert();
  const skin = [], hair = [], eyes = [], brows = [], other = [];
  const hairMeshes = [];
  model.traverse(m => {
    if(!m.isMesh || !visibleUp(m, a.root.parent)) return;
    if(/prop_(cig|phone|carry|name)/.test(m.name)) return;
    if(/^prop_cap/.test(m.name)){ collectStatic(m, headInv, other); return; }
    if(!m.isSkinnedMesh) return;
    const bi = m.skeleton.bones.indexOf(head);
    if(/eye/i.test(m.name) && !/brow/i.test(m.name)){ collect(m, headInv, null, eyes); return; }
    if(/brow/i.test(m.name)){ collect(m, headInv, null, brows); return; }
    if(/hair/i.test(m.name)){ hairMeshes.push(m); collect(m, headInv, null, hair); return; }
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if(mats.some(x => x && x.name === 'skin') || mats.length === 1){ if(bi >= 0) collect(m, headInv, bi, skin, 0.5); }
  });
  if(skin.length < 30) return null;
  const sb = bounds(skin), hb = bounds(hair), eb = bounds(eyes), bb = bounds(brows);
  // skull width: max |x| of skin vertices in the band above the brow (avoid ears/jaw noise by using 60th..)
  const bandLo = sb.mn[1] + (sb.mx[1] - sb.mn[1]) * 0.45, bandHi = sb.mn[1] + (sb.mx[1] - sb.mn[1]) * 0.8;
  let skullW = 0, skullFront = -1e9, skullBack = 1e9, cx = 0, cz = 0, n = 0;
  const xs = [];
  for(let i = 0; i < skin.length; i += 3){ const x = skin[i], y = skin[i + 1], z = skin[i + 2];
    if(y < bandLo || y > bandHi) continue; xs.push(x); skullFront = Math.max(skullFront, z); skullBack = Math.min(skullBack, z); cx += x; cz += z; n++; }
  xs.sort((p, q) => p - q);
  const xL = xs.length ? xs[Math.floor(xs.length * 0.98)] : 0.08, xR = xs.length ? xs[Math.floor(xs.length * 0.02)] : -0.08;
  skullW = (xL - xR) / 2;
  const cxs = n ? cx / n : 0, czs = n ? cz / n : 0;
  // whole-head (skin + hair) extents for hats that must clear hair
  const all = skin.concat(hair);
  let allW = 0, allTop = sb.mx[1], allBack = sb.mn[2], allFront = sb.mx[2];
  for(let i = 0; i < all.length; i += 3){ const x = all[i], y = all[i + 1], z = all[i + 2]; if(y < sb.mn[1] + (sb.mx[1] - sb.mn[1]) * 0.3) continue;
    allW = Math.max(allW, Math.abs(x - cxs)); allTop = Math.max(allTop, y); allBack = Math.min(allBack, z); allFront = Math.max(allFront, z); }
  // hair width restricted to the sides of the skull (buns stick out sideways)
  let hairSide = skullW; for(let i = 0; i < hair.length; i += 3){ if(hair[i + 1] > sb.mn[1]) hairSide = Math.max(hairSide, Math.abs(hair[i] - cxs)); }
  const eyeY = eb ? (eb.mn[1] + eb.mx[1]) / 2 : sb.mn[1] + (sb.mx[1] - sb.mn[1]) * 0.55;
  const eyeZ = eb ? eb.mx[2] : skullFront;
  const eyeCx = eb ? (eb.mn[0] + eb.mx[0]) / 2 : cxs;
  const browY = bb ? bb.mx[1] : eyeY + 0.02;
  // face front at eye level (skin)
  let faceZ = -1e9; for(let i = 0; i < skin.length; i += 3){ if(Math.abs(skin[i + 1] - eyeY) < 0.02) faceZ = Math.max(faceZ, skin[i + 2]); }
  if(faceZ < -1e8) faceZ = eyeZ;
  return {
    headInv, skull: sb, hair: hb, eyes: eb, brows: bb,
    cx: cxs, cz: czs, skullW, skullFront, skullBack, skullTop: sb.mx[1], chinY: sb.mn[1],
    allW, allTop, allBack, allFront, hairSide,
    eyeY, eyeZ, eyeCx, browY, faceZ,
    headBone: head, hairMeshes
  };
}

// neck + upper chest measurement in the root frame (for necklaces / chains / collars)
export function measureNeck(a){
  const model = a.model; if(!model) return null;
  let neck = null, chest = null;
  model.traverse(n => { if(n.isBone){ if(!neck && /^neck/i.test(n.name)) neck = n; if(!chest && /^(spine_03|Torso|Spine2|Chest)$/i.test(n.name)) chest = n; } });
  if(!neck) return null;
  a.root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(a.root.matrixWorld).invert();
  const np = neck.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv);
  // neck radius: skin vertices weighted to the neck bone
  const pts = [];
  model.traverse(m => {
    if(!m.isSkinnedMesh || !m.geometry.attributes.skinIndex) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    if(!mats.some(x => x && (x.name === 'skin' || x.name === 'Skin'))) return;
    const bi = m.skeleton.bones.indexOf(neck); if(bi < 0) return;
    const g = m.geometry, P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
    _m.multiplyMatrices(inv, m.matrixWorld);
    for(let i = 0; i < P.count; i++){ let w = 0; for(let k = 0; k < 4; k++) if(SI.getComponent(i, k) === bi) w += SW.getComponent(i, k); if(w < 0.5) continue;
      _v.fromBufferAttribute(P, i); m.applyBoneTransform(i, _v); _v.applyMatrix4(_m); pts.push(_v.x, _v.y, _v.z); }
  });
  const b = bounds(pts);
  let r = 0.055, front = np.z + 0.055, cx = np.x;
  if(b){ r = Math.max(0.035, Math.min(0.09, (b.mx[0] - b.mn[0]) / 2)); front = b.mx[2]; cx = (b.mx[0] + b.mn[0]) / 2; }
  const cp = chest ? chest.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv) : np.clone().add(new THREE.Vector3(0, -0.15, 0));
  return { neck, chest, np, r, front, cx, chestP: cp, neckBounds: b };
}
