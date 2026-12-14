// Act II M5: the Mt. Zion choir and congregation as instanced batches (one draw call each).
// A figure is a handful of merged primitives with vertex colours; per-instance skin, hair and hat come in as instanced
// attributes, and a vertex-shader sway (uTime, uBeat, per-instance phase) moves them with the hymn. No lights, no
// skinning, one program each (fixed customProgramCacheKey, compiled in the weekend prewarm).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// part masks in a vertex attribute: x = skin, y = hair, z = hat, w = coat (tinted per instance)
function part(geo, color, mask, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0){
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz);
  if (rx) g.rotateX(rx);
  g.translate(x, y, z);
  const n = g.attributes.position.count, c = new Float32Array(n * 3), m = new Float32Array(n * 4), col = new THREE.Color(color);
  for (let i = 0; i < n; i++){ c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; for (let k = 0; k < 4; k++) m[i * 4 + k] = mask[k] || 0; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.setAttribute('aMask', new THREE.BufferAttribute(m, 4));
  return g;
}
const SKIN = [1, 0, 0, 0], HAIR = [0, 1, 0, 0], HAT = [0, 0, 1, 0], COAT = [0, 0, 0, 1], NONE = [0, 0, 0, 0];

// standing robed singer, facing +z, feet at y = 0 (1.0 = average height 1.7 m)
function singerGeo(){
  const robe = new THREE.LatheGeometry([[0.001, 0], [0.31, 0], [0.29, 0.25], [0.25, 0.75], [0.22, 1.12], [0.2, 1.3], [0.12, 1.42], [0.001, 1.43]].map(p => new THREE.Vector2(p[0], p[1])), 14);
  const P = [
    part(robe, 0x6a1622, NONE, 0, 0, 0),
    part(new THREE.SphereGeometry(0.21, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x6a1622, NONE, 0, 1.22, 0, 1.25, 0.6, 0.85),     // shoulders
    part(new THREE.BoxGeometry(0.09, 0.95, 0.03), 0xd8b24a, NONE, -0.09, 0.95, 0.205, 1, 1, 1, -0.12),                            // gold stole
    part(new THREE.BoxGeometry(0.09, 0.95, 0.03), 0xd8b24a, NONE, 0.09, 0.95, 0.205, 1, 1, 1, -0.12),
    part(new THREE.BoxGeometry(0.34, 0.04, 0.12), 0xe8e2d0, NONE, 0, 1.38, 0.1),                                                 // white collar
    part(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 8), 0xffffff, SKIN, 0, 1.47, 0.0),                                        // neck
    part(new THREE.SphereGeometry(0.115, 12, 10), 0xffffff, SKIN, 0, 1.6, 0.01, 0.92, 1.12, 1.0),                                // head
    part(new THREE.SphereGeometry(0.122, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), 0xffffff, HAIR, 0, 1.63, -0.012, 0.95, 1.05, 1.02), // hair cap
    part(new THREE.BoxGeometry(0.3, 0.22, 0.03), 0x141414, NONE, 0, 1.08, 0.3, 1, 1, 1, -0.5),                                    // folder
    part(new THREE.SphereGeometry(0.045, 8, 6), 0xffffff, SKIN, -0.13, 1.03, 0.29), part(new THREE.SphereGeometry(0.045, 8, 6), 0xffffff, SKIN, 0.13, 1.03, 0.29)  // hands
  ];
  return mergeGeometries(P, false);
}
// seated congregant seen over a pew back, facing +z, seat at y = 0.45
function sitterGeo(){
  const torso = new THREE.LatheGeometry([[0.001, 0], [0.24, 0], [0.24, 0.2], [0.21, 0.55], [0.17, 0.68], [0.1, 0.74], [0.001, 0.75]].map(p => new THREE.Vector2(p[0], p[1])), 12);
  const P = [
    part(torso, 0xffffff, COAT, 0, 0.45, 0, 1.15, 1, 0.8),                                                                        // coat (tinted per instance via colour ramp below)
    part(new THREE.BoxGeometry(0.42, 0.16, 0.5), 0x2a2a30, NONE, 0, 0.53, 0.18),                                                  // lap
    part(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 8), 0xffffff, SKIN, 0, 1.24, 0),
    part(new THREE.SphereGeometry(0.11, 10, 8), 0xffffff, SKIN, 0, 1.36, 0.01, 0.92, 1.1, 1),
    part(new THREE.SphereGeometry(0.117, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), 0xffffff, HAIR, 0, 1.39, -0.01, 0.95, 1.05, 1.02),
    part(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 14), 0xffffff, HAT, 0, 1.44, 0),                                           // church hat brim
    part(new THREE.CylinderGeometry(0.12, 0.13, 0.11, 12), 0xffffff, HAT, 0, 1.5, 0)
  ];
  return mergeGeometries(P, false);
}

function swayMaterial(kind){
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  const U = { uTime: { value: 0 }, uBeat: { value: 2.72 }, uAmp: { value: kind === 'choir' ? 1 : 0.35 } };
  mat.userData.U = U;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aMask; attribute vec3 iSkin; attribute vec4 iHair; attribute vec4 iMisc;\nuniform float uTime; uniform float uBeat; uniform float uAmp;\nmat2 rot2(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }')
      .replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb = mix(vColor.rgb, iMisc.rgb, aMask.w);\n  vColor.rgb = mix(vColor.rgb, iSkin, aMask.x);\n  vColor.rgb = mix(vColor.rgb, iHair.rgb, aMask.y);\n  vColor.rgb = mix(vColor.rgb, iMisc.rgb * 0.75 + 0.12, aMask.z);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  {\n    transformed = mix(transformed, vec3(0.0, 1.36, 0.0), aMask.z * (1.0 - iHair.a));\n    float ph = iMisc.a * 6.2831;\n    float w = 6.2831 / uBeat;\n    float h = clamp(transformed.y / 1.6, 0.0, 1.0);\n    float turn = sin(uTime * w * 0.5 + ph * 0.7) * 0.16 * uAmp * smoothstep(0.7, 1.5, transformed.y);\n    transformed.xz = rot2(turn) * transformed.xz;\n    transformed.x += sin(uTime * w + ph) * 0.055 * uAmp * h * transformed.y;\n    transformed.y += abs(sin(uTime * w + ph)) * 0.012 * uAmp * h;\n  }')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  { float ph2 = iMisc.a * 6.2831; objectNormal.xz = rot2(sin(uTime * (6.2831 / uBeat) * 0.5 + ph2 * 0.7) * 0.16 * uAmp) * objectNormal.xz; }');
  };
  mat.customProgramCacheKey = () => 'mtzion-sway-v1';
  return mat;
}

// instances: [{x, y, z, yaw, s, skin, hair, misc:[r,g,b], phase, hat}] (misc rgb: coat or hat colour for sitters)
function batch(geo, mat, list){
  const n = list.length;
  const im = new THREE.InstancedMesh(geo, mat, n);
  const skin = new Float32Array(n * 3), hair = new Float32Array(n * 4), misc = new Float32Array(n * 4);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  list.forEach((it, i) => {
    q.setFromEuler(e.set(0, it.yaw || 0, 0)); s.setScalar(it.s || 1); p.set(it.x, it.y || 0, it.z);
    m.compose(p, q, s); im.setMatrixAt(i, m);
    const sk = new THREE.Color(it.skin), hr = new THREE.Color(it.hair), mc = new THREE.Color(it.misc || 0xffffff);
    skin.set([sk.r, sk.g, sk.b], i * 3); hair.set([hr.r, hr.g, hr.b, it.hat ? 1 : 0], i * 4); misc.set([mc.r, mc.g, mc.b, it.phase || 0], i * 4);
  });
  geo.setAttribute('iSkin', new THREE.InstancedBufferAttribute(skin, 3));
  geo.setAttribute('iHair', new THREE.InstancedBufferAttribute(hair, 4));
  geo.setAttribute('iMisc', new THREE.InstancedBufferAttribute(misc, 4));
  im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
  im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
  return im;
}

const SKINS = [0x3a2418, 0x4a2e1e, 0x5a3a28, 0x6e4630, 0x7a5038, 0x8a5a3a, 0x4e3222, 0x62402c, 0x9a6a48];
const HAIRS = [0x0e0a08, 0x16100c, 0x1c1410, 0x2a1e16, 0x8a8680, 0xb8b4ac, 0x0e0a08];
const rnd = (seed) => { let x = seed; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; };

export function buildChoir(spots){
  const r = rnd(1867 + 29);
  const list = spots.map((p, i) => ({ x: p[0], y: p[1], z: p[2], yaw: p[3] || 0, s: 0.94 + r() * 0.12, skin: SKINS[(i * 5) % SKINS.length], hair: HAIRS[(i * 3) % HAIRS.length], misc: 0xffffff, phase: (i % 7) * 0.031 + r() * 0.05 }));
  const mat = swayMaterial('choir');
  const mesh = batch(singerGeo(), mat, list);
  mesh.name = 'mtzion-choir';
  return { mesh, mat, count: list.length };
}
export function buildCongregation(spots){
  const r = rnd(1031);
  const COATS = [0x2a2a34, 0x5a2a3a, 0x1e2a44, 0x6a5a40, 0x7a2028, 0xe8e2d6, 0x3a4a3a, 0x2a2018, 0xb89a48, 0x4a2a5a];
  const list = spots.map((p, i) => ({ x: p[0], y: p[1], z: p[2], yaw: p[3] || 0, s: 0.95 + r() * 0.1, skin: SKINS[Math.floor(r() * SKINS.length)], hair: HAIRS[Math.floor(r() * HAIRS.length)], misc: COATS[Math.floor(r() * COATS.length)], phase: r(), hat: r() < 0.45 }));
  const geo = sitterGeo();
  const mat = swayMaterial('pews');
  const mesh = batch(geo, mat, list);
  // about half wear a church hat; hatless sitters have the hat folded into the head in the vertex shader (same draw call)
  mesh.name = 'mtzion-congregation';
  return { mesh, mat, count: list.length };
}
