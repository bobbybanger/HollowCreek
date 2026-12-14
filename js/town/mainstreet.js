// Act II M3: Main Street, Hollow Creek, Saturday October 29, 2005.
// One street (z 0..66) at x = 200, so it never shares a collision hash cell with the station (x -17..17) or the ridge (x ~120).
// Everything static is merged: one vertex-coloured mesh for the boxes, one for the sign atlas, one for the shop windows.
// Cars are clones of the traffic models. No lights are added here (zone swaps must not change the light count).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';


// Car GLBs arrive as dozens of small meshes. Parked on Main Street they never animate their parts, so bake each car into
// one mesh per look (material signature). The patrol car still drives off: it moves as a whole group.
function matKey(m){
  const c = (v) => v && v.getHexString ? v.getHexString() : '';
  return [m.type, m.name, c(m.color), c(m.emissive), m.emissiveIntensity, m.map ? m.map.uuid : '', m.normalMap ? m.normalMap.uuid : '', m.roughnessMap ? m.roughnessMap.uuid : '',
    m.roughness, m.metalness, m.transparent, m.opacity, m.side, m.alphaTest, !!m.onBeforeCompile && m.onBeforeCompile.toString().length].join('|');
}
export function bakeCar(C, castShadow){
  const g = C.g; g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  const buckets = new Map(); const drop = [];
  g.traverse(n => {
    if (!n.isMesh || n.isSkinnedMesh || !n.visible || Array.isArray(n.material) || !n.geometry || !n.geometry.attributes.position) return;
    let geo = n.geometry.index ? n.geometry.toNonIndexed() : n.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
    // GLB attributes can be quantized (Int16/Uint16, normalized): rebuild as plain Float32 so every part merges
    for (const k of Object.keys(geo.attributes)){
      const at = geo.attributes[k]; if (at.array instanceof Float32Array && !at.isInterleavedBufferAttribute && !at.normalized) continue;
      const s = at.itemSize, out = new Float32Array(at.count * s);
      for (let i = 0; i < at.count; i++){ out[i * s] = at.getX(i); if (s > 1) out[i * s + 1] = at.getY(i); if (s > 2) out[i * s + 2] = at.getZ(i); if (s > 3) out[i * s + 3] = at.getW(i); }
      geo.setAttribute(k, new THREE.BufferAttribute(out, s));
    }
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    if (geo.attributes.uv.itemSize !== 2 || geo.attributes.normal.itemSize !== 3) return;
    geo.morphAttributes = {}; geo.clearGroups();
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, n.matrixWorld));
    const m = n.material;
    // plain coloured parts (trim, lamps, tyres, rims, interior) collapse into one vertex-coloured mesh per finish
    const plain = m.isMeshStandardMaterial && !m.map && !m.normalMap && !m.emissiveMap && !m.alphaMap && !m.roughnessMap && !m.metalnessMap && !m.transparent && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile');
    let k;
    if (plain){
      const metal = (m.metalness || 0) > 0.5;
      k = 'vc|' + (metal ? 'metal' : 'dull');
      const cnt = geo.attributes.position.count, cols = new Float32Array(cnt * 3), c = m.color || new THREE.Color(1, 1, 1);
      for (let i = 0; i < cnt; i++){ cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      if (!buckets.has(k)) buckets.set(k, { mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: metal ? 0.35 : 0.7, metalness: metal ? 0.7 : 0.05, envMapIntensity: m.envMapIntensity ?? 1 }), geos: [] });
    } else {
      k = matKey(m); if (!buckets.has(k)) buckets.set(k, { mat: m, geos: [] });
    }
    buckets.get(k).geos.push(geo); drop.push(n);
  });
  if (!drop.length) return;
  for (const n of drop) n.parent && n.parent.remove(n);
  // empty transform nodes left behind are harmless but keep the tree small
  for (const ch of [...g.children]) { let has = false; ch.traverse(o => { if (o.isMesh) has = true; }); if (!has) g.remove(ch); }
  for (const { mat, geos } of buckets.values()){
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (!merged){ console.warn('main street: car part merge skipped'); for (const ge of geos) g.add(new THREE.Mesh(ge, mat)); continue; }
    merged.computeBoundingSphere(); merged.computeBoundingBox();
    const mesh = new THREE.Mesh(merged, mat); mesh.castShadow = castShadow; mesh.receiveShadow = true; mesh.name = 'car-baked';
    g.add(mesh);
  }
}

export const MX = 200;
const X = (x) => MX + x;

export class Merge {
  constructor(){ this.parts = []; }
  add(geo, color, x, y, z, ry = 0, rx = 0){
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++){ a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts.push(g);
    return g;
  }
  box(w, h, d, color, x, y, z, ry){ return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, ry); }
  mesh(mat){ const g = mergeGeometries(this.parts, false); this.parts.forEach(p => p.dispose()); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.updateMatrix(); return m; }
}

// sign atlas: 8 rows of 1024 x 128
export function signAtlas(world, signs){
  const rows = 8, W = 1024, RH = 128;
  const tex = world.canvasTex(W, RH * rows, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, RH * rows);
    signs.forEach((s, i) => {
      const y = i * RH;
      g.fillStyle = s.bg; g.fillRect(0, y, W, RH);
      g.strokeStyle = s.fg; g.lineWidth = 6; g.strokeRect(8, y + 8, W - 16, RH - 16);
      g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = s.font || 'bold 70px Georgia, serif';
      g.fillText(s.text, W / 2, y + RH / 2 + 3);
    });
  });
  tex.anisotropy = 4;
  return { tex, rows, uv: (i) => [0, 1 - (i + 1) / rows, 1, 1 - i / rows] };
}

export function plane(w, h, uv, x, y, z, ry){
  const g = new THREE.PlaneGeometry(w, h);
  if (uv){ const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) ? uv[2] : uv[0], a.getY(i) ? uv[3] : uv[1]); }
  g.rotateY(ry || 0); g.translate(x, y, z);
  return g;
}

export function buildMainStreet(world, traffic, opt = {}){
  const g = new THREE.Group(); g.name = 'main-street'; g.userData.act2Keep = true;
  const cols = [];
  const M = new Merge();
  const solid = (w, h, d, color, x, y, z) => { M.box(w, h, d, color, x, y, z); cols.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }); };
  const wall = (x0, x1, z0, z1) => cols.push({ x0, x1, z0, z1 });

  // ground, road, sidewalks
  M.box(46, 0.1, 86, 0x56603e, X(0), -0.06, 33);
  M.box(7, 0.04, 74, 0x3a3c40, X(0), 0.0, 33);
  for (let z = -1; z < 68; z += 4) M.box(0.12, 0.02, 2, 0xd8b23a, X(0), 0.03, z);
  [[-1, -4.95], [1, 4.95]].forEach(([s, x]) => {
    M.box(2.9, 0.12, 70, 0xa29e92, X(x), 0.06, 31);
    M.box(0.16, 0.14, 70, 0xbab6aa, X(x - s * 1.45), 0.07, 31);
  });
  // a crosswalk at the post office (paint)
  for (let i = 0; i < 6; i++) M.box(0.5, 0.02, 2.2, 0xd8d4c4, X(-2.6 + i * 1.05), 0.031, 28.4);

  // facades: front face on the sidewalk edge (west x = -6.4, east x = +6.4), 8 m deep
  const B = [
    { side: -1, z0: 6, z1: 16, h: 4.6, wall: 0xb39a72, trim: 0x5a4632, sign: 0, door: 11, win: [7.8, 14.2], kind: 'sheriff' },
    { side: -1, z0: 18, z1: 27, h: 4.2, wall: 0xd8d0bc, trim: 0x2f4a6a, sign: 1, door: 22.5, win: [19.6, 25.4], kind: 'post' },
    { side: -1, z0: 29, z1: 41, h: 4.0, wall: 0x8a3e2c, trim: 0x2f2a24, sign: 2, door: 35, win: [31, 39], kind: 'grocery', awning: 0x2f6a44 },
    { side: 1, z0: 6, z1: 18, h: 4.0, wall: 0xe6dcc2, trim: 0x2f8a86, sign: 3, door: 12, win: [8.2, 15.8], kind: 'diner', awning: 0x2f8a86 },
    { side: 1, z0: 20, z1: 31, h: 4.8, wall: 0x7a6a50, trim: 0x3a3024, sign: 4, door: 25.5, win: [22.2, 28.8], kind: 'feed' },
    { side: 1, z0: 33, z1: 41, h: 3.8, wall: 0x5f6e7c, trim: 0xe8e4da, sign: 5, door: 37, win: [35, 39.2], kind: 'barber' }
  ];
  const SIGNS = [
    { text: "SHERIFF'S OFFICE", bg: '#efe3c8', fg: '#2b1e12' },
    { text: 'U.S. POST OFFICE', bg: '#efeee8', fg: '#1f3c6a' },
    { text: "PIKE'S GROCERY", bg: '#2f6a44', fg: '#f4eedc' },
    { text: "MISS DESS'S", bg: '#f4eedc', fg: '#1f6a68', font: 'bold italic 82px Georgia, serif' },
    { text: 'HOLLOW CREEK FEED & SEED', bg: '#3a3024', fg: '#e8c23d', font: 'bold 60px Georgia, serif' },
    { text: "LEON'S BARBER", bg: '#e8e4da', fg: '#8a1a1e' },
    { text: 'MT. ZION A.M.E.  ½ MI  →', bg: '#efe3c8', fg: '#2b1e12', font: 'bold 62px Georgia, serif' },
    { text: 'OPEN 7-3 · THU-SUN', bg: '#1f6a68', fg: '#f4eedc', font: 'bold 64px "Courier New", monospace' }
  ];
  const atlas = signAtlas(world, SIGNS);
  const signGeo = [], winGeo = [];
  const doors = {};
  B.forEach(b => {
    const s = b.side, fx = X(s * 6.4), depth = 8, cx = fx + s * depth / 2, len = b.z1 - b.z0, cz = (b.z0 + b.z1) / 2;
    solid(depth, b.h, len, b.wall, cx, b.h / 2, cz);
    // parapet + cornice
    M.box(depth + 0.1, 0.5, len + 0.1, b.trim, cx, b.h + 0.25, cz);
    M.box(0.25, 0.18, len + 0.2, b.trim, fx + s * 0.08 - s * 0.1, b.h - 0.1, cz);
    // base course
    M.box(0.08, 0.5, len, 0x4a4238, fx - s * 0.04, 0.25, cz);
    // door (recessed look: dark frame + panel)
    M.box(0.06, 2.35, 1.3, b.trim, fx - s * 0.03, 1.17, b.door);
    M.box(0.07, 2.15, 1.05, b.kind === 'diner' ? 0x2a6a68 : 0x3a2a1c, fx - s * 0.05, 1.08, b.door);
    M.box(0.05, 0.06, 0.06, 0xc9a35a, fx - s * 0.1, 1.05, b.door + 0.38);
    doors[b.kind] = new THREE.Vector3(fx - s * 0.6, 1.1, b.door);
    // windows: frame + glass plane (merged into the window mesh)
    b.win.forEach(z => {
      const ww = b.kind === 'diner' ? 3.4 : 2.2, wh = b.kind === 'diner' ? 1.7 : 1.6;
      M.box(0.06, wh + 0.16, ww + 0.16, b.trim, fx - s * 0.03, 1.75, z);
      M.box(0.3, 0.06, ww + 0.2, b.trim, fx - s * 0.12, 0.92, z);
      winGeo.push(plane(ww, wh, null, fx - s * 0.065, 1.75, z, s > 0 ? -Math.PI / 2 : Math.PI / 2));
    });
    // sign board over the door line
    const sw = Math.min(len - 1.2, 6.2);
    M.box(0.08, 0.86, sw + 0.16, b.trim, fx - s * 0.04, 3.25, cz);
    signGeo.push(plane(sw, 0.72, atlas.uv(b.sign), fx - s * 0.09, 3.25, cz, s > 0 ? -Math.PI / 2 : Math.PI / 2));
    if (b.awning){
      // striped awning: alternating boxes, tilted
      for (let i = 0; i < Math.floor(len / 0.6); i++){
        const ag = M.box(1.9, 0.05, 0.6, i % 2 ? 0xf0ece0 : b.awning, fx - s * 0.95, 2.68, b.z0 + 0.3 + i * 0.6);
      }
      M.box(0.04, 0.3, len, b.awning, fx - s * 1.9, 2.52, cz);
    }
  });
  // the diner's hours plate beside its door
  signGeo.push(plane(1.1, 0.14, atlas.uv(7), X(6.33), 1.55, 13.0, -Math.PI / 2));

  // sheriff stoop: two concrete steps and a pipe rail (the steps are solid; Boone stands on the top one)
  solid(1.0, 0.3, 2.2, 0x9a968c, X(-5.9), 0.15, 11);
  M.box(0.5, 0.15, 2.2, 0xa8a49a, X(-5.15), 0.075, 11);
  cols.push({ x0: X(-5.4), x1: X(-4.9), z0: 9.9, z1: 12.1 });
  [[9.95], [12.05]].forEach(([z]) => { M.box(0.05, 0.9, 0.05, 0x2a2a2a, X(-5.3), 0.75, z); M.box(1.1, 0.05, 0.05, 0x2a2a2a, X(-5.85), 1.2, z); });
  // window ledge (Monday's folder sits here later)
  M.box(0.22, 0.05, 2.4, 0x7a6a58, X(-6.3), 0.95, 14.2);

  // post office: flag pole + blue collection box
  solid(0.12, 6.2, 0.12, 0xc8c8c0, X(-4.0), 3.1, 19.0);
  M.box(0.02, 0.62, 1.0, 0x1f3c6a, X(-4.0), 5.5, 19.55);
  M.box(0.022, 0.62 / 7, 1.0, 0xb22234, X(-4.0), 5.28, 19.55);
  M.box(0.022, 0.62 / 7, 1.0, 0xb22234, X(-4.0), 5.1, 19.55);
  solid(0.55, 1.1, 0.5, 0x2a4a8a, X(-4.1), 0.55, 25.2);
  M.box(0.6, 0.2, 0.55, 0x2a4a8a, X(-4.1), 1.15, 25.2);

  // grocery: produce crates and a salt sign in the window
  [[31.6, 0x8a2a1e], [32.5, 0xd8a83a], [33.4, 0x5a7a2a]].forEach(([z, c]) => { solid(0.7, 0.55, 0.8, 0x7a5a38, X(-5.6), 0.28, z); M.box(0.6, 0.12, 0.7, c, X(-5.6), 0.6, z); });

  // barber pole
  for (let i = 0; i < 6; i++) M.add(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), [0xb22234, 0xf0ece0, 0x1f3c6a][i % 3], X(6.2), 1.4 + i * 0.16, 33.6);

  // bench between the post office and the grocery
  solid(0.5, 0.45, 1.8, 0x5a4026, X(-5.3), 0.23, 28.0);
  M.box(0.1, 0.5, 1.8, 0x5a4026, X(-5.55), 0.7, 28.0);

  // lamp posts (no lights; a daytime street)
  [4, 17, 30, 43, 56].forEach(z => [-1, 1].forEach(s => { solid(0.14, 4.2, 0.14, 0x2a2c2a, X(s * 3.75), 2.1, z + (s > 0 ? 6 : 0)); M.box(0.6, 0.1, 0.24, 0x2a2c2a, X(s * 3.5), 4.2, z + (s > 0 ? 6 : 0)); }));

  // gaps between storefronts: board fences at the front line
  const fence = (x, z0, z1) => { solid(0.12, 1.5, z1 - z0, 0x6a5038, x, 0.75, (z0 + z1) / 2); };
  fence(X(-6.6), 16, 18); fence(X(-6.6), 27, 29); fence(X(6.6), 18, 20); fence(X(6.6), 31, 33);
  // west, past the grocery: an empty lot with a church sign and a tree line
  fence(X(-6.6), 41, 66);
  solid(0.1, 2.2, 0.1, 0x5a4026, X(-5.2), 1.1, 50);
  M.box(0.08, 0.7, 3.0, 0x5a4026, X(-5.2), 2.0, 50);
  signGeo.push(plane(2.9, 0.62, atlas.uv(6), X(-5.15), 2.0, 50, Math.PI / 2));
  // the Whitfield house (east, z 46..58): yard fence with a gate, porch, house
  const picket = (x, z0, z1) => { solid(0.08, 0.85, z1 - z0, 0xe0dccf, x, 0.425, (z0 + z1) / 2); };
  picket(X(6.6), 41, 50.6); picket(X(6.6), 53.4, 66);
  solid(9.0, 1.2, 0.12, 0x6a5038, X(11.1), 0.6, 46);
  solid(9.0, 1.2, 0.12, 0x6a5038, X(11.1), 0.6, 58);
  solid(6.5, 3.4, 10, 0xd8d4c4, X(12.6), 1.7, 52);           // house body
  M.add(new THREE.ConeGeometry(6.2, 2.2, 4), 0x4a3a30, X(12.6), 4.5, 52, Math.PI / 4);
  M.box(2.2, 0.18, 9.0, 0x7a6450, X(8.3), 0.09, 52);         // porch deck (Andre stands on it)
  M.box(2.4, 0.12, 9.4, 0x8a7a64, X(8.3), 2.75, 52);         // porch roof
  [47.7, 50.7, 53.3, 56.3].forEach(z => solid(0.14, 2.7, 0.14, 0xe8e4da, X(7.3), 1.36, z));
  M.box(0.08, 0.9, 2.6, 0xe8e4da, X(7.3), 0.6, 49.2); M.box(0.08, 0.9, 2.6, 0xe8e4da, X(7.3), 0.6, 54.8);  // porch rails, gap at the steps
  cols.push({ x0: X(7.2), x1: X(7.4), z0: 47.7, z1: 50.6 }, { x0: X(7.2), x1: X(7.4), z0: 53.4, z1: 56.3 });
  M.box(0.06, 2.2, 1.0, 0x3a2a1c, X(9.33), 1.1, 52);          // front door
  M.box(0.06, 1.0, 1.3, 0x2a3a44, X(9.33), 1.6, 49.4); M.box(0.06, 1.0, 1.3, 0x2a3a44, X(9.33), 1.6, 54.6);
  M.box(0.36, 0.2, 0.18, 0x2a2420, X(7.3), 1.12, 55.4);       // porch radio on the rail
  solid(0.1, 1.1, 0.1, 0x3a3a3a, X(5.6), 0.55, 50.2); M.box(0.22, 0.2, 0.45, 0x2a2a2a, X(5.6), 1.15, 50.2);  // mailbox
  // pumpkins on a couple of stoops (Saturday before Halloween)
  [[X(-5.6), 21.4], [X(5.6), 10.6], [X(7.6), 51.0], [X(-5.5), 36.4]].forEach(([x, z]) => { M.add(new THREE.SphereGeometry(0.2, 10, 8), 0xd8761e, x, 0.32, z); M.box(0.03, 0.08, 0.03, 0x3a5a2a, x, 0.53, z); });

  // trees and banks: the street ends in woods both ways
  const tree = (x, z, s) => { M.box(0.3 * s, 2.2 * s, 0.3 * s, 0x3a2a1c, x, 1.1 * s, z); M.add(new THREE.ConeGeometry(1.6 * s, 4.2 * s, 7), 0x2c3a24, x, 3.9 * s, z); };
  for (let i = 0; i < 9; i++) tree(X(-14 + i * 3.5), 69 + (i % 2) * 1.5, 1 + (i % 3) * 0.2);
  for (let i = 0; i < 8; i++) tree(X(-13 + (i % 4) * 1.8), 45 + i * 2.6, 0.9 + (i % 2) * 0.3);
  for (let i = 0; i < 7; i++) tree(X(-14 + i * 4.6), -6 - (i % 2) * 2, 1.1);
  wall(X(-16), X(16), 66, 67.5);            // north end
  wall(X(-16), X(16), -3.5, -2.5);          // south end (the ridge road exit is a trigger at z < 0.6)
  wall(X(-16), X(-14.8), -3, 67); wall(X(14.8), X(16), -3, 67);
  // behind the storefronts the buildings themselves close the street; behind the fences: woods
  wall(X(-14.8), X(-6.6), 16, 18.1); wall(X(-14.8), X(-6.6), 27, 29.1); wall(X(6.6), X(14.8), 18, 20.1); wall(X(6.6), X(14.8), 31, 33.1);
  wall(X(-14.8), X(-6.6), 41, 66); wall(X(6.6), X(14.8), 41, 46.1); wall(X(6.6), X(14.8), 57.9, 66);
  // street-end bank by the trees (south), leaving the road open to the trigger
  wall(X(-14.8), X(-3.6), -2.5, -1.4); wall(X(3.6), X(14.8), -2.5, -1.4);
  // roadside sign back to the ridge
  solid(0.1, 2.0, 0.1, 0x5a4026, X(4.2), 1.0, 1.2);

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 });
  const merged = M.mesh(mat); merged.receiveShadow = true; merged.castShadow = false; g.add(merged);
  const signMat = new THREE.MeshStandardMaterial({ map: atlas.tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: atlas.tex, emissiveIntensity: 0.12 });
  const signs = new THREE.Mesh(mergeGeometries(signGeo, false), signMat); signs.matrixAutoUpdate = false; g.add(signs);
  const winTex = world.canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c3a40'); gr.addColorStop(1, '#141a1c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(200,180,130,0.25)'; for (let i = 0; i < 4; i++) c.fillRect(0, 80 + i * 44, w, 6);
    for (let i = 0; i < 26; i++){ c.fillStyle = ['#7a3a2a', '#c8a03a', '#3a5a7a', '#e8e0c8'][i % 4]; c.globalAlpha = 0.35; c.fillRect((i * 37) % w, 60 + (i % 4) * 44, 14, 18); }
    c.globalAlpha = 1; const s = c.createLinearGradient(0, 0, w, h); s.addColorStop(0.2, 'rgba(255,255,255,0)'); s.addColorStop(0.35, 'rgba(255,255,255,0.22)'); s.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = s; c.fillRect(0, 0, w, h);
  });
  const winMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.12, metalness: 0.2, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.22 });
  const wins = new THREE.Mesh(mergeGeometries(winGeo, false), winMat); wins.matrixAutoUpdate = false; g.add(wins);

  // cars (clones of the traffic models; AABB colliders since they sit square to the street)
  const cars = {};
  const park = (key, name, x, z, yaw, opts) => {
    if (!traffic || !traffic.models || !traffic.models[name]) return null;
    const C = traffic.build(name, Object.assign({ lights: false, variant: 'clean' }, opts || {}));
    if (!C) return null;
    bakeCar(C, !opt.low);
    C.g.position.set(x, 0, z); C.g.rotation.y = yaw; g.add(C.g);
    const col = { x0: x - C.hw, x1: x + C.hw, z0: z - C.hd, z1: z + C.hd, car: key };
    cols.push(col); C.col = col; C.home = { x, z, yaw };
    cars[key] = C; return C;
  };
  park('patrol', 'patrol-car-2000s', X(-2.35), 13.4, 0, { color: 0xffffff });
  park('sedan', 'sedan-2000s', X(2.35), 24.5, Math.PI, { color: 0x6a1e22, variant: 'dirty' });
  park('pickup', 'pickup-2000s', X(-2.4), 36.6, 0, { color: 0x2f4a6a, variant: 'rusty' });

  g.visible = false;
  world.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(X(x), y, z);
  return {
    group: g, colliders: cols, cars, doors,
    spots: {
      spawn: V(0, 0, 2.6),
      exit: V(0, 1.1, 1.2),
      bench: V(-5.0, 0.8, 28.0),
      dinerDoor: doors.diner, sheriffDoor: doors.sheriff, postDoor: doors.post, groceryDoor: doors.grocery,
      feedDoor: doors.feed, barberDoor: doors.barber,
      andreRadio: V(7.3, 1.15, 55.4),
      patrolRadio: V(-2.35, 1.2, 13.4),
      churchSign: V(-5.2, 1.6, 50)
    },
    exitZ: 0.6
  };
}
